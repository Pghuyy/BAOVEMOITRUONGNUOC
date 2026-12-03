import { useState } from 'react';
import { ArrowRight, Shield } from 'lucide-react';
import { PROJECT_CONTENT } from '../data/journeyData';
import { STAGE_LABELS, STAGE_ORDER } from '../utils/journeyState';
import {
  playJourneyStart,
  unlockAndSyncAmbient,
} from '../utils/soundEffects';
import { AmbientSoundControl } from './AmbientSoundControl';

interface IntroSectionProps {
  hasSavedProgress: boolean;
  onStart: () => void;
  onResume?: () => void;
  onOpenAdmin?: () => void;
}

export function IntroSection({
  hasSavedProgress,
  onStart,
  onResume,
  onOpenAdmin,
}: IntroSectionProps) {
  const [heroImageError, setHeroImageError] = useState(false);
  const roadmapText = STAGE_ORDER.map(
    (stage) => `${STAGE_LABELS[stage].code} ${STAGE_LABELS[stage].short}`
  ).join(' · ');

  return (
    <section
      aria-labelledby="intro-title"
      className="relative flex min-h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#F5FBFF] px-4 py-6 sm:px-10 sm:py-10 pt-safe pb-safe"
    >
      {/* Ocean Water Atmosphere */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {!heroImageError ? (
          <img
            src={PROJECT_CONTENT.introHeroImage}
            alt="Ánh sáng tự nhiên xuyên qua mặt nước biển"
            referrerPolicy="no-referrer"
            onError={() => setHeroImageError(true)}
            className="h-full w-full object-cover opacity-30 animate-water-drift"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#DDF3FC] via-[#D7F4EA] to-[#F5FBFF]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F5FBFF]/88 via-[#DDF3FC]/72 to-[#F5FBFF]/96" />
        <div
          className="absolute inset-0 animate-caustic-shimmer"
          style={{
            background:
              'radial-gradient(62% 48% at 18% 22%, rgba(185, 229, 245, 0.52) 0%, rgba(215, 244, 234, 0.35) 48%, rgba(245, 251, 255, 0) 100%), radial-gradient(48% 42% at 86% 74%, rgba(145, 213, 237, 0.34) 0%, rgba(245, 251, 255, 0) 100%)',
          }}
        />
      </div>

      {/* Top Bar */}
      <div className="relative z-20 mx-auto flex w-full max-w-5xl items-center justify-between gap-2 border-b border-[#B9E5F5] pb-4">
        <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#173B52] whitespace-nowrap shrink-0">
          {PROJECT_CONTENT.brand}
        </span>
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <span className="hidden md:inline text-xs font-medium text-[#557386] whitespace-nowrap">
            Chặng 01 / 08 · Mở đầu
          </span>
          {onOpenAdmin && (
            <button
              type="button"
              data-testid="intro-admin-btn"
              onClick={onOpenAdmin}
              aria-label="Chế độ Admin: Quyền điều khiển web"
              title="Chế độ Admin · Quyền điều khiển web"
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-white/85 px-3 py-1.5 text-xs font-semibold text-[#173B52] backdrop-blur-sm transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC] whitespace-nowrap shrink-0"
            >
              <Shield className="h-3.5 w-3.5 shrink-0 text-[#237B9E]" aria-hidden="true" />
              <span>Admin</span>
            </button>
          )}
          <AmbientSoundControl compactOnMobile />
        </div>
      </div>

      {/* Hero Center */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-4xl flex-col items-start py-8 sm:py-14">
        <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#557386]">
          {PROJECT_CONTENT.subtitle}
        </p>

        <h1
          id="intro-title"
          className="mt-3 font-display text-3xl font-semibold leading-[1.14] tracking-tight text-[#173B52] sm:text-5xl lg:text-6xl"
          style={{ textWrap: 'balance' }}
        >
          {PROJECT_CONTENT.title}
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#557386] sm:text-base">
          {PROJECT_CONTENT.introMessage}
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => {
              unlockAndSyncAmbient();
              playJourneyStart();
              onStart();
            }}
            className="liquid-glass-cta min-h-[54px] inline-flex items-center justify-center gap-3 rounded-full px-8 py-3.5 text-sm font-semibold tracking-wide text-[#173B52] transition-all duration-200 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52]"
          >
            <span>{PROJECT_CONTENT.introCta}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>

          {hasSavedProgress && onResume && (
            <button
              type="button"
              onClick={() => {
                unlockAndSyncAmbient();
                playJourneyStart();
                onResume();
              }}
              className="liquid-glass min-h-[54px] inline-flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-medium text-[#173B52] transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52]"
            >
              Tiếp tục hành trình
            </button>
          )}
        </div>
      </div>

      {/* Bottom Roadmap */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col gap-1.5 border-t border-[#B9E5F5] pt-4 text-xs text-[#557386] sm:flex-row sm:items-center sm:justify-between">
        <span>{roadmapText}</span>
        <span className="shrink-0">Thành phố Quảng Ninh</span>
      </div>
    </section>
  );
}
