import {
  AccentThemeId,
  ClaritasDatabaseSnapshot,
  GamificationState,
} from '../types/claritas';
import { toLocalDateKey } from './analytics';

export const MAX_HEARTS = 5;
export const HEART_REGEN_MINUTES = 30;

export const XP_REWARDS = {
  exerciseCorrect: 10,
  exerciseAttempt: 2,
  vocabReview: 5,
  lessonComplete: 30,
  skillComplete: 25,
  storyComplete: 35,
  conversationComplete: 20,
} as const;

export const SHOP_PRICES = {
  streakFreeze: 50,
  heartRefill: 30,
  emeraldScholarTheme: 80,
  royalAmberTheme: 100,
} as const;

export interface DailyQuestStatus {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  rewardGems: number;
  completed: boolean;
  claimed: boolean;
  route: 'grammar' | 'vocabulary' | 'stories' | 'progress';
}

export interface LeagueWeekEntry {
  label: string;
  xp: number;
  isCurrentWeek: boolean;
  rank: number;
}

export interface ThemeShopItem {
  id: AccentThemeId;
  name: string;
  priceGems: number;
  previewFrom: string;
  previewTo: string;
}

export const COSMETIC_THEMES: ThemeShopItem[] = [
  {
    id: 'classic_blue',
    name: 'Classic Navy & Blue',
    priceGems: 0,
    previewFrom: '#3B82F6',
    previewTo: '#8B5CF6',
  },
  {
    id: 'emerald_scholar',
    name: 'Emerald Scholar',
    priceGems: SHOP_PRICES.emeraldScholarTheme,
    previewFrom: '#10B981',
    previewTo: '#06B6D4',
  },
  {
    id: 'royal_amber',
    name: 'Royal Amber',
    priceGems: SHOP_PRICES.royalAmberTheme,
    previewFrom: '#F59E0B',
    previewTo: '#EC4899',
  },
];

export function createDefaultGamification(): GamificationState {
  return {
    totalXp: 0,
    gems: 40, // Starter welcome gems so learners can experience Streak Freeze right away
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    heartsUpdatedAt: new Date().toISOString(),
    streakFreezes: 1,
    streakFrozenDates: [],
    unlockedThemes: ['classic_blue'],
    claimedQuestKeys: [],
  };
}

/**
 * Computes regenerated hearts offline from elapsed time since last heart update.
 */
export function computeRegeneratedHearts(
  gamification: GamificationState,
  now: Date = new Date(),
): { hearts: number; nextRegenMinutes: number | null; heartsUpdatedAt: string } {
  const maxH = gamification.maxHearts || MAX_HEARTS;
  if (gamification.hearts >= maxH) {
    return { hearts: maxH, nextRegenMinutes: null, heartsUpdatedAt: now.toISOString() };
  }

  const lastMs = new Date(gamification.heartsUpdatedAt).getTime();
  const nowMs = now.getTime();
  if (!Number.isFinite(lastMs) || nowMs <= lastMs) {
    return {
      hearts: gamification.hearts,
      nextRegenMinutes: HEART_REGEN_MINUTES,
      heartsUpdatedAt: gamification.heartsUpdatedAt,
    };
  }

  const elapsedMinutes = Math.floor((nowMs - lastMs) / 60000);
  const gained = Math.floor(elapsedMinutes / HEART_REGEN_MINUTES);
  const hearts = Math.min(maxH, gamification.hearts + gained);

  if (hearts >= maxH) {
    return { hearts: maxH, nextRegenMinutes: null, heartsUpdatedAt: now.toISOString() };
  }

  const remainderMinutes = elapsedMinutes % HEART_REGEN_MINUTES;
  const updatedDate = new Date(lastMs + gained * HEART_REGEN_MINUTES * 60000);
  return {
    hearts,
    nextRegenMinutes: Math.max(1, HEART_REGEN_MINUTES - remainderMinutes),
    heartsUpdatedAt: updatedDate.toISOString(),
  };
}

/**
 * Builds today's 3 daily quests computed strictly from real recorded learner activity.
 */
export function evaluateDailyQuests(
  snapshot: ClaritasDatabaseSnapshot,
  now: Date = new Date(),
): DailyQuestStatus[] {
  const todayKey = toLocalDateKey(now);
  const todayActivities = snapshot.activities.filter((a) => a.activityDate === todayKey);

  const lessonsToday = todayActivities.filter(
    (a) => a.module === 'grammar' || a.module === 'stories',
  ).length;
  const vocabToday = todayActivities.reduce((sum, a) => sum + a.wordsReviewed, 0);
  const xpToday = todayActivities.reduce((sum, a) => sum + (a.xpEarned ?? 0), 0);

  const claimedSet = new Set(snapshot.gamification.claimedQuestKeys);

  const defs: Omit<DailyQuestStatus, 'completed' | 'claimed'>[] = [
    {
      id: 'q_lesson',
      title: 'Lesson or Story',
      description: 'Finish 1 grammar lesson or story today',
      progress: Math.min(lessonsToday, 1),
      target: 1,
      rewardGems: 15,
      route: 'grammar',
    },
    {
      id: 'q_vocab',
      title: 'Word Review',
      description: 'Review or save 5 vocabulary items',
      progress: Math.min(vocabToday, 5),
      target: 5,
      rewardGems: 15,
      route: 'vocabulary',
    },
    {
      id: 'q_xp',
      title: 'Daily XP Target',
      description: 'Earn 40 XP today',
      progress: Math.min(xpToday, 40),
      target: 40,
      rewardGems: 20,
      route: 'stories',
    },
  ];

  return defs.map((d) => ({
    ...d,
    completed: d.progress >= d.target,
    claimed: claimedSet.has(`${todayKey}:${d.id}`),
  }));
}

export function getXpToday(snapshot: ClaritasDatabaseSnapshot, now: Date = new Date()): number {
  const todayKey = toLocalDateKey(now);
  return snapshot.activities
    .filter((a) => a.activityDate === todayKey)
    .reduce((sum, a) => sum + (a.xpEarned ?? 0), 0);
}

export function getXpLast7Days(snapshot: ClaritasDatabaseSnapshot, now: Date = new Date()): number {
  const cutoff = new Date(now);
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - 6);
  const cutoffKey = toLocalDateKey(cutoff);
  return snapshot.activities
    .filter((a) => a.activityDate >= cutoffKey)
    .reduce((sum, a) => sum + (a.xpEarned ?? 0), 0);
}

/**
 * Honest offline personal weekly league comparing this week's XP against your past 4 weeks.
 */
export function buildPersonalWeeklyLeague(
  snapshot: ClaritasDatabaseSnapshot,
  now: Date = new Date(),
): LeagueWeekEntry[] {
  const weeks: { label: string; xp: number; isCurrentWeek: boolean }[] = [];

  for (let w = 0; w < 5; w++) {
    const end = new Date(now);
    end.setHours(12, 0, 0, 0);
    end.setDate(end.getDate() - w * 7);

    const start = new Date(end);
    start.setDate(start.getDate() - 6);

    const startKey = toLocalDateKey(start);
    const endKey = toLocalDateKey(end);

    const xp = snapshot.activities
      .filter((a) => a.activityDate >= startKey && a.activityDate <= endKey)
      .reduce((sum, a) => sum + (a.xpEarned ?? 0), 0);

    weeks.push({
      label: w === 0 ? 'This week' : w === 1 ? 'Last week' : `${w} weeks ago`,
      xp,
      isCurrentWeek: w === 0,
    });
  }

  const sorted = [...weeks].sort((a, b) => b.xp - a.xp);
  return sorted.map((item, idx) => ({ ...item, rank: idx + 1 }));
}

export function getLearnerLevelFromXp(totalXp: number): {
  level: number;
  xpInLevel: number;
  xpForNext: number;
  percent: number;
} {
  const step = 100;
  const level = Math.floor(Math.max(0, totalXp) / step) + 1;
  const xpInLevel = Math.max(0, totalXp) % step;
  return {
    level,
    xpInLevel,
    xpForNext: step,
    percent: Math.round((xpInLevel / step) * 100),
  };
}
