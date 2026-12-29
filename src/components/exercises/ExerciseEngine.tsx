import { useMemo, useState } from 'react';
import { CheckCircle2, Heart, RotateCcw, XCircle } from 'lucide-react';
import { ExerciseQuestion } from '../../types/claritas';
import { validateExerciseAnswer } from '../../utils/exerciseEngine';
import { useClaritasStore } from '../../store/useClaritasStore';
import { BilingualText } from '../bilingual/BilingualText';
import { ClaritasMascot } from '../ui/ClaritasMascot';
import { playErrorChime, playSuccessChime } from '../../utils/sound';
import { SHOP_PRICES, XP_REWARDS } from '../../utils/gamification';

interface ExerciseEngineProps {
  questions: ExerciseQuestion[];
  onComplete?: (scorePercent: number, correctCount: number, totalCount: number) => void;
  submitLabel?: string;
}

interface QuestionFeedback {
  isCorrect: boolean;
  learnerAnswer: string;
}

export function ExerciseEngine({
  questions,
  onComplete,
  submitLabel = 'Check answer',
}: ExerciseEngineProps) {
  const recordExerciseAttempt = useClaritasStore((s) => s.recordExerciseAttempt);
  const soundEnabled = useClaritasStore((s) => s.snapshot.settings.soundEnabled);
  const unlimitedHearts = useClaritasStore((s) => s.snapshot.settings.unlimitedHearts);
  const hearts = useClaritasStore((s) => s.snapshot.gamification.hearts);
  const gems = useClaritasStore((s) => s.snapshot.gamification.gems);
  const refillHeartsWithGems = useClaritasStore((s) => s.refillHeartsWithGems);
  const updateSettings = useClaritasStore((s) => s.updateSettings);

  const [index, setIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [textInput, setTextInput] = useState('');
  const [selectedBoolean, setSelectedBoolean] = useState<boolean | null>(null);
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<QuestionFeedback | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  const currentQuestion = questions[index];

  const availableMatchOptions = useMemo(() => {
    if (!currentQuestion?.pairs) return [];
    return [...currentQuestion.pairs.map((p) => p.right)].reverse();
  }, [currentQuestion]);

  const resetInputs = () => {
    setSelectedOption(null);
    setTextInput('');
    setSelectedBoolean(null);
    setOrderedTokens([]);
    setMatchedPairs({});
    setFeedback(null);
  };

  if (!currentQuestion) {
    return null;
  }

  // Non-blocking out-of-hearts guard (lets learner refill with Gems OR turn on Unlimited Hearts)
  if (!unlimitedHearts && hearts === 0 && !feedback) {
    return (
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/5 p-6 text-center space-y-4">
        <div className="flex justify-center">
          <ClaritasMascot mood="oops" size="lg" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
            Out of hearts for now
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Hearts regenerate 1 every 30 minutes. Refill now with gems or enable Unlimited Hearts so you are never blocked offline.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={gems < SHOP_PRICES.heartRefill}
            onClick={() => refillHeartsWithGems()}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#3B82F6] disabled:opacity-45 text-white text-xs font-medium"
          >
            <Heart className="w-3.5 h-3.5 fill-current" />
            Refill ({SHOP_PRICES.heartRefill} gems)
          </button>
          <button
            type="button"
            onClick={() => updateSettings({ unlimitedHearts: true })}
            className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            Enable Unlimited Hearts
          </button>
        </div>
      </div>
    );
  }

  const canCheck = (() => {
    switch (currentQuestion.type) {
      case 'multiple_choice':
        return selectedOption !== null;
      case 'fill_blank':
      case 'error_correction':
        return textInput.trim().length > 0;
      case 'true_false':
        return selectedBoolean !== null;
      case 'sentence_order':
        return orderedTokens.length > 0;
      case 'word_match':
        return (
          (currentQuestion.pairs?.length ?? 0) > 0 &&
          currentQuestion.pairs!.every((p) => Boolean(matchedPairs[p.left]))
        );
      default:
        return false;
    }
  })();

  const handleCheck = () => {
    const result = validateExerciseAnswer(currentQuestion, {
      selectedIndex: selectedOption,
      textInput,
      selectedBoolean,
      orderedTokens,
      matchedPairs,
    });

    setFeedback({
      isCorrect: result.isCorrect,
      learnerAnswer: result.displayLearnerAnswer,
    });

    if (result.isCorrect) {
      playSuccessChime(soundEnabled);
      setBurstKey((k) => k + 1);
      setCorrectCount((c) => c + 1);
    } else {
      playErrorChime(soundEnabled);
    }

    recordExerciseAttempt({
      question: currentQuestion,
      isCorrect: result.isCorrect,
      learnerAnswer: result.displayLearnerAnswer,
    });
  };

  const handleRetryQuestion = () => {
    resetInputs();
  };

  const handleNext = () => {
    const nextIndex = index + 1;
    if (nextIndex >= questions.length) {
      const scorePercent = Math.round((correctCount / questions.length) * 100);
      setFinished(true);
      onComplete?.(scorePercent, correctCount, questions.length);
      return;
    }
    setIndex(nextIndex);
    resetInputs();
  };

  const handleRestartAll = () => {
    setIndex(0);
    setCorrectCount(0);
    setFinished(false);
    resetInputs();
  };

  if (finished) {
    const scorePercent = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-[#0A1020] p-6 text-center space-y-4 animate-claritas-pop">
        <div className="flex justify-center">
          <ClaritasMascot mood={scorePercent >= 70 ? 'cheer' : 'happy'} size="lg" />
        </div>
        <div>
          <p className="font-display text-lg font-semibold text-[#0B1220] dark:text-white tabular-nums">
            Score: {correctCount}/{questions.length} ({scorePercent}%)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {scorePercent === 100
              ? 'Perfect round! Keep that momentum going.'
              : 'Incorrect answers were drafted in My Mistakes so you can review them later.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRestartAll}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Practice again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 relative">
      {/* Subtle confetti burst on correct answer */}
      {feedback?.isCorrect && (
        <div key={burstKey} className="pointer-events-none absolute -top-2 right-6 flex gap-1.5" aria-hidden="true">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-claritas-confetti" />
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-claritas-confetti [animation-delay:60ms]" />
          <span className="w-2 h-2 rounded-full bg-sky-400 animate-claritas-confetti [animation-delay:120ms]" />
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span className="font-medium capitalize">
          {currentQuestion.type.replace('_', ' ')}
        </span>
        <span className="tabular-nums">
          Question {index + 1} of {questions.length}
        </span>
      </div>

      <p className="text-[15px] font-medium text-[#0B1220] dark:text-white leading-relaxed">
        {currentQuestion.promptEn}
      </p>

      {currentQuestion.incorrectSentence && (
        <div className="rounded-lg bg-rose-500/10 border border-rose-500/25 px-3.5 py-2.5 text-sm text-rose-800 dark:text-rose-200">
          {currentQuestion.incorrectSentence}
        </div>
      )}

      {currentQuestion.arabicHint && (
        <p className="text-xs text-slate-500 dark:text-slate-400 text-right" dir="rtl" lang="ar">
          <BilingualText text={currentQuestion.arabicHint} forceArabic />
        </p>
      )}

      {/* Multiple choice — button color strictly matches feedback.isCorrect */}
      {currentQuestion.type === 'multiple_choice' && (
        <div className="grid gap-2">
          {(currentQuestion.options ?? []).map((opt, idx) => {
            const isSelected = selectedOption === idx;
            const isRightAnswer = idx === currentQuestion.correctIndex;

            let btnStyle =
              'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1020] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700';
            if (feedback) {
              if (isSelected && feedback.isCorrect) {
                btnStyle =
                  'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100';
              } else if (isSelected && !feedback.isCorrect) {
                btnStyle = 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100';
              } else if (!feedback.isCorrect && isRightAnswer) {
                btnStyle =
                  'border-emerald-500/60 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200';
              }
            } else if (isSelected) {
              btnStyle =
                'border-[#3B82F6] bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#93C5FD]';
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={feedback !== null}
                onClick={() => setSelectedOption(idx)}
                className={`text-left px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors ${btnStyle}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {(currentQuestion.type === 'fill_blank' || currentQuestion.type === 'error_correction') && (
        <input
          type="text"
          value={textInput}
          disabled={feedback !== null}
          onChange={(e) => setTextInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && canCheck && !feedback) {
              handleCheck();
            }
          }}
          placeholder={
            currentQuestion.type === 'error_correction'
              ? 'Type the corrected sentence...'
              : 'Type your answer...'
          }
          className="w-full h-10 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0A1020] text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#3B82F6]"
        />
      )}

      {currentQuestion.type === 'true_false' && (
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'True', value: true },
            { label: 'False', value: false },
          ].map((item) => {
            const isSelected = selectedBoolean === item.value;
            let btnStyle =
              'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1020] text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700';
            if (feedback && isSelected) {
              btnStyle = feedback.isCorrect
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-900 dark:text-emerald-100'
                : 'border-rose-500 bg-rose-500/15 text-rose-900 dark:text-rose-100';
            } else if (!feedback && isSelected) {
              btnStyle =
                'border-[#3B82F6] bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#93C5FD]';
            }

            return (
              <button
                key={item.label}
                type="button"
                disabled={feedback !== null}
                onClick={() => setSelectedBoolean(item.value)}
                className={`h-10 rounded-lg border text-sm font-medium transition-colors ${btnStyle}`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      {currentQuestion.type === 'sentence_order' && (
        <div className="space-y-3">
          <div className="min-h-[46px] p-2.5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] flex flex-wrap gap-2 items-center">
            {orderedTokens.length === 0 ? (
              <span className="text-xs text-slate-400">Select words below in order...</span>
            ) : (
              orderedTokens.map((tok, i) => (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => setOrderedTokens((prev) => prev.filter((_, idx) => idx !== i))}
                  className="px-2.5 py-1 rounded-md bg-[#3B82F6] text-white text-sm font-medium"
                >
                  {tok}
                </button>
              ))
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {(currentQuestion.tokens ?? []).map((tok, i) => {
              const usedCount = orderedTokens.filter((t) => t === tok).length;
              const totalCount = (currentQuestion.tokens ?? []).filter((t) => t === tok).length;
              const disabled = feedback !== null || usedCount >= totalCount;
              return (
                <button
                  key={`${tok}-pool-${i}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => setOrderedTokens((prev) => [...prev, tok])}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-sm font-medium text-slate-700 dark:text-slate-200 disabled:opacity-35 hover:border-[#3B82F6] transition-colors"
                >
                  {tok}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {currentQuestion.type === 'word_match' && (
        <div className="space-y-2.5">
          {(currentQuestion.pairs ?? []).map((pair) => (
            <div key={pair.left} className="grid sm:grid-cols-2 gap-2 items-center">
              <span className="text-sm font-medium text-[#0B1220] dark:text-slate-100">
                {pair.left}
              </span>
              <select
                value={matchedPairs[pair.left] ?? ''}
                disabled={feedback !== null}
                onChange={(e) =>
                  setMatchedPairs((prev) => ({ ...prev, [pair.left]: e.target.value }))
                }
                className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1020] text-sm text-slate-800 dark:text-slate-100"
              >
                <option value="">Choose match…</option>
                {availableMatchOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Unified feedback banner — always agrees with button colors */}
      {feedback && (
        <div
          className={`rounded-xl p-4 border space-y-2 ${
            feedback.isCorrect
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-100 animate-claritas-pop'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-100 animate-claritas-shake'
          }`}
          role="status"
        >
          <div className="flex items-center justify-between gap-2 text-sm font-semibold">
            <div className="flex items-center gap-2">
              {feedback.isCorrect ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-500" />
              )}
              <span>
                {feedback.isCorrect
                  ? `Correct! +${XP_REWARDS.exerciseCorrect} XP`
                  : `Not quite — Answer: ${currentQuestion.correctAnswerDisplay}`}
              </span>
            </div>
            {!feedback.isCorrect && (
              <span className="text-[11px] font-medium opacity-80">Saved to My Mistakes</span>
            )}
          </div>
          <p className="text-[13px] leading-relaxed opacity-95 text-right" dir="rtl" lang="ar">
            <BilingualText text={currentQuestion.explanationAr} forceArabic />
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {!feedback ? (
          <button
            type="button"
            disabled={!canCheck}
            onClick={handleCheck}
            className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
          >
            {submitLabel}
          </button>
        ) : (
          <>
            {!feedback.isCorrect && (
              <button
                type="button"
                onClick={handleRetryQuestion}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors"
            >
              {index + 1 >= questions.length ? 'Finish' : 'Next question'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
