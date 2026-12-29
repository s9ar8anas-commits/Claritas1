import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPersonalWeeklyLeague,
  computeRegeneratedHearts,
  createDefaultGamification,
  evaluateDailyQuests,
  getLearnerLevelFromXp,
} from './gamification';
import { createDefaultSnapshot } from '../db/repository';

test('regenerates hearts based on elapsed minutes and caps at maxHearts', () => {
  const base = createDefaultGamification();
  const startTime = new Date('2026-12-29T10:00:00.000Z');
  const state = {
    ...base,
    hearts: 2,
    maxHearts: 5,
    heartsUpdatedAt: startTime.toISOString(),
  };

  // 65 minutes elapsed => +2 hearts (4 total), 25 minutes left until next heart
  const after65 = computeRegeneratedHearts(state, new Date('2026-12-29T11:05:00.000Z'));
  assert.equal(after65.hearts, 4);
  assert.equal(after65.nextRegenMinutes, 25);

  // 200 minutes elapsed => capped at 5 hearts, no timer remaining
  const after200 = computeRegeneratedHearts(state, new Date('2026-12-29T13:20:00.000Z'));
  assert.equal(after200.hearts, 5);
  assert.equal(after200.nextRegenMinutes, null);
});

test('evaluates daily quests from real recorded activity and claimed state', () => {
  const ref = new Date('2026-12-29T12:00:00');
  const snapshot = createDefaultSnapshot();
  snapshot.activities = [
    {
      id: 'a1',
      activityDate: '2026-12-29',
      minutesSpent: 15,
      wordsReviewed: 6,
      module: 'stories',
      noteEn: 'Finished story',
      xpEarned: 45,
    },
  ];
  snapshot.gamification.claimedQuestKeys = ['2026-12-29:q_lesson'];

  const quests = evaluateDailyQuests(snapshot, ref);
  assert.equal(quests.length, 3);

  const lessonQuest = quests.find((q) => q.id === 'q_lesson');
  assert.equal(lessonQuest?.completed, true);
  assert.equal(lessonQuest?.claimed, true);
  assert.equal(lessonQuest?.progress, 1);

  const vocabQuest = quests.find((q) => q.id === 'q_vocab');
  assert.equal(vocabQuest?.completed, true);
  assert.equal(vocabQuest?.claimed, false);
  assert.equal(vocabQuest?.progress, 5); // Capped at target 5

  const xpQuest = quests.find((q) => q.id === 'q_xp');
  assert.equal(xpQuest?.completed, true);
  assert.equal(xpQuest?.progress, 40); // Capped at target 40
});

test('builds honest offline personal weekly league ranking past 5 weeks', () => {
  const ref = new Date('2026-12-29T12:00:00');
  const snapshot = createDefaultSnapshot();
  snapshot.activities = [
    {
      id: 'w0',
      activityDate: '2026-12-29',
      minutesSpent: 15,
      wordsReviewed: 3,
      module: 'grammar',
      noteEn: '',
      xpEarned: 80,
    },
    {
      id: 'w1',
      activityDate: '2026-12-20',
      minutesSpent: 20,
      wordsReviewed: 5,
      module: 'stories',
      noteEn: '',
      xpEarned: 120,
    },
  ];

  const league = buildPersonalWeeklyLeague(snapshot, ref);
  assert.equal(league.length, 5);
  assert.equal(league[0]?.rank, 1);
  assert.equal(league[0]?.xp, 120);
  assert.equal(league[0]?.isCurrentWeek, false);
  assert.equal(league[1]?.rank, 2);
  assert.equal(league[1]?.xp, 80);
  assert.equal(league[1]?.isCurrentWeek, true);
});

test('computes learner level and progress percent from total XP', () => {
  assert.deepEqual(getLearnerLevelFromXp(0), {
    level: 1,
    xpInLevel: 0,
    xpForNext: 100,
    percent: 0,
  });
  assert.deepEqual(getLearnerLevelFromXp(250), {
    level: 3,
    xpInLevel: 50,
    xpForNext: 100,
    percent: 50,
  });
});
