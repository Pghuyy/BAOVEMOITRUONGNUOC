import type {
  Article,
  ArticlePartCode,
  JourneyStage,
  JourneyState,
  LocalContextConfig,
  MediaItem,
  QuizQuestion,
} from '../types/journey';

export const STAGE_ORDER: readonly JourneyStage[] = [
  'intro',
  'env-role',
  'water-role',
  'quang-ninh',
  'causes-impacts',
  'solutions',
  'quiz',
  'dashboard',
] as const;

export interface StageMetadata {
  code: string;
  short: string;
  title: string;
  goal: string;
  guide: string;
}

export const STAGE_LABELS: Record<JourneyStage, StageMetadata> = {
  intro: {
    code: '01',
    short: 'Mở đầu',
    title: '01 · Mở đầu – BLUE TRACE',
    goal: 'Khởi động hành trình tìm hiểu và bảo vệ môi trường nước tại Thành phố Quảng Ninh.',
    guide: 'Nhấn “Bắt đầu khám phá” để bước vào Chặng 02: Vai trò của môi trường.',
  },
  'env-role': {
    code: '02',
    short: 'Môi trường',
    title: '02 · Vai trò của môi trường',
    goal: 'Tổng hợp 3 chức năng sinh thái cốt lõi từ rừng đầu nguồn đến vịnh biển Thành phố Quảng Ninh.',
    guide: 'Đọc tổng hợp số liệu và chuyển sang Chặng 03.',
  },
  'water-role': {
    code: '03',
    short: 'Nguồn nước',
    title: '03 · Vai trò của nguồn nước',
    goal: 'Hiểu đặc điểm sông ngắn dốc, mạng lưới hồ chứa và vùng nước lợ nuôi biển Thành phố Quảng Ninh.',
    guide: 'Theo dõi các số liệu thủy văn và chuyển sang Chặng 04.',
  },
  'quang-ninh': {
    code: '04',
    short: 'Thực trạng',
    title: '04 · Thực trạng Thành phố Quảng Ninh',
    goal: 'Quan sát tư liệu Thành phố Quảng Ninh và tổng hợp bốn nguồn áp lực tác động trực tiếp hiện nay.',
    guide: 'Xem trọn bộ tư liệu và phần tổng hợp thực trạng để mở khóa Chặng 05.',
  },
  'causes-impacts': {
    code: '05',
    short: 'Hệ quả',
    title: '05 · Nguyên nhân và hệ quả',
    goal: 'Tổng hợp hậu quả từ phú dưỡng, vi nhựa hải sản đến thiếu nước ngọt vùng đảo.',
    guide: 'Đọc phần phân tích hệ quả để mở khóa Chặng 06.',
  },
  solutions: {
    code: '06',
    short: 'Giải pháp',
    title: '06 · Giải pháp bảo vệ nguồn nước',
    goal: 'Xác định các giải pháp thiết thực từ gia đình, nhà trường đến sản xuất xanh tại Thành phố Quảng Ninh.',
    guide: 'Hoàn thành phần giải pháp để mở khóa Thử thách BLUE TRACE – Quiz.',
  },
  quiz: {
    code: '07',
    short: 'Quiz',
    title: '07 · Thử thách BLUE TRACE – Quiz',
    goal: 'Kiểm chứng lại toàn bộ kiến thức về môi trường nước Thành phố Quảng Ninh qua 9 câu hỏi tổng hợp.',
    guide: 'Chọn và xác nhận đủ 9 câu để xem kết quả và mở trang Tổng kết.',
  },
  dashboard: {
    code: '08',
    short: 'Cam kết',
    title: '08 · Tổng kết và cam kết xanh',
    goal: 'Nhìn lại kết quả hành trình và xác nhận hành động bảo vệ nguồn nước.',
    guide: 'Chọn ít nhất 1 hành động thiết thực và bấm “Xác nhận cam kết xanh”.',
  },
};

export const DEFAULT_LOCAL_CONTEXT: LocalContextConfig = {
  locationName: 'Thành phố Quảng Ninh (Hạ Long – Cẩm Phả – Uông Bí)',
  waterBodyName: 'vịnh Hạ Long, vịnh Cửa Lục, sông Ba Chẽ và hồ Yên Lập',
  localObservation:
    'Tư liệu môi trường địa phương phản ánh áp lực từ nước thải đô thị bám vịnh, rác nhựa trôi theo cống dốc sau mưa lớn và mảnh phao xốp nuôi biển.',
};

const LEGACY_STAGE_MAP: Record<string, JourneyStage> = {
  'field-journal': 'quang-ninh',
  'knowledge-library': 'solutions',
};

export function createInitialJourneyState(): JourneyState {
  return {
    currentStage: 'intro',
    completedStages: [],
    viewedMediaIds: [],
    quizAnswers: {},
    quizConfirmedIds: [],
    quizSubmitted: false,
    quizElapsedSeconds: 0,
    readArticleIds: [],
    committedActionIds: [],
    commitmentsConfirmed: false,
    localContext: { ...DEFAULT_LOCAL_CONTEXT },
  };
}

export function getStageIndex(stage: JourneyStage): number {
  return STAGE_ORDER.indexOf(stage);
}

/**
 * Guided linear journey check:
 * - Intro is always accessible.
 * - Any stage already completed or whose immediately preceding stage is completed is accessible.
 * - Dashboard (08) strictly requires all prior stages ('intro' through 'quiz') to be completed.
 */
export function canAccessStage(stage: JourneyStage, state: JourneyState): boolean {
  if (stage === 'intro') return true;
  if (state.completedStages.includes(stage)) {
    return true;
  }
  const idx = getStageIndex(stage);
  if (idx <= 0) return true;
  if (stage === 'dashboard') {
    return (
      state.completedStages.includes('intro') &&
      state.completedStages.includes('env-role') &&
      state.completedStages.includes('water-role') &&
      state.completedStages.includes('quang-ninh') &&
      state.completedStages.includes('causes-impacts') &&
      state.completedStages.includes('solutions') &&
      state.completedStages.includes('quiz')
    );
  }
  const prevStage = STAGE_ORDER[idx - 1];
  return state.completedStages.includes(prevStage);
}

export function markStageCompleted(
  state: JourneyState,
  stage: JourneyStage
): JourneyState {
  if (state.completedStages.includes(stage)) {
    return state;
  }
  return {
    ...state,
    completedStages: [...state.completedStages, stage],
  };
}

export function advanceFromStage(
  state: JourneyState,
  fromStage: JourneyStage
): JourneyState {
  const idx = getStageIndex(fromStage);
  const completedStages = state.completedStages.includes(fromStage)
    ? state.completedStages
    : [...state.completedStages, fromStage];

  const nextStage =
    idx >= 0 && idx < STAGE_ORDER.length - 1
      ? STAGE_ORDER[idx + 1]
      : fromStage;

  return {
    ...state,
    completedStages,
    currentStage: nextStage,
  };
}

function normalizeStageName(raw: unknown): JourneyStage {
  if (typeof raw !== 'string') return 'intro';
  if (raw in LEGACY_STAGE_MAP) {
    return LEGACY_STAGE_MAP[raw];
  }
  if ((STAGE_ORDER as readonly string[]).includes(raw)) {
    return raw as JourneyStage;
  }
  return 'intro';
}

function normalizeCompletedStages(raw: unknown): JourneyStage[] {
  if (!Array.isArray(raw)) return [];
  const result = new Set<JourneyStage>();
  for (const item of raw) {
    if (typeof item === 'string') {
      if (item === 'field-journal') {
        result.add('env-role');
        result.add('water-role');
        result.add('quang-ninh');
      } else if (item === 'knowledge-library') {
        result.add('causes-impacts');
        result.add('solutions');
        result.add('quiz');
      } else if ((STAGE_ORDER as readonly string[]).includes(item)) {
        result.add(item as JourneyStage);
      }
    }
  }
  return STAGE_ORDER.filter((stage) => result.has(stage));
}

export function parseInitialStateWithSearch(
  search: string,
  saved: Partial<JourneyState> | null
): JourneyState {
  const base = createInitialJourneyState();
  const merged: JourneyState = saved
    ? {
        ...base,
        ...saved,
        currentStage: normalizeStageName(saved.currentStage),
        completedStages: normalizeCompletedStages(saved.completedStages),
        viewedMediaIds: Array.isArray(saved.viewedMediaIds)
          ? saved.viewedMediaIds
          : [],
        quizAnswers:
          saved.quizAnswers && typeof saved.quizAnswers === 'object'
            ? saved.quizAnswers
            : {},
        quizConfirmedIds: Array.isArray(saved.quizConfirmedIds)
          ? saved.quizConfirmedIds
          : [],
        quizElapsedSeconds:
          typeof saved.quizElapsedSeconds === 'number' &&
          Number.isFinite(saved.quizElapsedSeconds) &&
          saved.quizElapsedSeconds >= 0
            ? Math.floor(saved.quizElapsedSeconds)
            : 0,
        readArticleIds: Array.isArray(saved.readArticleIds)
          ? saved.readArticleIds
          : [],
        committedActionIds: Array.isArray(saved.committedActionIds)
          ? saved.committedActionIds
          : [],
        commitmentsConfirmed: Boolean(saved.commitmentsConfirmed),
        localContext: saved.localContext
          ? { ...DEFAULT_LOCAL_CONTEXT, ...saved.localContext }
          : { ...DEFAULT_LOCAL_CONTEXT },
      }
    : base;

  const params = new URLSearchParams(search);
  if (params.get('autostart') === '1' && merged.currentStage === 'intro') {
    return advanceFromStage(merged, 'intro');
  }

  if (!canAccessStage(merged.currentStage, merged)) {
    return {
      ...merged,
      currentStage: 'intro',
    };
  }

  return merged;
}

export function getJourneyProgressStats(state: JourneyState): {
  completedCount: number;
  totalCount: number;
  percentage: number;
} {
  const totalCount = STAGE_ORDER.length;
  const completedCount = STAGE_ORDER.filter((stage) =>
    state.completedStages.includes(stage)
  ).length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { completedCount, totalCount, percentage };
}

export function isQuangNinhStageReady(
  viewedMediaIds: readonly string[],
  publishedMediaItems: readonly MediaItem[],
  readArticleIds: readonly string[],
  realityArticleId: string
): boolean {
  const published = publishedMediaItems.filter((item) => item.isPublished);
  const allMediaViewed =
    published.length === 0 ||
    published.every((item) => viewedMediaIds.includes(item.id));
  const articleRead = readArticleIds.includes(realityArticleId);
  return allMediaViewed && articleRead;
}

export function isQuizReadyToSubmit(
  questions: readonly QuizQuestion[],
  confirmedIds: readonly string[]
): boolean {
  if (questions.length === 0) return false;
  return questions.every((q) => confirmedIds.includes(q.id));
}

export function isDashboardReadyToConfirm(
  committedActionIds: readonly string[]
): boolean {
  return committedActionIds.length > 0;
}

export interface QuizScoreSummary {
  score: number;
  total: number;
  percentage: number;
  answeredCount: number;
  resultsByQuestionId: Record<string, boolean>;
}

export function calculateQuizScore(
  questions: readonly QuizQuestion[],
  answers: Record<string, number>
): QuizScoreSummary {
  const resultsByQuestionId: Record<string, boolean> = {};
  let score = 0;
  let answeredCount = 0;

  for (const q of questions) {
    const selected = answers[q.id];
    if (typeof selected === 'number') {
      answeredCount += 1;
      const isCorrect = selected === q.correctIndex;
      resultsByQuestionId[q.id] = isCorrect;
      if (isCorrect) score += 1;
    } else {
      resultsByQuestionId[q.id] = false;
    }
  }

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return {
    score,
    total,
    percentage,
    answeredCount,
    resultsByQuestionId,
  };
}

export function filterArticles(
  articles: readonly Article[],
  partCode: ArticlePartCode | 'ALL',
  query: string
): Article[] {
  const normalizedQuery = query.trim().toLowerCase();
  return articles.filter((article) => {
    const matchesPart = partCode === 'ALL' || article.partCode === partCode;
    if (!matchesPart) return false;
    if (!normalizedQuery) return true;
    return (
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.subtitle.toLowerCase().includes(normalizedQuery) ||
      article.summary.toLowerCase().includes(normalizedQuery) ||
      article.topicTitle.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function reorderMediaItems(
  items: readonly MediaItem[],
  index: number,
  direction: 'up' | 'down'
): MediaItem[] {
  const sorted = [...items].sort((a, b) => a.order - b.order);
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (index < 0 || index >= sorted.length) return sorted;
  if (targetIndex < 0 || targetIndex >= sorted.length) return sorted;

  const swapped = [...sorted];
  const [moved] = swapped.splice(index, 1);
  swapped.splice(targetIndex, 0, moved);

  return swapped.map((item, idx) => ({
    ...item,
    order: idx,
  }));
}

export function setCoverMediaItem(
  items: readonly MediaItem[],
  targetId: string
): MediaItem[] {
  return items.map((item) => ({
    ...item,
    isCover: item.id === targetId,
  }));
}

export function formatElapsedTime(totalSeconds: number): string {
  const safeSeconds =
    typeof totalSeconds === 'number' && Number.isFinite(totalSeconds) && totalSeconds > 0
      ? Math.floor(totalSeconds)
      : 0;
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
