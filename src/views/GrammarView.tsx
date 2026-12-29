import { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, CheckCircle2 } from 'lucide-react';
import { CefrLevel } from '../types/claritas';
import { GRAMMAR_CURRICULUM } from '../data/grammarData';
import { useClaritasStore } from '../store/useClaritasStore';
import { LessonEngine } from '../components/lesson/LessonEngine';
import { LessonIllustration } from '../components/ui/LessonIllustration';

const LEVELS: readonly ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function GrammarView() {
  const activeGrammarLessonId = useClaritasStore((s) => s.activeGrammarLessonId);
  const openGrammarLesson = useClaritasStore((s) => s.openGrammarLesson);
  const grammarMasteredIds = useClaritasStore((s) => s.snapshot.grammarMasteredIds);
  const bookmarkedLessonIds = useClaritasStore((s) => s.snapshot.bookmarkedLessonIds);
  const lessonProgress = useClaritasStore((s) => s.snapshot.lessonProgress);

  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);

  const activeIndex = GRAMMAR_CURRICULUM.findIndex((l) => l.id === activeGrammarLessonId);
  const activeLesson = activeIndex >= 0 ? GRAMMAR_CURRICULUM[activeIndex] : null;

  const filteredLessons = useMemo(() => {
    return GRAMMAR_CURRICULUM.filter((lesson) => {
      if (levelFilter !== 'ALL' && lesson.level !== levelFilter) return false;
      if (savedOnly && !bookmarkedLessonIds.includes(lesson.id)) return false;
      return true;
    });
  }, [levelFilter, savedOnly, bookmarkedLessonIds]);

  if (activeLesson) {
    const prevLesson = activeIndex > 0 ? GRAMMAR_CURRICULUM[activeIndex - 1] : undefined;
    const nextLesson =
      activeIndex < GRAMMAR_CURRICULUM.length - 1 ? GRAMMAR_CURRICULUM[activeIndex + 1] : undefined;
    return (
      <LessonEngine
        key={activeLesson.id}
        lesson={activeLesson}
        onBack={() => openGrammarLesson(null)}
        onPrevLesson={prevLesson ? () => openGrammarLesson(prevLesson.id) : undefined}
        onNextLesson={nextLesson ? () => openGrammarLesson(nextLesson.id) : undefined}
      />
    );
  }

  const filteredCompletedCount = filteredLessons.filter((l) =>
    grammarMasteredIds.includes(l.id),
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
            Grammar
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {filteredCompletedCount}/{filteredLessons.length}{' '}
            {levelFilter !== 'ALL' ? `${levelFilter} ` : ''}
            {savedOnly ? 'saved ' : ''}
            {filteredLessons.length === 1 ? 'lesson' : 'lessons'} completed
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSavedOnly((v) => !v)}
          className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border text-xs font-medium transition-colors ${
            savedOnly
              ? 'border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#93C5FD]'
              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0E1628] text-slate-600 dark:text-slate-300'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          Bookmarked
        </button>
      </div>

      {/* Level Filter */}
      <div className="flex flex-wrap gap-1.5">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              levelFilter === lvl
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {filteredLessons.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
          No grammar lessons match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredLessons.map((lesson) => {
            const completed = grammarMasteredIds.includes(lesson.id);
            const bookmarked = bookmarkedLessonIds.includes(lesson.id);
            const record = lessonProgress[lesson.id];
            const inProgress = !completed && record && record.lastStepIndex > 0;

            return (
              <article
                key={lesson.id}
                className="w-full rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 hover:border-[#3B82F6]/45 transition-colors"
              >
                <LessonIllustration
                  level={lesson.level}
                  variant={lesson.iconKey}
                  label={`${lesson.level} · ${lesson.estimatedMinutes} min`}
                />

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                      {lesson.level}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                    <span className="text-slate-500 dark:text-slate-400">{lesson.category}</span>
                    {bookmarked && (
                      <Bookmark className="w-3.5 h-3.5 text-[#3B82F6]" aria-label="Bookmarked" />
                    )}
                    {completed && (
                      <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                    {lesson.title}
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {lesson.shortDescription}
                  </p>
                  <p className="text-xs font-mono text-slate-400 dark:text-slate-500 truncate">
                    {lesson.structureFormula}
                  </p>
                </div>

                <div className="sm:shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/80 flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => openGrammarLesson(lesson.id)}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    {completed ? 'Review lesson' : inProgress ? 'Resume lesson' : 'Start learning'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
