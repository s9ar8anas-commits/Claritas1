export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type ThemeMode = 'light' | 'dark' | 'system';

export type ArabicFontScale = 'standard' | 'comfortable' | 'large';

export type VocabularyCategory =
  | 'word'
  | 'collocation'
  | 'phrasal_verb'
  | 'idiom'
  | 'expression'
  | 'sentence_structure';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'phrasal verb'
  | 'idiom'
  | 'collocation'
  | 'expression';

export type MistakeCategory =
  | 'grammar'
  | 'vocabulary'
  | 'expression'
  | 'pronunciation'
  | 'listening'
  | 'reading'
  | 'writing';

export type NavSectionId =
  | 'dashboard'
  | 'vocabulary'
  | 'grammar'
  | 'listening'
  | 'reading'
  | 'writing'
  | 'stories'
  | 'pronunciation'
  | 'conversation'
  | 'mistakes'
  | 'progress'
  | 'settings';

export type AccentThemeId = 'classic_blue' | 'emerald_scholar' | 'royal_amber';

export type SpeechProviderId = 'none' | 'whisper_local' | 'azure_speech' | 'custom_endpoint';

export type LearningProviderId = 'offline' | 'local_engine' | 'custom_endpoint';

export interface StructuredVocabularyPayload {
  target_phrase_en: string;
  category: VocabularyCategory;
  definition_en: string;
  example_en: string;
  arabic_explanation: string;
  common_mistake_en: string;
  arabic_tip: string;
}

export interface BilingualExample {
  en: string;
  ar: string;
}

export interface VocabularyEntry extends StructuredVocabularyPayload {
  id: string;
  cefrLevel: CefrLevel;
  isSaved: boolean;
  masteryStage: number;
  createdAt: string;
  arabicTranslation?: string;
  partOfSpeech?: PartOfSpeech;
  ipa?: string;
  examples?: BilingualExample[];
  synonyms?: string[];
  antonyms?: string[];
  wordFamily?: string[];
  collocations?: string[];
  expressions?: string[];
  usageNotesEn?: string;
}

export interface SrsCardState {
  vocabId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextReviewAt: string;
  lastReviewedAt: string;
}

export type ExerciseType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'true_false'
  | 'sentence_order'
  | 'word_match'
  | 'error_correction';

export interface WordMatchPair {
  left: string;
  right: string;
}

export interface ExerciseQuestion {
  id: string;
  type: ExerciseType;
  module: NavSectionId;
  lessonRef?: string;
  promptEn: string;
  arabicHint?: string;
  options?: string[];
  correctIndex?: number;
  acceptedAnswers?: string[];
  correctBoolean?: boolean;
  tokens?: string[];
  correctOrder?: string[];
  pairs?: WordMatchPair[];
  incorrectSentence?: string;
  correctedSentence?: string;
  correctAnswerDisplay: string;
  explanationAr: string;
}

export interface ExerciseAttemptResult {
  id: string;
  questionId: string;
  module: NavSectionId;
  lessonRef?: string;
  isCorrect: boolean;
  learnerAnswer: string;
  correctAnswer: string;
  attemptedAt: string;
}

export interface LessonProgressRecord {
  lessonId: string;
  lastStepIndex: number;
  completed: boolean;
  bestScore: number | null;
  completedAt?: string;
  updatedAt: string;
}

export interface RecurringMistake {
  id: string;
  category: MistakeCategory;
  incorrectEn: string;
  correctedEn: string;
  arabicExplanation: string;
  promptEn?: string;
  relatedLessonId?: string;
  occurrenceCount: number;
  lastSeenAt: string;
  resolved: boolean;
}

export interface UserSettings {
  displayName: string;
  cefrLevel: CefrLevel;
  dailyGoalMinutes: number;
  dailyWordTarget: number;
  theme: ThemeMode;
  accentTheme: AccentThemeId;
  arabicFontScale: ArabicFontScale;
  showArabicByDefault: boolean;
  audioSpeed: number;
  soundEnabled: boolean;
  unlimitedHearts: boolean;
  speechProviderId: SpeechProviderId;
  speechEndpointUrl: string;
  learningProviderId: LearningProviderId;
  learningEndpointUrl: string;
  globalHotkeyEnabled: boolean;
  clipboardCaptureEnabled: boolean;
  updatedAt: string;
}

export interface LearningActivity {
  id: string;
  activityDate: string;
  minutesSpent: number;
  wordsReviewed: number;
  xpEarned?: number;
  module: NavSectionId;
  noteEn: string;
}

export interface GamificationState {
  totalXp: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  heartsUpdatedAt: string;
  streakFreezes: number;
  streakFrozenDates: string[];
  unlockedThemes: AccentThemeId[];
  claimedQuestKeys: string[]; // format: `${dateKey}:${questId}`
}

export interface ClaritasDatabaseSnapshot {
  schemaVersion: number;
  settings: UserSettings;
  vocabulary: VocabularyEntry[];
  mistakes: RecurringMistake[];
  activities: LearningActivity[];
  grammarMasteredIds: string[];
  bookmarkedLessonIds: string[];
  lessonProgress: Record<string, LessonProgressRecord>;
  srsByVocabId: Record<string, SrsCardState>;
  exerciseResults: ExerciseAttemptResult[];
  listeningCompletedIds: string[];
  readingCompletedIds: string[];
  writingCompletedIds: string[];
  storiesCompletedIds: string[];
  conversationCompletedIds: string[];
  gamification: GamificationState;
}

export interface RuntimeEnvironmentInfo {
  runtime: 'browser' | 'tauri';
  storageLabel: string;
  schemaVersion: number;
  supportsNativeShortcuts: boolean;
  supportsClipboardCapture: boolean;
  supportsKeyring: boolean;
}
