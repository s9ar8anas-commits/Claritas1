import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CLARITAS_STORAGE_KEY,
  ClaritasRepository,
  CURRENT_SCHEMA_VERSION,
  isValidEndpointUrl,
  sanitizeSettings,
  StorageBackend,
  upsertMistake,
  validateAndParseBackupJson,
} from './repository';

function createMemoryStorage(): StorageBackend {
  const store = new Map<string, string>();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

test('sanitizes and clamps user settings safely', () => {
  const clean = sanitizeSettings({
    displayName: '   ',
    cefrLevel: 'Z9' as never,
    dailyGoalMinutes: 999,
    dailyWordTarget: 0,
    theme: 'dark',
    audioSpeed: 5,
  });
  assert.equal(clean.displayName, 'Learner');
  assert.equal(clean.cefrLevel, 'A1');
  assert.equal(clean.dailyGoalMinutes, 180);
  assert.equal(clean.dailyWordTarget, 1);
  assert.equal(clean.theme, 'dark');
  assert.equal(clean.audioSpeed, 1);
});

test('validates optional provider endpoint URLs', () => {
  assert.equal(isValidEndpointUrl(''), true);
  assert.equal(isValidEndpointUrl('http://localhost:8080/transcribe'), true);
  assert.equal(isValidEndpointUrl('https://api.example.com/v1'), true);
  assert.equal(isValidEndpointUrl('ftp://invalid.local'), false);
  assert.equal(isValidEndpointUrl('not-a-url'), false);
});

test('repository persists, migrates v1 to v2 losslessly, exports, and resets cleanly', () => {
  const storage = createMemoryStorage();
  storage.setItem(
    CLARITAS_STORAGE_KEY,
    JSON.stringify({
      schemaVersion: 1,
      settings: { displayName: 'Tariq', cefrLevel: 'B2' },
      vocabulary: [],
      mistakes: [],
      activities: [{ id: 'a1', activityDate: '2026-12-20', minutesSpent: 15, wordsReviewed: 3, module: 'grammar', noteEn: 'Old session' }],
      grammarMasteredIds: ['gr_a1_verb_to_be'],
    }),
  );

  const repo = new ClaritasRepository({ storage });
  const migrated = repo.load();
  assert.equal(migrated.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal(migrated.settings.displayName, 'Tariq');
  assert.equal(migrated.grammarMasteredIds[0], 'gr_a1_verb_to_be');
  assert.equal(migrated.activities.length, 1);
  assert.deepEqual(migrated.listeningCompletedIds, []);
  assert.deepEqual(migrated.bookmarkedLessonIds, []);

  const backupJson = repo.exportBackupJson(migrated);
  const parsedBackup = validateAndParseBackupJson(backupJson);
  assert.equal(parsedBackup.valid, true);
  assert.equal(parsedBackup.snapshot?.settings.displayName, 'Tariq');

  assert.equal(validateAndParseBackupJson('not json').valid, false);
  assert.equal(validateAndParseBackupJson('{"foo":"bar"}').valid, false);

  const reset = repo.reset();
  assert.equal(reset.settings.displayName, 'Learner');
});

test('upsertMistake increments occurrence count for repeated mistakes', () => {
  const first = upsertMistake([], {
    category: 'grammar',
    incorrectEn: 'I am agree with you',
    correctedEn: 'I agree with you',
    arabicExplanation: 'الفعل agree لا يأخذ am قبله.',
    promptEn: 'Choose the natural sentence',
    relatedLessonId: 'gr_a1_verb_to_be',
  });
  assert.equal(first.length, 1);
  assert.equal(first[0]?.occurrenceCount, 1);
  assert.equal(first[0]?.relatedLessonId, 'gr_a1_verb_to_be');

  const second = upsertMistake(first, {
    category: 'grammar',
    incorrectEn: 'i am agree with you',
    correctedEn: 'I agree with you.',
    arabicExplanation: 'الفعل agree لا يُستخدم مع am.',
  });
  assert.equal(second.length, 1);
  assert.equal(second[0]?.occurrenceCount, 2);
});
