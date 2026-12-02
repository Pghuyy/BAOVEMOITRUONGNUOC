import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  Sparkles,
} from 'lucide-react';
import type { Article } from '../types/journey';
import type { StageMetadata } from '../utils/journeyState';
import { playWaterDrop } from '../utils/soundEffects';
import { PartTransitionModal } from './PartTransitionModal';

interface ArticleReaderProps {
  article: Article;
  stageMeta?: StageMetadata;
  nextStageTitle?: string;
  isStageCompleted?: boolean;
  isFinalStageBeforeQuiz?: boolean;
  onMarkArticleRead?: (articleId: string) => void;
  onMarkStageCompleted?: () => void;
  onContinueNextStage?: () => void;
  // Optional standalone KnowledgeLibrary overlay callbacks
  nextArticle?: Article | null;
  totalParts?: number;
  onBackToLibrary?: () => void;
  onNextArticle?: () => void;
  onCompleteLibrary?: () => void;
}

export function ArticleReader({
  article,
  stageMeta,
  nextStageTitle,
  isStageCompleted = false,
  isFinalStageBeforeQuiz = false,
  onMarkArticleRead,
  onMarkStageCompleted,
  onContinueNextStage,
  nextArticle = null,
  totalParts = 5,
  onBackToLibrary,
  onNextArticle,
  onCompleteLibrary,
}: ArticleReaderProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [hasReachedEnd, setHasReachedEnd] = useState(isStageCompleted);
  const [isTransitionModalOpen, setIsTransitionModalOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const prevArticleIdRef = useRef<string>(article.id);
  const modalDismissedRef = useRef<boolean>(isStageCompleted);

  const isGuidedStageMode = Boolean(stageMeta && onContinueNextStage);
  const isFinalLibraryArticle = !isGuidedStageMode && !nextArticle;

  useEffect(() => {
    if (prevArticleIdRef.current === article.id) return;
    prevArticleIdRef.current = article.id;
    setImageFailed(false);
    setHasReachedEnd(isStageCompleted);
    setIsTransitionModalOpen(false);
    modalDismissedRef.current = isStageCompleted;
  }, [article.id, isStageCompleted]);

  useEffect(() => {
    const sentinelEl = sentinelRef.current;
    if (!sentinelEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting) return;

        const docFitsViewport =
          document.documentElement.scrollHeight <= window.innerHeight + 120;
        const scrolledNearEnd = window.scrollY > 80;
        if (!scrolledNearEnd && !docFitsViewport && !isStageCompleted) {
          return;
        }

        setHasReachedEnd(true);
        onMarkArticleRead?.(article.id);
        if (isGuidedStageMode && !isStageCompleted) {
          onMarkStageCompleted?.();
        }
        if (!modalDismissedRef.current) {
          modalDismissedRef.current = true;
          setIsTransitionModalOpen(true);
        }
      },
      { root: null, threshold: 0.1 }
    );

    observer.observe(sentinelEl);
    return () => {
      observer.disconnect();
    };
  }, [article.id, isGuidedStageMode, isStageCompleted, onMarkArticleRead, onMarkStageCompleted]);

  const handleReview = useCallback(() => {
    modalDismissedRef.current = true;
    setIsTransitionModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLater = useCallback(() => {
    modalDismissedRef.current = true;
    setIsTransitionModalOpen(false);
  }, []);

  const handleNext = useCallback(() => {
    modalDismissedRef.current = true;
    setIsTransitionModalOpen(false);
    if (isGuidedStageMode) {
      onMarkArticleRead?.(article.id);
      onMarkStageCompleted?.();
      onContinueNextStage?.();
      return;
    }
    if (isFinalLibraryArticle) {
      onCompleteLibrary?.();
    } else {
      onNextArticle?.();
    }
  }, [
    article.id,
    isFinalLibraryArticle,
    isGuidedStageMode,
    onCompleteLibrary,
    onContinueNextStage,
    onMarkArticleRead,
    onMarkStageCompleted,
    onNextArticle,
  ]);

  const handleManualCompleteClick = () => {
    playWaterDrop();
    setHasReachedEnd(true);
    onMarkArticleRead?.(article.id);
    if (isGuidedStageMode) {
      onMarkStageCompleted?.();
    }
    setIsTransitionModalOpen(true);
  };

  const completedOrReached = isStageCompleted || hasReachedEnd;

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10 pb-safe">
      {/* Guided Stage Banner OR Library Back Navigation */}
      {isGuidedStageMode && stageMeta ? (
        <div className="mb-7 rounded-3xl border border-[#91D5ED]/65 bg-gradient-to-br from-[#DDF3FC]/80 via-white to-[#D7F4EA]/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tabular text-xs font-semibold text-[#173B52]">
              Chặng {stageMeta.code} / 08 · {article.readTimeMinutes} phút đọc
            </span>
            {isStageCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D7F4EA] px-3 py-1 text-[11px] font-semibold text-[#125C45]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đã hoàn thành</span>
              </span>
            )}
          </div>
          <p className="mt-2 text-xs font-semibold text-[#173B52] sm:text-sm">
            Mục tiêu: {stageMeta.goal}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#557386]">
            Hướng dẫn: {stageMeta.guide}
          </p>
        </div>
      ) : (
        onBackToLibrary && (
          <div className="mb-6 flex items-center justify-between gap-4 border-b border-[#B9E5F5] pb-4">
            <button
              type="button"
              onClick={() => {
                playWaterDrop();
                onBackToLibrary();
              }}
              className="min-h-[44px] inline-flex items-center gap-2 rounded-full border border-[#B9E5F5] bg-white px-4 py-2 text-xs font-medium text-[#173B52] transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC]"
            >
              <ArrowLeft className="h-4 w-4 text-[#173B52]" aria-hidden="true" />
              <span>Quay lại Kho tri thức</span>
            </button>

            <span className="font-mono-tabular text-xs font-semibold text-[#557386]">
              Bài {String(article.partNumber).padStart(2, '0')} /{' '}
              {String(totalParts).padStart(2, '0')} · {article.readTimeMinutes} phút đọc
            </span>
          </div>
        )
      )}

      {/* Editorial Header */}
      <header className="space-y-3">
        <p className="text-xs font-semibold tracking-wide text-[#557386]">
          {article.topicTitle} · Tỉnh Quảng Ninh
        </p>
        <h1
          className="font-display text-2xl font-semibold leading-tight text-[#173B52] sm:text-4xl"
          style={{ textWrap: 'balance' }}
        >
          {article.title}
        </h1>
        <p className="text-base leading-relaxed text-[#557386] sm:text-lg">
          {article.subtitle}
        </p>
      </header>

      {/* Figure Illustration */}
      <figure className="mt-7">
        <div className="overflow-hidden rounded-3xl border border-[#B9E5F5]/80 bg-white p-2 shadow-[0_12px_36px_-14px_rgba(23,59,82,0.1)]">
          {!imageFailed ? (
            <img
              src={article.imageUrl}
              alt={article.imageCaption}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="aspect-[16/10] w-full rounded-2xl object-cover"
            />
          ) : (
            <div className="flex aspect-[16/10] w-full items-center justify-center rounded-2xl bg-[#DDF3FC] p-6 text-center text-sm text-[#557386]">
              {article.title}
            </div>
          )}
        </div>
        <figcaption className="mt-2.5 text-xs italic text-[#557386]">
          {article.imageCaption}
        </figcaption>
      </figure>

      {/* Highlighted Quảng Ninh Key Metrics Strip */}
      {article.keyMetrics && article.keyMetrics.length > 0 && (
        <div
          aria-label="Số liệu nổi bật tại Quảng Ninh"
          className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {article.keyMetrics.map((metric) => (
            <div
              key={`${article.id}-${metric.label}`}
              className="rounded-2xl border border-[#91D5ED]/75 bg-gradient-to-br from-[#F5FBFF] via-white to-[#EEFBF6] p-4 shadow-xs"
            >
              <p className="font-mono-tabular text-xl font-bold text-[#125C45] sm:text-2xl">
                {metric.value}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#173B52]">
                {metric.label}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#557386]">
                {metric.detail}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Article Body */}
      <div className="mt-8 space-y-8 border-t border-[#B9E5F5] pt-8">
        {article.sections.map((section, secIdx) => (
          <section key={section.heading} className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#173B52] sm:text-2xl">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph, pIdx) => (
              <p
                key={`${secIdx}-${pIdx}`}
                className={`text-[15px] leading-[1.85] text-[#173B52] sm:text-base ${
                  secIdx === 0 && pIdx === 0
                    ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-display first-letter:text-4xl first-letter:font-semibold first-letter:text-[#173B52]'
                    : ''
                }`}
              >
                {paragraph}
              </p>
            ))}

            {section.evidencePoints && section.evidencePoints.length > 0 && (
              <div className="rounded-2xl border border-[#B9E5F5]/80 bg-[#F7FCFF] p-4 sm:p-5">
                <p className="text-[11px] font-bold tracking-wider text-[#125C45] uppercase">
                  Số liệu & dẫn chứng nổi bật
                </p>
                <ul className="mt-2.5 space-y-2">
                  {section.evidencePoints.map((point) => {
                    const colonIndex = point.indexOf(':');
                    const hasLeadIn = colonIndex > 0 && colonIndex < 48;
                    const lead = hasLeadIn ? point.slice(0, colonIndex + 1) : '';
                    const rest = hasLeadIn ? point.slice(colonIndex + 1) : point;
                    return (
                      <li
                        key={point}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-[#173B52]"
                      >
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#125C45]"
                          aria-hidden="true"
                        />
                        <span>
                          {hasLeadIn && (
                            <strong className="font-semibold text-[#173B52]">{lead}</strong>
                          )}
                          {rest}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {section.highlight && (
              <blockquote className="my-6 rounded-3xl border border-[#B9E5F5] bg-gradient-to-r from-[#DDF3FC]/70 via-white to-[#D7F4EA]/70 px-5 py-6 text-center font-display text-lg italic leading-relaxed text-[#173B52] sm:text-xl">
                “{section.highlight}”
              </blockquote>
            )}
          </section>
        ))}
      </div>

      {/* References */}
      {article.references.length > 0 && (
        <aside className="mt-10 rounded-3xl border border-[#B9E5F5] bg-white p-5 sm:p-6">
          <h3 className="text-xs font-semibold tracking-wide text-[#557386]">
            Nguồn tham khảo & cơ sở khoa học
          </h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#557386] sm:text-sm">
            {article.references.map((ref) => (
              <li key={ref}>{ref}</li>
            ))}
          </ul>
        </aside>
      )}

      {/* End-of-Stage Explicit Completion Checkpoint */}
      <div className="mt-10 rounded-3xl border border-[#91D5ED]/70 bg-gradient-to-br from-[#DDF3FC]/80 via-white to-[#D7F4EA]/80 p-6 text-center shadow-xs sm:p-8">
        <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#557386] uppercase">
          {isGuidedStageMode && stageMeta
            ? `Điểm kết thúc Chặng ${stageMeta.code}`
            : `Kết thúc bài ${String(article.partNumber).padStart(2, '0')} / ${String(totalParts).padStart(2, '0')}`}
        </p>

        <p className="mt-2 font-display text-lg font-semibold text-[#173B52] sm:text-xl">
          {isGuidedStageMode
            ? isFinalStageBeforeQuiz
              ? 'Bạn đã hoàn thành toàn bộ phần kiến thức nền — sẵn sàng cho Thử thách Quiz!'
              : nextStageTitle
                ? `Tiếp theo: ${nextStageTitle}`
                : 'Sẵn sàng chuyển chặng tiếp theo'
            : isFinalLibraryArticle
              ? 'Đã hoàn tất tra cứu 5 chuyên đề nguồn nước Quảng Ninh'
              : `Tiếp theo: ${nextArticle?.topicTitle ?? ''}`}
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {isGuidedStageMode ? (
            <>
              <button
                type="button"
                data-testid="complete-stage-btn"
                onClick={handleManualCompleteClick}
                className="liquid-glass-cta min-h-[52px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-[#173B52] transition-all active:scale-[0.98]"
              >
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {completedOrReached
                    ? 'TIẾP TỤC HÀNH TRÌNH'
                    : `HOÀN THÀNH CHẶNG ${stageMeta?.code ?? ''}`}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleManualCompleteClick}
              className="liquid-glass-cta min-h-[52px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-[#173B52] transition-all active:scale-[0.98]"
            >
              {isFinalLibraryArticle ? (
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isFinalLibraryArticle
                  ? 'QUAY VỀ TỔNG KẾT'
                  : 'ĐỌC BÀI TIẾP THEO'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Scroll-to-end sentinel */}
      <div ref={sentinelRef} className="h-6 w-full" aria-hidden="true" />

      <PartTransitionModal
        isOpen={isTransitionModalOpen}
        eyebrow={
          isGuidedStageMode && stageMeta
            ? `Hoàn thành Chặng ${stageMeta.code} / 08`
            : `Hoàn thành bài ${String(article.partNumber).padStart(2, '0')} / ${String(totalParts).padStart(2, '0')}`
        }
        title={
          isGuidedStageMode && stageMeta
            ? `Bạn đã hoàn thành ${stageMeta.short}!`
            : `Đã đọc xong ${article.topicTitle}`
        }
        message={
          isGuidedStageMode
            ? nextStageTitle
              ? `Tiếp theo là ${nextStageTitle}. Bạn muốn tiếp tục hành trình ngay, xem lại nội dung từ đầu hay để sau?`
              : 'Bạn đã hoàn tất phần nội dung này.'
            : isFinalLibraryArticle
              ? 'Bạn đã hoàn tất tra cứu 5 phần tri thức nguồn nước tỉnh Quảng Ninh.'
              : `Chuyên đề tiếp theo là ${nextArticle?.topicTitle ?? ''}.`
        }
        nextLabel="TIẾP TỤC HÀNH TRÌNH"
        reviewLabel="XEM LẠI NỘI DUNG"
        laterLabel="ĐỂ SAU"
        isFinalPart={isFinalLibraryArticle}
        onReview={handleReview}
        onNext={handleNext}
        onLater={handleLater}
      />
    </article>
  );
}
