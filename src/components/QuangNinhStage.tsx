import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Circle, Compass } from 'lucide-react';
import type { Article, MediaItem } from '../types/journey';
import { isQuangNinhStageReady, type StageMetadata } from '../utils/journeyState';
import { playWaterDrop } from '../utils/soundEffects';
import { FieldJournal } from './FieldJournal';
import { PartTransitionModal } from './PartTransitionModal';

interface QuangNinhStageProps {
  stageMeta: StageMetadata;
  nextStageTitle: string;
  realityArticle: Article;
  mediaItems: MediaItem[];
  viewedMediaIds: string[];
  readArticleIds: string[];
  isStageCompleted: boolean;
  isLoadingMedia: boolean;
  mediaFetchError: string | null;
  onMarkMediaViewed: (mediaId: string) => void;
  onMarkArticleRead: (articleId: string) => void;
  onMarkStageCompleted: () => void;
  onContinueNextStage: () => void;
}

export function QuangNinhStage({
  stageMeta,
  nextStageTitle,
  realityArticle,
  mediaItems,
  viewedMediaIds,
  readArticleIds,
  isStageCompleted,
  isLoadingMedia,
  mediaFetchError,
  onMarkMediaViewed,
  onMarkArticleRead,
  onMarkStageCompleted,
  onContinueNextStage,
}: QuangNinhStageProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const [hasReachedArticleEnd, setHasReachedArticleEnd] = useState(
    isStageCompleted || readArticleIds.includes(realityArticle.id)
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const galleryContainerRef = useRef<HTMLDivElement | null>(null);
  const modalDismissedRef = useRef<boolean>(isStageCompleted);

  const publishedItems = useMemo(
    () => mediaItems.filter((item) => item.isPublished),
    [mediaItems]
  );

  const viewedMediaCount = publishedItems.filter((item) =>
    viewedMediaIds.includes(item.id)
  ).length;

  const allMediaViewed =
    publishedItems.length === 0 || viewedMediaCount >= publishedItems.length;

  const stageReady = isQuangNinhStageReady(
    viewedMediaIds,
    publishedItems,
    hasReachedArticleEnd
      ? Array.from(new Set([...readArticleIds, realityArticle.id]))
      : readArticleIds,
    realityArticle.id
  );

  // Mark Chặng 04 completed & open modal once as soon as both gates are satisfied
  useEffect(() => {
    if (!stageReady) return;
    if (!isStageCompleted) {
      onMarkStageCompleted();
    }
    if (!modalDismissedRef.current) {
      modalDismissedRef.current = true;
      setIsModalOpen(true);
    }
  }, [isStageCompleted, onMarkStageCompleted, stageReady]);

  useEffect(() => {
    const sentinelEl = sentinelRef.current;
    if (!sentinelEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry || !entry.isIntersecting) return;
        if (window.scrollY <= 80 && !isStageCompleted) return;
        setHasReachedArticleEnd(true);
        onMarkArticleRead(realityArticle.id);
      },
      { root: null, threshold: 0.1 }
    );

    observer.observe(sentinelEl);
    return () => {
      observer.disconnect();
    };
  }, [isStageCompleted, onMarkArticleRead, realityArticle.id]);

  const handleReview = useCallback(() => {
    modalDismissedRef.current = true;
    setIsModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLater = useCallback(() => {
    modalDismissedRef.current = true;
    setIsModalOpen(false);
  }, []);

  const handleNext = useCallback(() => {
    modalDismissedRef.current = true;
    setIsModalOpen(false);
    onMarkArticleRead(realityArticle.id);
    onMarkStageCompleted();
    onContinueNextStage();
  }, [
    onContinueNextStage,
    onMarkArticleRead,
    onMarkStageCompleted,
    realityArticle.id,
  ]);

  return (
    <section className="w-full py-6 sm:py-10 pb-safe">
      {/* Stage 04 Guided Introduction + 2-Task Checklist */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl border border-[#91D5ED]/65 bg-gradient-to-br from-[#DDF3FC]/80 via-white to-[#D7F4EA]/70 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tabular text-xs font-semibold text-[#173B52]">
              Chặng {stageMeta.code} / 08 · Tư liệu & Thực trạng Quảng Ninh
            </span>
            {isStageCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D7F4EA] px-3 py-1 text-[11px] font-semibold text-[#125C45]">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đã hoàn thành</span>
              </span>
            )}
          </div>

          <h1
            className="mt-2 font-display text-2xl font-semibold text-[#173B52] sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {stageMeta.title}
          </h1>

          <p className="mt-2 text-xs font-semibold text-[#173B52] sm:text-sm">
            Mục tiêu: {stageMeta.goal}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#557386]">
            Hướng dẫn: {stageMeta.guide}
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-2xl border border-[#B9E5F5] bg-white/90 px-3.5 py-2.5 text-xs">
              {allMediaViewed ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#125C45]" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-[#557386]" aria-hidden="true" />
              )}
              <span className="font-medium text-[#173B52]">
                1. Xem tư liệu Quảng Ninh ({viewedMediaCount}/{publishedItems.length})
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-[#B9E5F5] bg-white/90 px-3.5 py-2.5 text-xs">
              {hasReachedArticleEnd ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#125C45]" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-[#557386]" aria-hidden="true" />
              )}
              <span className="font-medium text-[#173B52]">
                2. Đọc hết phân tích Thực trạng hiện nay
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Media Fetch Note */}
      {mediaFetchError && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6">
          <p className="rounded-2xl border border-[#B9E5F5] bg-[#DDF3FC] px-4 py-2.5 text-xs text-[#173B52]">
            {mediaFetchError}
          </p>
        </div>
      )}

      {/* Part 1 of Stage 04: Visual Documentation Gallery */}
      <div ref={galleryContainerRef} className="mt-8">
        {isLoadingMedia ? (
          <div className="mx-auto flex min-h-[260px] max-w-6xl items-center justify-center px-4 text-sm text-[#557386]">
            Đang tải tư liệu Quảng Ninh...
          </div>
        ) : (
          <FieldJournal
            items={mediaItems}
            viewedMediaIds={viewedMediaIds}
            embeddedInStage
            onMarkMediaViewed={onMarkMediaViewed}
          />
        )}
      </div>

      {/* Part 2 of Stage 04: Deep Reality Essay (ARTICLES[2]) */}
      <article className="mx-auto mt-12 w-full max-w-3xl px-4 sm:px-6">
        <header className="space-y-3 border-t border-[#B9E5F5] pt-8">
          <p className="text-xs font-semibold tracking-wide text-[#557386]">
            Phân tích chuyên đề · {realityArticle.topicTitle}
          </p>
          <h2
            className="font-display text-2xl font-semibold leading-tight text-[#173B52] sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {realityArticle.title}
          </h2>
          <p className="text-sm leading-relaxed text-[#557386] sm:text-base">
            {realityArticle.subtitle}
          </p>
        </header>

        <figure className="mt-6">
          <div className="overflow-hidden rounded-3xl border border-[#B9E5F5]/80 bg-white p-2 shadow-xs">
            {!imageFailed ? (
              <img
                src={realityArticle.imageUrl}
                alt={realityArticle.imageCaption}
                referrerPolicy="no-referrer"
                onError={() => setImageFailed(true)}
                className="aspect-[16/10] w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-[#DDF3FC] p-6 text-sm text-[#557386]">
                {realityArticle.title}
              </div>
            )}
          </div>
          <figcaption className="mt-2 text-xs italic text-[#557386]">
            {realityArticle.imageCaption}
          </figcaption>
        </figure>

        {realityArticle.keyMetrics && realityArticle.keyMetrics.length > 0 && (
          <div
            aria-label="Số liệu nổi bật tại Quảng Ninh"
            className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            {realityArticle.keyMetrics.map((metric) => (
              <div
                key={`${realityArticle.id}-${metric.label}`}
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

        <div className="mt-8 space-y-8">
          {realityArticle.sections.map((section, secIdx) => (
            <section key={section.heading} className="space-y-4">
              <h3 className="font-display text-xl font-semibold text-[#173B52] sm:text-2xl">
                {section.heading}
              </h3>
              {section.paragraphs.map((paragraph, pIdx) => (
                <p
                  key={`${secIdx}-${pIdx}`}
                  className="text-[15px] leading-[1.85] text-[#173B52] sm:text-base"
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

        {realityArticle.references.length > 0 && (
          <aside className="mt-10 rounded-3xl border border-[#B9E5F5] bg-white p-5 sm:p-6">
            <h3 className="text-xs font-semibold tracking-wide text-[#557386]">
              Nguồn tham khảo
            </h3>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#557386] sm:text-sm">
              {realityArticle.references.map((ref) => (
                <li key={ref}>{ref}</li>
              ))}
            </ul>
          </aside>
        )}

        {/* Checkpoint Box */}
        <div className="mt-10 rounded-3xl border border-[#91D5ED]/70 bg-gradient-to-br from-[#DDF3FC]/80 via-white to-[#D7F4EA]/80 p-6 text-center shadow-xs sm:p-8">
          <p className="font-mono-tabular text-xs font-semibold tracking-wider text-[#557386] uppercase">
            Điểm kiểm tra Chặng 04 / 08
          </p>
          <p className="mt-2 font-display text-lg font-semibold text-[#173B52] sm:text-xl">
            {stageReady || isStageCompleted
              ? `Tiếp theo: ${nextStageTitle}`
              : 'Cần xem đủ bộ tư liệu phía trên và đọc hết phần phân tích để mở khóa Chặng 05'}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {!allMediaViewed && (
              <button
                type="button"
                onClick={() => {
                  playWaterDrop();
                  galleryContainerRef.current?.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                  });
                }}
                className="min-h-[48px] inline-flex items-center justify-center rounded-full border border-[#B9E5F5] bg-white px-6 py-3 text-xs font-semibold text-[#173B52] hover:bg-[#DDF3FC]"
              >
                Lên xem nốt tư liệu ({viewedMediaCount}/{publishedItems.length})
              </button>
            )}

            <button
              type="button"
              data-testid="complete-stage-btn"
              disabled={!stageReady && !isStageCompleted}
              onClick={() => {
                playWaterDrop();
                onMarkArticleRead(realityArticle.id);
                onMarkStageCompleted();
                setIsModalOpen(true);
              }}
              className="liquid-glass-cta min-h-[52px] w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-sm font-bold tracking-wide text-[#173B52] transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>TIẾP TỤC HÀNH TRÌNH</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div ref={sentinelRef} className="h-6 w-full" aria-hidden="true" />
      </article>

      <PartTransitionModal
        isOpen={isModalOpen}
        eyebrow="Hoàn thành Chặng 04 / 08"
        title="Đã hoàn thành Góc nhìn Quảng Ninh!"
        message={`Tiếp theo là ${nextStageTitle}. Bạn muốn tiếp tục hành trình ngay, xem lại nội dung hay để sau?`}
        nextLabel="TIẾP TỤC HÀNH TRÌNH"
        reviewLabel="XEM LẠI NỘI DUNG"
        laterLabel="ĐỂ SAU"
        onReview={handleReview}
        onNext={handleNext}
        onLater={handleLater}
      />
    </section>
  );
}
