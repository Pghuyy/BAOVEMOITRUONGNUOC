import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Database,
  Lock,
  LogOut,
  Play,
  QrCode,
  Radio,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Square,
  Timer,
  Users,
} from 'lucide-react';
import { getSupabaseEnvStatus } from '../lib/supabase';
import {
  endPresentationSessionInSupabase,
  fetchLatestPresentationSession,
  fetchPresentationParticipants,
  getCurrentAdminSession,
  signInAdmin,
  signOutAdmin,
  startPresentationSessionInSupabase,
  subscribeToPresentationSessions,
  type PresentationParticipantRow,
} from '../services/supabaseService';
import {
  FOCUS_DURATION_MS,
  formatRemainingTime,
  type ServerPresentationSession,
} from '../utils/focusMode';

interface PresentationControlCenterProps {
  onExitToPublic: () => void;
  onOpenMediaAdmin: () => void;
}

const PRESENTATION_SQL_SNIPPET = `-- Chạy Section 6 trong supabase/schema.sql tại Supabase SQL Editor:
-- Tạo bảng public.presentation_sessions, public.presentation_participants,
-- hàm RPC public.sync_focus_participant và bật Supabase Realtime cho presentation_sessions.`;

export function PresentationControlCenter({
  onExitToPublic,
  onOpenMediaAdmin,
}: PresentationControlCenterProps) {
  const envStatus = getSupabaseEnvStatus();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);

  // Login form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Presentation session state
  const [session, setSession] = useState<ServerPresentationSession | null>(null);
  const [participants, setParticipants] = useState<PresentationParticipantRow[]>([]);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [loadingSession, setLoadingSession] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const loadSessionState = useCallback(async () => {
    setLoadingSession(true);
    setErrorMessage(null);
    try {
      const { session: latest, schemaMissing: missing } =
        await fetchLatestPresentationSession();
      setSchemaMissing(missing);
      setSession(latest);

      if (latest && !missing) {
        const rows = await fetchPresentationParticipants(latest.id);
        setParticipants(rows);
      } else {
        setParticipants([]);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Không thể tải trạng thái buổi thuyết trình.'
      );
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    if (!envStatus.configured) {
      setCheckingAuth(false);
      return;
    }

    getCurrentAdminSession()
      .then(({ session: authSession, isAdmin: verified }) => {
        if (!mounted) return;
        setIsAdmin(verified);
        setAdminEmail(authSession?.user?.email ?? null);
        if (verified) {
          void loadSessionState();
        }
      })
      .finally(() => {
        if (mounted) setCheckingAuth(false);
      });

    return () => {
      mounted = false;
    };
  }, [envStatus.configured, loadSessionState]);

  // 1-second wall-clock countdown updater
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Subscribe to Realtime updates & periodic participant telemetry refresh while authenticated as admin
  useEffect(() => {
    if (!envStatus.configured || !isAdmin || schemaMissing) return;

    const unsubscribe = subscribeToPresentationSessions(
      (updated) => {
        setSession(updated);
        void fetchPresentationParticipants(updated.id).then(setParticipants);
      },
      (connected) => setRealtimeConnected(connected)
    );

    const pollId = window.setInterval(() => {
      void loadSessionState();
    }, 5000);

    return () => {
      unsubscribe();
      window.clearInterval(pollId);
    };
  }, [envStatus.configured, isAdmin, loadSessionState, schemaMissing]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInAdmin(emailInput, passwordInput);
      const { session: authSession, isAdmin: verified } =
        await getCurrentAdminSession();
      setIsAdmin(verified);
      setAdminEmail(authSession?.user?.email ?? null);
      setPasswordInput('');
      if (verified) {
        await loadSessionState();
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Đăng nhập không thành công.'
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setIsAdmin(false);
    setAdminEmail(null);
    setSession(null);
    setParticipants([]);
  };

  const handleStartSession = async () => {
    setMutating(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const created = await startPresentationSessionInSupabase(
        FOCUS_DURATION_MS,
        'Thuyết trình BLUE TRACE – TP. Quảng Ninh'
      );
      setSession(created);
      setParticipants([]);
      setStatusMessage(
        'Đã phát động phiên thuyết trình 10 phút. Các điện thoại quét QR sẽ tự đồng bộ thời gian thực.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể bắt đầu phiên thuyết trình.'
      );
    } finally {
      setMutating(false);
    }
  };

  const handleConfirmEndSession = async () => {
    if (!session) return;
    setMutating(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const ended = await endPresentationSessionInSupabase(session.id);
      setSession(ended);
      setConfirmEndOpen(false);
      setStatusMessage(
        'Đã gửi lệnh kết thúc buổi thuyết trình qua Supabase Realtime. Toàn bộ điện thoại đang tham gia sẽ thoát Focus Mode ngay lập tức.'
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Không thể kết thúc buổi thuyết trình.'
      );
    } finally {
      setMutating(false);
    }
  };

  const publicQrUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const copyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(publicQrUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const copySqlHint = async () => {
    try {
      await navigator.clipboard.writeText(PRESENTATION_SQL_SNIPPET);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const expiresMs = session?.expiresAt ? Date.parse(session.expiresAt) : 0;
  const remainingMs =
    session?.status === 'active' && expiresMs > nowMs
      ? expiresMs - nowMs
      : 0;
  const isSessionCurrentlyActive =
    session?.status === 'active' && remainingMs > 0;

  const activeDeviceCount =
    participants.length > 0
      ? participants.filter((p) => !p.isReleased).length
      : (session?.participantCount ?? 0);

  const totalInterruptions =
    participants.length > 0
      ? participants.reduce((acc, p) => acc + p.dismissedAttempts, 0)
      : (session?.interruptionCount ?? 0);

  const iosCount = participants.filter((p) => p.platform === 'ios').length;
  const androidCount = participants.filter((p) => p.platform === 'android').length;

  return (
    <div className="min-h-[100dvh] bg-[#F5FBFF] px-4 py-6 text-[#173B52] sm:px-6 sm:py-10 pb-safe">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#B9E5F5] pb-4">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#557386] uppercase">
              BLUE TRACE · Chế độ Admin – Quyền điều khiển web
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-[#173B52] sm:text-3xl">
              Điều khiển Phiên Tập Trung Thuyết Trình
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#B9E5F5] bg-white px-4 py-2 text-xs font-medium text-[#173B52] hover:bg-[#DDF3FC]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Đăng xuất</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExitToPublic}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full bg-[#DDF3FC] px-4 py-2 text-xs font-semibold text-[#173B52] hover:bg-[#B9E5F5]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Website công khai</span>
            </button>
          </div>
        </header>

        {/* Unified Admin Capability Tabs */}
        <nav
          aria-label="Phân khu quyền Admin"
          className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#B9E5F5] bg-white p-1.5 shadow-2xs"
        >
          <button
            type="button"
            onClick={onOpenMediaAdmin}
            className="min-h-[40px] rounded-xl px-4 py-2 text-xs font-semibold text-[#557386] hover:bg-[#F5FBFF] hover:text-[#173B52]"
          >
            1. Quản lý Ảnh &amp; Video công khai
          </button>
          <button
            type="button"
            aria-current="page"
            className="min-h-[40px] rounded-xl bg-[#DDF3FC] px-4 py-2 text-xs font-bold text-[#173B52]"
          >
            2. Điều khiển Buổi Thuyết Trình (Focus Mode)
          </button>
        </nav>

        {/* Case 1: Supabase env vars missing */}
        {!envStatus.configured ? (
          <section className="rounded-3xl border border-[#B9E5F5] bg-white p-6 sm:p-8 space-y-5 shadow-xs">
            <div className="flex items-start gap-3">
              <ShieldCheck
                className="mt-0.5 h-6 w-6 shrink-0 text-[#173B52]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-display text-xl font-semibold text-[#173B52]">
                  Cần kết nối Supabase để bật điều khiển từ xa qua Realtime
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-[#557386]">
                  Trên điện thoại quét QR, chế độ tập trung 10 phút vẫn tự động chạy độc lập. Để nút{' '}
                  <strong>Kết thúc buổi thuyết trình</strong> có thể giải phóng tất cả điện thoại ngay lập tức mà không dùng cơ chế bảo mật giả, vui lòng cấu hình Supabase Auth, RLS và chạy Section 6 trong{' '}
                  <code className="font-mono-tabular">supabase/schema.sql</code>.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] p-4 text-xs sm:text-sm space-y-1.5">
              <p className="font-semibold">Trạng thái biến môi trường:</p>
              <p>VITE_SUPABASE_URL: {envStatus.urlPresent ? 'Đã thiết lập' : 'Chưa thiết lập'}</p>
              <p>VITE_SUPABASE_ANON_KEY: {envStatus.anonKeyPresent ? 'Đã thiết lập' : 'Chưa thiết lập'}</p>
              <p className="pt-1 text-[#557386]">
                Bảo mật: Tuyệt đối không đưa <code className="font-mono-tabular">service_role</code> key vào frontend. Quyền kết thúc phiên được kiểm soát bởi RLS <code className="font-mono-tabular">is_blue_trace_admin()</code>.
              </p>
            </div>

            <div className="rounded-2xl border border-[#B9E5F5] bg-[#102A3C] p-4 text-xs text-[#DDF3FC]">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
                <span className="font-semibold">Migration SQL cần chạy trong Supabase SQL Editor</span>
                <button
                  type="button"
                  onClick={() => void copySqlHint()}
                  className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-white/25"
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>{copiedSql ? 'Đã sao chép' : 'Sao chép ghi chú'}</span>
                </button>
              </div>
              <pre className="mt-2 whitespace-pre-wrap font-mono-tabular leading-relaxed">
                {PRESENTATION_SQL_SNIPPET}
              </pre>
            </div>
          </section>
        ) : checkingAuth ? (
          <div className="rounded-3xl border border-[#B9E5F5] bg-white p-10 text-center text-sm text-[#557386]">
            Đang xác thực quyền quản trị từ Supabase Auth...
          </div>
        ) : !isAdmin ? (
          /* Case 2: Real Supabase Auth Login */
          <form
            onSubmit={(e) => void handleLogin(e)}
            className="mx-auto max-w-md rounded-3xl border border-[#B9E5F5] bg-white p-6 sm:p-8 shadow-xs space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-[#173B52]" aria-hidden="true" />
              <h2 className="font-display text-xl font-semibold text-[#173B52]">
                Đăng nhập Người Thuyết Trình (Admin)
              </h2>
            </div>

            <p className="text-xs leading-relaxed text-[#557386]">
              Chỉ tài khoản quản trị đã xác thực qua Supabase Auth và thuộc bảng{' '}
              <code className="font-mono-tabular">public.admin_users</code> mới có quyền bắt đầu hoặc kết thúc buổi thuyết trình.
            </p>

            {authError && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
              >
                {authError}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="presentation-admin-email"
                  className="block text-xs font-semibold text-[#173B52]"
                >
                  Email quản trị viên
                </label>
                <input
                  id="presentation-admin-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="nhom5to3@example.com"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#B9E5F5] bg-[#F5FBFF] px-3.5 py-2 text-sm text-[#173B52] focus:border-[#173B52] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="presentation-admin-password"
                  className="block text-xs font-semibold text-[#173B52]"
                >
                  Mật khẩu
                </label>
                <input
                  id="presentation-admin-password"
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#B9E5F5] bg-[#F5FBFF] px-3.5 py-2 text-sm text-[#173B52] focus:border-[#173B52] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="liquid-glass-cta min-h-[48px] w-full rounded-full text-sm font-semibold text-[#173B52] disabled:opacity-50"
            >
              {authLoading ? 'Đang xác thực...' : 'Đăng nhập Control Center'}
            </button>
          </form>
        ) : (
          /* Case 3: Authenticated Admin Control Center */
          <div className="space-y-6">
            {/* Admin & Realtime Status Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#D7F4EA] px-4 py-3 text-xs font-medium text-[#173B52]">
              <span>Quản trị viên: {adminEmail}</span>
              <div className="flex items-center gap-2">
                <Radio
                  className={`h-4 w-4 ${
                    realtimeConnected ? 'text-[#125C45]' : 'text-[#557386]'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {realtimeConnected
                    ? 'Supabase Realtime đang kết nối'
                    : 'Đang đồng bộ kênh Realtime'}
                </span>
              </div>
            </div>

            {schemaMissing && (
              <div className="rounded-3xl border border-amber-300 bg-amber-50 p-5 text-amber-950 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Database className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>Chưa tìm thấy bảng presentation_sessions trong Supabase</span>
                </div>
                <p className="text-xs leading-relaxed">
                  Vui lòng mở <strong>Supabase SQL Editor</strong> và chạy đầy đủ Section 6 trong file{' '}
                  <code className="font-mono-tabular">supabase/schema.sql</code> để kích hoạt đồng bộ phiên thuyết trình theo thời gian thực.
                </p>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
              >
                {errorMessage}
              </div>
            )}

            {statusMessage && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-2xl border border-[#91D5ED] bg-[#DDF3FC] px-4 py-3 text-xs font-medium text-[#173B52]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{statusMessage}</span>
              </div>
            )}

            {/* Main Presentation Session Card */}
            <section className="rounded-3xl border border-[#B9E5F5] bg-white p-6 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      isSessionCurrentlyActive
                        ? 'bg-[#D7F4EA] text-[#125C45]'
                        : session?.status === 'ended'
                        ? 'bg-[#DDF3FC] text-[#173B52]'
                        : 'bg-slate-100 text-[#557386]'
                    }`}
                  >
                    <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {isSessionCurrentlyActive
                        ? 'PHIÊN ĐANG HOẠT ĐỘNG'
                        : session?.status === 'ended'
                        ? 'PHIÊN ĐÃ KẾT THÚC'
                        : 'CHƯA BẮT ĐẦU PHIÊN'}
                    </span>
                  </span>

                  <h2 className="mt-3 font-display text-xl font-semibold text-[#173B52] sm:text-2xl">
                    {session?.title || 'Thuyết trình BLUE TRACE – TP. Quảng Ninh'}
                  </h2>
                  <p className="mt-1 text-xs text-[#557386]">
                    {isSessionCurrentlyActive
                      ? 'Điện thoại mở website qua QR đang trong Focus Mode 10 phút. Bấm Kết thúc buổi thuyết trình bất kỳ lúc nào để giải phóng toàn bộ thiết bị ngay lập tức.'
                      : 'Bắt đầu phiên mới khi lên thuyết trình hoặc khi muốn đồng bộ mốc 10 phút cho toàn bộ điện thoại trong hội trường.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={loadingSession}
                  onClick={() => void loadSessionState()}
                  className="min-h-[42px] inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-[#F5FBFF] px-3.5 py-2 text-xs font-semibold text-[#173B52] hover:bg-[#DDF3FC] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loadingSession ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Làm mới</span>
                </button>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#557386]">
                    <Timer className="h-4 w-4 text-[#173B52]" aria-hidden="true" />
                    <span>Đồng hồ đếm ngược</span>
                  </div>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold text-[#173B52]">
                    {formatRemainingTime(remainingMs)}
                  </p>
                  <p className="mt-1 text-[11px] text-[#557386]">
                    Thời lượng chuẩn: 10:00
                  </p>
                </div>

                <div className="rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#557386]">
                    <Users className="h-4 w-4 text-[#173B52]" aria-hidden="true" />
                    <span>Thiết bị đang tập trung</span>
                  </div>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold text-[#173B52]">
                    {activeDeviceCount}
                  </p>
                  <p className="mt-1 text-[11px] text-[#557386]">
                    iPhone/iOS: {iosCount} · Android: {androidCount}
                  </p>
                </div>

                <div className="rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#557386]">
                    <Smartphone className="h-4 w-4 text-[#173B52]" aria-hidden="true" />
                    <span>Lượt chuyển ứng dụng</span>
                  </div>
                  <p className="mt-2 font-mono-tabular text-3xl font-bold text-[#173B52]">
                    {totalInterruptions}
                  </p>
                  <p className="mt-1 text-[11px] text-[#557386]">
                    Tổng số lần người xem rời tab và quay lại
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={mutating || schemaMissing}
                  onClick={() => void handleStartSession()}
                  className="liquid-glass-cta min-h-[48px] inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-[#173B52] disabled:opacity-50"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>
                    {isSessionCurrentlyActive
                      ? 'Khởi động lại phiên 10 phút'
                      : 'BẮT ĐẦU PHIÊN 10 PHÚT'}
                  </span>
                </button>

                {isSessionCurrentlyActive && (
                  <button
                    type="button"
                    disabled={mutating || schemaMissing}
                    onClick={() => setConfirmEndOpen(true)}
                    className="min-h-[48px] inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-xs hover:bg-rose-700 disabled:opacity-50"
                  >
                    <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>KẾT THÚC BUỔI THUYẾT TRÌNH</span>
                  </button>
                )}
              </div>

              {/* Public QR Target URL Helper */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] px-4 py-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <QrCode className="h-4 w-4 shrink-0 text-[#173B52]" aria-hidden="true" />
                  <span className="font-semibold text-[#173B52]">Link tạo QR cho khán giả:</span>
                  <code className="truncate font-mono-tabular text-[#557386]">
                    {publicQrUrl}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => void copyShareUrl()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#173B52] hover:bg-[#DDF3FC]"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copiedUrl ? 'Đã sao chép' : 'Sao chép URL'}</span>
                </button>
              </div>
            </section>

            {/* Anonymous Device Telemetry List */}
            <section className="rounded-3xl border border-[#B9E5F5] bg-white p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-[#173B52]">
                  Danh sách Thiết bị Tham Gia ({participants.length})
                </h3>
                <span className="text-xs text-[#557386]">
                  Tự cập nhật mỗi 5 giây & Realtime
                </span>
              </div>

              {participants.length === 0 ? (
                <p className="rounded-2xl bg-[#F5FBFF] p-5 text-center text-xs text-[#557386]">
                  Chưa ghi nhận thiết bị di động nào báo danh trong phiên hiện tại.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#B9E5F5] text-[#557386]">
                        <th className="py-2.5 pr-4 font-semibold">Mã thiết bị</th>
                        <th className="py-2.5 pr-4 font-semibold">Nền tảng</th>
                        <th className="py-2.5 pr-4 font-semibold">Lần rời tab</th>
                        <th className="py-2.5 pr-4 font-semibold">Trạng thái</th>
                        <th className="py-2.5 font-semibold">Hoạt động cuối</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDF3FC]">
                      {participants.map((row) => (
                        <tr key={row.id}>
                          <td className="py-2.5 pr-4 font-mono-tabular text-[#173B52]">
                            {row.deviceToken.slice(0, 10)}…
                          </td>
                          <td className="py-2.5 pr-4">
                            {row.platform === 'ios'
                              ? 'iPhone / iOS'
                              : row.platform === 'android'
                              ? 'Android'
                              : 'Mobile'}
                          </td>
                          <td className="py-2.5 pr-4 font-mono-tabular font-semibold">
                            {row.dismissedAttempts}
                          </td>
                          <td className="py-2.5 pr-4">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                row.isReleased
                                  ? 'bg-slate-100 text-[#557386]'
                                  : 'bg-[#D7F4EA] text-[#125C45]'
                              }`}
                            >
                              {row.isReleased ? 'Đã thoát Focus' : 'Đang tập trung'}
                            </span>
                          </td>
                          <td className="py-2.5 font-mono-tabular text-[#557386]">
                            {new Date(row.lastSeenAt).toLocaleTimeString('vi-VN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      {/* Confirmation Modal for Ending Session Early */}
      {confirmEndOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-end-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B2335]/65 p-4 backdrop-blur-sm"
        >
          <div className="animate-modal-in w-full max-w-md rounded-3xl border border-[#B9E5F5] bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3
                  id="confirm-end-title"
                  className="font-display text-lg font-semibold text-[#173B52]"
                >
                  Xác nhận kết thúc buổi thuyết trình?
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#557386]">
                  Thao tác này sẽ cập nhật trạng thái phiên thành <strong>ended</strong> trên Supabase. Tất cả điện thoại đang mở trang web sẽ tự động giải phóng Focus Mode qua Realtime mà không cần tải lại trang.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={mutating}
                onClick={() => setConfirmEndOpen(false)}
                className="min-h-[44px] rounded-full border border-[#B9E5F5] bg-white px-4 py-2 text-xs font-semibold text-[#173B52] hover:bg-[#F5FBFF]"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                disabled={mutating}
                onClick={() => void handleConfirmEndSession()}
                className="min-h-[44px] rounded-full bg-rose-600 px-5 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                {mutating ? 'Đang gửi tín hiệu...' : 'Xác nhận kết thúc ngay'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
