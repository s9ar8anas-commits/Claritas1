import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { CefrLevel, ExerciseQuestion } from '../types/claritas';
import { useClaritasStore } from '../store/useClaritasStore';
import { SAMPLE_VOCABULARY_JSON } from '../data/vocabularyData';
import { formatCategoryLabel, parseAndValidateVocabularyJson } from '../utils/vocabularyValidator';
import { getShortArabicGloss, speakEnglishText } from '../utils/vocabularyHelpers';
import { isDueForReview, ReviewRating } from '../utils/srs';
import { BilingualText } from '../components/bilingual/BilingualText';
import { LessonIllustration } from '../components/ui/LessonIllustration';
import { ArabicExplanationBlock } from '../components/bilingual/ArabicExplanationBlock';
import { ExerciseEngine } from '../components/exercises/ExerciseEngine';

type VocabTab = 'explorer' | 'flashcards' | 'quiz';
const LEVELS: readonly ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function VocabularyView() {
  const vocabulary = useClaritasStore((s) => s.snapshot.vocabulary);
  const srsByVocabId = useClaritasStore((s) => s.snapshot.srsByVocabId);
  const audioSpeed = useClaritasStore((s) => s.snapshot.settings.audioSpeed);
  const addVocabularyEntry = useClaritasStore((s) => s.addVocabularyEntry);
  const toggleVocabularySaved = useClaritasStore((s) => s.toggleVocabularySaved);
  const deleteVocabularyEntry = useClaritasStore((s) => s.deleteVocabularyEntry);
  const rateVocabularySrs = useClaritasStore((s) => s.rateVocabularySrs);

  const [tab, setTab] = useState<VocabTab>('explorer');
  const [query, setQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [savedOnly, setSavedOnly] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // JSON Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState(SAMPLE_VOCABULARY_JSON);
  const [jsonErrors, setJsonErrors] = useState<string[]>([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vocabulary.filter((entry) => {
      if (levelFilter !== 'ALL' && entry.cefrLevel !== levelFilter) return false;
      if (savedOnly && !entry.isSaved) return false;
      if (!q) return true;
      return (
        entry.target_phrase_en.toLowerCase().includes(q) ||
        entry.definition_en.toLowerCase().includes(q) ||
        (entry.arabicTranslation ?? '').toLowerCase().includes(q) ||
        entry.arabic_explanation.toLowerCase().includes(q)
      );
    });
  }, [vocabulary, query, levelFilter, savedOnly]);

  const dueQueue = useMemo(
    () => vocabulary.filter((v) => isDueForReview(srsByVocabId[v.id])),
    [vocabulary, srsByVocabId],
  );
  const reviewList = dueQueue.length > 0 ? dueQueue : vocabulary;
  const activeCard = reviewList[cardIndex % Math.max(reviewList.length, 1)];

  const quizQuestions: ExerciseQuestion[] = useMemo(() => {
    const pool = vocabulary.slice(0, Math.min(6, vocabulary.length));
    return pool.map((entry, idx) => {
      const distractors = vocabulary
        .filter((v) => v.id !== entry.id)
        .slice(idx % 3, (idx % 3) + 2)
        .map((v) => getShortArabicGloss(v));
      const correctGloss = getShortArabicGloss(entry);
      const options = [correctGloss, ...distractors];
      // deterministic rotation so the answer isn't always first
      const shift = idx % options.length;
      const rotated = [...options.slice(shift), ...options.slice(0, shift)];
      return {
        id: `vq_${entry.id}`,
        type: 'multiple_choice',
        module: 'vocabulary',
        promptEn: `Choose the best Arabic meaning for "${entry.target_phrase_en}":`,
        options: rotated,
        correctIndex: rotated.indexOf(correctGloss),
        correctAnswerDisplay: correctGloss,
        explanationAr: entry.arabic_explanation,
      };
    });
  }, [vocabulary]);

  const handleAddJson = () => {
    const res = parseAndValidateVocabularyJson(jsonInput);
    if (!res.valid || !res.data) {
      setJsonErrors(res.errors);
      return;
    }
    addVocabularyEntry(res.data);
    setJsonErrors([]);
    setAddModalOpen(false);
    setJsonInput(SAMPLE_VOCABULARY_JSON);
  };

  const handleRateCard = (rating: ReviewRating) => {
    if (!activeCard) return;
    rateVocabularySrs(activeCard.id, rating);
    setFlipped(false);
    setCardIndex((prev) => (prev + 1) % Math.max(reviewList.length, 1));
  };

  const filteredSavedCount = useMemo(
    () => filtered.filter((e) => e.isSaved).length,
    [filtered],
  );
  const filteredDueCount = useMemo(
    () => filtered.filter((e) => isDueForReview(srsByVocabId[e.id])).length,
    [filtered, srsByVocabId],
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
            Vocabulary
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
            {levelFilter !== 'ALL' ? ` in ${levelFilter}` : ''} <span aria-hidden="true">·</span>{' '}
            {filteredSavedCount} saved <span aria-hidden="true">·</span> {filteredDueCount} due
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setJsonErrors([]);
            setAddModalOpen(true);
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add entry
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-[#0E1628] p-1 border border-slate-200/80 dark:border-slate-800/80">
        {(
          [
            { id: 'explorer', label: 'Explorer' },
            { id: 'flashcards', label: 'Flashcards & SRS' },
            { id: 'quiz', label: 'Quiz' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white dark:bg-[#1A2540] text-[#0B1220] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-slate-200'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* EXPLORER TAB */}
      {tab === 'explorer' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search English words or Arabic meanings..."
                className="w-full h-10 pl-10 pr-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1628] text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <button
              type="button"
              onClick={() => setSavedOnly((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                savedOnly
                  ? 'border-[#3B82F6]/50 bg-[#3B82F6]/10 text-[#1D4ED8] dark:text-[#93C5FD]'
                  : 'border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1628] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Saved only
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
                  levelFilter === lvl
                    ? 'bg-[#3B82F6] text-white'
                    : 'bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 p-8 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No vocabulary entries match your current filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((entry) => {
                const isExpanded = expandedId === entry.id;
                const srs = srsByVocabId[entry.id];
                return (
                  <article
                    key={entry.id}
                    className="w-full rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 flex flex-col gap-3 hover:border-[#3B82F6]/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0 flex-1">
                        <LessonIllustration level={entry.cefrLevel} variant="vocab" compact label={entry.cefrLevel} />
                        <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="text-[#3B82F6] dark:text-[#93C5FD] font-semibold">
                            {entry.cefrLevel}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{entry.partOfSpeech ?? formatCategoryLabel(entry.category)}</span>
                          {entry.ipa && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono text-[11px]">{entry.ipa}</span>
                            </>
                          )}
                        </div>
                        <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white mt-0.5 truncate">
                          {entry.target_phrase_en}
                        </h2>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                          <BilingualText text={getShortArabicGloss(entry)} forceArabic />
                        </p>
                      </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => speakEnglishText(entry.target_phrase_en, audioSpeed)}
                          aria-label={`Pronounce ${entry.target_phrase_en}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleVocabularySaved(entry.id)}
                          aria-label={entry.isSaved ? 'Remove from saved' : 'Save word'}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                            entry.isSaved
                              ? 'text-[#3B82F6] dark:text-[#93C5FD]'
                              : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                          }`}
                        >
                          {entry.isSaved ? (
                            <BookmarkCheck className="w-4 h-4" />
                          ) : (
                            <Bookmark className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                        className="inline-flex items-center gap-1 font-medium text-[#3B82F6] dark:text-[#93C5FD] hover:underline"
                      >
                        {isExpanded ? 'Hide details' : 'View explanation'}
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <span className="text-[11px] text-slate-400 tabular-nums">
                        {srs ? `Interval ${srs.intervalDays}d` : 'New'}
                      </span>
                    </div>

                    {isExpanded && (
                      <div className="space-y-3 pt-2 text-sm">
                        <p className="text-slate-700 dark:text-slate-200">{entry.definition_en}</p>

                        <ArabicExplanationBlock title="الشرح بالعربية" text={entry.arabic_explanation} />

                        <div className="space-y-1.5">
                          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Example
                          </p>
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-slate-800 dark:text-slate-100 italic">
                              “{entry.example_en}”
                            </p>
                            <button
                              type="button"
                              onClick={() => speakEnglishText(entry.example_en, audioSpeed)}
                              aria-label={`Play example for ${entry.target_phrase_en}`}
                              className="w-7 h-7 rounded-lg flex items-center justify-center text-[#3B82F6] hover:bg-[#3B82F6]/10 shrink-0"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {entry.examples?.slice(0, 2).map((ex) => (
                            <div key={ex.en} className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5 pl-2 border-l-2 border-[#3B82F6]/30">
                              <p>{ex.en}</p>
                              <p><BilingualText text={ex.ar} forceArabic /></p>
                            </div>
                          ))}
                        </div>

                        {entry.synonyms && entry.synonyms.length > 0 && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-500">Synonyms:</span>{' '}
                            {entry.synonyms.join(', ')}
                          </p>
                        )}
                        {entry.collocations && entry.collocations.length > 0 && (
                          <p className="text-xs text-slate-600 dark:text-slate-300">
                            <span className="font-semibold text-slate-500">Collocations:</span>{' '}
                            {entry.collocations.join(' · ')}
                          </p>
                        )}

                        <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3 text-xs space-y-1">
                          <p className="text-amber-800 dark:text-amber-300 font-medium">
                            Avoid: {entry.common_mistake_en}
                          </p>
                          <p className="text-slate-700 dark:text-slate-200">
                            <BilingualText text={entry.arabic_tip} forceArabic />
                          </p>
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => deleteVocabularyEntry(entry.id)}
                            className="inline-flex items-center gap-1 text-xs text-rose-500 hover:text-rose-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* FLASHCARDS & SM-2 SRS TAB */}
      {tab === 'flashcards' && activeCard && (
        <div className="max-w-xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{dueQueue.length > 0 ? 'Due for spaced repetition review' : 'Extra practice deck'}</span>
            <span className="tabular-nums">
              Card {(cardIndex % reviewList.length) + 1} of {reviewList.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="w-full min-h-[260px] rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200 dark:border-slate-800 p-8 flex flex-col items-center justify-center text-center gap-4 hover:border-[#3B82F6]/50 transition-colors"
          >
            <span className="text-xs font-medium text-[#3B82F6] dark:text-[#93C5FD]">
              {activeCard.cefrLevel} <span aria-hidden="true">·</span> {activeCard.partOfSpeech ?? activeCard.category}
            </span>

            {!flipped ? (
              <>
                <p className="font-display text-3xl font-semibold text-[#0B1220] dark:text-white">
                  {activeCard.target_phrase_en}
                </p>
                {activeCard.ipa && (
                  <p className="font-mono text-xs text-slate-400">{activeCard.ipa}</p>
                )}
                <p className="text-xs text-slate-400 mt-4">Tap card to reveal meaning & Arabic explanation</p>
              </>
            ) : (
              <div className="space-y-3 max-w-md">
                <p className="font-display text-lg font-semibold text-slate-500 dark:text-slate-400">
                  {activeCard.target_phrase_en}
                </p>
                <p className="text-xl font-semibold text-[#0B1220] dark:text-white" dir="rtl" lang="ar">
                  <BilingualText text={getShortArabicGloss(activeCard)} forceArabic />
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{activeCard.definition_en}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 italic">“{activeCard.example_en}”</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 pt-1 leading-relaxed" dir="rtl" lang="ar">
                  <BilingualText text={activeCard.arabic_explanation} forceArabic />
                </p>
              </div>
            )}
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => speakEnglishText(activeCard.target_phrase_en, audioSpeed)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#3B82F6]"
            >
              <Volume2 className="w-4 h-4" />
              Pronounce word
            </button>
          </div>

          {flipped && (
            <div className="grid grid-cols-4 gap-2">
              {(
                [
                  { id: 'again', label: 'Again', sub: '10m', cls: 'border-rose-500/30 text-rose-600 dark:text-rose-400' },
                  { id: 'hard', label: 'Hard', sub: 'Soon', cls: 'border-amber-500/30 text-amber-600 dark:text-amber-400' },
                  { id: 'good', label: 'Good', sub: 'Next', cls: 'border-[#3B82F6]/30 text-[#1D4ED8] dark:text-[#93C5FD]' },
                  { id: 'easy', label: 'Easy', sub: 'Later', cls: 'border-emerald-500/30 text-emerald-600 dark:text-emerald-400' },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleRateCard(btn.id)}
                  className={`h-14 rounded-xl bg-white dark:bg-[#0E1628] border ${btn.cls} flex flex-col items-center justify-center hover:opacity-85 transition-opacity`}
                >
                  <span className="text-xs font-semibold">{btn.label}</span>
                  <span className="text-[10px] opacity-75">{btn.sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QUIZ TAB */}
      {tab === 'quiz' && (
        <div className="max-w-2xl rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-6">
          <ExerciseEngine questions={quizQuestions} submitLabel="Check meaning" />
        </div>
      )}

      {/* ADD ENTRY MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#040814]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Add vocabulary entry JSON"
            className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                Add Vocabulary (JSON)
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              All 7 required fields are validated locally before saving.
            </p>

            <textarea
              dir="ltr"
              rows={13}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] p-3 font-mono text-[12px] text-[#0B1220] dark:text-slate-100 focus:outline-none focus:border-[#3B82F6]"
            />

            {jsonErrors.length > 0 && (
              <ul className="rounded-lg bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-200 space-y-1">
                {jsonErrors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddJson}
                className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium"
              >
                Validate & save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
