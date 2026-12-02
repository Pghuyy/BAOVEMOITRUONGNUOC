import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare,
  RotateCcw,
  Sparkles,
  Square,
} from 'lucide-react';
import type {
  JourneyStage,
  JourneyState,
  MediaItem,
} from '../types/journey';
import { ARTICLES } from '../data/articleData';
import { PRACTICAL_ACTIONS, PROJECT_CONTENT } from '../data/journeyData';
import { SAMPLE_MEDIA_DISCLAIMER } from '../data/mediaData';
import { buildQuizQuestions } from '../data/quizData';
import {
  calculateQuizScore,
  isDashboardReadyToConfirm,
  STAGE_LABELS,
} from '../utils/journeyState';
import { fireQuizCompleteConfetti } from '../utils/confettiEffects';
import {
  playFinalPartCompleteTinh,
  playSectionCompleteTinh,
  playWaterDrop,
} from '../utils/soundEffects';
import { MediaViewer } from './MediaViewer';
import { PartTransitionModal } from './PartTransitionModal';

interface FinalDashboardProps {
  state: JourneyState;
  mediaItems: MediaItem[];
  onNavigateStage: (stage: JourneyStage) => void;
  onOpenLibrary: () => void;
  onToggleAction: (actionId: string) => void;
  onConfirmCommitments: () => void;
  onRestartJourney: () => void;
}

export function FinalDashboard({
  state,
  mediaItems,
  onNavigateStage,
  onOpenLibrary,
  onToggleAction,
  onConfirmCommitments,
  onRestartJourney,
}: FinalDashboardProps) {
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [brokenImageIds, setBrokenImageIds] = useState<Record<string, boolean>>({});
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  const questions = useMemo(
    () => buildQuizQuestions(state.localContext),
    [state.localContext]
  );
  const quizSummary = useMemo(
    () => calculateQuizScore(questions, state.quizAnswers),
    [questions, state.quizAnswers]
  );

  const sortedMedia = useMemo(
    () =>
      [...mediaItems]
        .filter((item) => item.isPublished)
        .sort((a, b) => a.order - b.order),
    [mediaItems]
  );

  const coverItem =
    sortedMedia.find((item) => item.isCover) ?? sortedMedia[0] ?? null;
  const hasSampleItems = sortedMedia.some((item) => item.isSample);
  const canConfirm = isDashboardReadyToConfirm(state.committedActionIds);
  const isCompleted = state.completedStages.includes('dashboard');

  const handleConfirm = () => {
    if (!canConfirm) return;
    playFinalPartCompleteTinh();
    fireQuizCompleteConfetti();
    onConfirmCommitments();
    setShowCompleteModal(true);
  };

  return (
    <section
      aria-labelledby="dashboard-heading"
      className="mx-auto w-full max-w-6xl space-y-10 px-4 py-6 sm:px-6 sm:py-10 pb-safe"
    >
      {/* Hero Summary */}
      <div className="liquid-glass rounded-3xl bg-gradient-to-br from-[#DDF3FC]/85 via-[#FFFFFF]/95 to-[#D7F4EA]/85 p-6 sm:p-9">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-mono-tabular text-xs font-semibold text-[#173B52]">
                {STAGE_LABELS.dashboard.title}
              </p>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D7F4EA] px-3 py-1 text-[11px] font-semibold text-[#125C45]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Đã xác nhận cam kết</span>
                </span>
              )}
            </div>
            <h1
              id="dashboard-heading"
              className="font-display text-2xl font-semibold leading-tight text-[#173B52] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Từ nhận thức đúng đến hành động giữ gìn nguồn nước Quảng Ninh
            </h1>
            <p className="text-sm leading-relaxed text-[#557386] sm:text-base">
              {PROJECT_CONTENT.dashboardOverview}
            </p>
            <p className="text-xs font-medium text-[#173B52]">
              Hướng dẫn: {STAGE_LABELS.dashboard.guide}
            </p>
            <p className="border-t border-[#B9E5F5] pt-4 text-sm italic leading-relaxed text-[#173B52]">
              “{PROJECT_CONTENT.dashboardCoreMessage}”
            </p>
          </div>

          <div className="lg:col-span-5">
            {coverItem ? (
              <div className="overflow-hidden rounded-3xl border border-[#B9E5F5] bg-white shadow-xs">
                {coverItem.type === 'video' ? (
                  <video
                    src={coverItem.url}
                    controls
                    playsInline
                    className="aspect-[4/3] w-full bg-[#102A3C] object-contain"
                  />
                ) : !brokenImageIds[coverItem.id] ? (
                  <img
                    src={coverItem.url}
                    alt={coverItem.caption}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImageIds((prev) => ({
                        ...prev,
                        [coverItem.id]: true,
                      }))
                    }
                    className="aspect-[4/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-[#DDF3FC] p-4 text-xs text-[#557386]">
                    {coverItem.title}
                  </div>
                )}
                <p className="border-t border-[#DDF3FC] px-4 py-2.5 text-xs font-medium text-[#557386]">
                  {coverItem.isSample
                    ? 'Ảnh minh họa chuyên đề · '
                    : 'Tư liệu thực tế tại Quảng Ninh · '}
                  {coverItem.title}
                </p>
              </div>
            ) : null}
          </div>
        </div>

        {/* Summary Metrics Row */}
        <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#B9E5F5] pt-6 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#557386]">Tư liệu Quảng Ninh</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#173B52]">
              {sortedMedia.length} mục
            </p>
          </div>
          <div>
            <p className="text-xs text-[#557386]">Kết quả Quiz</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#173B52]">
              {quizSummary.score}/{quizSummary.total}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#557386]">Chuyên đề đã đọc</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#173B52]">
              {state.readArticleIds.length}/{ARTICLES.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#557386]">Cam kết hành động</p>
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-[#173B52]">
              {state.committedActionIds.length}/{PRACTICAL_ACTIONS.length}
            </p>
          </div>
        </div>
      </div>

      {/* Practical Actions Commitment Checklist (Primary Action of Stage 08) */}
      <div id="commitments-section" className="space-y-5">
        <div className="border-b border-[#B9E5F5] pb-4">
          <p className="text-xs font-semibold text-[#557386]">
            Hành động thiết thực tại Quảng Ninh
          </p>
          <h2 className="mt-1 font-display text-xl font-semibold text-[#173B52] sm:text-2xl">
            Chọn các việc bạn cam kết thực hiện để bảo vệ nguồn nước
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {PRACTICAL_ACTIONS.map((action) => {
            const checked = state.committedActionIds.includes(action.id);
            return (
              <button
                key={action.id}
                type="button"
                aria-pressed={checked}
                onClick={() => {
                  const willBeChecked = !checked;
                  if (willBeChecked) {
                    playSectionCompleteTinh();
                  } else {
                    playWaterDrop();
                  }
                  onToggleAction(action.id);
                }}
                className={`min-h-[68px] flex items-start gap-3.5 rounded-3xl border p-4 text-left transition-colors shadow-xs ${
                  checked
                    ? 'border-[#86D9BE] bg-[#D7F4EA]/75'
                    : 'border-[#B9E5F5]/80 bg-white hover:border-[#91D5ED]'
                }`}
              >
                {checked ? (
                  <CheckSquare
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#125C45]"
                    aria-hidden="true"
                  />
                ) : (
                  <Square
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#557386]"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p className="text-xs font-semibold text-[#557386]">
                    {action.scope}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#173B52]">
                    {action.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#557386]">
                    {action.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Confirm Commitments CTA */}
        <div className="rounded-3xl border border-[#91D5ED]/70 bg-gradient-to-r from-[#DDF3FC]/80 via-white to-[#D7F4EA]/80 p-5 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#173B52]">
              {state.commitmentsConfirmed
                ? `Bạn đã xác nhận ${state.committedActionIds.length} cam kết xanh.`
                : canConfirm
                  ? `Đã chọn ${state.committedActionIds.length} hành động — nhấn xác nhận để hoàn thành Chặng 08.`
                  : 'Chọn ít nhất 1 hành động phía trên để mở khóa nút xác nhận.'}
            </p>
            <p className="mt-0.5 text-xs text-[#557386]">
              Bạn có thể quay lại xem các chặng trước bất kỳ lúc nào mà không mất tiến trình.
            </p>
          </div>

          <button
            type="button"
            data-testid="confirm-commitments-btn"
            disabled={!canConfirm}
            onClick={handleConfirm}
            className="liquid-glass-cta min-h-[50px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs sm:text-sm font-bold text-[#173B52] transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
          >
            <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {state.commitmentsConfirmed
                ? 'Cập nhật cam kết xanh'
                : 'Xác nhận cam kết xanh'}
            </span>
          </button>
        </div>
      </div>

      {/* Media Recap */}
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#173B52] sm:text-2xl">
              Tư liệu hình ảnh & video Quảng Ninh
            </h2>
            {hasSampleItems && (
              <p className="mt-1 text-xs text-[#557386]">
                {SAMPLE_MEDIA_DISCLAIMER}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onNavigateStage('quang-ninh')}
            className="min-h-[44px] inline-flex items-center gap-1.5 self-start rounded-full bg-[#DDF3FC] px-4 py-2 text-xs font-semibold text-[#173B52] transition-colors hover:bg-[#B9E5F5] sm:self-auto shrink-0"
          >
            <span>Xem lại Chặng 04 · Quảng Ninh</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sortedMedia.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                playWaterDrop();
                setViewerIndex(idx);
              }}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#B9E5F5]/80 bg-white text-left shadow-[0_8px_24px_-12px_rgba(23,59,82,0.08)] transition-colors hover:border-[#91D5ED]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#DDF3FC]">
                {item.type === 'video' ? (
                  <div className="flex h-full w-full items-center justify-center bg-[#DDF3FC] text-xs font-mono-tabular font-semibold text-[#173B52]">
                    VIDEO · NHẤN ĐỂ PHÁT
                  </div>
                ) : !brokenImageIds[item.id] ? (
                  <img
                    src={item.url}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={() =>
                      setBrokenImageIds((prev) => ({
                        ...prev,
                        [item.id]: true,
                      }))
                    }
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-3 text-xs text-[#557386]">
                    {item.title}
                  </div>
                )}
              </div>
              <div className="p-4">
                <p className="font-mono-tabular text-[11px] font-semibold text-[#557386]">
                  #{String(idx + 1).padStart(2, '0')} · {item.location}
                </p>
                <p className="mt-1 line-clamp-2 text-sm font-semibold text-[#173B52]">
                  {item.title}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Two-Column Synthesis: Quiz + Knowledge Index */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-3xl border border-[#B9E5F5]/80 bg-white p-6 shadow-[0_8px_24px_-12px_rgba(23,59,82,0.08)]">
          <div>
            <p className="text-xs font-semibold text-[#557386]">
              Chặng 07 · Thử thách kiến thức ({questions.length} câu)
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-[#173B52]">
              Điểm số của bạn: {quizSummary.score} / {quizSummary.total} ({quizSummary.percentage}%)
            </h2>
            <p className="mt-2 text-xs text-[#557386] sm:text-sm">
              Địa bàn liên hệ: {state.localContext.locationName}.
            </p>
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => onNavigateStage('quiz')}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-[#F5FBFF] px-4 py-2 text-xs font-semibold text-[#173B52] hover:border-[#91D5ED] hover:bg-[#DDF3FC]"
            >
              <span>Xem lại đáp án hoặc làm lại Quiz</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-3xl border border-[#B9E5F5]/80 bg-white p-6 shadow-[0_8px_24px_-12px_rgba(23,59,82,0.08)]">
          <div>
            <p className="text-xs font-semibold text-[#557386]">
              5 chuyên đề tri thức Quảng Ninh
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-[#173B52]">
              Đã đọc {state.readArticleIds.length} / {ARTICLES.length} chuyên đề
            </h2>
            <ul className="mt-3 space-y-1.5 text-xs text-[#557386]">
              {ARTICLES.map((art) => (
                <li key={art.id} className="flex items-center gap-2 truncate">
                  <Check
                    className={`h-3.5 w-3.5 shrink-0 ${
                      state.readArticleIds.includes(art.id)
                        ? 'text-[#125C45]'
                        : 'text-[#557386]/45'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{art.topicTitle}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5">
            <button
              type="button"
              onClick={() => {
                playWaterDrop();
                onOpenLibrary();
              }}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-[#F5FBFF] px-4 py-2 text-xs font-semibold text-[#173B52] hover:border-[#91D5ED] hover:bg-[#DDF3FC]"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mở Kho tri thức tra cứu</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Return Links & Closing Reflection */}
      <footer className="liquid-glass space-y-6 rounded-3xl bg-gradient-to-br from-[#DDF3FC]/85 via-[#FFFFFF]/95 to-[#D7F4EA]/85 p-7 sm:p-10 text-center">
        <blockquote
          className="mx-auto max-w-2xl font-display text-xl font-medium italic leading-relaxed text-[#173B52] sm:text-2xl"
          style={{ textWrap: 'balance' }}
        >
          “{PROJECT_CONTENT.dashboardClosingQuote}”
        </blockquote>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {(
            [
              'intro',
              'env-role',
              'water-role',
              'quang-ninh',
              'causes-impacts',
              'solutions',
              'quiz',
            ] as JourneyStage[]
          ).map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => onNavigateStage(stage)}
              className="min-h-[40px] rounded-full border border-[#B9E5F5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#173B52] hover:border-[#91D5ED] hover:bg-[#DDF3FC]"
            >
              {STAGE_LABELS[stage].code} · {STAGE_LABELS[stage].short}
            </button>
          ))}
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onRestartJourney}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#91D5ED] bg-white px-7 py-3 text-xs font-semibold text-[#173B52] transition-colors hover:bg-[#DDF3FC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Bắt đầu lại toàn bộ hành trình</span>
          </button>
        </div>
      </footer>

      {viewerIndex !== null && sortedMedia.length > 0 && (
        <MediaViewer
          items={sortedMedia}
          activeIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onChangeIndex={(next) => setViewerIndex(next)}
        />
      )}

      <PartTransitionModal
        isOpen={showCompleteModal}
        eyebrow="Hoàn thành Chặng 08 / 08 · BLUE TRACE"
        title="Cảm ơn bạn đã hoàn tất hành trình xanh!"
        message={`Bạn đã xác nhận ${state.committedActionIds.length} hành động thiết thực vì nguồn nước Quảng Ninh. Chúc hành trình xanh tiếp tục lan tỏa ngoài thực tế!`}
        nextLabel="TIẾP TỤC HÀNH TRÌNH"
        reviewLabel="XEM LẠI NỘI DUNG"
        laterLabel="ĐỂ SAU"
        isFinalPart
        onReview={() => {
          setShowCompleteModal(false);
          document
            .getElementById('commitments-section')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }}
        onNext={() => {
          setShowCompleteModal(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onLater={() => setShowCompleteModal(false)}
      />
    </section>
  );
}
