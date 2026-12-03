import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import type { QuizQuestion } from '../types/journey';
import {
  calculateQuizScore,
  formatElapsedTime,
  STAGE_LABELS,
} from '../utils/journeyState';
import { PROJECT_CONTENT } from '../data/journeyData';
import { PartTransitionModal } from './PartTransitionModal';

interface QuizResultProps {
  questions: QuizQuestion[];
  answers: Record<string, number>;
  elapsedSeconds: number;
  showInitialModal: boolean;
  onRetry: () => void;
  onContinueToNextStage: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function QuizResult({
  questions,
  answers,
  elapsedSeconds,
  showInitialModal,
  onRetry,
  onContinueToNextStage,
}: QuizResultProps) {
  const [showCompleteModal, setShowCompleteModal] = useState(showInitialModal);
  const summary = calculateQuizScore(questions, answers);

  const feedbackText =
    summary.score === summary.total
      ? 'Xuất sắc! Bạn nắm rất vững kiến thức nguồn nước Thành phố Quảng Ninh từ vai trò sinh thái đến giải pháp hành động.'
      : summary.score >= Math.ceil(summary.total * 0.65)
        ? `Bạn có nền tảng nhận thức tốt. Hãy xem lại các điểm dễ nhầm bên dưới trước khi bước sang ${STAGE_LABELS.dashboard.title}.`
        : `Một số tình huống thủy văn và ô nhiễm tại Thành phố Quảng Ninh còn dễ nhầm lẫn. Bạn có thể xem giải thích bên dưới hoặc thử lại trước khi vào ${STAGE_LABELS.dashboard.title}.`;

  return (
    <div className="space-y-8">
      {/* Score Overview */}
      <div className="liquid-glass rounded-3xl bg-gradient-to-br from-[#DDF3FC]/90 via-[#FFFFFF]/95 to-[#D7F4EA]/90 p-6 sm:p-8">
        <p className="text-xs font-semibold tracking-wide text-[#557386]">
          Kết quả Chặng {STAGE_LABELS.quiz.code} / 08 · Thử thách BLUE TRACE
        </p>

        <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-display text-5xl font-semibold tabular-nums text-[#173B52] sm:text-6xl">
                {summary.score}/{summary.total}
              </span>
              <span className="font-mono-tabular text-sm font-semibold text-[#173B52]">
                ({summary.percentage}% chính xác)
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-semibold text-[#557386]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thời gian {formatElapsedTime(elapsedSeconds)}</span>
              </span>
            </div>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#557386] sm:text-base">
              {feedbackText}
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row shrink-0">
            <button
              type="button"
              onClick={onRetry}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-[#B9E5F5] bg-white px-5 py-3 text-xs font-medium text-[#173B52] transition-colors hover:border-[#91D5ED] hover:bg-[#DDF3FC]"
            >
              <RotateCcw className="h-4 w-4 text-[#173B52]" aria-hidden="true" />
              <span>Làm lại bài Quiz</span>
            </button>

            <button
              type="button"
              onClick={onContinueToNextStage}
              className="liquid-glass-cta min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full px-7 py-3 text-xs font-semibold text-[#173B52] transition-all active:scale-[0.98]"
            >
              <span>{PROJECT_CONTENT.quizCompleteCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Review Breakdown */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#173B52]">
          Đối chiếu đáp án và giải thích chi tiết
        </h2>

        {questions.map((q) => {
          const userChoice = answers[q.id];
          const isCorrect = userChoice === q.correctIndex;

          return (
            <div
              key={q.id}
              className="rounded-3xl border border-[#B9E5F5]/80 bg-white p-5 sm:p-6 shadow-[0_8px_24px_-12px_rgba(23,59,82,0.08)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#557386]">
                  Câu {String(q.topicNumber).padStart(2, '0')} · {q.topicLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    isCorrect ? 'text-[#125C45]' : 'text-[#7F2F1D]'
                  }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>Chính xác</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chưa chính xác</span>
                    </>
                  )}
                </span>
              </div>

              <h3 className="mt-2 text-base font-semibold leading-snug text-[#173B52]">
                {q.question}
              </h3>

              <div className="mt-3 space-y-1 text-xs sm:text-sm text-[#557386]">
                <p>
                  Lựa chọn của bạn:{' '}
                  <span className="font-medium text-[#173B52]">
                    {typeof userChoice === 'number'
                      ? `${OPTION_LETTERS[userChoice]}. ${q.options[userChoice]}`
                      : 'Chưa chọn'}
                  </span>
                </p>
                {!isCorrect && (
                  <p>
                    Đáp án đúng:{' '}
                    <span className="font-semibold text-[#173B52]">
                      {OPTION_LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-3 space-y-2 border-t border-[#DDF3FC] pt-3 text-xs leading-relaxed text-[#557386] sm:text-sm">
                <p className="text-[#173B52]">{q.explanation}</p>
                {q.commonMisconception && (
                  <p className="flex items-start gap-1.5">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9A5B13]"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-[#173B52]">Dễ hiểu nhầm:</strong>{' '}
                      {q.commonMisconception}
                    </span>
                  </p>
                )}
                {q.source && (
                  <p className="flex items-start gap-1.5 text-[11px]">
                    <BookMarked
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>Nguồn: {q.source}</span>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <PartTransitionModal
        isOpen={showCompleteModal}
        eyebrow={`Hoàn thành Chặng ${STAGE_LABELS.quiz.code} / 08 · ${summary.score}/${summary.total} câu đúng`}
        title="Bạn đã vượt qua Thử thách BLUE TRACE!"
        message={`Tiếp theo là ${STAGE_LABELS.dashboard.title} để nhìn lại hành trình và xác nhận cam kết bảo vệ nguồn nước Thành phố Quảng Ninh. Bạn muốn tiếp tục ngay, xem lại đáp án hay để sau?`}
        nextLabel="TIẾP TỤC HÀNH TRÌNH"
        reviewLabel="XEM LẠI NỘI DUNG"
        laterLabel="ĐỂ SAU"
        onReview={() => {
          setShowCompleteModal(false);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNext={() => {
          setShowCompleteModal(false);
          onContinueToNextStage();
        }}
        onLater={() => setShowCompleteModal(false)}
      />
    </div>
  );
}
