import assert from 'node:assert/strict';
import { afterEach, beforeEach, describe, it } from 'node:test';
import {
  clearFocusSessionForTests,
  FOCUS_DURATION_MS,
  FOCUS_MESSAGE_INTERVAL,
  FOCUS_MESSAGES,
  FOCUS_SESSION_KEY,
  formatRemainingTime,
  getFocusMessage,
  getFocusSession,
  getRemainingTime,
  initializeFocusSession,
  isFocusModeActive,
  isMobileDevice,
  releaseFocusMode,
  updateFocusSession,
} from './focusMode.ts';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('Mobile Presentation Focus Mode utilities', () => {
  beforeEach(() => {
    const storage = createMemoryStorage();
    (globalThis as unknown as { window?: unknown }).window = {
      localStorage: storage,
      removeEventListener: () => undefined,
      clearInterval: () => undefined,
    };
    clearFocusSessionForTests();
  });

  afterEach(() => {
    clearFocusSessionForTests();
    delete (globalThis as unknown as { window?: unknown }).window;
  });

  it('defines exact specification constants', () => {
    assert.equal(FOCUS_DURATION_MS, 10 * 60 * 1000);
    assert.equal(FOCUS_SESSION_KEY, 'presentation_focus_session_v1');
    assert.equal(FOCUS_MESSAGE_INTERVAL, 3);
    assert.equal(FOCUS_MESSAGES.length, 5);
    assert.equal(
      FOCUS_MESSAGES[0],
      'PHÙNG HUY KHÔNG CHO BẠN THOÁT KHỎI TRANG WEB NÀY. VUI LÒNG TẬP TRUNG 😈'
    );
  });

  it('detects mobile phones strictly and rejects touchscreen laptops & desktop browsers', () => {
    // Authentic iPhone iOS Safari
    assert.equal(
      isMobileDevice({
        userAgent:
          'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1',
        platform: 'iPhone',
        maxTouchPoints: 5,
        hasCoarsePointer: true,
        hasNoHover: true,
        shortestScreenSide: 375,
      }),
      true
    );

    // Authentic Android Chrome mobile
    assert.equal(
      isMobileDevice({
        userAgent:
          'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
        platform: 'Linux armv8l',
        maxTouchPoints: 5,
        userAgentDataMobile: true,
        hasCoarsePointer: true,
        hasNoHover: true,
        shortestScreenSide: 412,
      }),
      true
    );

    // Windows 11 touchscreen laptop (even if resized narrow!) -> MUST be false
    assert.equal(
      isMobileDevice({
        userAgent:
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        platform: 'Win32',
        maxTouchPoints: 10,
        userAgentDataMobile: false,
        hasCoarsePointer: true,
        hasNoHover: false,
        shortestScreenSide: 375,
      }),
      false
    );

    // MacBook desktop browser -> MUST be false
    assert.equal(
      isMobileDevice({
        userAgent:
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
        platform: 'MacIntel',
        maxTouchPoints: 0,
        shortestScreenSide: 900,
      }),
      false
    );
  });

  it('starts a 10-minute session on first load and preserves countdown across reloads', () => {
    const t0 = 1_700_000_000_000;
    const initial = initializeFocusSession({ nowMs: t0, forceMobile: true });
    assert.ok(initial);
    assert.equal(initial.startedAt, t0);
    assert.equal(initial.expiresAt, t0 + FOCUS_DURATION_MS);
    assert.equal(initial.isActive, true);
    assert.equal(initial.isReleased, false);

    // Simulate reload 90 seconds later -> must NOT reset startedAt or expiresAt
    const tReload = t0 + 90_000;
    const restored = initializeFocusSession({ nowMs: tReload, forceMobile: true });
    assert.ok(restored);
    assert.equal(restored.startedAt, t0);
    assert.equal(restored.expiresAt, t0 + FOCUS_DURATION_MS);

    const remaining = getRemainingTime(restored, tReload);
    assert.equal(remaining, FOCUS_DURATION_MS - 90_000);
    assert.equal(formatRemainingTime(remaining), '08:30');
    assert.equal(isFocusModeActive(tReload), true);
  });

  it('auto-expires cleanly after 10 minutes and stays released on reload', () => {
    const t0 = 1_700_000_000_000;
    initializeFocusSession({ nowMs: t0, forceMobile: true });

    const tExpired = t0 + FOCUS_DURATION_MS + 5_000;
    assert.equal(isFocusModeActive(tExpired), false);

    const afterReload = initializeFocusSession({
      nowMs: tExpired,
      forceMobile: true,
    });
    assert.ok(afterReload);
    assert.equal(afterReload.isActive, false);
    assert.equal(afterReload.isReleased, true);
    assert.equal(getRemainingTime(afterReload, tExpired), 0);
    assert.equal(formatRemainingTime(0), '00:00');
  });

  it('releases cleanly via user exit and does not reactivate on reload', () => {
    const t0 = 1_700_000_000_000;
    initializeFocusSession({ nowMs: t0, forceMobile: true });
    updateFocusSession({ dismissedAttempts: 2 });

    const released = releaseFocusMode('user');
    assert.ok(released);
    assert.equal(released.isActive, false);
    assert.equal(released.isReleased, true);
    assert.equal(isFocusModeActive(t0 + 10_000), false);

    const reloaded = initializeFocusSession({
      nowMs: t0 + 20_000,
      forceMobile: true,
    });
    assert.ok(reloaded);
    assert.equal(reloaded.isActive, false);
    assert.equal(reloaded.isReleased, true);
  });

  it('respects authoritative ended server presentation session and blocks reactivation', () => {
    const t0 = 1_700_000_000_000;
    initializeFocusSession({
      nowMs: t0,
      forceMobile: true,
      serverSession: {
        id: 'session-1',
        title: 'Thuyết trình BLUE TRACE',
        status: 'active',
        durationMs: FOCUS_DURATION_MS,
        startedAt: new Date(t0).toISOString(),
        expiresAt: new Date(t0 + FOCUS_DURATION_MS).toISOString(),
        endedAt: null,
        participantCount: 1,
        interruptionCount: 0,
        updatedAt: new Date(t0).toISOString(),
      },
    });

    assert.equal(isFocusModeActive(t0 + 1000), true);

    // Admin ends session early at t0 + 5 minutes
    const tEnded = t0 + 5 * 60 * 1000;
    const endedLocal = initializeFocusSession({
      nowMs: tEnded + 5000,
      forceMobile: true,
      serverSession: {
        id: 'session-1',
        title: 'Thuyết trình BLUE TRACE',
        status: 'ended',
        durationMs: FOCUS_DURATION_MS,
        startedAt: new Date(t0).toISOString(),
        expiresAt: new Date(t0 + FOCUS_DURATION_MS).toISOString(),
        endedAt: new Date(tEnded).toISOString(),
        participantCount: 1,
        interruptionCount: 0,
        updatedAt: new Date(tEnded).toISOString(),
      },
    });

    assert.ok(endedLocal);
    assert.equal(endedLocal.isActive, false);
    assert.equal(endedLocal.isReleased, true);
    assert.equal(endedLocal.endedReason, 'admin');
    assert.equal(getFocusSession()?.isReleased, true);
  });

  it('rotates focus messages dynamically according to return attempt count', () => {
    assert.equal(getFocusMessage(0), FOCUS_MESSAGES[0]);
    assert.equal(getFocusMessage(1), FOCUS_MESSAGES[0]);
    assert.equal(getFocusMessage(2), FOCUS_MESSAGES[1]);
    assert.equal(getFocusMessage(3), FOCUS_MESSAGES[2]);
    assert.equal(getFocusMessage(5), FOCUS_MESSAGES[4]);
    assert.equal(getFocusMessage(6), FOCUS_MESSAGES[0]);
  });
});
