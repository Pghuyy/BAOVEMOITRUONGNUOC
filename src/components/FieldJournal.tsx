import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Maximize2,
  MoveRight,
  Pause,
  Play,
} from 'lucide-react';
import type { MediaCategory, MediaItem } from '../types/journey';
import { PROJECT_CONTENT } from '../data/journeyData';
import {
  MEDIA_CATEGORY_LABELS,
  MEDIA_CATEGORY_SHORT,
  SAMPLE_MEDIA_DISCLAIMER,
} from '../data/mediaData';
import { MediaViewer } from './MediaViewer';
import { PartTransitionModal } from './PartTransitionModal';
import {
  playSectionCompleteTinh,
  playSlideSwipe,
  playWaterDrop,
} from '../utils/soundEffects';
import {
  evaluateSwipeGesture,
  getAdjacentJournalSection,
  JOURNAL_SECTION_ORDER,
  type JournalSectionFilter,
  resolveFieldJournalSwipeAction,
} from '../utils/swipeGestures';

interface FieldJournalProps {
  items: MediaItem[];
  viewedMediaIds?: string[];
  embeddedInStage?: boolean;
  onMarkMediaViewed?: (mediaId: string) => void;
  onCompleteStage?: () => void;
}

interface TouchTracker {
  active: boolean;
  startX: number;
  startY: number;
  startTime: number;
  startScrollLeft: number;
  wasAtStartEdge: boolean;
  wasAtEndEdge: boolean;
}

export function FieldJournal({
  items,
  viewedMediaIds = [],
  embeddedInStage = false,
  onMarkMediaViewed,
  onCompleteStage,
}: FieldJournalProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<JournalSectionFilter>('ALL');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [showEndModal, setShowEndModal] = useState(false);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [brokenImageIds, setBrokenImageIds] = useState<Record<string, boolean>>({});
  const [edgePullX, setEdgePullX] = useState(0);
  const [edgePreviewText, setEdgePreviewText] = useState<string | null>(null);

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLElement | null>>([]);
  const modalDismissedRef = useRef<boolean>(false);
  const prevSlideIndexRef = useRef<number>(0);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});

  const galleryTouchRef = useRef<TouchTracker>({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    startScrollLeft: 0,
    wasAtStartEdge: true,
    wasAtEndEdge: false,
  });
  const sectionTouchRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    startTime: number;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
  });

  const dragStateRef = useRef<{
    isDown: boolean;
    startX: number;
    scrollLeft: number;
    hasDragged: boolean;
  }>({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    hasDragged: false,
  });

  const publishedItems = useMemo(
    () =>
      [...items]
        .filter((item) => item.isPublished)
        .sort((a, b) => a.order - b.order),
    [items]
  );

  const availableSections = useMemo<JournalSectionFilter[]>(() => {
    const present = new Set(publishedItems.map((item) => item.category));
    return JOURNAL_SECTION_ORDER.filter(
      (sec) => sec === 'ALL' || present.has(sec)
    );
  }, [publishedItems]);

  const filteredItems = useMemo(() => {
    if (selectedCategory === 'ALL') return publishedItems;
    return publishedItems.filter((item) => item.category === selectedCategory);
  }, [publishedItems, selectedCategory]);

  // Mark currently active visible slide as viewed
  useEffect(() => {
    const current = filteredItems[activeSlideIndex];
    if (current && onMarkMediaViewed) {
      onMarkMediaViewed(current.id);
    }
  }, [activeSlideIndex, filteredItems, onMarkMediaViewed]);

  // Reset scroll & active index when switching category filter
  useEffect(() => {
    setActiveSlideIndex(0);
    prevSlideIndexRef.current = 0;
    setEdgePullX(0);
    setEdgePreviewText(null);
    setShowEndModal(false);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ left: 0, behavior: 'instant' });
    }
  }, [selectedCategory, filteredItems.length]);

  const scrollToSlide = (targetIdx: number) => {
    const clampedIdx = Math.max(0, Math.min(filteredItems.length - 1, targetIdx));
    const container = scrollerRef.current;
    const targetEl = slideRefs.current[clampedIdx];
    if (!container || !targetEl) return;

    const targetLeft =
      targetEl.offsetLeft - (container.clientWidth - targetEl.offsetWidth) / 2;
    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: 'smooth',
    });
    setActiveSlideIndex(clampedIdx);
    prevSlideIndexRef.current = clampedIdx;
    playSlideSwipe();
  };

  const switchSection = (nextSection: JournalSectionFilter) => {
    if (nextSection === selectedCategory) return;
    playSlideSwipe();
    setSelectedCategory(nextSection);
  };

  const formatSectionLabel = (section: JournalSectionFilter): string =>
    section === 'ALL' ? 'Tất cả' : MEDIA_CATEGORY_SHORT[section];

  const handleScroll = () => {
    const container = scrollerRef.current;
    if (!container || filteredItems.length === 0) return;

    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slideRefs.current.forEach((el, idx) => {
      if (!el) return;
      const elCenter = el.offsetLeft + el.offsetWidth / 2;
      const dist = Math.abs(elCenter - containerCenter);
      if (dist < closestDistance) {
        closestDistance = dist;
        closestIndex = idx;
      }
    });

    if (closestIndex !== prevSlideIndexRef.current) {
      prevSlideIndexRef.current = closestIndex;
      playSlideSwipe();
    }
    setActiveSlideIndex(closestIndex);

    if (
      !embeddedInStage &&
      !modalDismissedRef.current &&
      closestIndex >= filteredItems.length - 1 &&
      filteredItems.length > 1 &&
      selectedCategory === 'ALL'
    ) {
      modalDismissedRef.current = true;
      setShowEndModal(true);
    }
  };

  const handleGalleryTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement;
    if (target.closest('video')) return;

    const container = scrollerRef.current;
    const touch = e.touches[0];
    if (!container || !touch) return;

    const atStart = container.scrollLeft <= 12;
    const atEnd =
      container.scrollLeft + container.clientWidth >= container.scrollWidth - 12;

    galleryTouchRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      startScrollLeft: container.scrollLeft,
      wasAtStartEdge: atStart,
      wasAtEndEdge: atEnd,
    };
  };

  const handleGalleryTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const tracker = galleryTouchRef.current;
    const touch = e.touches[0];
    if (!tracker.active || !touch) return;

    const deltaX = touch.clientX - tracker.startX;
    const deltaY = touch.clientY - tracker.startY;
    if (Math.abs(deltaY) > Math.abs(deltaX) * 0.9) {
      if (edgePullX !== 0) {
        setEdgePullX(0);
        setEdgePreviewText(null);
      }
      return;
    }

    if (tracker.wasAtEndEdge && deltaX < -10) {
      const clamped = Math.max(-36, Math.round(deltaX * 0.32));
      setEdgePullX(clamped);
      const nextSec =
        selectedCategory === 'ALL'
          ? null
          : getAdjacentJournalSection(selectedCategory, 'next', availableSections);
      if (nextSec) {
        setEdgePreviewText(`Vuốt tiếp sang mục ${formatSectionLabel(nextSec)} →`);
      }
    } else if (tracker.wasAtStartEdge && deltaX > 10) {
      const prevSec = getAdjacentJournalSection(
        selectedCategory,
        'prev',
        availableSections
      );
      if (prevSec) {
        const clamped = Math.min(36, Math.round(deltaX * 0.32));
        setEdgePullX(clamped);
        setEdgePreviewText(`← Vuốt quay lại mục ${formatSectionLabel(prevSec)}`);
      }
    } else if (edgePullX !== 0) {
      setEdgePullX(0);
      setEdgePreviewText(null);
    }
  };

  const handleGalleryTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const tracker = galleryTouchRef.current;
    if (!tracker.active) return;
    tracker.active = false;
    setEdgePullX(0);
    setEdgePreviewText(null);

    const touch = e.changedTouches[0];
    const container = scrollerRef.current;
    if (!touch || !container) return;

    const deltaX = touch.clientX - tracker.startX;
    const deltaY = touch.clientY - tracker.startY;
    const durationMs = Date.now() - tracker.startTime;

    const direction = evaluateSwipeGesture({ deltaX, deltaY, durationMs });
    if (!direction) return;

    const outcome = resolveFieldJournalSwipeAction({
      direction,
      selectedCategory,
      activeSlideIndex,
      slideCount: filteredItems.length,
      wasAtStartEdge: tracker.wasAtStartEdge,
      wasAtEndEdge: tracker.wasAtEndEdge,
      availableSections,
    });

    if (outcome.type === 'section') {
      switchSection(outcome.targetSection);
      return;
    }

    if (outcome.type === 'complete-stage' && !embeddedInStage) {
      modalDismissedRef.current = true;
      setShowEndModal(true);
      return;
    }

    if (outcome.type === 'slide') {
      const movedNative =
        Math.abs(container.scrollLeft - tracker.startScrollLeft) >= 36;
      if (!movedNative) {
        scrollToSlide(outcome.targetSlideIndex);
      }
    }
  };

  const handleSectionBarTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    if (!touch) return;
    sectionTouchRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
    };
  };

  const handleSectionBarTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const tracker = sectionTouchRef.current;
    if (!tracker.active) return;
    tracker.active = false;

    const touch = e.changedTouches[0];
    if (!touch) return;

    const direction = evaluateSwipeGesture({
      deltaX: touch.clientX - tracker.startX,
      deltaY: touch.clientY - tracker.startY,
      durationMs: Date.now() - tracker.startTime,
    });
    if (!direction) return;

    const target = getAdjacentJournalSection(
      selectedCategory,
      direction === 'left' ? 'next' : 'prev',
      availableSections
    );
    if (target) {
      switchSection(target);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const target = e.target as HTMLElement;
    if (target.closest('button, video, a, input')) return;

    const container = scrollerRef.current;
    if (!container) return;
    dragStateRef.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: container.scrollLeft,
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    const container = scrollerRef.current;
    if (!drag.isDown || !container) return;
    const deltaX = e.clientX - drag.startX;
    if (Math.abs(deltaX) > 6) {
      drag.hasDragged = true;
    }
    container.scrollLeft = drag.scrollLeft - deltaX;
  };

  const handlePointerUp = () => {
    dragStateRef.current.isDown = false;
    window.setTimeout(() => {
      dragStateRef.current.hasDragged = false;
    }, 60);
  };

  const toggleVideoPlay = (id: string) => {
    const vid = videoRefs.current[id];
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
    } else {
      vid.pause();
    }
  };

  const hasSampleItems = publishedItems.some((item) => item.isSample);
  const hasRealUploadedItems = publishedItems.some(
    (item) => item.storageSource === 'supabase' && !item.isSample
  );
  const viewedCount = publishedItems.filter((item) =>
    viewedMediaIds.includes(item.id)
  ).length;

  const nextSection = getAdjacentJournalSection(
    selectedCategory,
    'next',
    availableSections
  );
  const prevSection = getAdjacentJournalSection(
    selectedCategory,
    'prev',
    availableSections
  );

  return (
    <div className="w-full">
      {/* Gallery Header */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-3 border-b border-[#B9E5F5] pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#173B52] sm:text-2xl">
              Góc nhìn qua tư liệu nguồn nước Quảng Ninh
            </h2>
            <p className="mt-1 max-w-2xl text-xs sm:text-sm leading-relaxed text-[#557386]">
              {hasRealUploadedItems
                ? 'Bộ tư liệu ảnh và video thực tế về môi trường nước tại Thành phố Quảng Ninh.'
                : 'Bộ ảnh minh họa các điểm nóng và hệ sinh thái nguồn nước đặc trưng tại Thành phố Quảng Ninh.'}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-[#173B52] shrink-0">
            <span>
              Đã xem {String(viewedCount).padStart(2, '0')} /{' '}
              {String(publishedItems.length).padStart(2, '0')} tư liệu
            </span>
          </div>
        </div>

        {/* Honest Source Disclaimer */}
        {hasSampleItems && (
          <div
            role="note"
            className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#B9E5F5] bg-[#DDF3FC]/65 px-4 py-3 text-xs leading-relaxed text-[#173B52]"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#173B52]" aria-hidden="true" />
            <span>{SAMPLE_MEDIA_DISCLAIMER}</span>
          </div>
        )}

        {/* Filter Tabs + Slide Navigation Controls */}
        <div
          onTouchStart={handleSectionBarTouchStart}
          onTouchEnd={handleSectionBarTouchEnd}
          className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
        >
          <div
            role="tablist"
            aria-label="Chủ đề tư liệu Quảng Ninh"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'ALL'}
              onClick={() => {
                playWaterDrop();
                setSelectedCategory('ALL');
              }}
              className={`min-h-[42px] rounded-full px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === 'ALL'
                  ? 'bg-[#91D5ED] text-[#173B52] font-semibold shadow-xs'
                  : 'bg-white border border-[#B9E5F5] text-[#557386] hover:text-[#173B52] hover:border-[#91D5ED]'
              }`}
            >
              Tất cả ({publishedItems.length})
            </button>
            {(Object.keys(MEDIA_CATEGORY_SHORT) as MediaCategory[]).map((cat) => {
              const count = publishedItems.filter(
                (item) => item.category === cat
              ).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => {
                    playWaterDrop();
                    setSelectedCategory(cat);
                  }}
                  className={`min-h-[42px] rounded-full px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedCategory === cat
                      ? 'bg-[#91D5ED] text-[#173B52] font-semibold shadow-xs'
                      : 'bg-white border border-[#B9E5F5] text-[#557386] hover:text-[#173B52] hover:border-[#91D5ED]'
                  }`}
                >
                  {MEDIA_CATEGORY_SHORT[cat]} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF3FC]/80 px-3 py-1.5 text-xs font-medium text-[#173B52]">
              <span>Vuốt ngang để xem tư liệu</span>
              <MoveRight
                className="h-3.5 w-3.5 shrink-0 text-[#173B52] animate-swipe-nudge"
                aria-hidden="true"
              />
            </div>

            {filteredItems.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={activeSlideIndex <= 0}
                  onClick={() => scrollToSlide(activeSlideIndex - 1)}
                  aria-label="Tư liệu trước"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-[#B9E5F5] bg-white text-[#173B52] hover:bg-[#DDF3FC] disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={activeSlideIndex >= filteredItems.length - 1}
                  onClick={() => scrollToSlide(activeSlideIndex + 1)}
                  aria-label="Tư liệu tiếp theo"
                  className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border border-[#B9E5F5] bg-white text-[#173B52] hover:bg-[#DDF3FC] disabled:opacity-40"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Swipe Gallery */}
      {filteredItems.length === 0 ? (
        <div className="mx-auto mt-6 max-w-3xl px-4 sm:px-6">
          <div className="rounded-3xl border border-[#B9E5F5] bg-white p-8 text-center">
            <p className="text-sm font-medium text-[#173B52]">
              Chưa có tư liệu công khai nào trong chủ đề này.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className="mt-4 min-h-[44px] rounded-full bg-[#DDF3FC] px-5 py-2.5 text-xs font-semibold text-[#173B52] hover:bg-[#B9E5F5]"
            >
              Xem tất cả tư liệu
            </button>
          </div>
        </div>
      ) : (
        <div className="relative mt-5">
          {edgePreviewText && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none mx-auto mb-2 flex w-fit items-center rounded-full border border-[#91D5ED] bg-[#DDF3FC]/95 px-4 py-1.5 text-xs font-semibold text-[#173B52] shadow-xs"
            >
              {edgePreviewText}
            </div>
          )}

          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            onTouchStart={handleGalleryTouchStart}
            onTouchMove={handleGalleryTouchMove}
            onTouchEnd={handleGalleryTouchEnd}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              transform:
                edgePullX !== 0 ? `translate3d(${edgePullX}px, 0, 0)` : undefined,
              transition: edgePullX === 0 ? 'transform 220ms ease-out' : 'none',
            }}
            aria-label="Dòng ảnh và video tư liệu Quảng Ninh"
            className="gallery-scroll flex w-full cursor-grab active:cursor-grabbing gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory px-4 sm:px-6 lg:px-10 pb-5"
          >
            {filteredItems.map((item, idx) => {
              const isPlaying = playingVideoId === item.id;
              const isViewed = viewedMediaIds.includes(item.id);
              const isRealQuangNinh =
                item.storageSource === 'supabase' && !item.isSample;

              return (
                <article
                  key={item.id}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  className="snap-center shrink-0 w-[86vw] sm:w-[74vw] md:w-[620px] lg:w-[680px] flex flex-col justify-between rounded-3xl border border-[#B9E5F5]/80 bg-white p-3.5 sm:p-5 shadow-[0_12px_36px_-14px_rgba(23,59,82,0.12)]"
                >
                  <div className="relative overflow-hidden rounded-2xl bg-[#102A3C]/5">
                    <div className="relative aspect-[16/10] w-full">
                      {item.type === 'video' ? (
                        <video
                          ref={(el) => {
                            videoRefs.current[item.id] = el;
                          }}
                          src={item.url}
                          controls
                          playsInline
                          preload="metadata"
                          onPlay={() => setPlayingVideoId(item.id)}
                          onPause={() =>
                            setPlayingVideoId((prev) =>
                              prev === item.id ? null : prev
                            )
                          }
                          className="h-full w-full bg-[#102A3C] object-contain"
                        />
                      ) : !brokenImageIds[item.id] && item.url ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (!dragStateRef.current.hasDragged) {
                              onMarkMediaViewed?.(item.id);
                              setViewerIndex(idx);
                            }
                          }}
                          aria-label={`Xem toàn màn hình: ${item.title}`}
                          className="group relative block h-full w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52]"
                        >
                          <img
                            src={item.url}
                            alt={item.caption || item.title}
                            referrerPolicy="no-referrer"
                            loading={idx <= 1 ? 'eager' : 'lazy'}
                            draggable={false}
                            onError={() =>
                              setBrokenImageIds((prev) => ({
                                ...prev,
                                [item.id]: true,
                              }))
                            }
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </button>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-[#EAF6FC] p-6 text-center">
                          <p className="text-sm font-medium text-[#173B52]">
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs text-[#557386]">
                            Chưa tải được hình ảnh. Vui lòng kiểm tra kết nối mạng.
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onMarkMediaViewed?.(item.id);
                          setViewerIndex(idx);
                        }}
                        aria-label={`Mở toàn màn hình ${item.title}`}
                        className="liquid-glass absolute right-3 top-3 min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-full text-[#173B52] transition-colors hover:bg-white"
                      >
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 px-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#557386]">
                        <span className="font-mono-tabular font-semibold text-[#173B52]">
                          {String(idx + 1).padStart(2, '0')} /{' '}
                          {String(filteredItems.length).padStart(2, '0')}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#173B52]">
                          {MEDIA_CATEGORY_LABELS[item.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {isRealQuangNinh
                            ? `Tư liệu thực tế tại Quảng Ninh (${item.location})`
                            : 'Ảnh minh họa sưu tầm'}
                        </span>
                        {isViewed && (
                          <span className="inline-flex items-center gap-1 font-semibold text-[#125C45]">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Đã xem</span>
                          </span>
                        )}
                      </div>

                      {item.type === 'video' && (
                        <button
                          type="button"
                          onClick={() => toggleVideoPlay(item.id)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full border border-[#B9E5F5] bg-[#DDF3FC] px-3.5 py-1.5 text-xs font-semibold text-[#173B52] hover:bg-[#B9E5F5]"
                        >
                          {isPlaying ? (
                            <>
                              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tạm dừng</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Phát video</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[#173B52] sm:text-xl">
                      {item.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-[#557386] sm:text-[15px]">
                      {item.caption}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Slide Dots + Quick Section Switch */}
          <div className="mx-auto mt-2 flex max-w-xl items-center justify-center gap-3 px-4">
            {prevSection && (
              <button
                type="button"
                onClick={() => switchSection(prevSection)}
                aria-label={`Quay lại mục ${formatSectionLabel(prevSection)}`}
                className="min-h-[40px] rounded-full px-2.5 text-xs font-medium text-[#557386] transition-colors hover:bg-[#DDF3FC]/70 hover:text-[#173B52]"
              >
                ‹ {formatSectionLabel(prevSection)}
              </button>
            )}

            <div className="flex items-center justify-center gap-1">
              {filteredItems.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSlide(idx)}
                  aria-label={`Chuyển tới tư liệu ${idx + 1}: ${item.title}`}
                  aria-current={idx === activeSlideIndex ? 'true' : undefined}
                  className="flex min-h-[36px] min-w-[20px] items-center justify-center px-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52]"
                >
                  <span
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === activeSlideIndex
                        ? 'w-7 bg-[#173B52]'
                        : viewedMediaIds.includes(item.id)
                          ? 'w-2.5 bg-[#4FD1A5]'
                          : 'w-2 bg-[#B9E5F5]'
                    }`}
                  />
                </button>
              ))}
            </div>

            {nextSection && (
              <button
                type="button"
                onClick={() => switchSection(nextSection)}
                aria-label={`Chuyển sang mục ${formatSectionLabel(nextSection)}`}
                className="min-h-[40px] rounded-full px-2.5 text-xs font-medium text-[#557386] transition-colors hover:bg-[#DDF3FC]/70 hover:text-[#173B52]"
              >
                {formatSectionLabel(nextSection)} ›
              </button>
            )}
          </div>
        </div>
      )}

      {viewerIndex !== null && filteredItems.length > 0 && (
        <MediaViewer
          items={filteredItems}
          activeIndex={viewerIndex}
          onClose={() => setViewerIndex(null)}
          onChangeIndex={(nextIdx) => {
            const viewedItem = filteredItems[nextIdx];
            if (viewedItem) onMarkMediaViewed?.(viewedItem.id);
            setViewerIndex(nextIdx);
          }}
        />
      )}

      {!embeddedInStage && onCompleteStage && (
        <PartTransitionModal
          isOpen={showEndModal}
          eyebrow="Tư liệu Quảng Ninh"
          title="Bạn đã xem hết bộ tư liệu!"
          message={PROJECT_CONTENT.journalTransitionQuote}
          nextLabel="TIẾP TỤC HÀNH TRÌNH"
          reviewLabel="XEM LẠI NỘI DUNG"
          laterLabel="ĐỂ SAU"
          onReview={() => {
            setShowEndModal(false);
            scrollToSlide(0);
          }}
          onNext={() => {
            setShowEndModal(false);
            playSectionCompleteTinh();
            onCompleteStage();
          }}
          onLater={() => setShowEndModal(false)}
        />
      )}
    </div>
  );
}
