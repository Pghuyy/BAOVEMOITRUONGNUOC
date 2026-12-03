export const FOCUS_DURATION_MS = 10 * 60 * 1000;
export const FOCUS_SESSION_KEY = 'presentation_focus_session_v1';
export const FOCUS_DEVICE_TOKEN_KEY = 'presentation_focus_device_token_v1';
export const FOCUS_MESSAGE_INTERVAL = 3;

export const FOCUS_COMPLETION_MESSAGE =
  'Hành trình tập trung đã hoàn tất. Cảm ơn bạn đã đồng hành!';

export const FOCUS_MESSAGES = [
  'PHÙNG HUY KHÔNG CHO BẠN THOÁT KHỎI TRANG WEB NÀY. VUI LÒNG TẬP TRUNG 😈',
  'Đừng cố gắng trốn nữa, nội dung vẫn đang chờ bạn đấy 😂',
  'Quay lại hành trình thôi! Chúng ta chưa hoàn thành đâu.',
  'Một chút tập trung nữa thôi, sắp đến phần thú vị rồi!',
  'Bạn vừa đi đâu thế? Chúng ta tiếp tục nhé 😭',
] as const;

export type FocusReleaseReason = 'timer' | 'user' | 'admin' | null;

export interface FocusSession {
  startedAt: number;
  expiresAt: number;
  dismissedAttempts: number;
  isActive: boolean;
  isReleased: boolean;
  serverSessionId?: string | null;
  endedReason?: FocusReleaseReason;
}

export interface ServerPresentationSession {
  id: string;
  title: string;
  status: 'idle' | 'active' | 'ended';
  durationMs: number;
  startedAt: string | null;
  expiresAt: string | null;
  endedAt: string | null;
  participantCount: number;
  interruptionCount: number;
  updatedAt: string;
}

export interface DeviceDetectionSignals {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  userAgentDataMobile?: boolean;
  hasCoarsePointer?: boolean;
  hasNoHover?: boolean;
  shortestScreenSide?: number;
}

let memorySession: FocusSession | null = null;
let countdownTimerId: number | null = null;

function readStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function getOrCreateDeviceToken(): string {
  const storage = readStorage();
  if (storage) {
    try {
      const existing = storage.getItem(FOCUS_DEVICE_TOKEN_KEY);
      if (existing && existing.length >= 8) {
        return existing;
      }
    } catch {
      // Ignore storage read error
    }
  }

  const generated =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `bt-${crypto.randomUUID()}`
      : `bt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  if (storage) {
    try {
      storage.setItem(FOCUS_DEVICE_TOKEN_KEY, generated);
    } catch {
      // Ignore storage write error
    }
  }
  return generated;
}

export function detectMobilePlatform(
  signals?: Partial<DeviceDetectionSignals>
): 'ios' | 'android' | 'mobile' {
  const ua =
    signals?.userAgent ??
    (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (/iPhone|iPod|iPad/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'mobile';
}

/**
 * Detects genuine mobile phones (iPhone/iOS phones and Android phones).
 * Deliberately excludes Windows/macOS/Linux laptops & desktops, including
 * touchscreen laptops and narrow browser windows on desktop computers.
 */
export function isMobileDevice(
  overrideSignals?: Partial<DeviceDetectionSignals>
): boolean {
  if (!overrideSignals && typeof window === 'undefined') {
    return false;
  }

  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as unknown as {
          userAgent?: string;
          platform?: string;
          maxTouchPoints?: number;
          userAgentData?: { mobile?: boolean };
        })
      : undefined;

  const ua = overrideSignals?.userAgent ?? nav?.userAgent ?? '';
  const platform = overrideSignals?.platform ?? nav?.platform ?? '';
  const maxTouchPoints =
    overrideSignals?.maxTouchPoints ?? nav?.maxTouchPoints ?? 0;
  const userAgentDataMobile =
    overrideSignals?.userAgentDataMobile ?? nav?.userAgentData?.mobile;

  const hasCoarsePointer =
    overrideSignals?.hasCoarsePointer ??
    (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)').matches
      : false);

  const hasNoHover =
    overrideSignals?.hasNoHover ??
    (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: none)').matches
      : false);

  const shortestScreenSide =
    overrideSignals?.shortestScreenSide ??
    (typeof window !== 'undefined' && window.screen
      ? Math.min(window.screen.width || 9999, window.screen.height || 9999)
      : 9999);

  if (!ua) return false;

  // Hard exclude desktop OS browsers (Windows touchscreen laptops, MacBooks, Chromebooks, Linux desktops)
  const isDesktopOsUa =
    /Windows NT|CrOS|Macintosh|X11|Win64|WOW64/i.test(ua) &&
    !/Android|iPhone|iPod|IEMobile/i.test(ua);
  if (isDesktopOsUa) {
    return false;
  }

  // Also reject Windows / macOS platform tokens unless authentic mobile UA says otherwise
  if (
    /Win32|Win64|MacIntel|Linux x86_64/i.test(platform) &&
    !/Android|iPhone|iPod/i.test(ua)
  ) {
    return false;
  }

  // If Chromium UA-CH explicitly reports non-mobile desktop, reject
  if (userAgentDataMobile === false && !/iPhone|iPod/i.test(ua)) {
    return false;
  }

  // 1) Authentic iPhone / iPod (iOS Safari, Chrome on iOS, in-app QR WebViews)
  if (/iPhone|iPod/i.test(ua)) {
    return true;
  }

  // 2) Authentic Android phone (requires Mobile token or small coarse-pointer touchscreen)
  if (/Android/i.test(ua)) {
    if (/Mobile/i.test(ua)) {
      return true;
    }
    return hasCoarsePointer && hasNoHover && shortestScreenSide <= 540;
  }

  return false;
}

export function getFocusSession(): FocusSession | null {
  const storage = readStorage();
  if (storage) {
    try {
      const raw = storage.getItem(FOCUS_SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<FocusSession>;
        if (
          typeof parsed.startedAt === 'number' &&
          Number.isFinite(parsed.startedAt) &&
          typeof parsed.expiresAt === 'number' &&
          Number.isFinite(parsed.expiresAt)
        ) {
          const normalized: FocusSession = {
            startedAt: parsed.startedAt,
            expiresAt: parsed.expiresAt,
            dismissedAttempts:
              typeof parsed.dismissedAttempts === 'number' &&
              Number.isFinite(parsed.dismissedAttempts) &&
              parsed.dismissedAttempts >= 0
                ? Math.floor(parsed.dismissedAttempts)
                : 0,
            isActive: Boolean(parsed.isActive),
            isReleased: Boolean(parsed.isReleased),
            serverSessionId:
              typeof parsed.serverSessionId === 'string'
                ? parsed.serverSessionId
                : null,
            endedReason: parsed.endedReason ?? null,
          };
          memorySession = normalized;
          return normalized;
        }
      }
    } catch {
      // Fallback to in-memory copy
    }
  }
  return memorySession;
}

function saveFocusSession(session: FocusSession): FocusSession {
  memorySession = session;
  const storage = readStorage();
  if (storage) {
    try {
      storage.setItem(FOCUS_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage quota errors
    }
  }
  return session;
}

/**
 * Reconciles localStorage state against the authoritative server session (when connected)
 * and initializes or restores a 10-minute Focus session strictly on mobile devices.
 * Never reactivates a session that has already expired or been ended/released.
 */
export function initializeFocusSession(options?: {
  serverSession?: ServerPresentationSession | null;
  nowMs?: number;
  forceMobile?: boolean;
}): FocusSession | null {
  const now = options?.nowMs ?? Date.now();
  const serverSession = options?.serverSession ?? null;
  const existing = getFocusSession();

  const onMobile = options?.forceMobile ?? isMobileDevice();
  if (!onMobile) {
    return existing;
  }

  // Case A: Authoritative server session exists
  if (serverSession) {
    if (serverSession.status === 'ended') {
      const ended: FocusSession = {
        startedAt: serverSession.startedAt
          ? Date.parse(serverSession.startedAt)
          : (existing?.startedAt ?? now),
        expiresAt: serverSession.endedAt
          ? Date.parse(serverSession.endedAt)
          : now,
        dismissedAttempts: existing?.dismissedAttempts ?? 0,
        isActive: false,
        isReleased: true,
        serverSessionId: serverSession.id,
        endedReason: 'admin',
      };
      return saveFocusSession(ended);
    }

    if (serverSession.status === 'active' && serverSession.expiresAt) {
      const serverStart = serverSession.startedAt
        ? Date.parse(serverSession.startedAt)
        : now;
      const serverExpires = Date.parse(serverSession.expiresAt);

      // If this exact server session was already released by the user on this device, respect it
      if (
        existing &&
        existing.serverSessionId === serverSession.id &&
        existing.isReleased
      ) {
        return existing;
      }

      if (serverExpires <= now) {
        const expired: FocusSession = {
          startedAt: serverStart,
          expiresAt: serverExpires,
          dismissedAttempts: existing?.dismissedAttempts ?? 0,
          isActive: false,
          isReleased: true,
          serverSessionId: serverSession.id,
          endedReason: 'timer',
        };
        return saveFocusSession(expired);
      }

      const synced: FocusSession = {
        startedAt: serverStart,
        expiresAt: serverExpires,
        dismissedAttempts:
          existing && existing.serverSessionId === serverSession.id
            ? existing.dismissedAttempts
            : 0,
        isActive: true,
        isReleased: false,
        serverSessionId: serverSession.id,
        endedReason: null,
      };
      return saveFocusSession(synced);
    }
  }

  // Case B: No active server override (offline / idle / standalone QR preview)
  if (existing) {
    if (existing.isReleased || !existing.isActive) {
      return existing;
    }
    if (existing.expiresAt <= now) {
      return saveFocusSession({
        ...existing,
        isActive: false,
        isReleased: true,
        endedReason: existing.endedReason ?? 'timer',
      });
    }
    return existing;
  }

  // First successful load on mobile phone -> start 10-minute focus session from Date.now()
  const fresh: FocusSession = {
    startedAt: now,
    expiresAt: now + FOCUS_DURATION_MS,
    dismissedAttempts: 0,
    isActive: true,
    isReleased: false,
    serverSessionId: null,
    endedReason: null,
  };
  return saveFocusSession(fresh);
}

export function updateFocusSession(
  patch: Partial<FocusSession>
): FocusSession | null {
  const current = getFocusSession();
  if (!current) return null;
  const next: FocusSession = {
    ...current,
    ...patch,
  };
  return saveFocusSession(next);
}

export function getRemainingTime(
  session: FocusSession | null = getFocusSession(),
  nowMs: number = Date.now()
): number {
  if (!session || session.isReleased || !session.isActive) {
    return 0;
  }
  return Math.max(0, session.expiresAt - nowMs);
}

export function formatRemainingTime(remainingMs: number): string {
  const safeMs =
    typeof remainingMs === 'number' &&
    Number.isFinite(remainingMs) &&
    remainingMs > 0
      ? remainingMs
      : 0;
  const totalSeconds = Math.ceil(safeMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function isFocusModeActive(nowMs: number = Date.now()): boolean {
  const session = getFocusSession();
  if (!session || session.isReleased || !session.isActive) {
    return false;
  }
  return session.expiresAt > nowMs;
}

export function releaseFocusMode(
  reason: Exclude<FocusReleaseReason, null> = 'user'
): FocusSession | null {
  stopFocusCountdown();
  if (typeof window !== 'undefined') {
    window.removeEventListener('beforeunload', handleBeforeUnload);
  }
  const current = getFocusSession();
  if (!current) {
    const released: FocusSession = {
      startedAt: Date.now(),
      expiresAt: Date.now(),
      dismissedAttempts: 0,
      isActive: false,
      isReleased: true,
      endedReason: reason,
    };
    return saveFocusSession(released);
  }
  return saveFocusSession({
    ...current,
    isActive: false,
    isReleased: true,
    endedReason: reason,
  });
}

/**
 * Selects a dynamic focus reminder message based on return attempt count.
 */
export function getFocusMessage(attemptCount: number): string {
  if (!Number.isFinite(attemptCount) || attemptCount <= 1) {
    return FOCUS_MESSAGES[0];
  }
  const index = Math.floor(attemptCount - 1) % FOCUS_MESSAGES.length;
  return FOCUS_MESSAGES[index];
}

export function handleBeforeUnload(event: BeforeUnloadEvent): void {
  if (!isFocusModeActive()) return;
  event.preventDefault();
  event.returnValue = '';
}

export function stopFocusCountdown(): void {
  if (typeof window !== 'undefined' && countdownTimerId !== null) {
    window.clearInterval(countdownTimerId);
    countdownTimerId = null;
  }
}

/**
 * Starts a wall-clock-based countdown interval anchored strictly to expiresAt via Date.now().
 * Automatically calls releaseFocusMode('timer') when remaining time reaches 0.
 */
export function startFocusCountdown(
  onTick: (remainingMs: number) => void,
  onExpire: () => void
): () => void {
  stopFocusCountdown();
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  const evaluate = () => {
    const session = getFocusSession();
    if (!session || session.isReleased || !session.isActive) {
      stopFocusCountdown();
      onTick(0);
      return;
    }
    const remaining = getRemainingTime(session, Date.now());
    onTick(remaining);
    if (remaining <= 0) {
      releaseFocusMode('timer');
      onExpire();
    }
  };

  evaluate();
  countdownTimerId = window.setInterval(evaluate, 1000);
  return () => stopFocusCountdown();
}

export async function requestImmersiveMode(
  targetEl?: HTMLElement | null
): Promise<boolean> {
  if (typeof document === 'undefined') {
    return false;
  }
  const doc = document as Document & {
    webkitFullscreenEnabled?: boolean;
    webkitFullscreenElement?: Element | null;
  };
  const rootEl = (targetEl ?? document.documentElement) as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };

  const supported = Boolean(
    doc.fullscreenEnabled ||
      doc.webkitFullscreenEnabled ||
      typeof rootEl.requestFullscreen === 'function' ||
      typeof rootEl.webkitRequestFullscreen === 'function'
  );
  if (!supported) {
    return false;
  }

  try {
    if (document.fullscreenElement || doc.webkitFullscreenElement) {
      return true;
    }
    if (typeof rootEl.requestFullscreen === 'function') {
      await rootEl.requestFullscreen();
      return true;
    }
    if (typeof rootEl.webkitRequestFullscreen === 'function') {
      await Promise.resolve(rootEl.webkitRequestFullscreen());
      return true;
    }
    return false;
  } catch {
    // Expected on iPhone iOS Safari (no Element Fullscreen API on mobile Safari)
    return false;
  }
}

export function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as Document & { webkitFullscreenEnabled?: boolean };
  const rootEl = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };
  return Boolean(
    (doc.fullscreenEnabled || doc.webkitFullscreenEnabled) &&
      (typeof rootEl.requestFullscreen === 'function' ||
        typeof rootEl.webkitRequestFullscreen === 'function')
  );
}

export function clearFocusSessionForTests(): void {
  stopFocusCountdown();
  memorySession = null;
  const storage = readStorage();
  if (storage) {
    try {
      storage.removeItem(FOCUS_SESSION_KEY);
    } catch {
      // Ignore storage errors
    }
  }
}
