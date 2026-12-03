import { useCallback, useEffect, useState } from 'react';
import type {
  JourneyStage,
  JourneyState,
  LocalContextConfig,
  MediaItem,
} from './types/journey';
import { ARTICLES } from './data/articleData';
import { DEFAULT_MEDIA_ITEMS } from './data/mediaData';
import {
  advanceFromStage,
  canAccessStage,
  createInitialJourneyState,
  markStageCompleted,
  parseInitialStateWithSearch,
  STAGE_LABELS,
  STAGE_ORDER,
} from './utils/journeyState';
import { hasSupabaseEnvConfig } from './lib/supabase';
import { fetchPublishedMediaItems } from './services/supabaseService';
import {
  fireWelcomeConfettiOnce,
  SESSION_CONFETTI_KEYS,
} from './utils/confettiEffects';
import { initAutoAudioOnEntry } from './utils/soundEffects';
import { JourneyProgress } from './components/JourneyProgress';
import { WaterRippleBackdrop } from './components/WaterRippleBackdrop';
import { IntroSection } from './components/IntroSection';
import { ArticleReader } from './components/ArticleReader';
import { QuangNinhStage } from './components/QuangNinhStage';
import { QuizSection } from './components/QuizSection';
import { KnowledgeLibrary } from './components/KnowledgeLibrary';
import { FinalDashboard } from './components/FinalDashboard';
import { AdminPortal } from './components/AdminPortal';
import { PresentationControlCenter } from './components/PresentationControlCenter';
import { PresentationFocusOverlay } from './components/PresentationFocusOverlay';

const JOURNEY_STORAGE_KEY = 'blue_trace_journey_state_v1';

type AppRoute = 'public' | 'admin-media' | 'admin-presentation';

function getAppRoute(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '');
  const params = new URLSearchParams(window.location.search);
  if (path === '/admin/presentation' || params.get('admin') === 'presentation') {
    return 'admin-presentation';
  }
  if (path === '/admin' || params.get('admin') === '1') {
    return 'admin-media';
  }
  return 'public';
}

function loadSavedJourneyState(): JourneyState {
  let parsed: Partial<JourneyState> | null = null;
  try {
    const raw = localStorage.getItem(JOURNEY_STORAGE_KEY);
    if (raw) {
      parsed = JSON.parse(raw) as Partial<JourneyState>;
    }
  } catch {
    parsed = null;
  }
  return parseInitialStateWithSearch(window.location.search, parsed);
}

export default function App() {
  const [appRoute, setAppRoute] = useState<AppRoute>(() => getAppRoute());
  const isAdminRoute = appRoute !== 'public';
  const [journeyState, setJourneyState] = useState<JourneyState>(() =>
    loadSavedJourneyState()
  );
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(DEFAULT_MEDIA_ITEMS);
  const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(() =>
    hasSupabaseEnvConfig()
  );
  const [mediaFetchError, setMediaFetchError] = useState<string | null>(null);

  const supabaseReady = hasSupabaseEnvConfig();

  // Auto-start ambient sound immediately on entry (and arm instant first-gesture unlock if browser blocks autoplay)
  useEffect(() => {
    if (isAdminRoute) return;
    initAutoAudioOnEntry();
  }, [isAdminRoute]);

  // Fire welcome confetti once per session when the user starts the application
  useEffect(() => {
    if (isAdminRoute) return;
    const timerId = window.setTimeout(() => {
      fireWelcomeConfettiOnce(SESSION_CONFETTI_KEYS.appStart);
    }, 280);
    return () => window.clearTimeout(timerId);
  }, [isAdminRoute]);

  // Run subtle 1s quiz elapsed timer only while user is actively taking the Quiz
  useEffect(() => {
    if (
      isAdminRoute ||
      isLibraryOpen ||
      journeyState.currentStage !== 'quiz' ||
      journeyState.quizSubmitted
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setJourneyState((prev) => {
        if (prev.currentStage !== 'quiz' || prev.quizSubmitted) {
          return prev;
        }
        return {
          ...prev,
          quizElapsedSeconds: (prev.quizElapsedSeconds ?? 0) + 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isAdminRoute, isLibraryOpen, journeyState.currentStage, journeyState.quizSubmitted]);

  // Sync SPA /admin and /admin/presentation navigation on browser back/forward
  useEffect(() => {
    const handlePopState = () => {
      setAppRoute(getAppRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Persist journey progression safely
  useEffect(() => {
    try {
      localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(journeyState));
    } catch {
      // Ignore storage quota errors
    }
  }, [journeyState]);

  const loadPublicMedia = useCallback(async () => {
    if (!supabaseReady) {
      setMediaItems(DEFAULT_MEDIA_ITEMS);
      setIsLoadingMedia(false);
      setMediaFetchError(null);
      return;
    }

    setIsLoadingMedia(true);
    setMediaFetchError(null);
    try {
      const published = await fetchPublishedMediaItems();
      setMediaItems(published.length > 0 ? published : DEFAULT_MEDIA_ITEMS);
    } catch {
      setMediaItems(DEFAULT_MEDIA_ITEMS);
      setMediaFetchError(
        'Không thể kết nối dữ liệu Supabase lúc này, đang hiển thị bộ ảnh minh họa dự phòng.'
      );
    } finally {
      setIsLoadingMedia(false);
    }
  }, [supabaseReady]);

  useEffect(() => {
    void loadPublicMedia();
  }, [loadPublicMedia]);

  const openAdminRoute = () => {
    window.history.pushState(null, '', '/admin');
    setAppRoute('admin-media');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openPresentationControlRoute = () => {
    window.history.pushState(null, '', '/admin/presentation');
    setAppRoute('admin-presentation');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const exitAdminRoute = () => {
    window.history.pushState(null, '', '/');
    setAppRoute('public');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  if (appRoute === 'admin-presentation') {
    return (
      <PresentationControlCenter
        onExitToPublic={exitAdminRoute}
        onOpenMediaAdmin={openAdminRoute}
      />
    );
  }

  if (appRoute === 'admin-media') {
    return (
      <AdminPortal
        onExitAdmin={exitAdminRoute}
        onOpenPresentationControl={openPresentationControlRoute}
        onMediaSynced={() => {
          void loadPublicMedia();
        }}
      />
    );
  }

  const navigateToStage = (stage: JourneyStage) => {
    if (!canAccessStage(stage, journeyState)) return;
    setIsLibraryOpen(false);
    setJourneyState((prev) => ({
      ...prev,
      currentStage: stage,
    }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleStartFromIntro = () => {
    setIsLibraryOpen(false);
    setJourneyState((prev) => advanceFromStage(prev, 'intro'));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleResumeProgress = () => {
    setIsLibraryOpen(false);
    const highestUnlocked = [...STAGE_ORDER]
      .reverse()
      .find((stage) => canAccessStage(stage, journeyState)) ?? 'env-role';
    navigateToStage(highestUnlocked);
  };

  const handleCompleteAndAdvance = (stage: JourneyStage) => {
    setIsLibraryOpen(false);
    setJourneyState((prev) => advanceFromStage(prev, stage));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleMarkStageOnly = (stage: JourneyStage) => {
    setJourneyState((prev) => markStageCompleted(prev, stage));
  };

  const handleMarkArticleRead = (articleId: string) => {
    setJourneyState((prev) =>
      prev.readArticleIds.includes(articleId)
        ? prev
        : { ...prev, readArticleIds: [...prev.readArticleIds, articleId] }
    );
  };

  const handleMarkMediaViewed = (mediaId: string) => {
    setJourneyState((prev) =>
      prev.viewedMediaIds.includes(mediaId)
        ? prev
        : { ...prev, viewedMediaIds: [...prev.viewedMediaIds, mediaId] }
    );
  };

  const handleSelectQuizAnswer = (questionId: string, optionIndex: number) => {
    setJourneyState((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [questionId]: optionIndex,
      },
    }));
  };

  const handleConfirmQuizAnswer = (questionId: string) => {
    setJourneyState((prev) => ({
      ...prev,
      quizConfirmedIds: prev.quizConfirmedIds.includes(questionId)
        ? prev.quizConfirmedIds
        : [...prev.quizConfirmedIds, questionId],
    }));
  };

  const handleFinishQuiz = () => {
    setJourneyState((prev) => {
      const withCompleted = markStageCompleted(prev, 'quiz');
      return {
        ...withCompleted,
        quizSubmitted: true,
      };
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleRetryQuiz = () => {
    setJourneyState((prev) => ({
      ...prev,
      quizAnswers: {},
      quizConfirmedIds: [],
      quizSubmitted: false,
      quizElapsedSeconds: 0,
    }));
  };

  const handleUpdateLocalContext = (nextContext: LocalContextConfig) => {
    setJourneyState((prev) => ({
      ...prev,
      localContext: nextContext,
    }));
  };

  const handleToggleCommittedAction = (actionId: string) => {
    setJourneyState((prev) => {
      const exists = prev.committedActionIds.includes(actionId);
      const nextActions = exists
        ? prev.committedActionIds.filter((id) => id !== actionId)
        : [...prev.committedActionIds, actionId];
      return {
        ...prev,
        committedActionIds: nextActions,
        commitmentsConfirmed:
          nextActions.length === 0 ? false : prev.commitmentsConfirmed,
      };
    });
  };

  const handleConfirmCommitments = () => {
    setJourneyState((prev) => {
      if (prev.committedActionIds.length === 0) return prev;
      return markStageCompleted(
        { ...prev, commitmentsConfirmed: true },
        'dashboard'
      );
    });
  };

  const handleRestartJourney = () => {
    setIsLibraryOpen(false);
    setJourneyState((prev) => ({
      ...createInitialJourneyState(),
      localContext: prev.localContext,
    }));
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const hasPreviousProgress = journeyState.completedStages.length > 0;
  const showRippleBackdrop = journeyState.currentStage !== 'intro' || isLibraryOpen;

  return (
    <div
      data-stage={journeyState.currentStage}
      className="relative min-h-[100dvh] bg-[#F5FBFF] text-[#173B52] flex flex-col"
    >
      {showRippleBackdrop && <WaterRippleBackdrop />}

      <JourneyProgress
        state={journeyState}
        isLibraryOpen={isLibraryOpen}
        onSelectStage={navigateToStage}
        onOpenLibrary={() => {
          setIsLibraryOpen(true);
          window.scrollTo({ top: 0, behavior: 'instant' });
        }}
        onRestartJourney={handleRestartJourney}
      />

      <main className="relative z-10 flex-1">
        {isLibraryOpen ? (
          <KnowledgeLibrary
            readArticleIds={journeyState.readArticleIds}
            onMarkArticleRead={handleMarkArticleRead}
            onCompleteStage={() => {
              setIsLibraryOpen(false);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          />
        ) : (
          <>
            {journeyState.currentStage === 'intro' && (
              <IntroSection
                hasSavedProgress={hasPreviousProgress}
                onStart={handleStartFromIntro}
                onResume={handleResumeProgress}
                onOpenAdmin={openAdminRoute}
              />
            )}

            {journeyState.currentStage === 'env-role' && (
              <ArticleReader
                article={ARTICLES[0]}
                stageMeta={STAGE_LABELS['env-role']}
                nextStageTitle={STAGE_LABELS['water-role'].title}
                isStageCompleted={journeyState.completedStages.includes('env-role')}
                onMarkArticleRead={handleMarkArticleRead}
                onMarkStageCompleted={() => handleMarkStageOnly('env-role')}
                onContinueNextStage={() => handleCompleteAndAdvance('env-role')}
              />
            )}

            {journeyState.currentStage === 'water-role' && (
              <ArticleReader
                article={ARTICLES[1]}
                stageMeta={STAGE_LABELS['water-role']}
                nextStageTitle={STAGE_LABELS['quang-ninh'].title}
                isStageCompleted={journeyState.completedStages.includes('water-role')}
                onMarkArticleRead={handleMarkArticleRead}
                onMarkStageCompleted={() => handleMarkStageOnly('water-role')}
                onContinueNextStage={() => handleCompleteAndAdvance('water-role')}
              />
            )}

            {journeyState.currentStage === 'quang-ninh' && (
              <QuangNinhStage
                stageMeta={STAGE_LABELS['quang-ninh']}
                nextStageTitle={STAGE_LABELS['causes-impacts'].title}
                realityArticle={ARTICLES[2]}
                mediaItems={mediaItems}
                viewedMediaIds={journeyState.viewedMediaIds}
                readArticleIds={journeyState.readArticleIds}
                isStageCompleted={journeyState.completedStages.includes('quang-ninh')}
                isLoadingMedia={isLoadingMedia}
                mediaFetchError={mediaFetchError}
                onMarkMediaViewed={handleMarkMediaViewed}
                onMarkArticleRead={handleMarkArticleRead}
                onMarkStageCompleted={() => handleMarkStageOnly('quang-ninh')}
                onContinueNextStage={() => handleCompleteAndAdvance('quang-ninh')}
              />
            )}

            {journeyState.currentStage === 'causes-impacts' && (
              <ArticleReader
                article={ARTICLES[3]}
                stageMeta={STAGE_LABELS['causes-impacts']}
                nextStageTitle={STAGE_LABELS.solutions.title}
                isStageCompleted={journeyState.completedStages.includes('causes-impacts')}
                onMarkArticleRead={handleMarkArticleRead}
                onMarkStageCompleted={() => handleMarkStageOnly('causes-impacts')}
                onContinueNextStage={() => handleCompleteAndAdvance('causes-impacts')}
              />
            )}

            {journeyState.currentStage === 'solutions' && (
              <ArticleReader
                article={ARTICLES[4]}
                stageMeta={STAGE_LABELS.solutions}
                nextStageTitle={STAGE_LABELS.quiz.title}
                isStageCompleted={journeyState.completedStages.includes('solutions')}
                onMarkArticleRead={handleMarkArticleRead}
                onMarkStageCompleted={() => handleMarkStageOnly('solutions')}
                onContinueNextStage={() => handleCompleteAndAdvance('solutions')}
              />
            )}

            {journeyState.currentStage === 'quiz' && (
              <QuizSection
                answers={journeyState.quizAnswers}
                confirmedIds={journeyState.quizConfirmedIds}
                submitted={journeyState.quizSubmitted}
                elapsedSeconds={journeyState.quizElapsedSeconds ?? 0}
                isStageCompleted={journeyState.completedStages.includes('quiz')}
                localContext={journeyState.localContext}
                onUpdateLocalContext={handleUpdateLocalContext}
                onSelectAnswer={handleSelectQuizAnswer}
                onConfirmAnswer={handleConfirmQuizAnswer}
                onFinishQuiz={handleFinishQuiz}
                onRetryQuiz={handleRetryQuiz}
                onContinueToNextStage={() => handleCompleteAndAdvance('quiz')}
                onBackToPreviousStage={() => navigateToStage('solutions')}
              />
            )}

            {journeyState.currentStage === 'dashboard' && (
              <FinalDashboard
                state={journeyState}
                mediaItems={mediaItems}
                onNavigateStage={navigateToStage}
                onOpenLibrary={() => {
                  setIsLibraryOpen(true);
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                onToggleAction={handleToggleCommittedAction}
                onConfirmCommitments={handleConfirmCommitments}
                onRestartJourney={handleRestartJourney}
              />
            )}
          </>
        )}
      </main>

      {(journeyState.currentStage !== 'intro' || isLibraryOpen) && (
        <div className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 border-t border-[#B9E5F5]/70 px-4 py-3 text-xs text-[#557386] sm:px-6 pb-safe">
          <span>BLUE TRACE · Dự án hoạt động trải nghiệm của nhóm 5, tổ 3</span>
          <button
            type="button"
            data-testid="footer-admin-btn"
            onClick={openAdminRoute}
            title="Chế độ Admin · Quyền điều khiển web"
            className="min-h-[36px] inline-flex items-center rounded-full px-3 py-1.5 font-medium text-[#557386] underline-offset-4 transition-colors hover:text-[#173B52] hover:underline"
          >
            Admin · Điều khiển web
          </button>
        </div>
      )}

      <PresentationFocusOverlay />
    </div>
  );
}
