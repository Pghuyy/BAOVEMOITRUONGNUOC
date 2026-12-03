import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Maximize2,
  Minimize2,
  ShieldAlert,
  Sparkles,
  Timer,
} from 'lucide-react';
import { hasSupabaseEnvConfig } from '../lib/supabase';
import {
  fetchLatestPresentationSession,
  subscribeToPresentationSessions,
  syncMobileFocusParticipant,
} from '../services/supabaseService';
import {
  detectMobilePlatform,
  FOCUS_COMPLETION_MESSAGE,
  formatRemainingTime,
  getFocusMessage,
  getFocusSession,
  getOrCreateDeviceToken,
  getRemainingTime,
  handleBeforeUnload,
  initializeFocusSession,
  isFocusModeActive,
  isFullscreenSupported,
  isMobileDevice,
  releaseFocusMode,
  requestImmersiveMode,
  startFocusCountdown,
  stopFocusCountdown,
  updateFocusSession,
  type FocusSession,
  type ServerPresentationSession,
} from '../utils/focusMode';

export function PresentationFocusOverlay() {
  // Strictly restrict Focus Mode to genuine mobile phones (iPhone/iOS & Android)
  const isMobile = useMemo(() => isMobileDevice(), []);
  const supabaseConfigured = hasSupabaseEnvConfig();

  const [session, setSession] = useState<FocusSession | null>(() => {
    if (!isMobile || supabaseConfigured) return null;
    return initializeFocusSession({ forceMobile: true });
  });
  const [remainingMs, setRemainingMs] = useState<number>(() =>
    session ? getRemainingTime(session) : 0
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFullscreenActive, setIsFullscreenActive] = useState(false);
  const [fullscreenHint, setFullscreenHint] = useState<string | null>(null);
  const [completionNotice, setCompletionNotice] = useState<string | null>(null);
  const [isBarMinimized, setIsBarMinimized] = useState(false);

  const modalOpenRef = useRef(false);
  const wasHiddenRef = useRef(false);
  const serverSessionRef = useRef<ServerPresentationSession | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const completionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    modalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  const showHint = useCallback((text: string) => {
    setFullscreenHint(text);
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = window.setTimeout(() => {
      setFullscreenHint(null);
      hintTimerRef.current = null;
    }, 3200);
  }, []);

  const showCompletionBanner = useCallback((message: string) => {
    setCompletionNotice(message);
    if (completionTimerRef.current !== null) {
      window.clearTimeout(completionTimerRef.current);
    }
    completionTimerRef.current = window.setTimeout(() => {
      setCompletionNotice(null);
      completionTimerRef.current = null;
    }, 10000);
  }, []);

  const syncTelemetryToServer = useCallback(
    (nextSession: FocusSession | null, serverId?: string | null) => {
      if (!supabaseConfigured || !nextSession) return;
      const targetSessionId =
        serverId ?? nextSession.serverSessionId ?? serverSessionRef.current?.id;
      if (!targetSessionId) return;

      void syncMobileFocusParticipant({
        sessionId: targetSessionId,
        deviceToken: getOrCreateDeviceToken(),
        platform: detectMobilePlatform(),
        dismissedAttempts: nextSession.dismissedAttempts,
        isReleased: nextSession.isReleased,
      });
    },
    [supabaseConfigured]
  );

  const applyRelease = useCallback(
    (reason: 'timer' | 'user' | 'admin', showBanner: boolean) => {
      const prev = getFocusSession();
      const released = releaseFocusMode(reason);
      setSession(released);
      setRemainingMs(0);
      setIsModalOpen(false);
      wasHiddenRef.current = false;

      if (reason === 'user' && prev?.serverSessionId) {
        syncTelemetryToServer(released, prev.serverSessionId);
      }
      if (showBanner) {
        showCompletionBanner(FOCUS_COMPLETION_MESSAGE);
      }
    },
    [showCompletionBanner, syncTelemetryToServer]
  );

  // Reconcile against authoritative Supabase session (if configured) on mount
  useEffect(() => {
    if (!isMobile) return;

    let cancelled = false;

    const bootstrap = async () => {
      let fetchedServer: ServerPresentationSession | null = null;
      if (supabaseConfigured) {
        try {
          const timeoutFallback = new Promise<{
            session: ServerPresentationSession | null;
          }>((resolve) => {
            window.setTimeout(() => resolve({ session: null }), 1200);
          });
          const { session: latest } = await Promise.race([
            fetchLatestPresentationSession(),
            timeoutFallback,
          ]);
          fetchedServer = latest;
          serverSessionRef.current = latest;
        } catch {
          fetchedServer = null;
        }
      }
      if (cancelled) return;

      const initialized = initializeFocusSession({
        serverSession: fetchedServer,
        forceMobile: true,
      });

      setSession(initialized);
      setRemainingMs(getRemainingTime(initialized));

      if (
        initialized &&
        initialized.isActive &&
        !initialized.isReleased &&
        fetchedServer?.status === 'active'
      ) {
        syncTelemetryToServer(initialized, fetchedServer.id);
      }
    };

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [isMobile, supabaseConfigured, syncTelemetryToServer]);

  // Track Fullscreen API state passively
  useEffect(() => {
    if (!isMobile) return;
    const updateFs = () => {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      setIsFullscreenActive(
        Boolean(document.fullscreenElement || doc.webkitFullscreenElement)
      );
    };
    document.addEventListener('fullscreenchange', updateFs);
    document.addEventListener('webkitfullscreenchange', updateFs);
    return () => {
      document.removeEventListener('fullscreenchange', updateFs);
      document.removeEventListener('webkitfullscreenchange', updateFs);
    };
  }, [isMobile]);

  const focusActive = Boolean(
    isMobile &&
      session &&
      session.isActive &&
      !session.isReleased &&
      session.expiresAt > Date.now()
  );

  // Manage Focus Mode countdown, beforeunload, visibilitychange, and Realtime while active
  useEffect(() => {
    if (!isMobile || !focusActive) {
      stopFocusCountdown();
      if (typeof window !== 'undefined') {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      }
      return;
    }

    window.addEventListener('beforeunload', handleBeforeUnload);

    const stopCountdown = startFocusCountdown(
      (ms) => {
        setRemainingMs(ms);
      },
      () => {
        setSession(getFocusSession());
        setIsModalOpen(false);
        showCompletionBanner(FOCUS_COMPLETION_MESSAGE);
      }
    );

    const reconcileWithServer = async () => {
      if (!supabaseConfigured) return;
      try {
        const { session: latest } = await fetchLatestPresentationSession();
        if (!latest) return;
        serverSessionRef.current = latest;
        if (latest.status === 'ended') {
          applyRelease('admin', true);
          return;
        }
        if (latest.status === 'active' && latest.expiresAt) {
          const updated = initializeFocusSession({
            serverSession: latest,
            forceMobile: true,
          });
          setSession(updated);
          setRemainingMs(getRemainingTime(updated));
        }
      } catch {
        // Ignore transient network errors
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHiddenRef.current = true;
        return;
      }

      if (document.visibilityState === 'visible') {
        if (!wasHiddenRef.current) return;
        wasHiddenRef.current = false;

        if (!isFocusModeActive()) {
          const current = getFocusSession();
          setSession(current);
          setIsModalOpen(false);
          if (current?.endedReason === 'timer' || current?.endedReason === 'admin') {
            showCompletionBanner(FOCUS_COMPLETION_MESSAGE);
          }
          return;
        }

        if (!modalOpenRef.current) {
          const latestLocal = getFocusSession();
          if (latestLocal && !latestLocal.isReleased && latestLocal.isActive) {
            const nextAttempts = latestLocal.dismissedAttempts + 1;
            const patched = updateFocusSession({
              dismissedAttempts: nextAttempts,
            });
            if (patched) {
              setSession(patched);
              setIsModalOpen(true);
              syncTelemetryToServer(patched, patched.serverSessionId);
            }
          }
        }

        // Reconcile in background so admin early-end releases immediately without blocking return alert
        void reconcileWithServer();
      }
    };

    const onOnline = () => {
      void reconcileWithServer();
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('online', onOnline);

    // Subscribe to Realtime session updates so Admin "Kết thúc buổi thuyết trình" releases phones instantly
    const unsubscribeRealtime = supabaseConfigured
      ? subscribeToPresentationSessions((updatedServer) => {
          serverSessionRef.current = updatedServer;
          if (updatedServer.status === 'ended') {
            applyRelease('admin', true);
            return;
          }
          if (updatedServer.status === 'active') {
            const next = initializeFocusSession({
              serverSession: updatedServer,
              forceMobile: true,
            });
            setSession(next);
            setRemainingMs(getRemainingTime(next));
          }
        })
      : () => undefined;

    // Fallback safety poll in case WebSocket drops on cellular transition
    const fallbackPollId = supabaseConfigured
      ? window.setInterval(() => {
          if (document.visibilityState === 'visible') {
            void reconcileWithServer();
          }
        }, 12000)
      : null;

    return () => {
      stopCountdown();
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('online', onOnline);
      unsubscribeRealtime();
      if (fallbackPollId !== null) {
        window.clearInterval(fallbackPollId);
      }
    };
  }, [
    applyRelease,
    focusActive,
    isMobile,
    showCompletionBanner,
    supabaseConfigured,
    syncTelemetryToServer,
  ]);

  // Also listen for newly started sessions if Focus Mode was previously ended or not active yet
  useEffect(() => {
    if (!isMobile || focusActive || !supabaseConfigured) return;

    const unsubscribe = subscribeToPresentationSessions((updatedServer) => {
      serverSessionRef.current = updatedServer;
      if (updatedServer.status === 'active') {
        const next = initializeFocusSession({
          serverSession: updatedServer,
          forceMobile: true,
        });
        setSession(next);
        setRemainingMs(getRemainingTime(next));
        setCompletionNotice(null);
        if (next && next.isActive && !next.isReleased) {
          syncTelemetryToServer(next, updatedServer.id);
        }
      }
    });

    return () => {
      unsubscribe();
    };
  }, [focusActive, isMobile, supabaseConfigured, syncTelemetryToServer]);

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
      if (completionTimerRef.current !== null) {
        window.clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  if (!isMobile) {
    return null;
  }

  const handleStartJourneyImmersive = async () => {
    const ok = await requestImmersiveMode(document.documentElement);
    if (ok) {
      setIsFullscreenActive(true);
      showHint('Đã mở toàn màn hình tập trung.');
    } else if (!isFullscreenSupported()) {
      showHint('Trình duyệt hiện tại (như iOS Safari) chưa hỗ trợ API toàn màn hình.');
    } else {
      showHint('Không thể bật toàn màn hình trên thiết bị này.');
    }
  };

  const handleContinueJourney = async () => {
    setIsModalOpen(false);
    await requestImmersiveMode(document.documentElement);
  };

  const handleExitFocusMode = () => {
    applyRelease('user', false);
  };

  const formattedClock = formatRemainingTime(remainingMs);
  const currentMessage = getFocusMessage(session?.dismissedAttempts ?? 1);

  return (
    <>
      {/* Compact Non-Blocking Mobile Focus Dock (visible only while active & modal closed) */}
      {focusActive && !isModalOpen && (
        <div
          data-testid="mobile-focus-dock"
          className="fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-md pb-safe pointer-events-none"
        >
          <div className="pointer-events-auto rounded-2xl border border-[#91D5ED]/60 bg-[#0F2A3E]/88 px-3.5 py-2.5 text-white shadow-[0_14px_34px_rgba(12,35,54,0.34),0_0_20px_rgba(145,213,237,0.18)] backdrop-blur-xl transition-all">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#7EE8C7] shadow-[0_0_10px_#7EE8C7] animate-pulse"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 whitespace-nowrap">
                    <span className="text-[11px] font-semibold tracking-wide text-[#B9E5F5] uppercase">
                      Tập trung
                    </span>
                    <span
                      data-testid="focus-dock-timer"
                      className="font-mono-tabular text-xs font-bold text-[#7EE8C7]"
                    >
                      {formattedClock}
                    </span>
                  </div>
                  {!isBarMinimized && (
                    <p className="truncate text-[10px] text-white/75">
                      {isFullscreenActive ? 'Đang toàn màn hình' : 'Chế độ thuyết trình'}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {!isBarMinimized && (
                  <button
                    type="button"
                    data-testid="focus-immersive-btn"
                    onClick={() => void handleStartJourneyImmersive()}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#91D5ED] to-[#D7F4EA] px-3 py-1.5 text-[11px] font-bold text-[#102A3C] shadow-xs active:scale-95 transition-transform"
                  >
                    <Maximize2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Bắt đầu hành trình</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsBarMinimized((v) => !v)}
                  aria-label={isBarMinimized ? 'Mở rộng thanh Focus Mode' : 'Thu gọn thanh Focus Mode'}
                  className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full border border-white/15 bg-white/10 text-white/85 active:scale-95 transition-transform"
                >
                  {isBarMinimized ? (
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {fullscreenHint && (
              <p className="mt-1.5 border-t border-white/10 pt-1.5 text-[11px] leading-snug text-[#DDF3FC]">
                {fullscreenHint}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen iOS-Style Frosted Glass Return Alert Modal (iPhone SE 2 friendly) */}
      {focusActive && isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="focus-alert-title"
          data-testid="mobile-focus-modal"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071826]/78 p-4 backdrop-blur-xl pt-safe pb-safe"
        >
          <div className="animate-modal-in relative w-full max-w-[344px] max-h-[92dvh] overflow-y-auto rounded-[28px] border border-[#91D5ED]/45 bg-[#0D2538]/90 p-5 text-white shadow-[0_24px_64px_rgba(0,0,0,0.55),0_0_36px_rgba(145,213,237,0.22)]">
            {/* Subtle top glass glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-12 left-1/2 h-24 w-48 -translate-x-1/2 rounded-full bg-[#7EE8C7]/20 blur-2xl"
            />

            <div className="relative flex flex-col items-center text-center">
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#91D5ED]/40 bg-[#91D5ED]/15 text-[#91D5ED] shadow-[0_0_20px_rgba(145,213,237,0.25)]">
                <ShieldAlert className="h-6 w-6" aria-hidden="true" />
              </div>

              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#7EE8C7]/35 bg-[#7EE8C7]/12 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#9EF3D8] uppercase">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>Chế độ tập trung thuyết trình</span>
              </span>

              <h2
                id="focus-alert-title"
                className="mt-3.5 text-[18px] leading-snug font-bold tracking-tight text-white"
              >
                {currentMessage}
              </h2>

              {/* Live MM:SS Countdown Pill */}
              <div className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-4 py-2">
                <Timer className="h-4 w-4 text-[#91D5ED]" aria-hidden="true" />
                <span className="text-xs text-white/75">Thời gian còn lại:</span>
                <span
                  data-testid="focus-modal-timer"
                  className="font-mono-tabular text-base font-bold text-[#7EE8C7]"
                >
                  {formattedClock}
                </span>
              </div>

              <p className="mt-2.5 text-xs text-white/65">
                Lần nhắc nhở #{Math.max(1, session?.dismissedAttempts ?? 1)} · Dự án BLUE TRACE
              </p>

              {/* Two Clear Interactive Action Buttons */}
              <div className="mt-5 flex w-full flex-col gap-2.5">
                <button
                  type="button"
                  data-testid="focus-continue-btn"
                  onClick={() => void handleContinueJourney()}
                  className="min-h-[48px] w-full rounded-2xl bg-gradient-to-r from-[#91D5ED] via-[#B9E5F5] to-[#D7F4EA] px-4 py-3 text-sm font-bold text-[#0D2538] shadow-[0_10px_24px_rgba(145,213,237,0.28)] active:scale-[0.98] transition-transform"
                >
                  Tiếp tục hành trình
                </button>

                <button
                  type="button"
                  data-testid="focus-exit-btn"
                  onClick={handleExitFocusMode}
                  className="min-h-[46px] w-full rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white/90 hover:bg-white/15 active:scale-[0.98] transition-all"
                >
                  Thoát chế độ tập trung
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Completion Toast Banner when 10-minute timer completes or Admin ends early */}
      {completionNotice && (
        <div
          role="status"
          data-testid="focus-completion-banner"
          className="fixed bottom-4 left-3 right-3 z-50 mx-auto max-w-md pb-safe"
        >
          <div className="animate-modal-in flex items-center justify-between gap-3 rounded-2xl border border-[#7EE8C7]/55 bg-[#0F2A3E]/94 px-4 py-3 text-white shadow-[0_16px_38px_rgba(10,30,45,0.42)] backdrop-blur-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#7EE8C7]" aria-hidden="true" />
              <p className="text-xs font-medium leading-snug text-white">
                {completionNotice}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCompletionNotice(null)}
              className="min-h-[36px] shrink-0 rounded-full border border-white/20 px-3 py-1 text-[11px] font-semibold text-white/90 active:scale-95"
            >
              Đóng
            </button>
          </div>
        </div>
      )}
    </>
  );
}
