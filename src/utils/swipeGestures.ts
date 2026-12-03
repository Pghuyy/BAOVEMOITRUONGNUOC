import type { MediaCategory } from '../types/journey';

export type JournalSectionFilter = MediaCategory | 'ALL';

export const JOURNAL_SECTION_ORDER: readonly JournalSectionFilter[] = [
  'ALL',
  'boi-canh',
  'chuan-bi',
  'hanh-dong',
  'thanh-qua',
] as const;

export interface SwipeGestureInput {
  deltaX: number;
  deltaY: number;
  durationMs: number;
  minDistancePx?: number;
  quickFlickDistancePx?: number;
  quickFlickMaxMs?: number;
  maxVerticalRatio?: number;
}

export type SwipeDirection = 'left' | 'right';

/**
 * Evaluates a touch gesture and returns 'left' (user swiped finger right-to-left,
 * advancing forward), 'right' (user swiped finger left-to-right, going back),
 * or null if the gesture was primarily vertical or too short.
 */
export function evaluateSwipeGesture({
  deltaX,
  deltaY,
  durationMs,
  minDistancePx = 48,
  quickFlickDistancePx = 28,
  quickFlickMaxMs = 240,
  maxVerticalRatio = 0.85,
}: SwipeGestureInput): SwipeDirection | null {
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);

  if (absX === 0) return null;
  if (absY > absX * maxVerticalRatio) {
    return null;
  }

  const isQuickFlick =
    durationMs > 0 &&
    durationMs <= quickFlickMaxMs &&
    absX >= quickFlickDistancePx;

  if (absX < minDistancePx && !isQuickFlick) {
    return null;
  }

  return deltaX < 0 ? 'left' : 'right';
}

/**
 * Returns the adjacent section filter in JOURNAL_SECTION_ORDER, skipping any
 * sections that are not present in `availableSections` (when provided).
 */
export function getAdjacentJournalSection(
  current: JournalSectionFilter,
  direction: 'next' | 'prev',
  availableSections?: readonly JournalSectionFilter[]
): JournalSectionFilter | null {
  const ordered = availableSections
    ? JOURNAL_SECTION_ORDER.filter((sec) => availableSections.includes(sec))
    : [...JOURNAL_SECTION_ORDER];

  const idx = ordered.indexOf(current);
  if (idx < 0) return null;

  const targetIdx = direction === 'next' ? idx + 1 : idx - 1;
  if (targetIdx < 0 || targetIdx >= ordered.length) {
    return null;
  }
  return ordered[targetIdx];
}

export type FieldJournalSwipeOutcome =
  | { type: 'slide'; targetSlideIndex: number }
  | { type: 'section'; targetSection: JournalSectionFilter }
  | { type: 'complete-stage' }
  | { type: 'none' };

export interface ResolveSwipeActionParams {
  direction: SwipeDirection;
  selectedCategory: JournalSectionFilter;
  activeSlideIndex: number;
  slideCount: number;
  wasAtStartEdge: boolean;
  wasAtEndEdge: boolean;
  availableSections: readonly JournalSectionFilter[];
}

/**
 * Resolves what a horizontal touch swipe inside FieldJournal should do:
 * - Navigate between slides when not at a scroll boundary
 * - Navigate smoothly between sections (ALL -> Thực trạng -> Chuẩn bị -> Hành động -> Thành quả)
 * - Trigger the stage completion transition when swiping forward past the final item/section
 */
export function resolveFieldJournalSwipeAction({
  direction,
  selectedCategory,
  activeSlideIndex,
  slideCount,
  wasAtStartEdge,
  wasAtEndEdge,
  availableSections,
}: ResolveSwipeActionParams): FieldJournalSwipeOutcome {
  if (slideCount <= 0) {
    if (direction === 'left') {
      const nextSec = getAdjacentJournalSection(
        selectedCategory,
        'next',
        availableSections
      );
      return nextSec ? { type: 'section', targetSection: nextSec } : { type: 'none' };
    }
    const prevSec = getAdjacentJournalSection(
      selectedCategory,
      'prev',
      availableSections
    );
    return prevSec ? { type: 'section', targetSection: prevSec } : { type: 'none' };
  }

  if (direction === 'left') {
    const onLastSlide = activeSlideIndex >= slideCount - 1;
    if (!onLastSlide && !wasAtEndEdge) {
      return { type: 'slide', targetSlideIndex: activeSlideIndex + 1 };
    }

    if (selectedCategory === 'ALL') {
      return wasAtEndEdge || onLastSlide ? { type: 'complete-stage' } : { type: 'none' };
    }

    const nextSec = getAdjacentJournalSection(
      selectedCategory,
      'next',
      availableSections
    );
    if (nextSec) {
      return { type: 'section', targetSection: nextSec };
    }
    return { type: 'complete-stage' };
  }

  // direction === 'right' (navigate backward)
  const onFirstSlide = activeSlideIndex <= 0;
  if (!onFirstSlide && !wasAtStartEdge) {
    return { type: 'slide', targetSlideIndex: activeSlideIndex - 1 };
  }

  const prevSec = getAdjacentJournalSection(
    selectedCategory,
    'prev',
    availableSections
  );
  if (prevSec) {
    return { type: 'section', targetSection: prevSec };
  }
  return { type: 'none' };
}
