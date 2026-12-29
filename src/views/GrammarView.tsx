import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  GitBranch,
  Layers,
  Link2,
  Shield,
  Sparkles,
  Target,
} from 'lucide-react';
import { CefrLevel } from '../types/claritas';
import { GRAMMAR_CURRICULUM, GrammarIconKey } from '../data/grammarData';
import { useClaritasStore } from '../store/useClaritasStore';
import { LessonEngine } from '../components/lesson/LessonEngine';

const LEVELS: readonly ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const ICON_MAP: Record<GrammarIconKey, typeof Clock> = {
  clock: Clock,
  layers: Layers,
  link: Link2,
  branch: GitBranch,
  sparkles: Sparkles,
  target: Target,
  book: BookOpen,
  shield: Shield,
};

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLessons.map((lesson) => {
            const Icon = ICON_MAP[lesson.iconKey];
            const completed = grammarMasteredIds.includes(lesson.id);
            const bookmarked = bookmarkedLessonIds.includes(lesson.id);
            const record = lessonProgress[lesson.id];
            const inProgress = !completed && record && record.lastStepIndex > 0;

            return (
              <article
                key={lesson.id}
                className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-col justify-between gap-4 hover:border-[#3B82F6]/45 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#141E35] text-[#3B82F6] dark:text-[#93C5FD] flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="flex items-center gap-1.5 text-xs">
                      {bookmarked && <Bookmark className="w-3.5 h-3.5 text-[#3B82F6]" />}
                      {completed && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      <span className="font-semibold text-slate-500 dark:text-slate-400">
                        {lesson.level}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                      {lesson.title}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {lesson.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {lesson.estimatedMinutes} min · {lesson.category}
                  </span>

                  <button
                    type="button"
                    onClick={() => openGrammarLesson(lesson.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD] hover:underline"
                  >
                    {completed ? 'Review' : inProgress ? 'Resume' : 'Start learning'}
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
