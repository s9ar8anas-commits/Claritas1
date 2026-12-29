import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Flame,
  Gem,
  GraduationCap,
  Headphones,
  FileText,
  PenTool,
  AlertCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { GRAMMAR_CURRICULUM } from '../data/grammarData';
import { BILINGUAL_STORIES } from '../data/storiesData';
import { useClaritasStore } from '../store/useClaritasStore';
import {
  buildWeeklyActivitySeries,
  calculateLearningStreak,
  clampPercent,
  evaluateAchievements,
  toLocalDateKey,
} from '../utils/analytics';
import {
  evaluateDailyQuests,
  getLearnerLevelFromXp,
  getXpToday,
} from '../utils/gamification';
import { isDueForReview, isVocabularyLearned } from '../utils/srs';
import { ProgressRing } from '../components/ui/ProgressRing';
import { WeeklyActivityChart } from '../components/ui/WeeklyActivityChart';
import { ClaritasMascot } from '../components/ui/ClaritasMascot';

export function DashboardView() {
  const snapshot = useClaritasStore((s) => s.snapshot);
  const setActiveSection = useClaritasStore((s) => s.setActiveSection);
  const openGrammarLesson = useClaritasStore((s) => s.openGrammarLesson);
  const claimDailyQuest = useClaritasStore((s) => s.claimDailyQuest);

  const todayKey = toLocalDateKey(new Date());
  const minutesToday = snapshot.activities
    .filter((a) => a.activityDate === todayKey)
    .reduce((sum, a) => sum + a.minutesSpent, 0);

  const goalMinutes = snapshot.settings.dailyGoalMinutes;
  const dailyGoalPct = clampPercent(minutesToday, goalMinutes);
  const extraMinutes = Math.max(0, minutesToday - goalMinutes);

  const streak = calculateLearningStreak(
    snapshot.activities,
    new Date(),
    snapshot.gamification.streakFrozenDates,
  );
  const xpToday = getXpToday(snapshot);
  const xpLevel = getLearnerLevelFromXp(snapshot.gamification.totalXp);

  const totalVocab = snapshot.vocabulary.length;
  const learnedVocab = snapshot.vocabulary.filter((v) =>
    isVocabularyLearned(snapshot.srsByVocabId[v.id], v.masteryStage),
  ).length;
  const dueForReviewCount = snapshot.vocabulary.filter((v) =>
    isDueForReview(snapshot.srsByVocabId[v.id]),
  ).length;

  const weeklyPoints = buildWeeklyActivitySeries(snapshot.activities);
  const weeklyTotalMinutes = weeklyPoints.reduce((sum, p) => sum + p.minutes, 0);

  const completedLessonsCount = Math.min(snapshot.grammarMasteredIds.length, GRAMMAR_CURRICULUM.length);
  const nextLesson =
    GRAMMAR_CURRICULUM.find((lesson) => !snapshot.grammarMasteredIds.includes(lesson.id)) ??
    GRAMMAR_CURRICULUM[0];
  const recommendedLessons = GRAMMAR_CURRICULUM.filter(
    (lesson) => !snapshot.grammarMasteredIds.includes(lesson.id) && lesson.id !== nextLesson.id,
  ).slice(0, 3);

  const openMistakes = snapshot.mistakes.filter((m) => !m.resolved).length;
  const achievements = evaluateAchievements(snapshot);
  const earnedCount = achievements.filter((a) => a.earned).length;
  const dailyQuests = evaluateDailyQuests(snapshot);

  const savedProgress = snapshot.lessonProgress[nextLesson.id];

  const mascotMood =
    minutesToday >= goalMinutes ? 'cheer' : openMistakes > 0 ? 'thinking' : xpToday > 0 ? 'happy' : 'idle';
  const mascotMsg =
    minutesToday >= goalMinutes
      ? 'Daily goal achieved! You earned extra momentum today.'
      : openMistakes > 0
        ? `You have ${openMistakes} mistake${openMistakes === 1 ? '' : 's'} ready for a quick review.`
        : streak > 0
          ? `Day ${streak} streak active! A short story or lesson keeps it alive.`
          : 'Welcome! Start with one short lesson or story to earn your first XP.';

  return (
    <div className="space-y-6">
      {/* Compact Welcome Header + Noor Mascot */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-[26px] font-semibold tracking-tight text-[#0B1220] dark:text-white">
            Welcome back, {snapshot.settings.displayName}
          </h1>
          <ClaritasMascot mood={mascotMood} message={mascotMsg} size="sm" />
        </div>
        <button
          type="button"
          onClick={() => openGrammarLesson(nextLesson.id)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#6366F1] hover:from-[#2563EB] hover:to-[#4F46E5] text-white text-sm font-medium shadow-xs transition-all"
        >
          <span>{savedProgress && !savedProgress.completed ? 'Resume lesson' : 'Start learning'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Primary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveSection('progress')}
          className="text-left rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 flex items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Daily goal</p>
            <p className="font-display text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
              {minutesToday}
              <span className="text-sm font-normal text-slate-400">/{goalMinutes}m</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {extraMinutes > 0
                ? `Goal complete · +${extraMinutes} min extra`
                : `${Math.max(0, goalMinutes - minutesToday)} min remaining`}
            </p>
          </div>
          <ProgressRing percent={dailyGoalPct} size={62} strokeWidth={5.5} label={`${dailyGoalPct}%`} />
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('progress')}
          className="text-left rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-col justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Streak</p>
            <span className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Flame className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
              {streak} {streak === 1 ? 'day' : 'days'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1 tabular-nums">
              <ShieldCheck className="w-3 h-3 text-sky-500" />
              {snapshot.gamification.streakFreezes} freeze ready
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('progress')}
          className="text-left rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-col justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">XP Level {xpLevel.level}</p>
            <span className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </span>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
              {snapshot.gamification.totalXp} <span className="text-sm font-normal text-slate-400">XP</span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              +{xpToday} XP today · {snapshot.gamification.gems} gems
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection(openMistakes > 0 ? 'mistakes' : 'vocabulary')}
          className="text-left rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 flex flex-col justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Smart review
            </p>
            <span className="w-8 h-8 rounded-lg bg-[#8B5CF6]/10 text-[#8B5CF6] dark:text-[#C4B5FD] flex items-center justify-center">
              {openMistakes > 0 ? <AlertCircle className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
            </span>
          </div>
          <div>
            <p className="font-display text-2xl font-semibold text-[#0B1220] dark:text-white tabular-nums">
              {openMistakes + dueForReviewCount}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              {dueForReviewCount} vocab · {openMistakes} mistakes · {learnedVocab}/{totalVocab} learned
            </p>
          </div>
        </button>
      </div>

      {/* Daily Quests Strip */}
      <section className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
            Daily quests
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {dailyQuests.filter((q) => q.completed).length}/{dailyQuests.length} complete
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {dailyQuests.map((quest) => {
            const pct = clampPercent(quest.progress, quest.target);
            return (
              <div
                key={quest.id}
                className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/70 dark:border-slate-800 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{quest.title}</p>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-500 tabular-nums">
                      <Gem className="w-3 h-3" />+{quest.rewardGems}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{quest.description}</p>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="tabular-nums text-slate-500 dark:text-slate-400">
                    {quest.completed ? 'Completed' : `${quest.progress}/${quest.target}`}
                  </span>
                  {quest.claimed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Claimed
                    </span>
                  ) : quest.completed ? (
                    <button
                      type="button"
                      onClick={() => claimDailyQuest(quest.id, quest.rewardGems)}
                      className="h-7 px-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-[11px] transition-colors"
                    >
                      Claim gems
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveSection(quest.route)}
                      className="font-medium text-[#3B82F6] dark:text-[#93C5FD] hover:underline"
                    >
                      Go
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
                Weekly activity
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {weeklyTotalMinutes > 0
                  ? `${weeklyTotalMinutes} min studied · ${completedLessonsCount}/${GRAMMAR_CURRICULUM.length} grammar lessons`
                  : 'No study sessions logged this week yet'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('progress')}
              className="text-xs font-medium text-[#3B82F6] dark:text-[#93C5FD] hover:underline whitespace-nowrap"
            >
              View rewards
            </button>
          </div>
          <WeeklyActivityChart points={weeklyPoints} goalMinutes={goalMinutes} />
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-gradient-to-br from-[#0F1B35] to-[#162144] border border-slate-700/50 p-5 sm:p-6 text-white flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#93C5FD]">Continue learning</p>
            <div>
              <h2 className="font-display text-xl font-semibold tracking-tight">{nextLesson.title}</h2>
              <p className="text-sm text-slate-300 mt-1">{nextLesson.shortDescription}</p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-300 tabular-nums">
              <span>{nextLesson.level}</span>
              <span aria-hidden="true">·</span>
              <span>{nextLesson.category}</span>
              <span aria-hidden="true">·</span>
              <span>+30 XP</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => openGrammarLesson(nextLesson.id)}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-white text-[#0B1220] hover:bg-slate-100 text-sm font-medium transition-colors"
            >
              <span>Open lesson</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('stories')}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-white/20 hover:bg-white/10 text-sm font-medium text-white transition-colors"
            >
              Read a story
            </button>
          </div>
        </section>
      </div>

      {/* Skills Quick Access */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            id: 'stories' as const,
            title: 'Stories',
            meta: `${snapshot.storiesCompletedIds.length}/${BILINGUAL_STORIES.length} stories`,
            icon: BookMarked,
          },
          {
            id: 'listening' as const,
            title: 'Listening',
            meta: `${snapshot.listeningCompletedIds.length}/3 dialogues`,
            icon: Headphones,
          },
          {
            id: 'reading' as const,
            title: 'Reading',
            meta: `${snapshot.readingCompletedIds.length}/3 passages`,
            icon: FileText,
          },
          {
            id: 'writing' as const,
            title: 'Writing',
            meta: `${snapshot.writingCompletedIds.length}/3 tasks`,
            icon: PenTool,
          },
        ].map((skill) => {
          const Icon = skill.icon;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => setActiveSection(skill.id)}
              className="text-left rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-4 flex items-center justify-between gap-3 hover:border-[#3B82F6]/50 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-[#141E35] text-[#3B82F6] dark:text-[#93C5FD] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-white truncate">
                    {skill.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                    {skill.meta}
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0 hidden sm:block" />
            </button>
          );
        })}
      </div>

      {/* Recommended & Achievements (Completed badge — never overshoots!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Recommended lessons
            </h2>
            <button
              type="button"
              onClick={() => setActiveSection('grammar')}
              className="text-xs font-medium text-[#3B82F6] dark:text-[#93C5FD] hover:underline"
            >
              All lessons
            </button>
          </div>
          {recommendedLessons.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              Every grammar lesson is completed. Revisit any topic to strengthen recall.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {recommendedLessons.map((lesson) => (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => openGrammarLesson(lesson.id)}
                  className="w-full py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-left hover:opacity-85 transition-opacity"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GraduationCap className="w-4 h-4 text-[#3B82F6] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#0B1220] dark:text-white truncate">
                        {lesson.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {lesson.level} <span aria-hidden="true">·</span> {lesson.shortDescription}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Achievements
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {earnedCount}/{achievements.length} earned
            </span>
          </div>
          <div className="space-y-3">
            {achievements.slice(0, 5).map((ach) => (
              <div key={ach.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      ach.earned
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-slate-100 dark:bg-slate-800/80 text-slate-400'
                    }`}
                  >
                    {ach.earned ? <CheckCircle2 className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#0B1220] dark:text-white truncate">
                      {ach.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {ach.conditionLabel}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-xs font-medium tabular-nums shrink-0 ${
                    ach.earned
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {ach.metric}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
