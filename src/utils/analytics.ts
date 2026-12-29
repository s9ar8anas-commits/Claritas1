import { ClaritasDatabaseSnapshot, LearningActivity } from '../types/claritas';
import { GRAMMAR_CURRICULUM } from '../data/grammarData';
import { LISTENING_TRACKS, READING_PASSAGES, WRITING_TASKS } from '../data/skillsData';
import { BILINGUAL_STORIES } from '../data/storiesData';
import { isVocabularyLearned } from './srs';

export interface DailyActivityPoint {
  dateKey: string;
  label: string;
  minutes: number;
  words: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  conditionLabel: string;
  metric: string;
  earned: boolean;
}

export interface SkillProgressItem {
  id: string;
  label: string;
  completed: number;
  total: number;
  percent: number;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export function toLocalDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function clampPercent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((Math.min(value, total) / total) * 100)));
}

export function buildWeeklyActivitySeries(
  activities: LearningActivity[],
  referenceDate: Date = new Date(),
): DailyActivityPoint[] {
  return buildActivityWindow(activities, 7, referenceDate);
}

export function buildMonthlyActivitySeries(
  activities: LearningActivity[],
  referenceDate: Date = new Date(),
): DailyActivityPoint[] {
  return buildActivityWindow(activities, 30, referenceDate);
}

function buildActivityWindow(
  activities: LearningActivity[],
  days: number,
  referenceDate: Date,
): DailyActivityPoint[] {
  const byDate = new Map<string, { minutes: number; words: number }>();

  for (const act of activities) {
    const prev = byDate.get(act.activityDate) ?? { minutes: 0, words: 0 };
    byDate.set(act.activityDate, {
      minutes: prev.minutes + act.minutesSpent,
      words: prev.words + act.wordsReviewed,
    });
  }

  const points: DailyActivityPoint[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(referenceDate);
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = toLocalDateKey(d);
    const totals = byDate.get(key) ?? { minutes: 0, words: 0 };
    points.push({
      dateKey: key,
      label: days <= 7 ? (WEEKDAY_LABELS[d.getDay()] ?? 'Day') : String(d.getDate()),
      minutes: totals.minutes,
      words: totals.words,
    });
  }
  return points;
}

/**
 * Counts consecutive active days ending today or yesterday.
 * Dates protected by a Streak Freeze count as preserved without breaking the chain.
 */
export function calculateLearningStreak(
  activities: LearningActivity[],
  referenceDate: Date = new Date(),
  frozenDates: string[] = [],
): number {
  const activeDates = new Set(
    activities.filter((a) => a.minutesSpent > 0 || a.wordsReviewed > 0).map((a) => a.activityDate),
  );
  const frozenSet = new Set(frozenDates);

  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date(referenceDate);
  cursor.setHours(12, 0, 0, 0);

  if (!activeDates.has(toLocalDateKey(cursor)) && !frozenSet.has(toLocalDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (true) {
    const key = toLocalDateKey(cursor);
    if (activeDates.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (frozenSet.has(key)) {
      // Streak freeze protects the day without inflating active day count
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

export function getQuizAccuracyPercent(snapshot: ClaritasDatabaseSnapshot): number | null {
  if (snapshot.exerciseResults.length === 0) return null;
  const correct = snapshot.exerciseResults.filter((r) => r.isCorrect).length;
  return clampPercent(correct, snapshot.exerciseResults.length);
}

export function getSkillBreakdown(snapshot: ClaritasDatabaseSnapshot): SkillProgressItem[] {
  const vocabLearned = snapshot.vocabulary.filter((v) =>
    isVocabularyLearned(snapshot.srsByVocabId[v.id], v.masteryStage),
  ).length;
  const vocabTotal = Math.max(snapshot.vocabulary.length, 1);

  const grammarCompleted = Math.min(snapshot.grammarMasteredIds.length, GRAMMAR_CURRICULUM.length);
  const listeningCompleted = Math.min(snapshot.listeningCompletedIds.length, LISTENING_TRACKS.length);
  const readingCompleted = Math.min(snapshot.readingCompletedIds.length, READING_PASSAGES.length);
  const writingCompleted = Math.min(snapshot.writingCompletedIds.length, WRITING_TASKS.length);
  const storiesCompleted = Math.min(snapshot.storiesCompletedIds.length, BILINGUAL_STORIES.length);

  return [
    {
      id: 'grammar',
      label: 'Grammar',
      completed: grammarCompleted,
      total: GRAMMAR_CURRICULUM.length,
      percent: clampPercent(grammarCompleted, GRAMMAR_CURRICULUM.length),
    },
    {
      id: 'vocabulary',
      label: 'Vocabulary learned',
      completed: Math.min(vocabLearned, vocabTotal),
      total: vocabTotal,
      percent: clampPercent(vocabLearned, vocabTotal),
    },
    {
      id: 'stories',
      label: 'Stories',
      completed: storiesCompleted,
      total: BILINGUAL_STORIES.length,
      percent: clampPercent(storiesCompleted, BILINGUAL_STORIES.length),
    },
    {
      id: 'listening',
      label: 'Listening',
      completed: listeningCompleted,
      total: LISTENING_TRACKS.length,
      percent: clampPercent(listeningCompleted, LISTENING_TRACKS.length),
    },
    {
      id: 'reading',
      label: 'Reading',
      completed: readingCompleted,
      total: READING_PASSAGES.length,
      percent: clampPercent(readingCompleted, READING_PASSAGES.length),
    },
    {
      id: 'writing',
      label: 'Writing',
      completed: writingCompleted,
      total: WRITING_TASKS.length,
      percent: clampPercent(writingCompleted, WRITING_TASKS.length),
    },
  ];
}

export function evaluateAchievements(snapshot: ClaritasDatabaseSnapshot): AchievementItem[] {
  const savedVocabCount = snapshot.vocabulary.filter((v) => v.isSaved).length;
  const totalMinutes = snapshot.activities.reduce((sum, a) => sum + a.minutesSpent, 0);
  const resolvedMistakes = snapshot.mistakes.filter((m) => m.resolved).length;
  const quizCorrect = snapshot.exerciseResults.filter((r) => r.isCorrect).length;
  const skillsCompleted =
    snapshot.listeningCompletedIds.length +
    snapshot.readingCompletedIds.length +
    snapshot.writingCompletedIds.length;
  const streak = calculateLearningStreak(
    snapshot.activities,
    new Date(),
    snapshot.gamification?.streakFrozenDates ?? [],
  );
  const totalXp = snapshot.gamification?.totalXp ?? 0;
  const storiesCount = snapshot.storiesCompletedIds?.length ?? 0;

  const a1Lessons = GRAMMAR_CURRICULUM.filter((l) => l.level === 'A1');
  const a1Done = a1Lessons.filter((l) => snapshot.grammarMasteredIds.includes(l.id)).length;

  const dailyGoal = snapshot.settings.dailyGoalMinutes;

  return [
    {
      id: 'ach_saved_vocab',
      title: 'Word Collector',
      conditionLabel: 'Save 3 vocabulary items',
      metric: savedVocabCount >= 3 ? 'Completed' : `${savedVocabCount}/3`,
      earned: savedVocabCount >= 3,
    },
    {
      id: 'ach_grammar_first',
      title: 'Rule Mastered',
      conditionLabel: 'Complete 1 grammar lesson',
      metric: snapshot.grammarMasteredIds.length >= 1 ? 'Completed' : '0/1',
      earned: snapshot.grammarMasteredIds.length >= 1,
    },
    {
      id: 'ach_study_time',
      title: 'Daily Goal Met',
      conditionLabel: `Log ${dailyGoal} min total`,
      metric: totalMinutes >= dailyGoal ? 'Completed' : `${totalMinutes}/${dailyGoal}m`,
      earned: totalMinutes >= dailyGoal,
    },
    {
      id: 'ach_quiz_streak',
      title: 'Sharp Practice',
      conditionLabel: 'Answer 5 exercises correctly',
      metric: quizCorrect >= 5 ? 'Completed' : `${quizCorrect}/5`,
      earned: quizCorrect >= 5,
    },
    {
      id: 'ach_first_100xp',
      title: 'Rising Scholar',
      conditionLabel: 'Earn 100 XP total',
      metric: totalXp >= 100 ? 'Completed' : `${totalXp}/100 XP`,
      earned: totalXp >= 100,
    },
    {
      id: 'ach_week_streak',
      title: 'Unstoppable Week',
      conditionLabel: 'Reach a 7-day streak',
      metric: streak >= 7 ? 'Completed' : `${streak}/7d`,
      earned: streak >= 7,
    },
    {
      id: 'ach_story_explorer',
      title: 'Story Explorer',
      conditionLabel: 'Finish 1 bilingual story',
      metric: storiesCount >= 1 ? 'Completed' : '0/1',
      earned: storiesCount >= 1,
    },
    {
      id: 'ach_full_a1',
      title: 'A1 Foundation',
      conditionLabel: `Finish all ${a1Lessons.length} A1 grammar lessons`,
      metric: a1Done >= a1Lessons.length ? 'Completed' : `${a1Done}/${a1Lessons.length}`,
      earned: a1Lessons.length > 0 && a1Done >= a1Lessons.length,
    },
    {
      id: 'ach_all_rounder',
      title: 'Active Skills',
      conditionLabel: 'Finish 2 listening/reading/writing tasks',
      metric: skillsCompleted >= 2 ? 'Completed' : `${skillsCompleted}/2`,
      earned: skillsCompleted >= 2,
    },
    {
      id: 'ach_error_fix',
      title: 'Error Resolved',
      conditionLabel: 'Resolve 1 tracked mistake',
      metric: resolvedMistakes >= 1 ? 'Completed' : '0/1',
      earned: resolvedMistakes >= 1,
    },
  ];
}
