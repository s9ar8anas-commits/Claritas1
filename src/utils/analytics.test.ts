import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWeeklyActivitySeries,
  calculateLearningStreak,
  clampPercent,
  evaluateAchievements,
  getQuizAccuracyPercent,
  getSkillBreakdown,
} from './analytics';
import { createDefaultSnapshot } from '../db/repository';

test('aggregates weekly activity across the last 7 days', () => {
  const ref = new Date('2026-12-29T12:00:00');
  const series = buildWeeklyActivitySeries(
    [
      {
        id: '1',
        activityDate: '2026-12-29',
        minutesSpent: 15,
        wordsReviewed: 4,
        module: 'grammar',
        noteEn: 'Lesson',
      },
      {
        id: '2',
        activityDate: '2026-12-27',
        minutesSpent: 10,
        wordsReviewed: 3,
        module: 'vocabulary',
        noteEn: 'Review',
      },
    ],
    ref,
  );

  assert.equal(series.length, 7);
  assert.equal(series[6]?.dateKey, '2026-12-29');
  assert.equal(series[6]?.minutes, 15);
  assert.equal(series[4]?.dateKey, '2026-12-27');
  assert.equal(series[4]?.minutes, 10);
});

test('calculates consecutive learning streak accurately', () => {
  const ref = new Date('2026-12-29T12:00:00');
  const streak = calculateLearningStreak(
    [
      { id: '1', activityDate: '2026-12-29', minutesSpent: 10, wordsReviewed: 2, module: 'grammar', noteEn: '' },
      { id: '2', activityDate: '2026-12-28', minutesSpent: 15, wordsReviewed: 4, module: 'vocabulary', noteEn: '' },
      { id: '3', activityDate: '2026-12-27', minutesSpent: 12, wordsReviewed: 3, module: 'vocabulary', noteEn: '' },
      { id: '4', activityDate: '2026-12-25', minutesSpent: 20, wordsReviewed: 5, module: 'grammar', noteEn: '' },
    ],
    ref,
  );
  assert.equal(streak, 3);
});

test('preserves streak across a Streak Freeze date without inflating active count', () => {
  const ref = new Date('2026-12-29T12:00:00');
  const streak = calculateLearningStreak(
    [
      { id: '1', activityDate: '2026-12-29', minutesSpent: 10, wordsReviewed: 2, module: 'grammar', noteEn: '' },
      // 2026-12-28 was missed, protected by a Streak Freeze
      { id: '2', activityDate: '2026-12-27', minutesSpent: 15, wordsReviewed: 4, module: 'vocabulary', noteEn: '' },
      { id: '3', activityDate: '2026-12-26', minutesSpent: 12, wordsReviewed: 3, module: 'vocabulary', noteEn: '' },
    ],
    ref,
    ['2026-12-28'],
  );
  assert.equal(streak, 3);
});

test('clamps percentages safely at 100%', () => {
  assert.equal(clampPercent(45, 20), 100);
  assert.equal(clampPercent(10, 20), 50);
  assert.equal(clampPercent(5, 0), 0);
});

test('evaluates real achievements, quiz accuracy, and skill breakdown from snapshot', () => {
  const snapshot = createDefaultSnapshot();
  snapshot.grammarMasteredIds = ['gr_b1_present_perfect'];
  snapshot.activities = [
    { id: '1', activityDate: '2026-12-29', minutesSpent: 55, wordsReviewed: 6, module: 'grammar', noteEn: '' },
  ];
  snapshot.exerciseResults = [
    { id: 'r1', questionId: 'q1', module: 'grammar', isCorrect: true, learnerAnswer: 'a', correctAnswer: 'a', attemptedAt: '' },
    { id: 'r2', questionId: 'q2', module: 'grammar', isCorrect: false, learnerAnswer: 'b', correctAnswer: 'a', attemptedAt: '' },
  ];

  assert.equal(getQuizAccuracyPercent(snapshot), 50);
  const skills = getSkillBreakdown(snapshot);
  assert.equal(skills.find((s) => s.id === 'grammar')?.completed, 1);

  const achievements = evaluateAchievements(snapshot);
  const studyAch = achievements.find((a) => a.id === 'ach_study_time');
  assert.equal(studyAch?.earned, true);
  assert.equal(studyAch?.metric, 'Completed');
  assert.ok((studyAch?.conditionLabel ?? '').length > 0);
  assert.equal(achievements.find((a) => a.id === 'ach_grammar_first')?.earned, true);
  assert.equal(achievements.find((a) => a.id === 'ach_error_fix')?.earned, false);
});
