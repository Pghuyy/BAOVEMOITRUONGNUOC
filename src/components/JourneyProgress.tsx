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

interface DropletNodeIconProps {
  code: string;
  isCurrent: boolean;
  isCompleted: boolean;
  accessible: boolean;
  size?: 'sm' | 'md';
}

function WaterDropletNode({
  code,
  isCurrent,
  isCompleted,
  accessible,
  size = 'md',
}: DropletNodeIconProps) {
  const dimensions = size === 'sm' ? 'h-7 w-6' : 'h-8 w-7';
  const fill = isCurrent
    ? '#37BCE3'
    : isCompleted
      ? '#4FD1A5'
      : accessible
        ? '#DDF3FC'
        : '#EFF7FB';
  const stroke = isCurrent
    ? '#173B52'
    : isCompleted
      ? '#125C45'
      : accessible
        ? '#5FAFD1'
        : '#B9D6E4';

  return (
    <span className={`relative inline-flex items-center justify-center shrink-0 ${dimensions}`}>
      {isCurrent && (
        <span
          aria-hidden="true"
          className="animate-droplet-ripple absolute inset-0 rounded-full border-2 border-[#37BCE3]/75"
        />
      )}
      <svg
        viewBox="0 0 32 38"
        className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(23,59,82,0.12)]"
        aria-hidden="true"
      >
        <path
          d="M16 2.5 C16 2.5 28.5 16.2 28.5 24.4 C28.5 31.3 22.9 36.2 16 36.2 C9.1 36.2 3.5 31.3 3.5 24.4 C3.5 16.2 16 2.5 16 2.5 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={isCurrent ? '2' : '1.5'}
        />
        {/* Subtle water sheen highlight */}
        <path
          d="M11 20.5 C9.8 22.8 9.8 26.2 11.4 28.5"
          fill="none"
          stroke="rgba(255,255,255,0.75)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`absolute bottom-[4px] flex items-center justify-center font-mono-tabular text-[9px] font-bold leading-none ${
          isCurrent
            ? 'text-white'
            : isCompleted
              ? 'text-[#0E4A37]'
              : accessible
                ? 'text-[#173B52]'
                : 'text-[#557386]/65'
        }`}
      >
        {isCompleted && !isCurrent ? (
          <Check className="h-2.5 w-2.5 stroke-[2.75]" aria-hidden="true" />
        ) : !accessible ? (
          <Lock className="h-2.5 w-2.5 opacity-75" aria-hidden="true" />
        ) : (
          code
        )}
      </span>
    </span>
  );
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
      <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-2 px-3 sm:px-5">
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

        {/* Desktop 8-stage Connected Water Droplets Stepper */}
        <nav
          aria-label="Tiến trình hành trình 8 hạt nước"
          className="hidden lg:flex items-center"
        >
          {STAGE_ORDER.map((stage, idx) => {
            const info = STAGE_LABELS[stage];
            const isCurrent = !isLibraryOpen && state.currentStage === stage;
            const isCompleted = state.completedStages.includes(stage);
            const accessible = canAccessStage(stage, state);
            const prevStage = idx > 0 ? STAGE_ORDER[idx - 1] : null;
            const prevCompleted = prevStage
              ? state.completedStages.includes(prevStage)
              : false;
            const streamLit = prevCompleted && (isCompleted || isCurrent || accessible);

            return (
              <div key={stage} className="flex items-center">
                {idx > 0 && (
                  <div
                    aria-hidden="true"
                    className="relative h-[3px] w-3.5 xl:w-5 overflow-hidden rounded-full bg-[#DDF3FC]"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        streamLit
                          ? 'w-full bg-gradient-to-r from-[#37BCE3] to-[#4FD1A5]'
                          : 'w-0'
                      }`}
                    />
                  </div>
                )}

                <button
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
                  title={info.title}
                  className={`group relative min-h-[42px] px-1.5 xl:px-2 flex items-center gap-1 rounded-xl transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52] ${
                    accessible
                      ? 'hover:bg-[#DDF3FC]/65 cursor-pointer'
                      : 'cursor-not-allowed opacity-75'
                  }`}
                >
                  <WaterDropletNode
                    code={info.code}
                    isCurrent={isCurrent}
                    isCompleted={isCompleted}
                    accessible={accessible}
                    size="sm"
                  />
                  <span
                    className={`hidden xl:inline text-[11px] leading-none transition-colors ${
                      isCurrent
                        ? 'font-bold text-[#173B52]'
                        : isCompleted
                          ? 'font-semibold text-[#125C45]'
                          : accessible
                            ? 'font-medium text-[#557386] group-hover:text-[#173B52]'
                            : 'text-[#557386]/55'
                    }`}
                  >
                    {info.short}
                  </span>
                </button>
              </div>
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
            className="lg:hidden min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#173B52] transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC] whitespace-nowrap"
          >
            <WaterDropletNode
              code={currentInfo.code}
              isCurrent
              isCompleted={state.completedStages.includes(state.currentStage)}
              accessible
              size="sm"
            />
            <span className="font-mono-tabular">{currentInfo.code}/08</span>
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
              className="animate-modal-in absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-24px)] rounded-3xl border border-[#91D5ED] bg-[#FFFFFF] p-3 shadow-[0_24px_54px_-12px_rgba(23,59,82,0.34)]"
            >
              <div className="flex items-center justify-between border-b border-[#B9E5F5]/80 px-2 pb-2">
                <span className="text-[11px] font-semibold tracking-wide text-[#557386] uppercase">
                  Dòng chảy 8 chặng
                </span>
                <span className="font-mono-tabular text-[11px] font-semibold text-[#173B52]">
                  {progress.completedCount}/{progress.totalCount} hoàn thành
                </span>
              </div>

              {/* Connected mini droplets strip inside mobile drawer */}
              <div
                aria-hidden="true"
                className="flex items-center justify-between px-2 py-2.5 border-b border-[#DDF3FC]"
              >
                {STAGE_ORDER.map((stage, idx) => {
                  const info = STAGE_LABELS[stage];
                  const isCurrent = !isLibraryOpen && state.currentStage === stage;
                  const isCompleted = state.completedStages.includes(stage);
                  const accessible = canAccessStage(stage, state);
                  const prevCompleted =
                    idx > 0 && state.completedStages.includes(STAGE_ORDER[idx - 1]);
                  return (
                    <div key={stage} className="flex items-center flex-1 last:flex-none">
                      <WaterDropletNode
                        code={info.code}
                        isCurrent={isCurrent}
                        isCompleted={isCompleted}
                        accessible={accessible}
                        size="sm"
                      />
                      {idx < STAGE_ORDER.length - 1 && (
                        <div className="mx-0.5 h-[2px] flex-1 rounded-full bg-[#DDF3FC] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              state.completedStages.includes(stage) || (prevCompleted && isCompleted)
                                ? 'w-full bg-[#4FD1A5]'
                                : 'w-0'
                            }`}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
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
                      className={`w-full flex items-center justify-between gap-2 rounded-2xl px-2.5 py-2 text-left text-xs transition-colors ${
                        isCurrent
                          ? 'bg-[#DDF3FC] font-semibold text-[#173B52]'
                          : accessible
                            ? 'text-[#173B52] hover:bg-[#F5FBFF]'
                            : 'text-[#557386]/50 cursor-not-allowed'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <WaterDropletNode
                          code={info.code}
                          isCurrent={isCurrent}
                          isCompleted={isCompleted}
                          accessible={accessible}
                          size="sm"
                        />
                        <span className="truncate">{info.title}</span>
                      </span>
                      {isCurrent && (
                        <span className="shrink-0 text-[10px] font-bold text-[#173B52]">
                          Đang xem
                        </span>
                      )}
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
