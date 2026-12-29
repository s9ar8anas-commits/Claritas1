import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateNextReview,
  getMasteryStageFromSrs,
  isDueForReview,
  isVocabularyLearned,
} from './srs';

test('SM-2 grows review interval on Good and Easy ratings', () => {
  const now = new Date('2026-12-01T10:00:00.000Z');
  const first = calculateNextReview('v1', 'good', undefined, now);
  assert.equal(first.repetitions, 1);
  assert.equal(first.intervalDays, 1);

  const second = calculateNextReview('v1', 'good', first, now);
  assert.equal(second.repetitions, 2);
  assert.equal(second.intervalDays, 6);

  const third = calculateNextReview('v1', 'easy', second, now);
  assert.equal(third.repetitions, 3);
  assert.ok(third.intervalDays > second.intervalDays);
  assert.ok(isVocabularyLearned(third));
});

test('SM-2 resets repetitions and schedules short retry on Again', () => {
  const now = new Date('2026-12-01T10:00:00.000Z');
  const trained = {
    vocabId: 'v1',
    intervalDays: 10,
    easeFactor: 2.5,
    repetitions: 3,
    lapses: 0,
    nextReviewAt: now.toISOString(),
    lastReviewedAt: now.toISOString(),
  };

  const failed = calculateNextReview('v1', 'again', trained, now);
  assert.equal(failed.repetitions, 0);
  assert.equal(failed.intervalDays, 0);
  assert.equal(failed.lapses, 1);
  assert.ok(failed.easeFactor < trained.easeFactor);
  assert.equal(getMasteryStageFromSrs(failed), 0);
  assert.equal(isDueForReview(failed, new Date('2026-12-01T10:15:00.000Z')), true);
});

test('isDueForReview returns true for unseen cards', () => {
  assert.equal(isDueForReview(undefined), true);
});
