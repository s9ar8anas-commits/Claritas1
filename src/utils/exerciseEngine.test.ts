import assert from 'node:assert/strict';
import test from 'node:test';
import { validateExerciseAnswer } from './exerciseEngine';
import { ExerciseQuestion } from '../types/claritas';

test('validates multiple_choice answers accurately', () => {
  const q: ExerciseQuestion = {
    id: 'q1',
    type: 'multiple_choice',
    module: 'grammar',
    promptEn: 'She ___ here.',
    options: ['live', 'lives'],
    correctIndex: 1,
    correctAnswerDisplay: 'lives',
    explanationAr: 'نضيف s للمفرد الغائب.',
  };

  assert.equal(validateExerciseAnswer(q, { selectedIndex: 1 }).isCorrect, true);
  assert.equal(validateExerciseAnswer(q, { selectedIndex: 0 }).isCorrect, false);
});

test('validates fill_blank and error_correction with case/punctuation normalization', () => {
  const q: ExerciseQuestion = {
    id: 'q2',
    type: 'error_correction',
    module: 'grammar',
    promptEn: 'Fix the sentence',
    acceptedAnswers: ['He is my teacher.'],
    correctAnswerDisplay: 'He is my teacher.',
    explanationAr: 'مع he نستخدم is.',
  };

  assert.equal(validateExerciseAnswer(q, { textInput: '  he is my teacher! ' }).isCorrect, true);
  assert.equal(validateExerciseAnswer(q, { textInput: 'He are my teacher.' }).isCorrect, false);
});

test('validates true_false, sentence_order, and word_match', () => {
  const tf: ExerciseQuestion = {
    id: 'q3',
    type: 'true_false',
    module: 'reading',
    promptEn: 'Statement',
    correctBoolean: false,
    correctAnswerDisplay: 'False',
    explanationAr: 'خطأ.',
  };
  assert.equal(validateExerciseAnswer(tf, { selectedBoolean: false }).isCorrect, true);
  assert.equal(validateExerciseAnswer(tf, { selectedBoolean: true }).isCorrect, false);

  const so: ExerciseQuestion = {
    id: 'q4',
    type: 'sentence_order',
    module: 'grammar',
    promptEn: 'Order',
    tokens: ['ready', 'Are', 'you'],
    correctOrder: ['Are', 'you', 'ready'],
    correctAnswerDisplay: 'Are you ready',
    explanationAr: 'ترتيب السؤال.',
  };
  assert.equal(validateExerciseAnswer(so, { orderedTokens: ['Are', 'you', 'ready'] }).isCorrect, true);
  assert.equal(validateExerciseAnswer(so, { orderedTokens: ['you', 'Are', 'ready'] }).isCorrect, false);

  const wm: ExerciseQuestion = {
    id: 'q5',
    type: 'word_match',
    module: 'vocabulary',
    promptEn: 'Match',
    pairs: [
      { left: 'borrow', right: 'يستعير' },
      { left: 'improve', right: 'يتحسن' },
    ],
    correctAnswerDisplay: 'borrow → يستعير, improve → يتحسن',
    explanationAr: 'مطابقة المعاني.',
  };
  assert.equal(
    validateExerciseAnswer(wm, { matchedPairs: { borrow: 'يستعير', improve: 'يتحسن' } }).isCorrect,
    true,
  );
  assert.equal(
    validateExerciseAnswer(wm, { matchedPairs: { borrow: 'يتحسن', improve: 'يستعير' } }).isCorrect,
    false,
  );
});
