import { useEffect } from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  LayoutDashboard,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  playFinalPartCompleteTinh,
  playSectionCompleteTinh,
  playWaterDrop,
} from '../utils/soundEffects';

interface PartTransitionModalProps {
  isOpen: boolean;
  eyebrow: string;
  title: string;
  message: string;
  nextLabel?: string;
  reviewLabel?: string;
  laterLabel?: string;
  isFinalPart?: boolean;
  onReview: () => void;
  onNext: () => void;
  onLater: () => void;
}

export function PartTransitionModal({
  isOpen,
  eyebrow,
  title,
  message,
  nextLabel = 'TIẾP TỤC HÀNH TRÌNH',
  reviewLabel = 'XEM LẠI NỘI DUNG',
  laterLabel = 'ĐỂ SAU',
  isFinalPart = false,
  onReview,
  onNext,
  onLater,
}: PartTransitionModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    if (isFinalPart) {
      playFinalPartCompleteTinh();
    } else {
      playSectionCompleteTinh();
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playWaterDrop();
        onLater();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFinalPart, onLater]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="part-transition-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#173B52]/45 backdrop-blur-[4px] p-4 sm:p-6"
    >
      <div className="animate-modal-in w-full max-w-md max-h-[88dvh] overflow-y-auto rounded-[28px] border border-white/90 bg-gradient-to-br from-[#F5FBFF] via-white to-[#D7F4EA]/90 p-5 sm:p-7 text-center shadow-[0_24px_64px_-16px_rgba(23,59,82,0.35)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#91D5ED]/60 bg-gradient-to-br from-[#DDF3FC] to-[#D7F4EA] text-[#173B52] shadow-xs">
          {isFinalPart ? (
            <Sparkles className="h-6 w-6 text-[#173B52]" aria-hidden="true" />
          ) : (
            <Compass className="h-6 w-6 text-[#173B52]" aria-hidden="true" />
          )}
        </div>

        <p className="mt-3.5 font-mono-tabular text-[11px] font-semibold tracking-wider text-[#557386] uppercase">
          {eyebrow}
        </p>

        <h2
          id="part-transition-title"
          className="mt-1.5 font-display text-xl font-semibold leading-snug text-[#173B52] sm:text-2xl"
          style={{ textWrap: 'balance' }}
        >
          {title}
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-[#557386]">
          {message}
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              playWaterDrop();
              onNext();
            }}
            className="liquid-glass-cta min-h-[50px] w-full inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-xs sm:text-sm font-bold tracking-wide text-[#173B52] transition-all active:scale-[0.98]"
          >
            {isFinalPart && (
              <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{nextLabel}</span>
            {!isFinalPart && (
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              playWaterDrop();
              onReview();
            }}
            className="min-h-[46px] w-full inline-flex items-center justify-center gap-2 rounded-full border border-[#B9E5F5] bg-white px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#173B52] transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC]"
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{reviewLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playWaterDrop();
              onLater();
            }}
            className="min-h-[44px] w-full inline-flex items-center justify-center gap-1.5 rounded-full border border-transparent bg-transparent px-5 py-2 text-xs font-medium text-[#557386] transition-colors hover:bg-[#DDF3FC]/50 hover:text-[#173B52]"
          >
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{laterLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
