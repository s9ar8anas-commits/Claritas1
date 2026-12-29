import { CefrLevel, ExerciseQuestion } from '../types/claritas';

export type StorySceneKey = 'cafe' | 'train' | 'notebook' | 'mountain';

export interface BilingualStory {
  id: string;
  level: CefrLevel;
  title: string;
  subtitle: string;
  readMinutes: number;
  scene: StorySceneKey;
  segments: { en: string; ar: string }[];
  questions: ExerciseQuestion[];
}

export const BILINGUAL_STORIES: BilingualStory[] = [
  {
    id: 'st_a1_tea',
    level: 'A1',
    title: 'Two Cups of Tea',
    subtitle: 'A warm morning at a corner café',
    readMinutes: 2,
    scene: 'cafe',
    segments: [
      {
        en: 'Adam walks into a quiet café near his home. Outside, the morning air is cool and bright.',
        ar: 'يدخل آدم إلى مقهى هادئ قرب منزله. في الخارج، هواء الصباح بارد ومشرق.',
      },
      {
        en: 'He orders two cups of mint tea — one for himself and one for his old friend Karim.',
        ar: 'يطلب كوبين من الشاي بالنعناع — واحداً لنفسه وواحداً لصديقه القديم كريم.',
      },
      {
        en: 'Karim smiles and says, “I always start my best days here with good company.”',
        ar: 'يبتسم كريم ويقول: «دائماً ما أبدأ أفضل أيامي هنا برفقة طيبة».',
      },
    ],
    questions: [
      {
        id: 'qs_1',
        type: 'multiple_choice',
        module: 'stories',
        lessonRef: 'st_a1_tea',
        promptEn: 'Who is the second cup of tea for?',
        options: ['Adam’s teacher', 'Adam’s old friend Karim', 'The barista'],
        correctIndex: 1,
        correctAnswerDisplay: 'Adam’s old friend Karim',
        explanationAr: 'طلب آدم الكوب الثاني لصديقه القديم كريم (his old friend Karim).',
      },
    ],
  },
  {
    id: 'st_a2_train',
    level: 'A2',
    title: 'The Missed Platform',
    subtitle: 'Turning a small mistake into a discovery',
    readMinutes: 3,
    scene: 'train',
    segments: [
      {
        en: 'Lina hurried onto Platform 4, but the train doors closed two seconds before she arrived.',
        ar: 'أسرعت لينا نحو الرصيف رقم ٤، لكن أبواب القطار أُغلقت قبل وصولها بثانيتين.',
      },
      {
        en: 'Instead of worrying, she sat on a wooden bench and read a short English book for twenty minutes.',
        ar: 'بدلاً من القلق، جلست على مقعد خشبي وقرأت كتاباً إنجليزياً قصيراً لعشرين دقيقة.',
      },
      {
        en: 'When the next train came, she had learned five new words and felt calm for the whole trip.',
        ar: 'عندما وصل القطار التالي، كانت قد تعلّمت خمس كلمات جديدة وشعرت بالهدوء طوال الرحلة.',
      },
    ],
    questions: [
      {
        id: 'qs_2',
        type: 'true_false',
        module: 'stories',
        lessonRef: 'st_a2_train',
        promptEn: 'Lina waited calmly and read a book instead of panicking.',
        correctBoolean: true,
        correctAnswerDisplay: 'True',
        explanationAr: 'صحيح! جلست على المقعد وقرأت كتاباً قصيراً بدلاً من القلق.',
      },
    ],
  },
  {
    id: 'st_b1_notebook',
    level: 'B1',
    title: 'The Blue Notebook',
    subtitle: 'How small notes build lasting fluency',
    readMinutes: 3,
    scene: 'notebook',
    segments: [
      {
        en: 'Every evening before sleep, Youssef writes three short sentences in a small blue notebook.',
        ar: 'كل مساء قبل النوم، يكتب يوسف ثلاث جمل قصيرة في دفتر أزرق صغير.',
      },
      {
        en: 'Whenever he makes a grammar mistake during the day, he copies the corrected sentence inside.',
        ar: 'وكلما أخطأ في قاعدة نحوية خلال اليوم، ينسخ الجملة المصحّحة داخله.',
      },
      {
        en: 'After six months, the notebook became his personal guide to speaking naturally and clearly.',
        ar: 'بعد ستة أشهر، أصبح الدفتر دليله الشخصي للتحدث بطلاقة ووضوح.',
      },
    ],
    questions: [
      {
        id: 'qs_3',
        type: 'multiple_choice',
        module: 'stories',
        lessonRef: 'st_b1_notebook',
        promptEn: 'What does Youssef copy into his blue notebook?',
        options: ['Shopping lists', 'Corrected sentences from his mistakes', 'Song lyrics'],
        correctIndex: 1,
        correctAnswerDisplay: 'Corrected sentences from his mistakes',
        explanationAr: 'كان يدوّن الجمل المصحّحة لأخطائه اليومية ليتعلم منها.',
      },
    ],
  },
  {
    id: 'st_b2_summit',
    level: 'B2',
    title: 'One Step Before Sunrise',
    subtitle: 'Why patience outperforms sudden bursts',
    readMinutes: 4,
    scene: 'mountain',
    segments: [
      {
        en: 'Two travelers set out to climb the eastern ridge. The first rushed ahead and stopped twice before noon.',
        ar: 'انطلق مسافران لتسلّق القمة الشرقية. أسرع الأول وتوقف مرتين قبل الظهيرة.',
      },
      {
        en: 'The second kept a steady pace, resting briefly every hour and never losing her rhythm.',
        ar: 'حافظت الثانية على وتيرة ثابتة، تستريح قليلاً كل ساعة دون أن تفقد إيقاعها.',
      },
      {
        en: 'Long before sunset, she reached the overlook — proving that steady habits finish what speed merely starts.',
        ar: 'وقبل الغروب بوقت طويل، وصلت إلى المطل — لتثبت أن العادات الثابتة تنجز ما تكتفي السرعة ببدئه.',
      },
    ],
    questions: [
      {
        id: 'qs_4',
        type: 'multiple_choice',
        module: 'stories',
        lessonRef: 'st_b2_summit',
        promptEn: 'What helped the second traveler reach the overlook first?',
        options: ['Running up the trail', 'Keeping a steady, consistent pace', 'Skipping all rests'],
        correctIndex: 1,
        correctAnswerDisplay: 'Keeping a steady, consistent pace',
        explanationAr: 'حافظت على وتيرة ثابتة ومنتظمة (steady pace) حتى وصلت أولاً.',
      },
    ],
  },
];
