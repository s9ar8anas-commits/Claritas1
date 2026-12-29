import { create } from 'zustand';
import { VOCABULARY_LIBRARY } from '../data/vocabularyData';
import {
  ClaritasRepository,
  createEntityId,
  detectRuntimeEnvironment,
  sanitizeSettings,
  upsertMistake,
  validateAndParseBackupJson,
} from '../db/repository';
import {
  AccentThemeId,
  CefrLevel,
  ClaritasDatabaseSnapshot,
  ExerciseQuestion,
  MistakeCategory,
  NavSectionId,
  RecurringMistake,
  RuntimeEnvironmentInfo,
  StructuredVocabularyPayload,
  UserSettings,
  VocabularyEntry,
} from '../types/claritas';
import { toLocalDateKey } from '../utils/analytics';
import {
  computeRegeneratedHearts,
  MAX_HEARTS,
  SHOP_PRICES,
  XP_REWARDS,
} from '../utils/gamification';
import { calculateNextReview, getMasteryStageFromSrs, ReviewRating } from '../utils/srs';
import { playCelebrationChime } from '../utils/sound';

const repository = new ClaritasRepository({
  seedVocabulary: VOCABULARY_LIBRARY,
  seedActivities: [],
});

function loadInitialSnapshot(): ClaritasDatabaseSnapshot {
  const loaded = repository.load();
  const regen = computeRegeneratedHearts(loaded.gamification, new Date());
  if (regen.hearts !== loaded.gamification.hearts) {
    const updated: ClaritasDatabaseSnapshot = {
      ...loaded,
      gamification: {
        ...loaded.gamification,
        hearts: regen.hearts,
        heartsUpdatedAt: regen.heartsUpdatedAt,
      },
    };
    repository.save(updated);
    return updated;
  }
  return loaded;
}

function mapModuleToMistakeCategory(module: NavSectionId): MistakeCategory {
  switch (module) {
    case 'vocabulary':
      return 'vocabulary';
    case 'listening':
      return 'listening';
    case 'reading':
    case 'stories':
      return 'reading';
    case 'writing':
      return 'writing';
    case 'pronunciation':
      return 'pronunciation';
    case 'conversation':
      return 'expression';
    default:
      return 'grammar';
  }
}

export function applyThemeToDocument(theme: UserSettings['theme']): void {
  if (typeof document === 'undefined') return;
  const prefersDark =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  const shouldUseDark = theme === 'dark' || (theme === 'system' && prefersDark);
  document.documentElement.classList.toggle('dark', shouldUseDark);
}

export function applyAccentToDocument(accentTheme: AccentThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.accent = accentTheme;
}

export interface ClaritasState {
  activeSection: NavSectionId;
  activeGrammarLessonId: string | null;
  runtime: RuntimeEnvironmentInfo;
  snapshot: ClaritasDatabaseSnapshot;
  sidebarOpen: boolean;
  setActiveSection: (section: NavSectionId) => void;
  openGrammarLesson: (lessonId: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  updateSettings: (partial: Partial<UserSettings>) => void;
  addVocabularyEntry: (
    payload: StructuredVocabularyPayload,
    extras?: Partial<Pick<VocabularyEntry, 'cefrLevel' | 'arabicTranslation' | 'partOfSpeech' | 'ipa'>>,
  ) => VocabularyEntry;
  toggleVocabularySaved: (id: string) => void;
  deleteVocabularyEntry: (id: string) => void;
  rateVocabularySrs: (vocabId: string, rating: ReviewRating) => void;
  recordExerciseAttempt: (input: {
    question: ExerciseQuestion;
    isCorrect: boolean;
    learnerAnswer: string;
  }) => void;
  saveLessonStep: (lessonId: string, stepIndex: number) => void;
  completeGrammarLesson: (
    lessonId: string,
    lessonTitle: string,
    minutesSpent?: number,
    scorePercent?: number | null,
  ) => void;
  toggleLessonBookmark: (lessonId: string) => void;
  completeSkillItem: (
    skill: 'listening' | 'reading' | 'writing' | 'stories' | 'conversation',
    itemId: string,
    title: string,
    minutesSpent?: number,
  ) => void;
  claimDailyQuest: (questId: string, rewardGems: number) => boolean;
  buyStreakFreeze: () => { ok: boolean; error?: string };
  refillHeartsWithGems: () => { ok: boolean; error?: string };
  unlockOrSelectTheme: (themeId: AccentThemeId, priceGems: number) => { ok: boolean; error?: string };
  activateStreakFreezeForYesterday: () => { ok: boolean; error?: string };
  logStudySession: (module: NavSectionId, minutesSpent: number, noteEn: string, wordsReviewed?: number) => void;
  logMistake: (input: {
    category: RecurringMistake['category'];
    incorrectEn: string;
    correctedEn: string;
    arabicExplanation: string;
    promptEn?: string;
    relatedLessonId?: string;
  }) => void;
  updateMistake: (
    id: string,
    patch: Partial<Pick<RecurringMistake, 'incorrectEn' | 'correctedEn' | 'arabicExplanation'>>,
  ) => void;
  toggleMistakeResolved: (id: string) => void;
  deleteMistake: (id: string) => void;
  exportBackup: () => string;
  importBackup: (rawJson: string) => { ok: boolean; error?: string };
  resetDatabase: () => void;
}

const initialSnapshot = loadInitialSnapshot();

export const useClaritasStore = create<ClaritasState>((set, get) => ({
  activeSection: 'dashboard',
  activeGrammarLessonId: null,
  runtime: detectRuntimeEnvironment(),
  snapshot: initialSnapshot,
  sidebarOpen: false,

  setActiveSection: (section) =>
    set({
      activeSection: section,
      sidebarOpen: false,
      activeGrammarLessonId: section === 'grammar' ? get().activeGrammarLessonId : null,
    }),

  openGrammarLesson: (lessonId) =>
    set({
      activeSection: 'grammar',
      activeGrammarLessonId: lessonId,
      sidebarOpen: false,
    }),

  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  updateSettings: (partial) => {
    const current = get().snapshot;
    const updatedSettings = sanitizeSettings({
      ...current.settings,
      ...partial,
      updatedAt: new Date().toISOString(),
    });
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      settings: updatedSettings,
    };
    repository.save(nextSnapshot);
    if (partial.theme !== undefined) {
      applyThemeToDocument(updatedSettings.theme);
    }
    if (partial.accentTheme !== undefined) {
      applyAccentToDocument(updatedSettings.accentTheme);
    }
    set({ snapshot: nextSnapshot });
  },

  addVocabularyEntry: (payload, extras) => {
    const current = get().snapshot;
    const entry: VocabularyEntry = {
      ...payload,
      id: createEntityId('voc'),
      cefrLevel: (extras?.cefrLevel ?? current.settings.cefrLevel) as CefrLevel,
      arabicTranslation: extras?.arabicTranslation,
      partOfSpeech: extras?.partOfSpeech,
      ipa: extras?.ipa,
      isSaved: true,
      masteryStage: 0,
      createdAt: new Date().toISOString(),
    };
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      vocabulary: [entry, ...current.vocabulary],
      activities: [
        {
          id: createEntityId('act'),
          activityDate: toLocalDateKey(new Date()),
          minutesSpent: 2,
          wordsReviewed: 1,
          xpEarned: XP_REWARDS.vocabReview,
          module: 'vocabulary',
          noteEn: `Saved "${entry.target_phrase_en}"`,
        },
        ...current.activities,
      ],
      gamification: {
        ...current.gamification,
        totalXp: current.gamification.totalXp + XP_REWARDS.vocabReview,
      },
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
    return entry;
  },

  toggleVocabularySaved: (id) => {
    const current = get().snapshot;
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      vocabulary: current.vocabulary.map((item) =>
        item.id === id ? { ...item, isSaved: !item.isSaved } : item,
      ),
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  deleteVocabularyEntry: (id) => {
    const current = get().snapshot;
    const nextSrs = { ...current.srsByVocabId };
    delete nextSrs[id];
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      vocabulary: current.vocabulary.filter((item) => item.id !== id),
      srsByVocabId: nextSrs,
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  rateVocabularySrs: (vocabId, rating) => {
    const current = get().snapshot;
    const prevState = current.srsByVocabId[vocabId];
    const nextState = calculateNextReview(vocabId, rating, prevState, new Date());
    const nextStage = getMasteryStageFromSrs(nextState);
    const entry = current.vocabulary.find((v) => v.id === vocabId);

    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      srsByVocabId: {
        ...current.srsByVocabId,
        [vocabId]: nextState,
      },
      vocabulary: current.vocabulary.map((v) =>
        v.id === vocabId ? { ...v, masteryStage: nextStage } : v,
      ),
      activities: [
        {
          id: createEntityId('act'),
          activityDate: toLocalDateKey(new Date()),
          minutesSpent: 1,
          wordsReviewed: 1,
          xpEarned: XP_REWARDS.vocabReview,
          module: 'vocabulary',
          noteEn: entry ? `Reviewed "${entry.target_phrase_en}"` : 'Vocabulary SRS review',
        },
        ...current.activities,
      ],
      gamification: {
        ...current.gamification,
        totalXp: current.gamification.totalXp + XP_REWARDS.vocabReview,
      },
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  recordExerciseAttempt: ({ question, isCorrect, learnerAnswer }) => {
    const current = get().snapshot;
    const now = new Date().toISOString();
    const resultRecord = {
      id: createEntityId('exr'),
      questionId: question.id,
      module: question.module,
      lessonRef: question.lessonRef,
      isCorrect,
      learnerAnswer,
      correctAnswer: question.correctAnswerDisplay,
      attemptedAt: now,
    };

    const nextMistakes = isCorrect
      ? current.mistakes
      : upsertMistake(current.mistakes, {
          category: mapModuleToMistakeCategory(question.module),
          incorrectEn: learnerAnswer,
          correctedEn: question.correctAnswerDisplay,
          arabicExplanation: question.explanationAr,
          promptEn: question.promptEn,
          relatedLessonId: question.lessonRef,
        });

    const xpGain = isCorrect ? XP_REWARDS.exerciseCorrect : XP_REWARDS.exerciseAttempt;
    const nextHearts =
      !isCorrect && !current.settings.unlimitedHearts
        ? Math.max(0, current.gamification.hearts - 1)
        : current.gamification.hearts;

    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      exerciseResults: [resultRecord, ...current.exerciseResults].slice(0, 300),
      mistakes: nextMistakes,
      activities: [
        {
          id: createEntityId('act'),
          activityDate: toLocalDateKey(new Date()),
          minutesSpent: 1,
          wordsReviewed: 0,
          xpEarned: xpGain,
          module: question.module,
          noteEn: isCorrect ? 'Correct exercise answer' : 'Practiced challenging question',
        },
        ...current.activities,
      ],
      gamification: {
        ...current.gamification,
        totalXp: current.gamification.totalXp + xpGain,
        hearts: nextHearts,
        heartsUpdatedAt:
          nextHearts < current.gamification.hearts ? now : current.gamification.heartsUpdatedAt,
      },
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  saveLessonStep: (lessonId, stepIndex) => {
    const current = get().snapshot;
    const prev = current.lessonProgress[lessonId];
    const now = new Date().toISOString();
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      lessonProgress: {
        ...current.lessonProgress,
        [lessonId]: {
          lessonId,
          lastStepIndex: stepIndex,
          completed: prev?.completed ?? false,
          bestScore: prev?.bestScore ?? null,
          completedAt: prev?.completedAt,
          updatedAt: now,
        },
      },
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  completeGrammarLesson: (lessonId, lessonTitle, minutesSpent = 6, scorePercent = null) => {
    const current = get().snapshot;
    const alreadyMastered = current.grammarMasteredIds.includes(lessonId);
    const prev = current.lessonProgress[lessonId];
    const now = new Date().toISOString();
    const bestScore =
      scorePercent === null
        ? (prev?.bestScore ?? null)
        : Math.max(prev?.bestScore ?? 0, scorePercent);

    const gemBonus = alreadyMastered ? 2 : 10;
    const xpBonus = alreadyMastered ? 10 : XP_REWARDS.lessonComplete;

    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      grammarMasteredIds: alreadyMastered
        ? current.grammarMasteredIds
        : [...current.grammarMasteredIds, lessonId],
      lessonProgress: {
        ...current.lessonProgress,
        [lessonId]: {
          lessonId,
          lastStepIndex: 7,
          completed: true,
          bestScore,
          completedAt: prev?.completedAt ?? now,
          updatedAt: now,
        },
      },
      activities: [
        {
          id: createEntityId('act'),
          activityDate: toLocalDateKey(new Date()),
          minutesSpent,
          wordsReviewed: 0,
          xpEarned: xpBonus,
          module: 'grammar',
          noteEn: `Completed "${lessonTitle}"`,
        },
        ...current.activities,
      ],
      gamification: {
        ...current.gamification,
        totalXp: current.gamification.totalXp + xpBonus,
        gems: current.gamification.gems + gemBonus,
      },
    };
    repository.save(nextSnapshot);
    playCelebrationChime(current.settings.soundEnabled);
    set({ snapshot: nextSnapshot });
  },

  toggleLessonBookmark: (lessonId) => {
    const current = get().snapshot;
    const exists = current.bookmarkedLessonIds.includes(lessonId);
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      bookmarkedLessonIds: exists
        ? current.bookmarkedLessonIds.filter((id) => id !== lessonId)
        : [...current.bookmarkedLessonIds, lessonId],
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  completeSkillItem: (skill, itemId, title, minutesSpent = 5) => {
    const current = get().snapshot;
    const key =
      skill === 'listening'
        ? 'listeningCompletedIds'
        : skill === 'reading'
          ? 'readingCompletedIds'
          : skill === 'writing'
            ? 'writingCompletedIds'
            : skill === 'stories'
              ? 'storiesCompletedIds'
              : 'conversationCompletedIds';

    const existingList = current[key];
    const alreadyDone = existingList.includes(itemId);
    const nextList = alreadyDone ? existingList : [...existingList, itemId];

    const xpBonus =
      skill === 'stories'
        ? XP_REWARDS.storyComplete
        : skill === 'conversation'
          ? XP_REWARDS.conversationComplete
          : XP_REWARDS.skillComplete;
    const gemBonus = alreadyDone ? 2 : skill === 'stories' ? 15 : 10;

    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      [key]: nextList,
      activities: [
        {
          id: createEntityId('act'),
          activityDate: toLocalDateKey(new Date()),
          minutesSpent,
          wordsReviewed: 0,
          xpEarned: alreadyDone ? 8 : xpBonus,
          module: skill,
          noteEn: `Completed ${skill}: "${title}"`,
        },
        ...current.activities,
      ],
      gamification: {
        ...current.gamification,
        totalXp: current.gamification.totalXp + (alreadyDone ? 8 : xpBonus),
        gems: current.gamification.gems + gemBonus,
      },
    };
    repository.save(nextSnapshot);
    playCelebrationChime(current.settings.soundEnabled);
    set({ snapshot: nextSnapshot });
  },

  claimDailyQuest: (questId, rewardGems) => {
    const current = get().snapshot;
    const claimKey = `${toLocalDateKey(new Date())}:${questId}`;
    if (current.gamification.claimedQuestKeys.includes(claimKey)) {
      return false;
    }
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      gamification: {
        ...current.gamification,
        gems: current.gamification.gems + rewardGems,
        claimedQuestKeys: [...current.gamification.claimedQuestKeys, claimKey],
      },
    };
    repository.save(nextSnapshot);
    playCelebrationChime(current.settings.soundEnabled);
    set({ snapshot: nextSnapshot });
    return true;
  },

  buyStreakFreeze: () => {
    const current = get().snapshot;
    if (current.gamification.gems < SHOP_PRICES.streakFreeze) {
      return { ok: false, error: `Need ${SHOP_PRICES.streakFreeze} gems.` };
    }
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      gamification: {
        ...current.gamification,
        gems: current.gamification.gems - SHOP_PRICES.streakFreeze,
        streakFreezes: current.gamification.streakFreezes + 1,
      },
    };
    repository.save(nextSnapshot);
    playCelebrationChime(current.settings.soundEnabled);
    set({ snapshot: nextSnapshot });
    return { ok: true };
  },

  refillHeartsWithGems: () => {
    const current = get().snapshot;
    if (current.gamification.hearts >= MAX_HEARTS) {
      return { ok: false, error: 'Hearts are already full.' };
    }
    if (current.gamification.gems < SHOP_PRICES.heartRefill) {
      return { ok: false, error: `Need ${SHOP_PRICES.heartRefill} gems.` };
    }
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      gamification: {
        ...current.gamification,
        gems: current.gamification.gems - SHOP_PRICES.heartRefill,
        hearts: MAX_HEARTS,
        heartsUpdatedAt: new Date().toISOString(),
      },
    };
    repository.save(nextSnapshot);
    playCelebrationChime(current.settings.soundEnabled);
    set({ snapshot: nextSnapshot });
    return { ok: true };
  },

  unlockOrSelectTheme: (themeId, priceGems) => {
    const current = get().snapshot;
    const isUnlocked = current.gamification.unlockedThemes.includes(themeId);
    if (!isUnlocked && current.gamification.gems < priceGems) {
      return { ok: false, error: `Need ${priceGems} gems to unlock.` };
    }
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      settings: {
        ...current.settings,
        accentTheme: themeId,
        updatedAt: new Date().toISOString(),
      },
      gamification: {
        ...current.gamification,
        gems: isUnlocked ? current.gamification.gems : current.gamification.gems - priceGems,
        unlockedThemes: isUnlocked
          ? current.gamification.unlockedThemes
          : [...current.gamification.unlockedThemes, themeId],
      },
    };
    repository.save(nextSnapshot);
    applyAccentToDocument(themeId);
    set({ snapshot: nextSnapshot });
    return { ok: true };
  },

  activateStreakFreezeForYesterday: () => {
    const current = get().snapshot;
    if (current.gamification.streakFreezes < 1) {
      return { ok: false, error: 'No streak freezes available.' };
    }
    const y = new Date();
    y.setDate(y.getDate() - 1);
    const yesterdayKey = toLocalDateKey(y);
    if (current.gamification.streakFrozenDates.includes(yesterdayKey)) {
      return { ok: false, error: 'Yesterday is already protected.' };
    }
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      gamification: {
        ...current.gamification,
        streakFreezes: current.gamification.streakFreezes - 1,
        streakFrozenDates: [...current.gamification.streakFrozenDates, yesterdayKey],
      },
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
    return { ok: true };
  },

  logStudySession: (module, minutesSpent, noteEn, wordsReviewed = 0) => {
    const current = get().snapshot;
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      activities: [
        {
          id: createEntityId('act'),
          activityDate: toLocalDateKey(new Date()),
          minutesSpent,
          wordsReviewed,
          xpEarned: 5,
          module,
          noteEn,
        },
        ...current.activities,
      ],
      gamification: {
        ...current.gamification,
        totalXp: current.gamification.totalXp + 5,
      },
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  logMistake: (input) => {
    const current = get().snapshot;
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      mistakes: upsertMistake(current.mistakes, input),
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  updateMistake: (id, patch) => {
    const current = get().snapshot;
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      mistakes: current.mistakes.map((item) =>
        item.id === id
          ? {
              ...item,
              incorrectEn: patch.incorrectEn?.trim() || item.incorrectEn,
              correctedEn: patch.correctedEn?.trim() || item.correctedEn,
              arabicExplanation: patch.arabicExplanation?.trim() || item.arabicExplanation,
            }
          : item,
      ),
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  toggleMistakeResolved: (id) => {
    const current = get().snapshot;
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      mistakes: current.mistakes.map((item) =>
        item.id === id ? { ...item, resolved: !item.resolved } : item,
      ),
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  deleteMistake: (id) => {
    const current = get().snapshot;
    const nextSnapshot: ClaritasDatabaseSnapshot = {
      ...current,
      mistakes: current.mistakes.filter((item) => item.id !== id),
    };
    repository.save(nextSnapshot);
    set({ snapshot: nextSnapshot });
  },

  exportBackup: () => repository.exportBackupJson(get().snapshot),

  importBackup: (rawJson) => {
    const result = validateAndParseBackupJson(rawJson);
    if (!result.valid || !result.snapshot) {
      return { ok: false, error: result.error ?? 'Could not parse backup.' };
    }
    repository.save(result.snapshot);
    applyThemeToDocument(result.snapshot.settings.theme);
    applyAccentToDocument(result.snapshot.settings.accentTheme);
    set({ snapshot: result.snapshot, activeGrammarLessonId: null });
    return { ok: true };
  },

  resetDatabase: () => {
    const fresh = repository.reset();
    applyThemeToDocument(fresh.settings.theme);
    applyAccentToDocument(fresh.settings.accentTheme);
    set({ snapshot: fresh, activeGrammarLessonId: null });
  },
}));
