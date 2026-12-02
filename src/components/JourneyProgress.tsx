import { useEffect, useRef, useState } from 'react';
import { BookOpen, Check, ChevronDown, Lock, RotateCcw } from 'lucide-react';
import type { JourneyStage, JourneyState } from '../types/journey';
import {
  canAccessStage,
  getJourneyProgressStats,
  STAGE_LABELS,
  STAGE_ORDER,
} from '../utils/journeyState';
import { playWaterDrop } from '../utils/soundEffects';
import { AmbientSoundControl } from './AmbientSoundControl';

interface JourneyProgressProps {
  state: JourneyState;
  isLibraryOpen?: boolean;
  onSelectStage: (stage: JourneyStage) => void;
  onOpenLibrary?: () => void;
  onRestartJourney?: () => void;
}

export function JourneyProgress({
  state,
  isLibraryOpen = false,
  onSelectStage,
  onOpenLibrary,
  onRestartJourney,
}: JourneyProgressProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setDrawerOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [drawerOpen]);

  if (state.currentStage === 'intro' && !isLibraryOpen) {
    return null;
  }

  const currentInfo = STAGE_LABELS[state.currentStage];
  const progress = getJourneyProgressStats(state);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#B9E5F5] bg-[#F5FBFF]/92 backdrop-blur-md pt-safe">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-5">
        {/* Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            playWaterDrop();
            onSelectStage('intro');
          }}
          className="font-display text-sm sm:text-base font-semibold tracking-tight text-[#173B52] transition-colors hover:text-[#237B9E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52] whitespace-nowrap shrink-0 min-h-[44px] flex items-center"
        >
          BLUE TRACE
        </button>

        {/* Desktop 8-stage Stepper */}
        <nav
          aria-label="Tiến trình hành trình 8 chặng"
          className="hidden lg:flex items-center gap-1"
        >
          {STAGE_ORDER.map((stage) => {
            const info = STAGE_LABELS[stage];
            const isCurrent = !isLibraryOpen && state.currentStage === stage;
            const isCompleted = state.completedStages.includes(stage);
            const accessible = canAccessStage(stage, state);

            return (
              <button
                key={stage}
                type="button"
                disabled={!accessible}
                onClick={() => {
                  if (accessible) {
                    playWaterDrop();
                    onSelectStage(stage);
                  }
                }}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${info.title}${!accessible ? ' (Chưa mở khóa)' : isCompleted ? ' (Đã hoàn thành)' : ''}`}
                className={`min-h-[38px] px-2.5 flex items-center gap-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52] ${
                  isCurrent
                    ? 'bg-[#91D5ED] text-[#173B52] font-semibold shadow-xs'
                    : accessible
                      ? isCompleted
                        ? 'bg-[#D7F4EA]/75 text-[#125C45] hover:bg-[#D7F4EA]'
                        : 'text-[#557386] hover:bg-[#DDF3FC]/70 hover:text-[#173B52]'
                      : 'text-[#557386]/45 cursor-not-allowed'
                }`}
              >
                {isCompleted ? (
                  <Check className="h-3 w-3 shrink-0 text-[#125C45]" aria-hidden="true" />
                ) : !accessible ? (
                  <Lock className="h-3 w-3 shrink-0 opacity-65" aria-hidden="true" />
                ) : null}
                <span className="font-mono-tabular">{info.code}</span>
                <span className="hidden xl:inline">{info.short}</span>
              </button>
            );
          })}
        </nav>

        {/* Mobile/Tablet Stage Dropdown + Desktop Summary Trigger */}
        <div ref={drawerRef} className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            data-testid="stage-drawer-toggle"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label={`Chọn chặng hành trình (${currentInfo.code}/08)`}
            className="lg:hidden min-h-[44px] inline-flex items-center gap-1 rounded-full border border-[#B9E5F5] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#173B52] transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC] whitespace-nowrap"
          >
            <span className="font-mono-tabular">
              {currentInfo.code}/08
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#557386]" aria-hidden="true" />
          </button>

          {/* Single Unified Audio Engine Button */}
          <AmbientSoundControl compactOnMobile />

          {state.currentStage === 'dashboard' && onRestartJourney && (
            <button
              type="button"
              onClick={() => {
                playWaterDrop();
                onRestartJourney();
              }}
              aria-label="Làm lại hành trình"
              title="Làm lại hành trình"
              className="hidden sm:inline-flex min-h-[44px] px-3 py-2 items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-white text-xs font-medium text-[#173B52] transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 text-[#173B52]" aria-hidden="true" />
              <span className="hidden md:inline">Làm lại</span>
            </button>
          )}

          {drawerOpen && (
            <div
              role="region"
              aria-label="Danh sách 8 chặng hành trình"
              className="absolute right-0 top-full z-50 mt-2 w-76 max-w-[calc(100vw-24px)] rounded-3xl border border-[#91D5ED] bg-[#FFFFFF] p-2.5 shadow-[0_24px_54px_-12px_rgba(23,59,82,0.34)]"
            >
              <div className="flex items-center justify-between border-b border-[#B9E5F5]/80 px-2.5 py-2">
                <span className="text-[11px] font-semibold tracking-wide text-[#557386] uppercase">
                  Lộ trình 8 chặng
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#173B52]">
                  {progress.completedCount}/{progress.totalCount} hoàn thành
                </span>
              </div>

              <div className="mt-1.5 space-y-1">
                {STAGE_ORDER.map((stage) => {
                  const info = STAGE_LABELS[stage];
                  const isCurrent = !isLibraryOpen && state.currentStage === stage;
                  const isCompleted = state.completedStages.includes(stage);
                  const accessible = canAccessStage(stage, state);

                  return (
                    <button
                      key={stage}
                      type="button"
                      disabled={!accessible}
                      onClick={() => {
                        if (!accessible) return;
                        playWaterDrop();
                        setDrawerOpen(false);
                        onSelectStage(stage);
                      }}
                      className={`w-full flex items-center justify-between gap-2 rounded-2xl px-3 py-2 text-left text-xs transition-colors ${
                        isCurrent
                          ? 'bg-[#DDF3FC] font-semibold text-[#173B52]'
                          : accessible
                            ? 'text-[#173B52] hover:bg-[#F5FBFF]'
                            : 'text-[#557386]/50 cursor-not-allowed'
                      }`}
                    >
                      <span className="min-w-0 truncate">{info.title}</span>
                      <span className="shrink-0">
                        {isCompleted ? (
                          <Check className="h-4 w-4 text-[#125C45]" aria-hidden="true" />
                        ) : !accessible ? (
                          <Lock className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
                        ) : isCurrent ? (
                          <span className="rounded-full bg-[#91D5ED] px-2 py-0.5 text-[10px] font-bold text-[#173B52]">
                            Đang xem
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })}
              </div>

              {onOpenLibrary && (
                <div className="mt-2 border-t border-[#DDF3FC] pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      playWaterDrop();
                      setDrawerOpen(false);
                      onOpenLibrary();
                    }}
                    className="w-full min-h-[40px] flex items-center justify-center gap-1.5 rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] px-3 py-2 text-xs font-semibold text-[#173B52] hover:bg-[#DDF3FC]"
                  >
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tra cứu Kho tri thức (5 phần)</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Slim Global Completion Progress Bar */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress.percentage}
        aria-label={`Hoàn thành ${progress.completedCount} trên ${progress.totalCount} chặng`}
        className="h-1 w-full bg-[#DDF3FC]"
      >
        <div
          className="h-full bg-gradient-to-r from-[#37BCE3] via-[#91D5ED] to-[#4FD1A5] transition-all duration-500"
          style={{ width: `${progress.percentage}%` }}
        />
      </div>
    </header>
  );
}
