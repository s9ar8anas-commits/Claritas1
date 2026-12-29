import { useState } from 'react';
import { BookmarkPlus, CheckCircle2, FileText, Languages } from 'lucide-react';
import { READING_PASSAGES } from '../data/skillsData';
import { useClaritasStore } from '../store/useClaritasStore';
import { BilingualText } from '../components/bilingual/BilingualText';
import { ExerciseEngine } from '../components/exercises/ExerciseEngine';

export function ReadingView() {
  const completedIds = useClaritasStore((s) => s.snapshot.readingCompletedIds);
  const vocabulary = useClaritasStore((s) => s.snapshot.vocabulary);
  const showArabicDefault = useClaritasStore((s) => s.snapshot.settings.showArabicByDefault);
  const completeSkillItem = useClaritasStore((s) => s.completeSkillItem);
  const addVocabularyEntry = useClaritasStore((s) => s.addVocabularyEntry);

  const [selectedId, setSelectedId] = useState(READING_PASSAGES[0].id);
  const [showArabic, setShowArabic] = useState(showArabicDefault);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const passage = READING_PASSAGES.find((p) => p.id === selectedId) ?? READING_PASSAGES[0];
  const isCompleted = completedIds.includes(passage.id);

  const handleSaveWord = (word: string, ar: string, definitionEn: string) => {
    const exists = vocabulary.some(
      (v) => v.target_phrase_en.toLowerCase() === word.toLowerCase(),
    );
    if (exists) {
      setSavedNotice(`"${word}" is already in Vocabulary.`);
      return;
    }
    addVocabularyEntry(
      {
        target_phrase_en: word,
        category: 'word',
        definition_en: definitionEn,
        example_en: passage.paragraphs[0].en,
        arabic_explanation: `تعني "${ar}" كما وردت في نص القراءة: ${passage.title}.`,
        common_mistake_en: `Check context when using "${word}".`,
        arabic_tip: `احفظ كلمة "${word}" بمعناها العربي: ${ar}.`,
      },
      { cefrLevel: passage.level, arabicTranslation: ar },
    );
    setSavedNotice(`Saved "${word}" to Vocabulary.`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Reading
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {completedIds.length}/{READING_PASSAGES.length} passages completed
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {READING_PASSAGES.map((item) => {
            const active = item.id === passage.id;
            const done = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setSavedNotice(null);
                }}
                className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-white dark:bg-[#121D36] border-[#3B82F6]/60'
                    : 'bg-white dark:bg-[#0E1628] border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <FileText className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span className="font-semibold">{item.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readMinutes} min read</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{item.title}</p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          <article className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                  {passage.level} · {passage.category}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white mt-0.5">
                  {passage.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowArabic((v) => !v)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <Languages className="w-3.5 h-3.5" />
                {showArabic ? 'Hide Arabic' : 'Show Arabic'}
              </button>
            </div>

            <div className="space-y-4">
              {passage.paragraphs.map((para, idx) => (
                <div key={idx} className="space-y-1.5">
                  <p className="text-[15.5px] leading-relaxed text-[#0B1220] dark:text-slate-100">
                    {para.en}
                  </p>
                  {showArabic && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0A1020] rounded-lg px-3.5 py-2 text-right"
                    >
                      <BilingualText text={para.ar} forceArabic />
                    </p>
                  )}
                </div>
              ))}
            </div>

            {/* Key words to save */}
            <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Key vocabulary
                </p>
                {savedNotice && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400" role="status">
                    {savedNotice}
                  </p>
                )}
              </div>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {passage.keyWords.map((kw) => (
                  <div
                    key={kw.word}
                    className="rounded-lg bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 p-3 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{kw.word}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <BilingualText text={kw.ar} forceArabic />
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveWord(kw.word, kw.ar, kw.definitionEn)}
                      aria-label={`Save ${kw.word} to vocabulary`}
                      className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-[#3B82F6] dark:text-[#93C5FD] hover:bg-[#3B82F6]/10"
                    >
                      <BookmarkPlus className="w-3.5 h-3.5" />
                      Save
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-white">
                  Comprehension quiz
                </h3>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                )}
              </div>
              <ExerciseEngine
                key={passage.id}
                questions={passage.questions}
                onComplete={() => completeSkillItem('reading', passage.id, passage.title, passage.readMinutes + 2)}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
