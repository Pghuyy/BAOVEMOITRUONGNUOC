import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  MapPin,
  XCircle,
} from 'lucide-react';
import type { LocalContextConfig } from '../types/journey';
import { buildQuizQuestions } from '../data/quizData';
import {
  isQuizReadyToSubmit,
  STAGE_LABELS,
} from '../utils/journeyState';
import {
  fireQuizAnswerConfetti,
  fireQuizCompleteConfetti,
  fireWelcomeConfettiOnce,
  SESSION_CONFETTI_KEYS,
} from '../utils/confettiEffects';
import {
  playQuizCorrect,
  playQuizSelect,
  playQuizWrong,
  playWaterDrop,
} from '../utils/soundEffects';
import { QuizResult } from './QuizResult';
import { Timer } from './Timer';

interface QuizSectionProps {
  answers: Record<string, number>;
  confirmedIds: string[];
  submitted: boolean;
  elapsedSeconds: number;
  isStageCompleted: boolean;
  localContext: LocalContextConfig;
  onUpdateLocalContext: (next: LocalContextConfig) => void;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onConfirmAnswer: (questionId: string) => void;
  onFinishQuiz: () => void;
  onRetryQuiz: () => void;
  onContinueToNextStage: () => void;
  onBackToPreviousStage: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizSection({
  answers,
  confirmedIds,
  submitted,
  elapsedSeconds,
  isStageCompleted,
  localContext,
  onUpdateLocalContext,
  onSelectAnswer,
  onConfirmAnswer,
  onFinishQuiz,
  onRetryQuiz,
  onContinueToNextStage,
  onBackToPreviousStage,
}: QuizSectionProps) {
  const questions = useMemo(
    () => buildQuizQuestions(localContext),
    [localContext]
  );

  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    const firstUnconfirmed = questions.findIndex(
      (q) => !confirmedIds.includes(q.id)
    );
    return firstUnconfirmed >= 0 ? firstUnconfirmed : 0;
  });

  const [editingLocal, setEditingLocal] = useState(false);
  const [justSubmittedQuiz, setJustSubmittedQuiz] = useState(false);

  // Fire fireWelcomeConfetti() once per session when the user first reaches the Quiz stage
  useEffect(() => {
    if (!submitted) {
      fireWelcomeConfettiOnce(SESSION_CONFETTI_KEYS.quizReach);
    }
  }, [submitted]);

  const currentQuestion = questions[currentIdx] ?? questions[0];
  const selectedOption = answers[currentQuestion.id];
  const isConfirmed = confirmedIds.includes(currentQuestion.id);
  const isCorrect =
    isConfirmed && selectedOption === currentQuestion.correctIndex;

  const readyToFinish = isQuizReadyToSubmit(questions, confirmedIds);
  const confirmedCount = questions.filter((q) =>
    confirmedIds.includes(q.id)
  ).length;
  const progressPercent = (confirmedCount / questions.length) * 100;

  const stageMeta = STAGE_LABELS.quiz;

  const handleConfirmCurrent = () => {
    if (typeof selectedOption !== 'number') return;
    const answerIsCorrect = selectedOption === currentQuestion.correctIndex;
    onConfirmAnswer(currentQuestion.id);
    fireQuizAnswerConfetti(answerIsCorrect);
    if (answerIsCorrect) {
      playQuizCorrect();
    } else {
      playQuizWrong();
    }
  };

  const handleNextStep = () => {
    if (currentIdx < questions.length - 1) {
      playWaterDrop();
      setCurrentIdx(currentIdx + 1);
      return;
    }

    if (!readyToFinish) {
      const missingIdx = questions.findIndex(
        (q) => !confirmedIds.includes(q.id)
      );
      if (missingIdx >= 0) {
        playWaterDrop();
        setCurrentIdx(missingIdx);
      }
      return;
    }

    fireQuizCompleteConfetti();
    setJustSubmittedQuiz(true);
    onFinishQuiz();
  };

  const handleRetry = () => {
    playWaterDrop();
    setCurrentIdx(0);
    setEditingLocal(false);
    setJustSubmittedQuiz(false);
    onRetryQuiz();
  };

  return (
    <section
      aria-labelledby="quiz-heading"
      className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10 pb-safe"
    >
      {/* Top Utility Row: Back link on left + Reusable Liquid-Glass Timer at top-right */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            playWaterDrop();
            onBackToPreviousStage();
          }}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#557386] transition-colors hover:bg-[#DDF3FC]/70 hover:text-[#173B52]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Quay lại Giải pháp</span>
        </button>

        <Timer elapsedSeconds={elapsedSeconds} visible={!submitted} />
      </div>

      {/* Stage 07 Guided Header */}
      <div className="mt-3 rounded-3xl border border-[#91D5ED]/65 bg-gradient-to-br from-[#DDF3FC]/80 via-white to-[#D7F4EA]/70 p-5 sm:p-6">
        <p className="font-mono-tabular text-xs font-semibold text-[#173B52]">
          Chặng {stageMeta.code} / 08 · {questions.length} tình huống phân tích
        </p>
        <h1
          id="quiz-heading"
          className="mt-1.5 font-display text-2xl font-semibold text-[#173B52] sm:text-3xl"
        >
          {stageMeta.title}
        </h1>
        <p className="mt-2 text-xs font-semibold text-[#173B52] sm:text-sm">
          Mục tiêu: {stageMeta.goal}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#557386]">
          Hướng dẫn: {stageMeta.guide}
        </p>
      </div>

      {/* Active Quiz OR Result Summary */}
      <div className="mt-6">
        {submitted ? (
          <QuizResult
            questions={questions}
            answers={answers}
            elapsedSeconds={elapsedSeconds}
            showInitialModal={justSubmittedQuiz || !isStageCompleted}
            onRetry={handleRetry}
            onContinueToNextStage={onContinueToNextStage}
          />
        ) : (
          <div className="space-y-5">
            {/* Quick Question Stepper + Completion Bar */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#173B52]">
                  {currentQuestion.topicLabel}
                </span>
                <span className="font-mono-tabular font-semibold text-[#557386]">
                  Câu {currentIdx + 1}/{questions.length} · Đã xác nhận {confirmedCount}/{questions.length}
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#DDF3FC]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#37BCE3] to-[#4FD1A5] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {questions.map((q, idx) => {
                  const done = confirmedIds.includes(q.id);
                  const isActive = idx === currentIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        playWaterDrop();
                        setCurrentIdx(idx);
                      }}
                      aria-label={`Chuyển tới câu ${idx + 1}`}
                      className={`h-8 min-w-[34px] rounded-full px-2.5 font-mono-tabular text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-[#173B52] text-white'
                          : done
                            ? 'bg-[#D7F4EA] text-[#125C45]'
                            : 'border border-[#B9E5F5] bg-white text-[#557386] hover:bg-[#DDF3FC]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question Card */}
            <div className="rounded-3xl border border-[#B9E5F5]/80 bg-white p-5 sm:p-8 shadow-[0_12px_36px_-14px_rgba(23,59,82,0.1)]">
              <h2 className="font-display text-lg font-semibold leading-snug text-[#173B52] sm:text-xl">
                {currentQuestion.question}
              </h2>

              <div
                role="radiogroup"
                aria-label={`Các phương án cho câu ${currentIdx + 1}`}
                className="mt-5 space-y-3"
              >
                {currentQuestion.options.map((opt, optIndex) => {
                  const isSelected = selectedOption === optIndex;
                  const isCorrectOpt = optIndex === currentQuestion.correctIndex;

                  let stateStyle =
                    'border-[#B9E5F5] bg-[#F5FBFF] text-[#173B52] hover:border-[#91D5ED] hover:bg-[#DDF3FC]/60';

                  if (isConfirmed) {
                    if (isCorrectOpt) {
                      stateStyle =
                        'border-[#86D9BE] bg-[#D7F4EA] text-[#173B52]';
                    } else if (isSelected && !isCorrectOpt) {
                      stateStyle =
                        'border-[#F0B2A1] bg-[#FDEEE9] text-[#7F2F1D]';
                    } else {
                      stateStyle =
                        'border-[#DDF3FC] bg-[#F5FBFF] text-[#557386]';
                    }
                  } else if (isSelected) {
                    stateStyle =
                      'border-[#91D5ED] bg-[#DDF3FC] text-[#173B52]';
                  }

                  return (
                    <button
                      key={OPTION_LETTERS[optIndex]}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={isConfirmed}
                      onClick={() => {
                        playQuizSelect();
                        onSelectAnswer(currentQuestion.id, optIndex);
                      }}
                      className={`min-h-[54px] w-full flex items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#173B52] ${stateStyle}`}
                    >
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono-tabular text-xs font-semibold ${
                          isSelected
                            ? 'bg-[#91D5ED] text-[#173B52]'
                            : 'bg-[#DDF3FC] text-[#173B52]'
                        }`}
                      >
                        {OPTION_LETTERS[optIndex]}
                      </span>
                      <span className="flex-1 text-sm leading-relaxed">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Optional local context editor on editable question */}
              {currentQuestion.isLocalEditable && (
                <div className="mt-4">
                  <button
                    type="button"
                    aria-expanded={editingLocal}
                    onClick={() => setEditingLocal((prev) => !prev)}
                    className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-medium text-[#557386] hover:text-[#173B52]"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {editingLocal
                        ? 'Ẩn tùy chỉnh địa bàn Quảng Ninh'
                        : `Tùy chỉnh địa bàn Quảng Ninh (${localContext.locationName})`}
                    </span>
                  </button>

                  {editingLocal && (
                    <div className="mt-2.5 space-y-3 rounded-2xl border border-[#B9E5F5] bg-[#F5FBFF] p-4">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="local-place"
                            className="block text-[11px] font-semibold text-[#557386]"
                          >
                            Địa bàn Quảng Ninh
                          </label>
                          <input
                            id="local-place"
                            type="text"
                            value={localContext.locationName}
                            onChange={(e) =>
                              onUpdateLocalContext({
                                ...localContext,
                                locationName: e.target.value,
                              })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#B9E5F5] bg-white px-3 py-1.5 text-xs text-[#173B52] focus:border-[#91D5ED] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="local-water"
                            className="block text-[11px] font-semibold text-[#557386]"
                          >
                            Vịnh / Sông / Hồ liên hệ
                          </label>
                          <input
                            id="local-water"
                            type="text"
                            value={localContext.waterBodyName}
                            onChange={(e) =>
                              onUpdateLocalContext({
                                ...localContext,
                                waterBodyName: e.target.value,
                              })
                            }
                            className="mt-1 min-h-[40px] w-full rounded-xl border border-[#B9E5F5] bg-white px-3 py-1.5 text-xs text-[#173B52] focus:border-[#91D5ED] focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Rich Immediate Feedback + Misconception + Source */}
              {isConfirmed && (
                <div
                  role="status"
                  className={`mt-5 rounded-2xl border p-4 space-y-2.5 ${
                    isCorrect
                      ? 'border-[#86D9BE] bg-[#D7F4EA]'
                      : 'border-[#F0B2A1] bg-[#FDEEE9]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {isCorrect ? (
                      <>
                        <CheckCircle2
                          className="h-4 w-4 text-[#125C45]"
                          aria-hidden="true"
                        />
                        <span className="text-[#125C45]">
                          Chính xác · Lựa chọn phù hợp
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle
                          className="h-4 w-4 text-[#7F2F1D]"
                          aria-hidden="true"
                        />
                        <span className="text-[#7F2F1D]">
                          Chưa chính xác · Đáp án đúng là{' '}
                          {OPTION_LETTERS[currentQuestion.correctIndex]}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#173B52] sm:text-sm">
                    {currentQuestion.explanation}
                  </p>

                  {currentQuestion.commonMisconception && (
                    <p className="flex items-start gap-1.5 text-xs leading-relaxed text-[#557386]">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A5B13]"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-[#173B52]">Dễ hiểu nhầm:</strong>{' '}
                        {currentQuestion.commonMisconception}
                      </span>
                    </p>
                  )}

                  {currentQuestion.source && (
                    <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#557386]">
                      <BookMarked
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#557386]"
                        aria-hidden="true"
                      />
                      <span>Nguồn: {currentQuestion.source}</span>
                    </p>
                  )}
                </div>
              )}

              {/* Actions */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => {
                    playWaterDrop();
                    setCurrentIdx(currentIdx - 1);
                  }}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-[#B9E5F5] bg-white px-5 py-2.5 text-xs font-medium text-[#173B52] hover:border-[#91D5ED] hover:bg-[#DDF3FC] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Câu trước</span>
                </button>

                {!isConfirmed ? (
                  <button
                    type="button"
                    data-testid="confirm-quiz-answer"
                    disabled={typeof selectedOption !== 'number'}
                    onClick={handleConfirmCurrent}
                    className="liquid-glass-cta min-h-[48px] inline-flex items-center justify-center rounded-full px-7 py-3 text-xs font-semibold text-[#173B52] transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    Xác nhận đáp án
                  </button>
                ) : (
                  <button
                    type="button"
                    data-testid="next-quiz-step"
                    onClick={handleNextStep}
                    className="liquid-glass-cta min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-semibold text-[#173B52] transition-all active:scale-[0.98]"
                  >
                    <span>
                      {currentIdx < questions.length - 1
                        ? 'Câu tiếp theo'
                        : readyToFinish
                          ? 'Hoàn thành & Xem kết quả'
                          : 'Chuyển tới câu chưa xác nhận'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
