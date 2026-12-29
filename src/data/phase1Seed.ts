import { CefrLevel, LearningActivity, VocabularyEntry } from '../types/claritas';

function recentDateKey(daysAgo: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const SEED_VOCABULARY: VocabularyEntry[] = [
  {
    id: 'vocab_seed_run_out_of',
    target_phrase_en: 'run out of',
    category: 'phrasal_verb',
    definition_en: 'To use all of something so that none remains.',
    example_en: "We're running out of time.",
    arabic_explanation: 'تُستخدم عندما ينفد شيء تدريجياً حتى لا يتبقى منه شيء.',
    common_mistake_en: 'We finished our time.',
    arabic_tip: 'استخدم هذا التعبير مع الوقت والمال والموارد.',
    cefrLevel: 'B1',
    isSaved: true,
    masteryStage: 2,
    createdAt: '2026-12-27T09:00:00.000Z',
  },
  {
    id: 'vocab_seed_make_a_point',
    target_phrase_en: 'make a point of',
    category: 'collocation',
    definition_en: 'To treat something as important and deliberately do it.',
    example_en: 'She makes a point of reviewing expressions every evening.',
    arabic_explanation: 'الحرص المتعمّد على فعل أمر معين واعتباره عادة أو أولوية.',
    common_mistake_en: 'She makes a point to review every evening.',
    arabic_tip: 'يأتي بعد of فعل ينتهي بـ ing دائماً.',
    cefrLevel: 'B2',
    isSaved: true,
    masteryStage: 1,
    createdAt: '2026-12-27T09:15:00.000Z',
  },
  {
    id: 'vocab_seed_cut_corners',
    target_phrase_en: 'cut corners',
    category: 'idiom',
    definition_en: 'To do something hastily in a way that lowers quality.',
    example_en: 'If you cut corners during setup, the build will fail later.',
    arabic_explanation: 'اختصار الخطوات أو تقليل الجودة لتوفير الوقت أو الجهد.',
    common_mistake_en: 'He cut the corner on the project.',
    arabic_tip: 'تُستعمل بصيغة الجمع corners دائماً.',
    cefrLevel: 'B2',
    isSaved: false,
    masteryStage: 0,
    createdAt: '2026-12-27T09:30:00.000Z',
  },
  {
    id: 'vocab_seed_figure_out',
    target_phrase_en: 'figure out',
    category: 'phrasal_verb',
    definition_en: 'To understand or solve something after thinking carefully.',
    example_en: 'I need a moment to figure out this error.',
    arabic_explanation: 'فهم أمر غامض أو إيجاد حل لمشكلة بعد تفكير.',
    common_mistake_en: 'I figured this problem.',
    arabic_tip: 'يمكن وضع المفعول به بين الكلمتين: figure it out.',
    cefrLevel: 'B1',
    isSaved: true,
    masteryStage: 2,
    createdAt: '2026-12-27T09:45:00.000Z',
  },
  {
    id: 'vocab_seed_keep_track_of',
    target_phrase_en: 'keep track of',
    category: 'collocation',
    definition_en: 'To continue knowing where something is or how it develops.',
    example_en: 'Claritas helps you keep track of recurring mistakes.',
    arabic_explanation: 'متابعة تطور شيء أو حفظ معلوماته باستمرار.',
    common_mistake_en: 'Keep the track on your expenses.',
    arabic_tip: 'حرف الجر الصحيح هو of وليس on.',
    cefrLevel: 'B1',
    isSaved: false,
    masteryStage: 1,
    createdAt: '2026-12-27T10:00:00.000Z',
  },
  {
    id: 'vocab_seed_wrap_up',
    target_phrase_en: 'wrap up',
    category: 'phrasal_verb',
    definition_en: 'To finish a meeting, task, or discussion.',
    example_en: "Let's wrap up the meeting before five.",
    arabic_explanation: 'إنهاء اجتماع أو مهمة أو نقاش بشكل منظم.',
    common_mistake_en: 'Let us wrap the meeting down.',
    arabic_tip: 'شائع جداً في بيئة العمل والاجتماعات.',
    cefrLevel: 'C1',
    isSaved: false,
    masteryStage: 0,
    createdAt: '2026-12-27T10:15:00.000Z',
  },
];

export const VOCABULARY_SHORT_GLOSS: Record<string, string> = {
  'run out of': 'ينفد / ينتهي',
  'make a point of': 'يحرص على',
  'cut corners': 'يختصر الجودة',
  'figure out': 'يستوعب / يحلّ',
  'keep track of': 'يتابع باستمرار',
  'wrap up': 'يختتم / يُنهي',
  'get the hang of': 'يتقن بالتدريب',
};

export const SEED_ACTIVITIES: LearningActivity[] = [
  {
    id: 'act_seed_4',
    activityDate: recentDateKey(4),
    minutesSpent: 15,
    wordsReviewed: 4,
    module: 'vocabulary',
    noteEn: 'Reviewed core phrasal verbs',
  },
  {
    id: 'act_seed_2',
    activityDate: recentDateKey(2),
    minutesSpent: 20,
    wordsReviewed: 6,
    module: 'grammar',
    noteEn: 'Practiced tense transitions',
  },
  {
    id: 'act_seed_1',
    activityDate: recentDateKey(1),
    minutesSpent: 18,
    wordsReviewed: 5,
    module: 'vocabulary',
    noteEn: 'Saved collocations for review',
  },
  {
    id: 'act_seed_0',
    activityDate: recentDateKey(0),
    minutesSpent: 12,
    wordsReviewed: 3,
    module: 'vocabulary',
    noteEn: 'Morning review session',
  },
];

export type GrammarIconKey = 'clock' | 'layers' | 'link' | 'branch' | 'sparkles' | 'target';

export interface GrammarExamplePair {
  en: string;
  ar: string;
}

export interface GrammarExercise {
  promptEn: string;
  options: string[];
  correctIndex: number;
  feedbackCorrectAr: string;
  feedbackWrongAr: string;
}

export interface GrammarBlueprintLesson {
  id: string;
  level: CefrLevel;
  category: string;
  iconKey: GrammarIconKey;
  difficulty: 1 | 2 | 3;
  title: string;
  shortDescription: string;
  shortExplanationEn: string;
  arabicExplanation: string;
  advancedNoteEn: string;
  advancedNoteAr: string;
  examples: GrammarExamplePair[];
  exercise: GrammarExercise;
}

export const GRAMMAR_BLUEPRINT: GrammarBlueprintLesson[] = [
  {
    id: 'gr_a1_present_simple',
    level: 'A1',
    category: 'Tenses',
    iconKey: 'clock',
    difficulty: 1,
    title: 'Present Simple',
    shortDescription: 'Habits, routines, and everyday facts.',
    shortExplanationEn: 'Use the base verb for I/you/we/they. Add -s or -es for he/she/it.',
    arabicExplanation: 'يُستخدم للتعبير عن العادات اليومية والحقائق الثابتة مع إضافة s للمفرد الغائب.',
    advancedNoteEn: 'Stative verbs like know, prefer, and believe normally take Present Simple even when referring to right now.',
    advancedNoteAr: 'الأفعال الدالة على الحالة مثل know و prefer تُستعمل في المضارع البسيط عادةً حتى للحديث عن اللحظة الحالية.',
    examples: [
      { en: 'She studies English every morning.', ar: 'تدرس الإنجليزية كل صباح.' },
      { en: 'Water boils at 100°C.', ar: 'يغلي الماء عند درجة ١٠٠ مئوية.' },
    ],
    exercise: {
      promptEn: 'My brother ____ to work by train.',
      options: ['go', 'goes', 'going'],
      correctIndex: 1,
      feedbackCorrectAr: 'ممتاز! مع المفرد الغائب My brother نضيف es للفعل.',
      feedbackWrongAr: 'انتبه: الفاعل مفرد غائب (he)، لذلك نحتاج goes.',
    },
  },
  {
    id: 'gr_a2_past_continuous',
    level: 'A2',
    category: 'Narrative',
    iconKey: 'layers',
    difficulty: 1,
    title: 'Past Continuous vs Simple',
    shortDescription: 'Interrupted actions in past stories.',
    shortExplanationEn: 'Use was/were + -ing for the background action, and Past Simple for the interruption.',
    arabicExplanation: 'يصف الماضي المستمر حدثاً جارياً في الخلفية، بينما يدل الماضي البسيط على الحدث الذي قطعه.',
    advancedNoteEn: 'Two simultaneous ongoing actions both take Past Continuous: "While I was reading, she was cooking."',
    advancedNoteAr: 'إذا كان الحدثان متزامنين ومستمرين معاً، يُستخدم الماضي المستمر في الجملتين.',
    examples: [
      { en: 'I was reading when my colleague called.', ar: 'كنت أقرأ عندما اتصل زميلي.' },
      { en: 'They were driving home as it started to rain.', ar: 'كانوا يقودون عائدين حين بدأ المطر.' },
    ],
    exercise: {
      promptEn: 'While I ____ dinner, the lights went out.',
      options: ['cooked', 'was cooking', 'cook'],
      correctIndex: 1,
      feedbackCorrectAr: 'أحسنت! الفعل المستمر الذي انقطع يأخذ was cooking.',
      feedbackWrongAr: 'نصف حدثاً كان مستمراً وقت انقطاع الكهرباء، لذا نختار was cooking.',
    },
  },
  {
    id: 'gr_b1_present_perfect',
    level: 'B1',
    category: 'Time Links',
    iconKey: 'link',
    difficulty: 2,
    title: 'Present Perfect (For / Since)',
    shortDescription: 'Past actions still relevant now.',
    shortExplanationEn: 'Use have/has + past participle. Pair "for" with a duration and "since" with a start point.',
    arabicExplanation: 'نستخدم for مع المدة الزمنية الكاملة، و since مع نقطة البداية المحددة.',
    advancedNoteEn: 'Never pair Present Perfect with finished past markers like yesterday or last year.',
    advancedNoteAr: 'لا نجمع المضارع التام مع كلمات الزمن المنتهي مثل yesterday أو last year.',
    examples: [
      { en: 'She has lived in London for five years.', ar: 'عاشت في لندن لمدة خمس سنوات.' },
      { en: 'He has worked here since March.', ar: 'يعمل هنا منذ شهر مارس.' },
    ],
    exercise: {
      promptEn: 'We have known each other ____ 2021.',
      options: ['for', 'since', 'during'],
      correctIndex: 1,
      feedbackCorrectAr: 'صحيح! سنة 2021 نقطة بداية محددة فنستخدم since.',
      feedbackWrongAr: 'نستخدم since قبل نقاط البداية الزمنية مثل 2021.',
    },
  },
  {
    id: 'gr_b2_mixed_conditionals',
    level: 'B2',
    category: 'Conditionals',
    iconKey: 'branch',
    difficulty: 2,
    title: 'Mixed Conditionals',
    shortDescription: 'Connect past causes to present results.',
    shortExplanationEn: 'Combine "If + past perfect" with "would + base verb" to show a present consequence of a past choice.',
    arabicExplanation: 'يربط الشرط المختلط سبباً افتراضياً في الماضي بنتيجة مستمرة في الحاضر.',
    advancedNoteEn: 'The reverse pattern also exists: an ongoing trait affecting a past result ("If I were taller, I would have played basketball").',
    advancedNoteAr: 'يمكن عكس الترتيب أيضاً لربط صفة دائمة بنتيجة ماضية.',
    examples: [
      { en: 'If I had practiced earlier, I would feel calmer now.', ar: 'لو تدربت مبكراً لشعرت بهدوء أكبر الآن.' },
      { en: 'She would be here today if she had caught the flight.', ar: 'لكانت هنا اليوم لو لحقت بالرحلة.' },
    ],
    exercise: {
      promptEn: 'If we had saved earlier, we ____ worried now.',
      options: ["wouldn't be", "won't be", "didn't be"],
      correctIndex: 0,
      feedbackCorrectAr: 'رائع! النتيجة في الحاضر تأخذ wouldn’t be.',
      feedbackWrongAr: 'لربط سبب ماضٍ بنتيجة حالية نستخدم wouldn’t + الفعل المجرد.',
    },
  },
  {
    id: 'gr_c1_inversion',
    level: 'C1',
    category: 'Emphasis',
    iconKey: 'sparkles',
    difficulty: 3,
    title: 'Negative Inversion',
    shortDescription: 'Formal emphasis after negative adverbs.',
    shortExplanationEn: 'Start with a negative adverb (rarely, seldom, never) and invert the auxiliary and subject.',
    arabicExplanation: 'عند البدء بظرف نفي مثل rarely في الأسلوب الرسمي، نقدّم الفعل المساعد على الفاعل.',
    advancedNoteEn: 'Inversion is reserved for formal writing, speeches, and journalism; avoid overusing it in casual chat.',
    advancedNoteAr: 'يُفضَّل قصر هذا التركيب على الكتابة الرسمية والخطب والصحافة.',
    examples: [
      { en: 'Rarely have we seen such clear progress.', ar: 'نادراً ما رأينا تقدماً بهذا الوضوح.' },
      { en: 'Never before had he spoken with such poise.', ar: 'لم يسبق له أن تحدث بهذه الرزانة.' },
    ],
    exercise: {
      promptEn: 'Seldom ____ such a well-structured argument.',
      options: ['I hear', 'do I hear', 'I am hearing'],
      correctIndex: 1,
      feedbackCorrectAr: 'ممتاز! بعد seldom نقدّم الفعل المساعد do قبل الفاعل I.',
      feedbackWrongAr: 'بعد ظرف النفي في البداية نحتاج صيغة الاستفهام: do I hear.',
    },
  },
  {
    id: 'gr_c2_cleft_nuance',
    level: 'C2',
    category: 'Discourse',
    iconKey: 'target',
    difficulty: 3,
    title: 'Wh-Cleft Focusing',
    shortDescription: 'Highlight key ideas with precision.',
    shortExplanationEn: 'Frame a statement with "What + clause + be" to place sharp focus on the final idea.',
    arabicExplanation: 'توجّه الجملة المشقوقة انتباه المستمع مباشرة نحو الفكرة الأساسية في النهاية.',
    advancedNoteEn: 'In academic defenses, cleft sentences soften disagreement by isolating the central criterion.',
    advancedNoteAr: 'تُستخدم في المناقشات الأكاديمية لتركيز الخلاف حول المعيار الأهم بلباقة.',
    examples: [
      { en: 'What matters most is clarity, not speed.', ar: 'الأهم هو الوضوح لا السرعة.' },
      { en: 'What surprised reviewers was the simplicity.', ar: 'ما أدهش المراجعين هو البساطة.' },
    ],
    exercise: {
      promptEn: '____ I need most right now is steady practice.',
      options: ['That', 'What', 'Which'],
      correctIndex: 1,
      feedbackCorrectAr: 'دقيق جداً! نبدأ هذا التركيب بكلمة What.',
      feedbackWrongAr: 'الجملة المشقوقة للتركيز تبدأ بـ What.',
    },
  },
];

export interface ConversationScenarioBlueprint {
  id: string;
  title: string;
  context: string;
  recommendedLevel: CefrLevel;
  keyFocusEn: string;
  arabicNote: string;
}

export const CONVERSATION_SCENARIOS: ConversationScenarioBlueprint[] = [
  {
    id: 'sc_job_interview',
    title: 'Job Interview',
    context: 'Behavioral questions and ownership.',
    recommendedLevel: 'B2',
    keyFocusEn: 'STAR storytelling',
    arabicNote: 'هيكلة الإجابات المهنية بوضوح وإيجاز.',
  },
  {
    id: 'sc_university',
    title: 'University Seminar',
    context: 'Academic discussions and questions.',
    recommendedLevel: 'B2',
    keyFocusEn: 'Polite disagreement',
    arabicNote: 'التعبير عن الاختلاف بأسلوب أكاديمي مهذب.',
  },
  {
    id: 'sc_airport',
    title: 'Airport & Transit',
    context: 'Check-in, gates, and baggage.',
    recommendedLevel: 'A2',
    keyFocusEn: 'Direct requests',
    arabicNote: 'أسئلة مباشرة ومهذبة في مواقف السفر.',
  },
  {
    id: 'sc_restaurant',
    title: 'Restaurant Dining',
    context: 'Ordering and resolving mistakes.',
    recommendedLevel: 'A2',
    keyFocusEn: 'Could & would forms',
    arabicNote: 'استخدام صيغ الطلب اللطيفة.',
  },
  {
    id: 'sc_everyday',
    title: 'Everyday Discussions',
    context: 'Opinions, routines, and catch-ups.',
    recommendedLevel: 'B1',
    keyFocusEn: 'Natural transitions',
    arabicNote: 'الانتقال بسلاسة بين الموضوعات اليومية.',
  },
  {
    id: 'sc_meeting',
    title: 'Professional Meetings',
    context: 'Deadlines, updates, and trade-offs.',
    recommendedLevel: 'C1',
    keyFocusEn: 'Executive conciseness',
    arabicNote: 'صياغة المقترحات بدبلوماسية وإيجاز.',
  },
];

export const PHASE1_SAMPLE_JSON = JSON.stringify(
  {
    target_phrase_en: 'get the hang of',
    category: 'idiom',
    definition_en: 'To gradually learn how to do a task or use a tool properly.',
    example_en: 'It took a week, but I finally got the hang of the keyboard shortcuts.',
    arabic_explanation: 'تُستخدم عندما يبدأ الشخص في إتقان مهارة أو أداة جديدة بعد بعض الممارسة.',
    common_mistake_en: 'I got the hang on this software.',
    arabic_tip: 'حرف الجر الثابت مع هذا التعبير هو of وليس on.',
  },
  null,
  2,
);
