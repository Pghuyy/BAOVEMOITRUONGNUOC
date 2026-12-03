import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  Bird,
  Check,
  ChevronDown,
  Loader2,
  Music2,
  RotateCw,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import {
  AMBIENT_MODE_OPTIONS,
  type AmbientSoundMode,
  type AudioStatusSnapshot,
  disableAudio,
  enableAndStartAudio,
  getAudioStatusSnapshot,
  playTestTinh,
  prewarmAudioEngine,
  setAmbientSoundMode,
  subscribeAudioPreferences,
} from '../utils/soundEffects';

interface AmbientSoundControlProps {
  compactOnMobile?: boolean;
}

function ModeIcon({
  mode,
  isPlaying,
}: {
  mode: AmbientSoundMode;
  isPlaying: boolean;
}) {
  if (!isPlaying || mode === 'off') {
    return <VolumeX className="h-4 w-4 shrink-0 text-[#557386]" aria-hidden="true" />;
  }
  if (mode === 'water') {
    return <Waves className="h-4 w-4 shrink-0 text-[#173B52]" aria-hidden="true" />;
  }
  if (mode === 'birds') {
    return <Bird className="h-4 w-4 shrink-0 text-[#173B52]" aria-hidden="true" />;
  }
  return <Music2 className="h-4 w-4 shrink-0 text-[#173B52]" aria-hidden="true" />;
}

export function AmbientSoundControl({
  compactOnMobile = false,
}: AmbientSoundControlProps) {
  const [open, setOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<AudioStatusSnapshot>(() =>
    getAudioStatusSnapshot()
  );
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    prewarmAudioEngine();
    setSnapshot(getAudioStatusSnapshot());
    return subscribeAudioPreferences(() => {
      const next = getAudioStatusSnapshot();
      setSnapshot(next);
      if (next.status === 'error') {
        setOpen(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const { status, mode, errorMessage } = snapshot;

  const buttonLabel =
    status === 'starting'
      ? 'Đang mở âm thanh...'
      : status === 'playing'
        ? 'Âm thanh đang bật'
        : snapshot.soundEnabled && mode !== 'off'
          ? 'Chạm bật âm thanh'
          : 'Bật âm thanh';

  const handlePrimaryClick = () => {
    if (status === 'starting') return;

    if (status === 'playing') {
      setOpen((prev) => !prev);
      return;
    }

    // State is 'off' or 'error': synchronize gesture unlock immediately on tap
    void enableAndStartAudio().then((ok) => {
      if (!ok) {
        setOpen(true);
      }
    });
  };

  const handleSelectMode = (nextMode: AmbientSoundMode) => {
    if (nextMode === 'off') {
      disableAudio();
      setOpen(false);
      return;
    }
    setAmbientSoundMode(nextMode);
    setOpen(false);
  };

  const pillColor =
    status === 'playing'
      ? 'border-[#86D9BE] bg-[#D7F4EA]/90 text-[#125C45] hover:bg-[#D7F4EA]'
      : status === 'error'
        ? 'border-[#F0B2A1] bg-[#FDEEE9] text-[#7F2F1D] hover:bg-[#FDEEE9]'
        : 'border-[#B9E5F5] bg-white/95 text-[#173B52] hover:border-[#91D5ED] hover:bg-[#DDF3FC]';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        data-testid="ambient-audio-button"
        data-audio-status={status}
        disabled={status === 'starting'}
        onClick={handlePrimaryClick}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={buttonLabel}
        title={buttonLabel}
        className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52] ${
          compactOnMobile
            ? 'px-2.5 text-[11px] sm:px-3.5 sm:text-xs max-w-[162px] sm:max-w-none'
            : 'px-3.5 text-xs'
        } ${pillColor}`}
      >
        {status === 'starting' ? (
          <Loader2
            className="h-3.5 w-3.5 shrink-0 animate-spin text-[#173B52]"
            aria-hidden="true"
          />
        ) : status === 'error' ? (
          <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#7F2F1D]" aria-hidden="true" />
        ) : status === 'playing' ? (
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#125C45]" aria-hidden="true" />
        ) : (
          <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#557386]" aria-hidden="true" />
        )}
        <span className="truncate">{buttonLabel}</span>
        {status === 'playing' && (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-75" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Điều khiển âm thanh thiên nhiên Quảng Ninh"
          className="animate-modal-in absolute right-0 top-full z-50 mt-2 w-76 max-w-[calc(100vw-24px)] rounded-3xl border border-[#B9E5F5] bg-white p-2.5 shadow-[0_20px_48px_-12px_rgba(23,59,82,0.28)]"
        >
          <div className="flex items-center justify-between border-b border-[#B9E5F5]/80 px-2.5 py-2">
            <div>
              <p className="text-[11px] font-semibold tracking-wide text-[#557386] uppercase">
                Âm thanh Quảng Ninh
              </p>
              <p className="text-[11px] font-medium text-[#173B52]">
                {status === 'playing'
                  ? 'Âm thanh đang bật'
                  : status === 'starting'
                    ? 'Đang khởi động âm thanh...'
                    : 'Chưa phát âm thanh'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => playTestTinh()}
              className="min-h-[36px] inline-flex items-center gap-1 rounded-full border border-[#B9E5F5] bg-[#F5FBFF] px-3 py-1 text-[11px] font-semibold text-[#173B52] hover:bg-[#DDF3FC]"
            >
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Thử “tinh”</span>
            </button>
          </div>

          {status === 'error' && errorMessage && (
            <div
              role="alert"
              className="mt-2 rounded-2xl border border-[#F0B2A1] bg-[#FDEEE9] p-3 text-xs text-[#7F2F1D]"
            >
              <p className="leading-snug">{errorMessage}</p>
              <button
                type="button"
                onClick={() => void enableAndStartAudio()}
                className="mt-2 min-h-[38px] inline-flex items-center gap-1.5 rounded-full border border-[#F0B2A1] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7F2F1D] hover:bg-[#FFF8F6]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            </div>
          )}

          <div className="mt-1.5 space-y-1">
            {AMBIENT_MODE_OPTIONS.map((option) => {
              const isSelected =
                option.id === 'off'
                  ? status !== 'playing' || mode === 'off'
                  : status === 'playing' && mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectMode(option.id)}
                  className={`w-full flex items-start gap-2.5 rounded-2xl px-3 py-2.5 text-left transition-colors ${
                    isSelected
                      ? 'bg-[#DDF3FC] text-[#173B52]'
                      : 'text-[#173B52] hover:bg-[#F5FBFF]'
                  }`}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#B9E5F5] bg-white">
                    <ModeIcon
                      mode={option.id}
                      isPlaying={option.id !== 'off'}
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-[#173B52]">
                      {option.label}
                    </span>
                    <span className="block text-[11px] leading-snug text-[#557386]">
                      {option.description}
                    </span>
                  </span>
                  {isSelected && (
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#125C45]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <p className="mt-1.5 border-t border-[#DDF3FC] px-2.5 pt-2 text-[10px] leading-snug text-[#557386]">
            Mẹo trên điện thoại: hãy tăng âm lượng phương tiện (Media) để nghe rõ tiếng suối chảy, chim hót và hiệu ứng “tinh”.
          </p>
        </div>
      )}
    </div>
  );
}
