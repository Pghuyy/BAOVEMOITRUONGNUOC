import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceFromStage,
  calculateQuizScore,
  canAccessStage,
  createInitialJourneyState,
  DEFAULT_LOCAL_CONTEXT,
  filterArticles,
  formatElapsedTime,
  getJourneyProgressStats,
  isDashboardReadyToConfirm,
  isQuangNinhStageReady,
  isQuizReadyToSubmit,
  markStageCompleted,
  parseInitialStateWithSearch,
  reorderMediaItems,
  setCoverMediaItem,
  STAGE_ORDER,
} from './journeyState';
import {
  fireWelcomeConfettiOnce,
  resetSessionConfettiEvents,
  SESSION_CONFETTI_KEYS,
} from './confettiEffects';
import { ARTICLES } from '../data/articleData';
import { DEFAULT_MEDIA_ITEMS, SAMPLE_MEDIA_DISCLAIMER } from '../data/mediaData';
import { buildQuizQuestions } from '../data/quizData';
import type { Article, MediaItem, QuizQuestion } from '../types/journey';

test('8-stage journey strictly locks future stages until earlier stages are completed (Quiz at Stage 07 after solutions)', () => {
  assert.equal(STAGE_ORDER.length, 8);
  assert.deepEqual(STAGE_ORDER, [
    'intro',
    'env-role',
    'water-role',
    'quang-ninh',
    'causes-impacts',
    'solutions',
    'quiz',
    'dashboard',
  ]);
  let state = createInitialJourneyState();

  assert.equal(canAccessStage('intro', state), true);
  assert.equal(canAccessStage('env-role', state), false);
  assert.equal(canAccessStage('water-role', state), false);
  assert.equal(canAccessStage('quang-ninh', state), false);
  assert.equal(canAccessStage('causes-impacts', state), false);
  assert.equal(canAccessStage('solutions', state), false);
  assert.equal(canAccessStage('quiz', state), false);
  assert.equal(canAccessStage('dashboard', state), false);

  state = advanceFromStage(state, 'intro');
  assert.equal(state.currentStage, 'env-role');
  assert.equal(canAccessStage('env-role', state), true);
  assert.equal(canAccessStage('water-role', state), false);

  state = advanceFromStage(state, 'env-role');
  assert.equal(state.currentStage, 'water-role');
  state = advanceFromStage(state, 'water-role');
  assert.equal(state.currentStage, 'quang-ninh');
  state = advanceFromStage(state, 'quang-ninh');
  assert.equal(state.currentStage, 'causes-impacts');
  state = advanceFromStage(state, 'causes-impacts');
  assert.equal(state.currentStage, 'solutions');
  assert.equal(canAccessStage('quiz', state), false);

  state = advanceFromStage(state, 'solutions');
  assert.equal(state.currentStage, 'quiz');
  assert.equal(canAccessStage('quiz', state), true);
  assert.equal(canAccessStage('dashboard', state), false);

  state = advanceFromStage(state, 'quiz');
  assert.equal(state.currentStage, 'dashboard');
  assert.equal(canAccessStage('dashboard', state), true);

  // Completed early stages remain freely revisitable without resetting progress
  state = markStageCompleted(state, 'dashboard');
  assert.equal(getJourneyProgressStats(state).completedCount, 8);
  assert.equal(getJourneyProgressStats(state).percentage, 100);
  assert.equal(canAccessStage('quiz', state), true);
});

test('autostart=1 advances intro cleanly into env-role (stage 02)', () => {
  const state = parseInitialStateWithSearch('?autostart=1', null);
  assert.equal(state.currentStage, 'env-role');
  assert.equal(state.completedStages.includes('intro'), true);
});

test('reloading with tampered unreached stage falls back safely to intro and legacy stage names migrate cleanly', () => {
  const tampered = parseInitialStateWithSearch('', {
    currentStage: 'dashboard',
    completedStages: ['intro'],
  });
  assert.equal(tampered.currentStage, 'intro');

  const legacy = parseInitialStateWithSearch('', {
    currentStage: 'field-journal' as never,
    completedStages: ['intro', 'field-journal' as never],
  });
  assert.equal(legacy.currentStage, 'quang-ninh');
  assert.equal(legacy.completedStages.includes('env-role'), true);
  assert.equal(legacy.completedStages.includes('water-role'), true);
  assert.equal(legacy.completedStages.includes('quang-ninh'), true);
});

test('Quảng Ninh stage 04 readiness requires viewing all published media and reading the reality essay', () => {
  const items = DEFAULT_MEDIA_ITEMS;
  assert.equal(
    isQuangNinhStageReady([], items, [], 'part-3-thuc-trang'),
    false
  );
  assert.equal(
    isQuangNinhStageReady(
      ['sample-01', 'sample-02', 'sample-03'],
      items,
      ['part-3-thuc-trang'],
      'part-3-thuc-trang'
    ),
    false
  );
  assert.equal(
    isQuangNinhStageReady(
      ['sample-01', 'sample-02', 'sample-03', 'sample-04'],
      items,
      [],
      'part-3-thuc-trang'
    ),
    false
  );
  assert.equal(
    isQuangNinhStageReady(
      ['sample-01', 'sample-02', 'sample-03', 'sample-04'],
      items,
      ['part-3-thuc-trang'],
      'part-3-thuc-trang'
    ),
    true
  );
});

test('Quiz data contains 9 analytical Quảng Ninh questions with misconceptions, sources, and strict completion gate', () => {
  const questions = buildQuizQuestions(DEFAULT_LOCAL_CONTEXT);
  assert.equal(questions.length, 9);
  for (const q of questions) {
    assert.ok(q.explanation.length > 40);
    assert.ok((q.commonMisconception ?? '').length > 20);
    assert.ok((q.source ?? '').length > 10);
  }

  assert.equal(
    isQuizReadyToSubmit(
      questions,
      questions.slice(0, 8).map((q) => q.id)
    ),
    false
  );
  assert.equal(
    isQuizReadyToSubmit(
      questions,
      questions.map((q) => q.id)
    ),
    true
  );
  assert.equal(isDashboardReadyToConfirm([]), false);
  assert.equal(isDashboardReadyToConfirm(['act-oil']), true);
});

test('calculateQuizScore computes accurate totals and per-question correctness', () => {
  const sampleQuestions: QuizQuestion[] = [
    {
      id: 'q1',
      topicNumber: 1,
      topicLabel: 'Vai trò',
      question: 'Câu 1',
      options: ['A', 'B', 'C', 'D'],
      correctIndex: 1,
      explanation: 'Giải thích 1',
    },
    {
      id: 'q2',
      topicNumber: 2,
      topicLabel: 'Thực trạng',
      question: 'Câu 2',
      options: ['A', 'B', 'C', 'D'],
      correctIndex: 2,
      explanation: 'Giải thích 2',
    },
  ];

  const summary = calculateQuizScore(sampleQuestions, { q1: 1, q2: 0 });
  assert.equal(summary.score, 1);
  assert.equal(summary.total, 2);
  assert.equal(summary.percentage, 50);
  assert.equal(summary.answeredCount, 2);
  assert.equal(summary.resultsByQuestionId.q1, true);
  assert.equal(summary.resultsByQuestionId.q2, false);
});

test('filterArticles filters by topic part code and Vietnamese query text', () => {
  const sampleArticles: Article[] = [
    {
      id: 'part-1',
      partNumber: 1,
      partCode: 'moi-truong',
      topicTitle: 'Vai trò của môi trường',
      title: 'Môi trường sinh thái Quảng Ninh',
      subtitle: 'Vai trò nền tảng',
      summary: 'Tóm tắt',
      readTimeMinutes: 8,
      imageUrl: '/x.jpg',
      imageCaption: 'Cap',
      sections: [],
      references: [],
    },
    {
      id: 'part-3',
      partNumber: 3,
      partCode: 'thuc-trang',
      topicTitle: 'Thực trạng hiện nay',
      title: 'Rác thải nhựa và bùn khoáng vùng mỏ',
      subtitle: 'Áp lực lên vịnh Hạ Long',
      summary: 'Tóm tắt 2',
      readTimeMinutes: 9,
      imageUrl: '/y.jpg',
      imageCaption: 'Cap 2',
      sections: [],
      references: [],
    },
  ];

  assert.equal(filterArticles(sampleArticles, 'ALL', '').length, 2);
  assert.equal(filterArticles(sampleArticles, 'thuc-trang', '').length, 1);
  assert.equal(filterArticles(sampleArticles, 'ALL', 'nhựa')[0].id, 'part-3');
});

test('reorderMediaItems and setCoverMediaItem update order and cover deterministically', () => {
  const base: MediaItem[] = [
    {
      id: 'm1',
      title: 'Một',
      type: 'image',
      url: '/1.jpg',
      caption: '1',
      category: 'boi-canh',
      capturedAt: '2026',
      location: 'VN',
      order: 0,
      isPublished: true,
      isCover: true,
      storageSource: 'sample',
    },
    {
      id: 'm2',
      title: 'Hai',
      type: 'image',
      url: '/2.jpg',
      caption: '2',
      category: 'hanh-dong',
      capturedAt: '2026',
      location: 'VN',
      order: 1,
      isPublished: true,
      isCover: false,
      storageSource: 'sample',
    },
  ];

  const reordered = reorderMediaItems(base, 1, 'up');
  assert.equal(reordered[0].id, 'm2');
  assert.equal(reordered[0].order, 0);
  assert.equal(reordered[1].id, 'm1');
  assert.equal(reordered[1].order, 1);

  const covered = setCoverMediaItem(reordered, 'm2');
  assert.equal(covered[0].isCover, true);
  assert.equal(covered[1].isCover, false);
});

test('formatElapsedTime formats seconds as MM:SS and guards invalid inputs', () => {
  assert.equal(formatElapsedTime(0), '00:00');
  assert.equal(formatElapsedTime(9), '00:09');
  assert.equal(formatElapsedTime(65), '01:05');
  assert.equal(formatElapsedTime(3599), '59:59');
  assert.equal(formatElapsedTime(-12), '00:00');
  assert.equal(formatElapsedTime(Number.NaN), '00:00');
});

test('fireWelcomeConfettiOnce triggers strictly once per session per event key', () => {
  resetSessionConfettiEvents();
  let appStartCount = 0;
  let quizReachCount = 0;

  assert.equal(
    fireWelcomeConfettiOnce(SESSION_CONFETTI_KEYS.appStart, () => {
      appStartCount += 1;
    }),
    true
  );
  assert.equal(
    fireWelcomeConfettiOnce(SESSION_CONFETTI_KEYS.appStart, () => {
      appStartCount += 1;
    }),
    false
  );
  assert.equal(appStartCount, 1);

  assert.equal(
    fireWelcomeConfettiOnce(SESSION_CONFETTI_KEYS.quizReach, () => {
      quizReachCount += 1;
    }),
    true
  );
  assert.equal(
    fireWelcomeConfettiOnce(SESSION_CONFETTI_KEYS.quizReach, () => {
      quizReachCount += 1;
    }),
    false
  );
  assert.equal(quizReachCount, 1);
});

test('ARTICLES contains 5 synthesized Quảng Ninh essays with keyMetrics, evidencePoints, authentic images, and no filler phrasing', () => {
  assert.equal(ARTICLES.length, 5);
  const seenImages = new Set<string>();
  ARTICLES.forEach((article, index) => {
    assert.equal(article.partNumber, index + 1);
    assert.ok(article.imageUrl.startsWith('/src/assets/images/qn_'), `Essay ${article.id} should use dedicated Quang Ninh image`);
    seenImages.add(article.imageUrl);
    const fullText = [
      article.title,
      article.subtitle,
      article.summary,
      ...(article.keyMetrics ?? []).flatMap((m) => [m.value, m.label, m.detail]),
      ...article.sections.flatMap((s) => [
        s.heading,
        ...s.paragraphs,
        ...(s.evidencePoints ?? []),
        s.highlight ?? '',
      ]),
    ].join(' ');
    assert.equal(fullText.includes('Quảng Ninh'), true);
    assert.equal(/tỉnh Quảng Ninh/i.test(fullText), false, `Essay ${article.id} should use Thành phố Quảng Ninh`);
    assert.equal(/Nhóm\s+[A-F]\b/.test(fullText), false);
    assert.equal(/Gọn\s*,?\s*rõ/i.test(fullText), false, `Essay ${article.id} must not include meta label Gọn rõ`);
    assert.equal(article.imageCaption.includes('minh họa sưu tầm'), false);
    assert.ok(article.sections.length >= 3, `Essay ${article.id} should have at least 3 well-structured sections`);
    for (const section of article.sections) {
      assert.ok(
        section.paragraphs.length >= 2,
        `Section "${section.heading}" in ${article.id} should contain fuller synthesized prose rather than a single short line`
      );
    }
    assert.ok((article.keyMetrics ?? []).length >= 3);
    assert.ok(/\d+/.test(fullText), `Essay ${article.id} must retain concrete numeric figures`);
    assert.ok(
      fullText.length >= 3600 && fullText.length <= 5800,
      `Essay ${article.id} length (${fullText.length}) should stay balanced—neither skeletal nor overly long—while preserving all evidence`
    );
  });
  assert.equal(seenImages.size, 5, 'Each of the 5 essays must have its own dedicated Quang Ninh visual');
});

test('DEFAULT_MEDIA_ITEMS in mediaData focuses on Thành phố Quảng Ninh and includes sample disclaimer', () => {
  assert.equal(DEFAULT_MEDIA_ITEMS.length, 4);
  assert.equal(
    SAMPLE_MEDIA_DISCLAIMER.includes('Thành phố Quảng Ninh') &&
      SAMPLE_MEDIA_DISCLAIMER.includes('minh họa'),
    true
  );
  for (const item of DEFAULT_MEDIA_ITEMS) {
    const combined = `${item.title} ${item.location} ${item.caption}`;
    assert.equal(combined.includes('Quảng Ninh'), true);
    assert.ok(item.url.startsWith('/src/assets/images/qn_'));
    assert.equal(item.isSample, true);
  }
});

test('soundEffects defaults soundEnabled=true for entry and handles Node gracefully', async () => {
  const {
    AMBIENT_MODE_OPTIONS,
    disableAudio,
    enableAndStartAudio,
    getAmbientSoundMode,
    getAudioStatusSnapshot,
    initAutoAudioOnEntry,
    playCelebrationFanfare,
    playFinalPartCompleteTinh,
    playJourneyStart,
    playModalPop,
    playQuizCorrect,
    playQuizSelect,
    playQuizWrong,
    playSectionCompleteTinh,
    playSlideSwipe,
    playTestTinh,
    playWaterDrop,
    setAmbientSoundMode,
  } = await import('./soundEffects');

  assert.equal(AMBIENT_MODE_OPTIONS.length, 4);
  const initialSnap = getAudioStatusSnapshot();
  assert.equal(initialSnap.status, 'off');
  assert.equal(initialSnap.soundEnabled, true);

  setAmbientSoundMode('water');
  assert.equal(getAmbientSoundMode(), 'water');

  disableAudio();
  assert.equal(getAudioStatusSnapshot().status, 'off');
  assert.equal(getAudioStatusSnapshot().soundEnabled, false);

  const nodeStartResult = await enableAndStartAudio('nature');
  assert.equal(nodeStartResult, false);

  assert.doesNotThrow(() => {
    initAutoAudioOnEntry();
    playTestTinh();
    playSectionCompleteTinh();
    playFinalPartCompleteTinh();
    playWaterDrop();
    playJourneyStart();
    playSlideSwipe();
    playQuizSelect();
    playQuizCorrect();
    playQuizWrong();
    playModalPop();
    playCelebrationFanfare();
  });
});

test('evaluateSwipeGesture and resolveFieldJournalSwipeAction work seamlessly', async () => {
  const { evaluateSwipeGesture, resolveFieldJournalSwipeAction } = await import(
    './swipeGestures'
  );
  const sections = ['ALL', 'boi-canh', 'chuan-bi', 'hanh-dong', 'thanh-qua'] as const;

  assert.equal(
    evaluateSwipeGesture({ deltaX: -84, deltaY: 12, durationMs: 220 }),
    'left'
  );
  assert.equal(
    evaluateSwipeGesture({ deltaX: 72, deltaY: -10, durationMs: 260 }),
    'right'
  );
  assert.equal(
    evaluateSwipeGesture({ deltaX: -65, deltaY: 90, durationMs: 200 }),
    null
  );

  assert.deepEqual(
    resolveFieldJournalSwipeAction({
      direction: 'left',
      selectedCategory: 'ALL',
      activeSlideIndex: 1,
      slideCount: 4,
      wasAtStartEdge: false,
      wasAtEndEdge: false,
      availableSections: sections,
    }),
    { type: 'slide', targetSlideIndex: 2 }
  );
});
