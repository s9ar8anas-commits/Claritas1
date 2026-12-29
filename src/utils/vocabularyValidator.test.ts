import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCategoryLabel,
  parseAndValidateVocabularyJson,
  validateVocabularyPayload,
} from './vocabularyValidator';

const VALID_ENTRY = {
  target_phrase_en: 'run out of',
  category: 'phrasal_verb',
  definition_en: 'To use all of something so that none remains.',
  example_en: "We're running out of time.",
  arabic_explanation: 'تُستخدم عندما ينفد شيء تدريجياً حتى لا يتبقى منه شيء.',
  common_mistake_en: 'We finished our time.',
  arabic_tip: 'استخدم هذا التعبير مع الوقت والمال والموارد وغيرها.',
};

test('accepts a valid strict Claritas vocabulary payload', () => {
  const result = validateVocabularyPayload(VALID_ENTRY);
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
  assert.equal(result.data?.target_phrase_en, 'run out of');
  assert.equal(result.data?.category, 'phrasal_verb');
});

test('rejects missing fields and invalid categories', () => {
  const result = validateVocabularyPayload({
    target_phrase_en: 'take off',
    category: 'slang',
    definition_en: 'To leave the ground.',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('category')));
  assert.ok(result.errors.some((e) => e.includes('arabic_explanation')));
});

test('rejects English-only text in Arabic explanation and tip fields', () => {
  const result = validateVocabularyPayload({
    ...VALID_ENTRY,
    arabic_explanation: 'Used when nothing remains.',
    arabic_tip: 'Use with time or money.',
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((e) => e.includes('Modern Standard Arabic')));
});

test('handles malformed JSON cleanly', () => {
  const result = parseAndValidateVocabularyJson('{ invalid json');
  assert.equal(result.valid, false);
  assert.ok(result.errors[0]?.startsWith('JSON parse error:'));
});

test('formats category labels for UI display', () => {
  assert.equal(formatCategoryLabel('phrasal_verb'), 'Phrasal verb');
  assert.equal(formatCategoryLabel('sentence_structure'), 'Sentence structure');
});
