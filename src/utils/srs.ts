import { SrsCardState } from '../types/claritas';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

const QUALITY_MAP: Record<ReviewRating, number> = {
  again: 1,
  hard: 3,
  good: 4,
  easy: 5,
};

/**
 * Pure SM-2 spaced repetition update.
 * Repeatedly correct answers grow the interval exponentially; hard/wrong cards return sooner.
 */
export function calculateNextReview(
  vocabId: string,
  rating: ReviewRating,
  current?: SrsCardState,
  now: Date = new Date(),
): SrsCardState {
  const quality = QUALITY_MAP[rating];
  let repetitions = current?.repetitions ?? 0;
  let intervalDays = current?.intervalDays ?? 0;
  let easeFactor = current?.easeFactor ?? 2.5;
  let lapses = current?.lapses ?? 0;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0;
    lapses += 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else {
    if (repetitions === 0) {
      intervalDays = rating === 'easy' ? 4 : 1;
    } else if (repetitions === 1) {
      intervalDays = rating === 'hard' ? 3 : rating === 'easy' ? 10 : 6;
    } else {
      const multiplier = rating === 'hard' ? 1.2 : rating === 'easy' ? easeFactor * 1.3 : easeFactor;
      intervalDays = Math.max(1, Math.round(intervalDays * multiplier));
    }
    repetitions += 1;

    const delta = 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02);
    easeFactor = Math.max(1.3, Number((easeFactor + delta).toFixed(2)));
  }

  const nextDate = new Date(now);
  if (intervalDays === 0) {
    nextDate.setMinutes(nextDate.getMinutes() + 10);
  } else {
    nextDate.setDate(nextDate.getDate() + intervalDays);
  }

  return {
    vocabId,
    intervalDays,
    easeFactor,
    repetitions,
    lapses,
    nextReviewAt: nextDate.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function isDueForReview(state: SrsCardState | undefined, now: Date = new Date()): boolean {
  if (!state) return true;
  return new Date(state.nextReviewAt).getTime() <= now.getTime();
}

export function getMasteryStageFromSrs(state: SrsCardState | undefined): number {
  if (!state) return 0;
  if (state.repetitions === 0) return 0;
  if (state.intervalDays >= 30) return 5;
  if (state.intervalDays >= 14) return 4;
  if (state.intervalDays >= 6) return 3;
  if (state.intervalDays >= 3) return 2;
  return 1;
}

export function isVocabularyLearned(state: SrsCardState | undefined, legacyStage = 0): boolean {
  return getMasteryStageFromSrs(state) >= 2 || legacyStage >= 2;
}
