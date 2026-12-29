import test from 'node:test';
import assert from 'node:assert/strict';
import {
  containsArabic,
  detectTextDirection,
  segmentArabicWithEmbeddedLatin,
} from './bidi';

test('detects Arabic script and base direction', () => {
  assert.equal(containsArabic('شرح باللغة العربية'), true);
  assert.equal(containsArabic('Clear English prose'), false);
  assert.equal(detectTextDirection('نستخدم run out of مع الوقت'), 'rtl');
  assert.equal(detectTextDirection('Daily learning progress'), 'ltr');
});

test('segments mixed Arabic and embedded English expressions for bdi isolation', () => {
  const segments = segmentArabicWithEmbeddedLatin(
    'عند استخدام run out of مع الوقت يصبح المعنى واضحاً.',
  );

  assert.equal(segments.length, 3);
  assert.equal(segments[0]?.direction, 'rtl');
  assert.equal(segments[1]?.direction, 'ltr');
  assert.equal(segments[1]?.text, 'run out of');
  assert.equal(segments[2]?.direction, 'rtl');
});

test('keeps trailing sentence punctuation inside RTL flow after embedded English', () => {
  const segments = segmentArabicWithEmbeddedLatin(
    'راجع درس Present Simple في قسم Grammar داخل Claritas.',
  );

  const last = segments[segments.length - 1];
  assert.equal(last?.direction, 'rtl');
  assert.equal(last?.text, '.');
  assert.equal(segments.some((s) => s.direction === 'ltr' && s.text === 'Present Simple'), true);
  assert.equal(segments.some((s) => s.direction === 'ltr' && s.text === 'Claritas'), true);
});
