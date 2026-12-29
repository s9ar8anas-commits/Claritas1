import {
  CefrLevel,
  ClaritasDatabaseSnapshot,
  LearningActivity,
  RecurringMistake,
  RuntimeEnvironmentInfo,
  UserSettings,
  VocabularyEntry,
} from '../types/claritas';

export const CLARITAS_STORAGE_KEY = 'claritas.local.db.v1';
export const CURRENT_SCHEMA_VERSION = 3;

export const SQLITE_TABLES = [
  'schema_migrations',
  'user_settings',
  'vocabulary_entries',
  'srs_states',
  'grammar_progress',
  'lesson_progress',
  'exercise_results',
  'conversation_sessions',
  'pronunciation_attempts',
  'recurring_mistakes',
  'learning_sessions',
  'gamification_state',
] as const;

export interface StorageBackend {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const DEFAULT_SETTINGS: UserSettings = {
  displayName: 'Learner',
  cefrLevel: 'A1',
  dailyGoalMinutes: 20,
  dailyWordTarget: 10,
  theme: 'dark',
  accentTheme: 'classic_blue',
  arabicFontScale: 'standard',
  showArabicByDefault: true,
  audioSpeed: 1,
  soundEnabled: true,
  unlimitedHearts: false,
  speechProviderId: 'none',
  speechEndpointUrl: '',
  learningProviderId: 'offline',
  learningEndpointUrl: '',
  globalHotkeyEnabled: false,
  clipboardCaptureEnabled: false,
  updatedAt: new Date(0).toISOString(),
};

const VALID_LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function createInitialGamificationState() {
  return {
    totalXp: 0,
    gems: 40,
    hearts: 5,
    maxHearts: 5,
    heartsUpdatedAt: new Date().toISOString(),
    streakFreezes: 1,
    streakFrozenDates: [] as string[],
    unlockedThemes: ['classic_blue' as const],
    claimedQuestKeys: [] as string[],
  };
}

export function detectRuntimeEnvironment(): RuntimeEnvironmentInfo {
  const isTauri =
    typeof window !== 'undefined' &&
    ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

  if (isTauri) {
    return {
      runtime: 'tauri',
      storageLabel: 'Tauri SQLite Engine (claritas.db)',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      supportsNativeShortcuts: true,
      supportsClipboardCapture: true,
      supportsKeyring: true,
    };
  }

  return {
    runtime: 'browser',
    storageLabel: 'Offline Browser Storage',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    supportsNativeShortcuts: false,
    supportsClipboardCapture: false,
    supportsKeyring: false,
  };
}

export function sanitizeSettings(raw: Partial<UserSettings>): UserSettings {
  const displayName =
    typeof raw.displayName === 'string' && raw.displayName.trim().length > 0
      ? raw.displayName.trim().slice(0, 48)
      : DEFAULT_SETTINGS.displayName;

  const cefrLevel = VALID_LEVELS.includes(raw.cefrLevel as CefrLevel)
    ? (raw.cefrLevel as CefrLevel)
    : DEFAULT_SETTINGS.cefrLevel;

  const dailyGoalMinutes = clampInteger(raw.dailyGoalMinutes, 5, 180, DEFAULT_SETTINGS.dailyGoalMinutes);
  const dailyWordTarget = clampInteger(raw.dailyWordTarget, 1, 100, DEFAULT_SETTINGS.dailyWordTarget);

  const theme =
    raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system'
      ? raw.theme
      : DEFAULT_SETTINGS.theme;

  const accentTheme =
    raw.accentTheme === 'classic_blue' ||
    raw.accentTheme === 'emerald_scholar' ||
    raw.accentTheme === 'royal_amber'
      ? raw.accentTheme
      : DEFAULT_SETTINGS.accentTheme;

  const arabicFontScale =
    raw.arabicFontScale === 'standard' ||
    raw.arabicFontScale === 'comfortable' ||
    raw.arabicFontScale === 'large'
      ? raw.arabicFontScale
      : DEFAULT_SETTINGS.arabicFontScale;

  const audioSpeed =
    typeof raw.audioSpeed === 'number' && raw.audioSpeed >= 0.5 && raw.audioSpeed <= 1.5
      ? Number(raw.audioSpeed.toFixed(2))
      : DEFAULT_SETTINGS.audioSpeed;

  const speechProviderId =
    raw.speechProviderId === 'none' ||
    raw.speechProviderId === 'whisper_local' ||
    raw.speechProviderId === 'azure_speech' ||
    raw.speechProviderId === 'custom_endpoint'
      ? raw.speechProviderId
      : DEFAULT_SETTINGS.speechProviderId;

  const learningProviderId =
    raw.learningProviderId === 'offline' ||
    raw.learningProviderId === 'local_engine' ||
    raw.learningProviderId === 'custom_endpoint'
      ? raw.learningProviderId
      : DEFAULT_SETTINGS.learningProviderId;

  return {
    displayName,
    cefrLevel,
    dailyGoalMinutes,
    dailyWordTarget,
    theme,
    accentTheme,
    arabicFontScale,
    showArabicByDefault:
      typeof raw.showArabicByDefault === 'boolean'
        ? raw.showArabicByDefault
        : DEFAULT_SETTINGS.showArabicByDefault,
    audioSpeed,
    soundEnabled:
      typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    unlimitedHearts:
      typeof raw.unlimitedHearts === 'boolean'
        ? raw.unlimitedHearts
        : DEFAULT_SETTINGS.unlimitedHearts,
    speechProviderId,
    speechEndpointUrl: typeof raw.speechEndpointUrl === 'string' ? raw.speechEndpointUrl.trim() : '',
    learningProviderId,
    learningEndpointUrl: typeof raw.learningEndpointUrl === 'string' ? raw.learningEndpointUrl.trim() : '',
    globalHotkeyEnabled: Boolean(raw.globalHotkeyEnabled),
    clipboardCaptureEnabled: Boolean(raw.clipboardCaptureEnabled),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };
}

function sanitizeGamification(raw: Partial<ClaritasDatabaseSnapshot['gamification']> | undefined) {
  const base = createInitialGamificationState();
  if (!raw || typeof raw !== 'object') return base;
  return {
    totalXp: typeof raw.totalXp === 'number' && raw.totalXp >= 0 ? Math.round(raw.totalXp) : 0,
    gems: typeof raw.gems === 'number' && raw.gems >= 0 ? Math.round(raw.gems) : base.gems,
    hearts:
      typeof raw.hearts === 'number'
        ? Math.max(0, Math.min(5, Math.round(raw.hearts)))
        : base.hearts,
    maxHearts: 5,
    heartsUpdatedAt:
      typeof raw.heartsUpdatedAt === 'string' ? raw.heartsUpdatedAt : base.heartsUpdatedAt,
    streakFreezes:
      typeof raw.streakFreezes === 'number' && raw.streakFreezes >= 0
        ? Math.round(raw.streakFreezes)
        : base.streakFreezes,
    streakFrozenDates: Array.isArray(raw.streakFrozenDates) ? raw.streakFrozenDates : [],
    unlockedThemes:
      Array.isArray(raw.unlockedThemes) && raw.unlockedThemes.length > 0
        ? Array.from(new Set(['classic_blue' as const, ...raw.unlockedThemes]))
        : base.unlockedThemes,
    claimedQuestKeys: Array.isArray(raw.claimedQuestKeys) ? raw.claimedQuestKeys : [],
  };
}

function clampInteger(value: unknown, min: number, max: number, fallback: number): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function isValidEndpointUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) {
    return true;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function createDefaultSnapshot(
  seedVocabulary: VocabularyEntry[] = [],
  seedActivities: LearningActivity[] = [],
): ClaritasDatabaseSnapshot {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    settings: { ...DEFAULT_SETTINGS, updatedAt: new Date().toISOString() },
    vocabulary: seedVocabulary,
    mistakes: [],
    activities: seedActivities,
    grammarMasteredIds: [],
    bookmarkedLessonIds: [],
    lessonProgress: {},
    srsByVocabId: {},
    exerciseResults: [],
    listeningCompletedIds: [],
    readingCompletedIds: [],
    writingCompletedIds: [],
    storiesCompletedIds: [],
    conversationCompletedIds: [],
    gamification: createInitialGamificationState(),
  };
}

function mergeSeedVocabulary(
  existing: VocabularyEntry[],
  seedVocabulary: VocabularyEntry[],
): VocabularyEntry[] {
  if (seedVocabulary.length === 0) return existing;
  const byId = new Map<string, VocabularyEntry>();
  for (const seed of seedVocabulary) {
    byId.set(seed.id, seed);
  }
  for (const item of existing) {
    const seed = byId.get(item.id);
    if (seed) {
      byId.set(item.id, {
        ...seed,
        ...item,
        arabicTranslation: item.arabicTranslation ?? seed.arabicTranslation,
        partOfSpeech: item.partOfSpeech ?? seed.partOfSpeech,
        ipa: item.ipa ?? seed.ipa,
        examples: item.examples ?? seed.examples,
        synonyms: item.synonyms ?? seed.synonyms,
        antonyms: item.antonyms ?? seed.antonyms,
        wordFamily: item.wordFamily ?? seed.wordFamily,
        collocations: item.collocations ?? seed.collocations,
        expressions: item.expressions ?? seed.expressions,
        usageNotesEn: item.usageNotesEn ?? seed.usageNotesEn,
      });
    } else {
      byId.set(item.id, item);
    }
  }
  return Array.from(byId.values());
}

function getBrowserStorage(): StorageBackend | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export interface BackupImportResult {
  valid: boolean;
  error?: string;
  snapshot?: ClaritasDatabaseSnapshot;
}

export function validateAndParseBackupJson(rawJson: string): BackupImportResult {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { valid: false, error: 'Backup file is empty.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { valid: false, error: 'Invalid JSON backup format.' };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return { valid: false, error: 'Backup payload must be a JSON object.' };
  }

  const envelope = parsed as Record<string, unknown>;
  const data =
    typeof envelope.data === 'object' && envelope.data !== null && !Array.isArray(envelope.data)
      ? (envelope.data as Partial<ClaritasDatabaseSnapshot>)
      : (envelope as Partial<ClaritasDatabaseSnapshot>);

  if (!data.settings && !Array.isArray(data.vocabulary) && !Array.isArray(data.activities)) {
    return { valid: false, error: 'File does not contain recognizable Claritas backup data.' };
  }

  const sanitized: ClaritasDatabaseSnapshot = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    settings: sanitizeSettings(data.settings ?? {}),
    vocabulary: Array.isArray(data.vocabulary) ? data.vocabulary : [],
    mistakes: Array.isArray(data.mistakes) ? data.mistakes : [],
    activities: Array.isArray(data.activities) ? data.activities : [],
    grammarMasteredIds: Array.isArray(data.grammarMasteredIds) ? data.grammarMasteredIds : [],
    bookmarkedLessonIds: Array.isArray(data.bookmarkedLessonIds) ? data.bookmarkedLessonIds : [],
    lessonProgress:
      typeof data.lessonProgress === 'object' && data.lessonProgress !== null && !Array.isArray(data.lessonProgress)
        ? data.lessonProgress
        : {},
    srsByVocabId:
      typeof data.srsByVocabId === 'object' && data.srsByVocabId !== null && !Array.isArray(data.srsByVocabId)
        ? data.srsByVocabId
        : {},
    exerciseResults: Array.isArray(data.exerciseResults) ? data.exerciseResults : [],
    listeningCompletedIds: Array.isArray(data.listeningCompletedIds) ? data.listeningCompletedIds : [],
    readingCompletedIds: Array.isArray(data.readingCompletedIds) ? data.readingCompletedIds : [],
    writingCompletedIds: Array.isArray(data.writingCompletedIds) ? data.writingCompletedIds : [],
    storiesCompletedIds: Array.isArray(data.storiesCompletedIds) ? data.storiesCompletedIds : [],
    conversationCompletedIds: Array.isArray(data.conversationCompletedIds)
      ? data.conversationCompletedIds
      : [],
    gamification: sanitizeGamification(data.gamification),
  };

  return { valid: true, snapshot: sanitized };
}

export class ClaritasRepository {
  private readonly storage: StorageBackend | null;
  private readonly seedVocabulary: VocabularyEntry[];
  private readonly seedActivities: LearningActivity[];

  constructor(options?: {
    storage?: StorageBackend | null;
    seedVocabulary?: VocabularyEntry[];
    seedActivities?: LearningActivity[];
  }) {
    this.storage = options?.storage !== undefined ? options.storage : getBrowserStorage();
    this.seedVocabulary = options?.seedVocabulary ?? [];
    this.seedActivities = options?.seedActivities ?? [];
  }

  load(): ClaritasDatabaseSnapshot {
    if (!this.storage) {
      return createDefaultSnapshot(this.seedVocabulary, this.seedActivities);
    }

    const raw = this.storage.getItem(CLARITAS_STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultSnapshot(this.seedVocabulary, this.seedActivities);
      this.save(initial);
      return initial;
    }

    try {
      const parsed = JSON.parse(raw) as Partial<ClaritasDatabaseSnapshot>;
      const migrated = this.migrate(parsed);
      return migrated;
    } catch {
      const fallback = createDefaultSnapshot(this.seedVocabulary, this.seedActivities);
      this.save(fallback);
      return fallback;
    }
  }

  private migrate(parsed: Partial<ClaritasDatabaseSnapshot>): ClaritasDatabaseSnapshot {
    const existingVocab = Array.isArray(parsed.vocabulary) ? parsed.vocabulary : [];
    const vocabulary =
      existingVocab.length > 0
        ? mergeSeedVocabulary(existingVocab, this.seedVocabulary)
        : [...this.seedVocabulary];

    return {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      settings: sanitizeSettings(parsed.settings ?? {}),
      vocabulary,
      mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [...this.seedActivities],
      grammarMasteredIds: Array.isArray(parsed.grammarMasteredIds)
        ? Array.from(new Set(parsed.grammarMasteredIds))
        : [],
      bookmarkedLessonIds: Array.isArray(parsed.bookmarkedLessonIds)
        ? Array.from(new Set(parsed.bookmarkedLessonIds))
        : [],
      lessonProgress:
        typeof parsed.lessonProgress === 'object' &&
        parsed.lessonProgress !== null &&
        !Array.isArray(parsed.lessonProgress)
          ? parsed.lessonProgress
          : {},
      srsByVocabId:
        typeof parsed.srsByVocabId === 'object' &&
        parsed.srsByVocabId !== null &&
        !Array.isArray(parsed.srsByVocabId)
          ? parsed.srsByVocabId
          : {},
      exerciseResults: Array.isArray(parsed.exerciseResults) ? parsed.exerciseResults : [],
      listeningCompletedIds: Array.isArray(parsed.listeningCompletedIds)
        ? Array.from(new Set(parsed.listeningCompletedIds))
        : [],
      readingCompletedIds: Array.isArray(parsed.readingCompletedIds)
        ? Array.from(new Set(parsed.readingCompletedIds))
        : [],
      writingCompletedIds: Array.isArray(parsed.writingCompletedIds)
        ? Array.from(new Set(parsed.writingCompletedIds))
        : [],
      storiesCompletedIds: Array.isArray(parsed.storiesCompletedIds)
        ? Array.from(new Set(parsed.storiesCompletedIds))
        : [],
      conversationCompletedIds: Array.isArray(parsed.conversationCompletedIds)
        ? Array.from(new Set(parsed.conversationCompletedIds))
        : [],
      gamification: sanitizeGamification(parsed.gamification),
    };
  }

  save(snapshot: ClaritasDatabaseSnapshot): void {
    if (!this.storage) {
      return;
    }
    this.storage.setItem(CLARITAS_STORAGE_KEY, JSON.stringify(snapshot));
  }

  reset(): ClaritasDatabaseSnapshot {
    if (this.storage) {
      this.storage.removeItem(CLARITAS_STORAGE_KEY);
    }
    const fresh = createDefaultSnapshot(this.seedVocabulary, this.seedActivities);
    this.save(fresh);
    return fresh;
  }

  exportBackupJson(snapshot: ClaritasDatabaseSnapshot): string {
    return JSON.stringify(
      {
        application: 'Claritas',
        exportedAt: new Date().toISOString(),
        schemaVersion: snapshot.schemaVersion,
        data: snapshot,
      },
      null,
      2,
    );
  }
}

export function createEntityId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}

export function upsertMistake(
  existing: RecurringMistake[],
  input: {
    category: RecurringMistake['category'];
    incorrectEn: string;
    correctedEn: string;
    arabicExplanation: string;
    promptEn?: string;
    relatedLessonId?: string;
  },
): RecurringMistake[] {
  const normalizedIncorrect = input.incorrectEn.trim().toLowerCase();
  const matchIndex = existing.findIndex(
    (m) => m.incorrectEn.trim().toLowerCase() === normalizedIncorrect && m.category === input.category,
  );
  const now = new Date().toISOString();

  if (matchIndex >= 0) {
    return existing.map((item, idx) =>
      idx === matchIndex
        ? {
            ...item,
            correctedEn: input.correctedEn.trim(),
            arabicExplanation: input.arabicExplanation.trim(),
            promptEn: input.promptEn ?? item.promptEn,
            relatedLessonId: input.relatedLessonId ?? item.relatedLessonId,
            occurrenceCount: item.occurrenceCount + 1,
            lastSeenAt: now,
            resolved: false,
          }
        : item,
    );
  }

  const created: RecurringMistake = {
    id: createEntityId('mst'),
    category: input.category,
    incorrectEn: input.incorrectEn.trim(),
    correctedEn: input.correctedEn.trim(),
    arabicExplanation: input.arabicExplanation.trim(),
    promptEn: input.promptEn,
    relatedLessonId: input.relatedLessonId,
    occurrenceCount: 1,
    lastSeenAt: now,
    resolved: false,
  };

  return [created, ...existing];
}
