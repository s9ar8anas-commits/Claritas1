import { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Volume2,
} from 'lucide-react';
import { GrammarLesson } from '../../data/grammarData';
import { useClaritasStore } from '../../store/useClaritasStore';
import { ArabicExplanationBlock } from '../bilingual/ArabicExplanationBlock';
import { BilingualText } from '../bilingual/BilingualText';
import { ExerciseEngine } from '../exercises/ExerciseEngine';
import { speakEnglishText } from '../../utils/vocabularyHelpers';

const LESSON_STEPS = [
  'Intro',
  'Explanation',
  'Arabic Support',
  'Examples',
  'Guided Practice',
  'Knowledge Check',
  'Results',
  'Complete',
] as const;

interface LessonEngineProps {
  lesson: GrammarLesson;
  onBack: () => void;
  onPrevLesson?: () => void;
  onNextLesson?: () => void;
}

export function LessonEngine({ lesson, onBack, onPrevLesson, onNextLesson }: LessonEngineProps) {
  const snapshot = useClaritasStore((s) => s.snapshot);
  const saveLessonStep = useClaritasStore((s) => s.saveLessonStep);
  const completeGrammarLesson = useClaritasStore((s) => s.completeGrammarLesson);
  const toggleLessonBookmark = useClaritasStore((s) => s.toggleLessonBookmark);

  const savedRecord = snapshot.lessonProgress[lesson.id];
  const isBookmarked = snapshot.bookmarkedLessonIds.includes(lesson.id);
  const isCompleted = snapshot.grammarMasteredIds.includes(lesson.id);
  const audioSpeed = snapshot.settings.audioSpeed;

  const [step, setStep] = useState<number>(() =>
    savedRecord && !savedRecord.completed ? Math.min(savedRecord.lastStepIndex, 5) : 0,
  );
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(savedRecord?.bestScore ?? null);

  const goToStep = (nextStep: number) => {
    const clamped = Math.max(0, Math.min(LESSON_STEPS.length - 1, nextStep));
    setStep(clamped);
    saveLessonStep(lesson.id, clamped);
  };

  const handleFinishLesson = () => {
    completeGrammarLesson(lesson.id, lesson.title, lesson.estimatedMinutes, quizScore);
    goToStep(7);
  };

  const progressPercent = Math.round(((step + 1) / LESSON_STEPS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1220] dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to lessons
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleLessonBookmark(lesson.id)}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-medium transition-colors ${
              isBookmarked
                ? 'border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#93C5FD]'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-slate-600 dark:text-slate-300'
            }`}
          >
            {isBookmarked ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
            {isBookmarked ? 'Saved' : 'Bookmark'}
          </button>

          {onPrevLesson && (
            <button
              type="button"
              onClick={onPrevLesson}
              aria-label="Previous lesson"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-slate-600 dark:text-slate-300 hover:border-slate-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {onNextLesson && (
            <button
              type="button"
              onClick={onNextLesson}
              aria-label="Next lesson"
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-slate-600 dark:text-slate-300 hover:border-slate-300 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Card */}
      <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 overflow-hidden shadow-xs">
        {/* Progress bar */}
        <div className="h-1 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="p-5 sm:p-7 space-y-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#3B82F6] dark:text-[#818CF8]">
                {lesson.level}
              </span>
              <span aria-hidden="true">·</span>
              <span>{lesson.category}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{lesson.estimatedMinutes} min</span>
              {isCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">Completed</span>
                </>
              )}
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
              {lesson.title}
            </h2>
          </div>

          {/* Step Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-4">
            {LESSON_STEPS.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => goToStep(idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  step === idx
                    ? 'bg-[#3B82F6] text-white'
                    : idx < step
                      ? 'bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200'
                      : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
                }`}
              >
                {idx + 1}. {label}
              </button>
            ))}
          </div>

          {/* Step Body */}
          <div className="min-h-[200px] space-y-5">
            {step === 0 && (
              <div className="space-y-4">
                <p className="text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">
                  {lesson.objectiveEn}
                </p>
                <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 p-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
                    Core pattern
                  </p>
                  <p className="font-mono text-sm font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">
                    {lesson.structureFormula}
                  </p>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <p className="text-[15px] text-slate-800 dark:text-slate-100 leading-relaxed">
                  {lesson.shortExplanationEn}
                </p>
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 p-4 space-y-1.5">
                  <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    Common mistake
                  </p>
                  <p className="text-sm text-rose-700 dark:text-rose-300 line-through">
                    {lesson.commonMistake.wrong}
                  </p>
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    {lesson.commonMistake.right}
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <ArabicExplanationBlock title="الشرح بالعربية" text={lesson.arabicExplanation} />
                <ArabicExplanationBlock
                  title="ملاحظة حول الخطأ الشائع"
                  text={lesson.commonMistake.noteAr}
                />
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3B82F6] dark:text-[#93C5FD] hover:underline"
                >
                  {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  {showAdvanced ? 'Hide advanced note' : 'Show advanced note'}
                </button>
                {showAdvanced && (
                  <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                    <p className="text-sm text-slate-700 dark:text-slate-200">{lesson.advancedNoteEn}</p>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      <BilingualText text={lesson.advancedNoteAr} forceArabic />
                    </p>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                {[
                  { label: 'Positive', pair: lesson.positiveExample },
                  { label: 'Negative', pair: lesson.negativeExample },
                  { label: 'Question', pair: lesson.questionExample },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {row.label}
                      </p>
                      <p className="text-[15px] font-medium text-[#0B1220] dark:text-white">
                        {row.pair.en}
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">
                        <BilingualText text={row.pair.ar} forceArabic />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakEnglishText(row.pair.en, audioSpeed)}
                      aria-label={`Listen to ${row.pair.en}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-white/10 transition-colors shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {step === 4 && (
              <ExerciseEngine
                key={`guided-${lesson.id}`}
                questions={lesson.guidedPractice}
                submitLabel="Check practice"
                onComplete={() => goToStep(5)}
              />
            )}

            {step === 5 && (
              <ExerciseEngine
                key={`check-${lesson.id}`}
                questions={lesson.knowledgeCheck}
                submitLabel="Check answer"
                onComplete={(score) => {
                  setQuizScore(score);
                  goToStep(6);
                }}
              />
            )}

            {step === 6 && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200 dark:border-slate-800 p-6 text-center space-y-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Knowledge check result
                </p>
                <p className="font-display text-3xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
                  {quizScore !== null ? `${quizScore}%` : 'Ready'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Review your score and save this lesson to update your study time and grammar progress.
                </p>
                <button
                  type="button"
                  onClick={handleFinishLesson}
                  className="inline-flex items-center gap-2 h-10 px-5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Save & complete lesson
                </button>
              </div>
            )}

            {step === 7 && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/25 p-6 text-center space-y-3">
                <div className="w-11 h-11 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                  Lesson completed
                </h3>
                {savedRecord?.completedAt && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                    Completed on {new Date(savedRecord.completedAt).toLocaleDateString()}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onBack}
                    className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0E1628] text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    All lessons
                  </button>
                  {onNextLesson && (
                    <button
                      type="button"
                      onClick={onNextLesson}
                      className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium"
                    >
                      Next lesson
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step Footer Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800/80">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => goToStep(step - 1)}
              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <span className="text-xs text-slate-400 tabular-nums">
              Step {step + 1} of {LESSON_STEPS.length}
            </span>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => goToStep(step + 1)}
                className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium transition-colors"
              >
                Next step
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : step === 6 ? (
              <button
                type="button"
                onClick={handleFinishLesson}
                className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium transition-colors"
              >
                Complete
              </button>
            ) : (
              <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">Saved</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
