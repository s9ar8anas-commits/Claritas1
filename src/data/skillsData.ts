import { CefrLevel, ExerciseQuestion } from '../types/claritas';

export interface ListeningTrack {
  id: string;
  level: CefrLevel;
  title: string;
  context: string;
  durationSec: number;
  audioSrc?: string; // Optional local MP3 asset path under /audio/
  lines: { speaker: string; en: string; ar: string }[];
  vocabulary: { en: string; ar: string }[];
  questions: ExerciseQuestion[];
}

export const LISTENING_TRACKS: ListeningTrack[] = [
  {
    id: 'lis_a1_cafe',
    level: 'A1',
    title: 'Ordering at a Café',
    context: 'Beginner dialogue',
    durationSec: 32,
    lines: [
      { speaker: 'Barista', en: 'Good morning! What can I get for you today?', ar: 'صباح الخير! ماذا يمكنني أن أقدّم لك اليوم؟' },
      { speaker: 'Omar', en: 'Hi! Could I have a small tea with mint, please?', ar: 'مرحباً! هل يمكنني الحصول على شاي صغير بالنعناع من فضلك؟' },
      { speaker: 'Barista', en: 'Of course. Anything to eat with that?', ar: 'بالتأكيد. هل ترغب بشيء للأكل مع ذلك؟' },
      { speaker: 'Omar', en: 'Just a bottle of water, thanks.', ar: 'زجاجة ماء فقط، شكراً.' },
    ],
    vocabulary: [
      { en: 'Could I have...?', ar: 'هل يمكنني الحصول على...؟' },
      { en: 'Anything to eat?', ar: 'هل تريد شيئاً للأكل؟' },
    ],
    questions: [
      {
        id: 'ql_1',
        type: 'multiple_choice',
        module: 'listening',
        lessonRef: 'lis_a1_cafe',
        promptEn: 'What drink does Omar order first?',
        options: ['A large coffee', 'A small tea with mint', 'Orange juice'],
        correctIndex: 1,
        correctAnswerDisplay: 'A small tea with mint',
        explanationAr: 'طلب عمر شاياً صغيراً بالنعناع (a small tea with mint).',
      },
    ],
  },
  {
    id: 'lis_a2_directions',
    level: 'A2',
    title: 'Finding the Train Station',
    context: 'Daily life',
    durationSec: 38,
    lines: [
      { speaker: 'Visitor', en: 'Excuse me, how do I get to the central station?', ar: 'عفواً، كيف أصل إلى المحطة المركزية؟' },
      { speaker: 'Local', en: 'Go straight for two blocks, then turn left at the library.', ar: 'اذهب مباشرة لمربعين سكنيين ثم انعطف يساراً عند المكتبة.' },
      { speaker: 'Visitor', en: 'How long does it take on foot?', ar: 'كم يستغرق المشي على الأقدام؟' },
      { speaker: 'Local', en: 'About ten minutes. You cannot miss it.', ar: 'حوالي عشر دقائق. لن تخطئ مكانها.' },
    ],
    vocabulary: [
      { en: 'go straight', ar: 'اذهب مباشرةً' },
      { en: 'on foot', ar: 'سيراً على الأقدام' },
    ],
    questions: [
      {
        id: 'ql_2',
        type: 'multiple_choice',
        module: 'listening',
        lessonRef: 'lis_a2_directions',
        promptEn: 'Where should the visitor turn left?',
        options: ['At the café', 'At the library', 'At the park'],
        correctIndex: 1,
        correctAnswerDisplay: 'At the library',
        explanationAr: 'التوجيه واضح: انعطف يساراً عند المكتبة (at the library).',
      },
    ],
  },
  {
    id: 'lis_b1_schedule',
    level: 'B1',
    title: 'Planning a Study Group',
    context: 'Education',
    durationSec: 42,
    lines: [
      { speaker: 'Nadia', en: "Let's meet on Thursday evening to review conditionals.", ar: 'لنجتمع مساء الخميس لمراجعة الجمل الشرطية.' },
      { speaker: 'Samir', en: 'Thursday works for me, as long as we finish before eight.', ar: 'الخميس يناسبني طالما ننتهي قبل الثامنة.' },
      { speaker: 'Nadia', en: "Great, we'll start at six-thirty and keep it focused.", ar: 'رائع، سنبدأ الساعة السادسة والنصف ونُبقي الجلسة مركزة.' },
    ],
    vocabulary: [
      { en: 'as long as', ar: 'طالما أن / بشرط أن' },
      { en: 'works for me', ar: 'يناسبني' },
    ],
    questions: [
      {
        id: 'ql_3',
        type: 'true_false',
        module: 'listening',
        lessonRef: 'lis_b1_schedule',
        promptEn: 'Samir wants the session to finish before eight o’clock.',
        correctBoolean: true,
        correctAnswerDisplay: 'True',
        explanationAr: 'قال سمير إنه يوافق بشرط الانتهاء قبل الثامنة.',
      },
    ],
  },
];

export interface ReadingPassage {
  id: string;
  level: CefrLevel;
  category: string;
  title: string;
  readMinutes: number;
  paragraphs: { en: string; ar: string }[];
  keyWords: { word: string; ar: string; definitionEn: string }[];
  questions: ExerciseQuestion[];
}

export const READING_PASSAGES: ReadingPassage[] = [
  {
    id: 'rd_a1_morning',
    level: 'A1',
    category: 'Daily life',
    title: 'Ten Quiet Minutes',
    readMinutes: 2,
    paragraphs: [
      {
        en: 'Every morning, Salma wakes up early and opens her window. Before checking her phone, she reads five English sentences aloud.',
        ar: 'كل صباح تستيقظ سلمى مبكراً وتفتح نافذتها. وقبل تفقد هاتفها تقرأ خمس جمل إنجليزية بصوت عالٍ.',
      },
      {
        en: 'She keeps a small notebook beside her cup of tea. Whenever she finds a useful word, she writes it down with a short note.',
        ar: 'تحتفظ بدفتر صغير بجانب كوب الشاي. وكلما وجدت كلمة مفيدة دوّنتها مع ملاحظة قصيرة.',
      },
    ],
    keyWords: [
      { word: 'aloud', ar: 'بصوت عالٍ', definitionEn: 'In a voice that others can hear.' },
      { word: 'useful', ar: 'مفيد', definitionEn: 'Helpful for achieving a purpose.' },
    ],
    questions: [
      {
        id: 'qr_1',
        type: 'multiple_choice',
        module: 'reading',
        lessonRef: 'rd_a1_morning',
        promptEn: 'What does Salma do before checking her phone?',
        options: ['She watches TV', 'She reads five sentences aloud', 'She goes shopping'],
        correctIndex: 1,
        correctAnswerDisplay: 'She reads five sentences aloud',
        explanationAr: 'تقرأ خمس جمل إنجليزية بصوت عالٍ قبل النظر إلى هاتفها.',
      },
    ],
  },
  {
    id: 'rd_b1_habits',
    level: 'B1',
    category: 'Learning science',
    title: 'Why Small Daily Practice Beats Cramming',
    readMinutes: 3,
    paragraphs: [
      {
        en: 'Many learners try to study English for four hours on Sunday and ignore it all week. Research shows that spacing short reviews across several days builds far stronger memory.',
        ar: 'يحاول كثير من المتعلمين دراسة الإنجليزية أربع ساعات يوم الأحد ثم تجاهلها بقية الأسبوع. تشير الأبحاث إلى أن توزيع المراجعات القصيرة على عدة أيام يبني ذاكرة أقوى بكثير.',
      },
      {
        en: 'When you revisit an expression just before you forget it, your brain strengthens the connection. Consistency matters more than rare bursts of intensity.',
        ar: 'عندما تعود إلى التعبير قبيل نسيانه بقليل، يقوّي الدماغ الرابط الذهني. الاستمرارية أهم من المذاكرة المكثفة النادرة.',
      },
    ],
    keyWords: [
      { word: 'consistency', ar: 'الاستمرارية / المواظبة', definitionEn: 'Steady effort repeated over time.' },
      { word: 'revisit', ar: 'يعود لمراجعة', definitionEn: 'To review or look at something again.' },
    ],
    questions: [
      {
        id: 'qr_2',
        type: 'true_false',
        module: 'reading',
        lessonRef: 'rd_b1_habits',
        promptEn: 'According to the passage, cramming four hours once a week creates stronger memory than spaced reviews.',
        correctBoolean: false,
        correctAnswerDisplay: 'False',
        explanationAr: 'يؤكد النص العكس: توزيع المراجعات القصيرة أقوى من الدراسة المتقطعة.',
      },
    ],
  },
  {
    id: 'rd_c1_clarity',
    level: 'C1',
    category: 'Communication',
    title: 'Clarity Over Complexity',
    readMinutes: 4,
    paragraphs: [
      {
        en: 'Advanced English is often mistaken for dense vocabulary and tangled sentences. In reality, persuasive speakers prize precision: choosing the exact verb and trimming empty qualifiers.',
        ar: 'غالباً ما يُخلَط بين الإنجليزية المتقدمة واستخدام المفردات المعقدة والجمل المتشابكة. لكن المتحدث المقنع يقدّر الدقة: اختيار الفعل الأنسب وحذف الحشو.',
      },
      {
        en: 'When complex ideas are framed simply, audiences retain the core argument and trust the speaker’s command of the subject.',
        ar: 'حين تُقدَّم الأفكار المركبة ببساطة، يتذكر المستمع جوهر الحجة ويثق في تمكن المتحدث من موضوعه.',
      },
    ],
    keyWords: [
      { word: 'precision', ar: 'الدقة', definitionEn: 'Exactness and accuracy in expression.' },
      { word: 'persuasive', ar: 'مقنع', definitionEn: 'Good at convincing others through clear reasoning.' },
    ],
    questions: [
      {
        id: 'qr_3',
        type: 'multiple_choice',
        module: 'reading',
        lessonRef: 'rd_c1_clarity',
        promptEn: 'What does the author say persuasive speakers value most?',
        options: ['Long tangled sentences', 'Precision and clarity', 'Rare obscure words'],
        correctIndex: 1,
        correctAnswerDisplay: 'Precision and clarity',
        explanationAr: 'يشير الكاتب بوضوح إلى أن المتحدثين المقنعين يقدّرون الدقة والوضوح.',
      },
    ],
  },
];

export interface WritingTask {
  id: string;
  level: CefrLevel;
  category: string;
  title: string;
  promptEn: string;
  minWords: number;
  targetKeywords: string[];
  arabicTip: string;
  modelAnswerEn: string;
}

export const WRITING_TASKS: WritingTask[] = [
  {
    id: 'wr_a1_intro',
    level: 'A1',
    category: 'Sentence building',
    title: 'Introduce Yourself',
    promptEn: 'Write 2–3 sentences about your name, city, and why you study English.',
    minWords: 12,
    targetKeywords: ['my name', 'from', 'english'],
    arabicTip: 'ابدأ بحرف كبير، واستخدم Present Simple لوصف نفسك.',
    modelAnswerEn: 'My name is Tariq and I am from Amman. I study English every day because I want a better career.',
  },
  {
    id: 'wr_b1_email',
    level: 'B1',
    category: 'Email writing',
    title: 'Request a Meeting Reschedule',
    promptEn: 'Write a short polite email asking to move tomorrow’s meeting to Thursday.',
    minWords: 22,
    targetKeywords: ['could we', 'thursday', 'thank you'],
    arabicTip: 'استخدم صيغ التهذيب مثل Could we... واختم بشكر واضح.',
    modelAnswerEn: 'Hello Layla, I have a schedule conflict tomorrow morning. Could we move our meeting to Thursday at 10 AM instead? Thank you for your flexibility.',
  },
  {
    id: 'wr_b2_opinion',
    level: 'B2',
    category: 'Paragraph writing',
    title: 'Remote vs Office Learning',
    promptEn: 'Write a clear paragraph explaining one advantage and one challenge of self-paced learning.',
    minWords: 32,
    targetKeywords: ['however', 'advantage', 'for example'],
    arabicTip: 'اربط بين الفكرة الإيجابية والتحدي بكلمة مثل However.',
    modelAnswerEn: 'A major advantage of self-paced learning is flexibility. For example, learners can study during quiet morning hours. However, staying consistent without fixed deadlines requires steady personal discipline.',
  },
];

export interface PronunciationSoundItem {
  id: string;
  category: 'vowel' | 'consonant' | 'minimal_pair' | 'stress';
  symbol: string;
  title: string;
  examples: string[];
  arabicCoaching: string;
}

export const PRONUNCIATION_SOUNDS: PronunciationSoundItem[] = [
  {
    id: 'pr_th_voiceless',
    category: 'consonant',
    symbol: '/θ/',
    title: 'Voiceless TH',
    examples: ['think', 'three', 'thank'],
    arabicCoaching: 'يُطابق حرف الثاء (ث) في العربية الفصحى؛ ضع طرف اللسان بين الأسنان وأخرج الهواء دون اهتزاز.',
  },
  {
    id: 'pr_p_b',
    category: 'minimal_pair',
    symbol: '/p/ vs /b/',
    title: 'Aspirated P vs B',
    examples: ['park / bark', 'pen / Ben', 'cap / cab'],
    arabicCoaching: 'صوت P يخرج معه نفخة هواء واضحة دون اهتزاز الحبال الصوتية، خلافاً لحرف الباء العربي القريب من B.',
  },
  {
    id: 'pr_v_f',
    category: 'minimal_pair',
    symbol: '/v/ vs /f/',
    title: 'Voiced V vs F',
    examples: ['very / ferry', 'save / safe', 'vine / fine'],
    arabicCoaching: 'موضع الشفة مع الأسنان واحد، لكن V يصاحبه اهتزاز واضح في الحنجرة.',
  },
  {
    id: 'pr_short_long_i',
    category: 'vowel',
    symbol: '/ɪ/ vs /iː/',
    title: 'Ship vs Sheep',
    examples: ['ship / sheep', 'sit / seat', 'live / leave'],
    arabicCoaching: 'صوت /ɪ/ قصير ومسترخٍ، بينما /iː/ طويل وممدود كالياء العربية.',
  },
  {
    id: 'pr_word_stress',
    category: 'stress',
    symbol: 'ˈRE-cord / re-ˈCORD',
    title: 'Noun vs Verb Stress',
    examples: ['PRE-sent (noun)', 'pre-SENT (verb)', 'IM-port / im-PORT'],
    arabicCoaching: 'في كلمات ثنائية المقطع، يقع النبر على المقطع الأول للاسم، وعلى المقطع الثاني للفعل.',
  },
];

export interface ConversationTurn {
  speaker: string;
  en: string;
  ar: string;
}

export interface ConversationScenario {
  id: string;
  level: CefrLevel;
  title: string;
  context: string;
  usefulExpressions: { en: string; ar: string }[];
  dialogue: ConversationTurn[];
  roleplayPromptEn: string;
  roleplayChoices: { textEn: string; isNatural: boolean; feedbackAr: string }[];
}

import { CONVERSATION_EXPANSION } from './conversationExpansion';

const BASE_CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'cv_greetings',
    level: 'A1',
    title: 'Greetings & Introductions',
    context: 'First meeting at a language club',
    usefulExpressions: [
      { en: 'Nice to meet you.', ar: 'سُررت بلقائك.' },
      { en: 'What do you do?', ar: 'ما هي مهنتك؟' },
    ],
    dialogue: [
      { speaker: 'Maya', en: 'Hi! I’m Maya. Is this your first session here?', ar: 'مرحباً! أنا مايا. هل هذه أول جلسة لك هنا؟' },
      { speaker: 'Karim', en: 'Yes, nice to meet you. I’m Karim from Tunisia.', ar: 'نعم، سُررت بلقائك. أنا كريم من تونس.' },
      { speaker: 'Maya', en: 'Welcome, Karim! How long have you been learning English?', ar: 'أهلاً كريم! منذ متى وأنت تتعلم الإنجليزية؟' },
    ],
    roleplayPromptEn: 'Maya asks: "Nice to meet you! How are you doing today?"',
    roleplayChoices: [
      { textEn: "I'm doing great, thank you. How about you?", isNatural: true, feedbackAr: 'رد طبيعي ومهذب ويُعيد السؤال بسلاسة.' },
      { textEn: 'I am yes fine.', isNatural: false, feedbackAr: 'تركيب غير صحيح. الأفضل: I’m doing great, thank you.' },
    ],
  },
  {
    id: 'cv_restaurant',
    level: 'A2',
    title: 'Restaurant Ordering',
    context: 'Polite requests and resolving mistakes',
    usefulExpressions: [
      { en: 'Could we have the bill?', ar: 'هل يمكننا الحصول على الحساب؟' },
      { en: 'Excuse me, I ordered...', ar: 'عفواً، لقد طلبت...' },
    ],
    dialogue: [
      { speaker: 'Waiter', en: 'Here is your chicken salad.', ar: 'تفضّل سلطة الدجاج.' },
      { speaker: 'Guest', en: 'Excuse me, I actually ordered the vegetable soup.', ar: 'عفواً، في الواقع طلبت شوربة الخضار.' },
      { speaker: 'Waiter', en: 'I’m very sorry. I’ll replace that right away.', ar: 'أنا آسف جداً، سأستبدلها حالاً.' },
    ],
    roleplayPromptEn: 'Your soup arrives cold. What is the most natural polite response?',
    roleplayChoices: [
      { textEn: 'Bring hot soup now!', isNatural: false, feedbackAr: 'أسلوب آمر غير مهذب. استخدم صيغة Could you...؟' },
      { textEn: 'Excuse me, could you warm this up for me, please?', isNatural: true, feedbackAr: 'رائع! لطيف ومباشر ومناسب تماماً للموقف.' },
    ],
  },
  {
    id: 'cv_interview',
    level: 'B2',
    title: 'Job Interview',
    context: 'Behavioral questions and ownership',
    usefulExpressions: [
      { en: 'I took responsibility for...', ar: 'تحملت مسؤولية...' },
      { en: 'As a result, we achieved...', ar: 'ونتيجةً لذلك، حققنا...' },
    ],
    dialogue: [
      { speaker: 'Interviewer', en: 'Tell me about a time you solved a difficult problem.', ar: 'حدثني عن موقف حللت فيه مشكلة صعبة.' },
      { speaker: 'Candidate', en: 'When a client deadline moved up, I reorganized tasks and we delivered two days early.', ar: 'عندما تقدّم موعد العميل، أعدت تنظيم المهام وسلّمنا قبل الموعد بيومين.' },
    ],
    roleplayPromptEn: 'The interviewer asks: "What is one area you are working to improve?"',
    roleplayChoices: [
      { textEn: 'I have zero weaknesses.', isNatural: false, feedbackAr: 'إجابة غير واقعية في المقابلات المهنية.' },
      { textEn: 'I’m actively improving my public speaking by practicing short weekly presentations.', isNatural: true, feedbackAr: 'ممتاز! إجابة صادقة وتُظهر خطة تطوير عملية.' },
    ],
  },
  {
    id: 'cv_professional',
    level: 'C1',
    title: 'Executive Status Update',
    context: 'Presenting progress and negotiating scope',
    usefulExpressions: [
      { en: 'To keep quality high, I suggest...', ar: 'للحفاظ على الجودة العالية أقترح...' },
      { en: 'Let’s revisit that next sprint.', ar: 'لنعد إلى ذلك في الدورة القادمة.' },
    ],
    dialogue: [
      { speaker: 'Lead', en: 'Can we ship all four features by Friday?', ar: 'هل يمكننا إطلاق الميزات الأربع جميعها يوم الجمعة؟' },
      { speaker: 'Engineer', en: 'To avoid cutting corners, I recommend shipping the core three now and polishing the fourth next week.', ar: 'لتجنب تقليل الجودة، أوصي بإطلاق الثلاث الأساسية الآن وصقل الرابعة الأسبوع القادم.' },
    ],
    roleplayPromptEn: 'Your manager asks you to rush testing to save time.',
    roleplayChoices: [
      { textEn: 'If we cut corners on testing now, we risk delays after launch.', isNatural: true, feedbackAr: 'صياغة مهنية دقيقة تستخدم تعبير cut corners بشكل طبيعي.' },
      { textEn: 'Testing is not important, OK.', isNatural: false, feedbackAr: 'موقف غير مهني وصياغة ضعيفة.' },
    ],
  },
];

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [...BASE_CONVERSATION_SCENARIOS, ...CONVERSATION_EXPANSION];
