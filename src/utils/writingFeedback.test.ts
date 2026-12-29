import assert from 'node:assert/strict';
import test from 'node:test';
import { evaluateWritingDraft } from './writingFeedback';

test('evaluateWritingDraft rewards drafts meeting all offline rules', () => {
  const report = evaluateWritingDraft(
    'My name is Karim and I study English every morning to improve my career.',
    { minWords: 10, targetKeywords: ['my name', 'english'] },
  );
  assert.equal(report.scorePercent, 100);
  assert.ok(report.wordCount >= 10);
  assert.equal(report.checks.every((c) => c.passed), true);
});

test('evaluateWritingDraft flags missing capital, punctuation, length, and keywords', () => {
  const report = evaluateWritingDraft('short draft', {
    minWords: 10,
    targetKeywords: ['however'],
  });
  assert.equal(report.scorePercent, 0);
  assert.equal(report.checks.every((c) => !c.passed), true);
});
