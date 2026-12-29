import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { MistakeCategory, RecurringMistake } from '../types/claritas';
import { useClaritasStore } from '../store/useClaritasStore';
import { BilingualText } from '../components/bilingual/BilingualText';
import { normalizeText } from '../utils/exerciseEngine';

const CATEGORIES: readonly ('all' | MistakeCategory)[] = [
  'all',
  'grammar',
  'vocabulary',
  'listening',
  'reading',
  'writing',
  'expression',
  'pronunciation',
];

export function MyMistakesView() {
  const mistakes = useClaritasStore((s) => s.snapshot.mistakes);
  const logMistake = useClaritasStore((s) => s.logMistake);
  const updateMistake = useClaritasStore((s) => s.updateMistake);
  const toggleMistakeResolved = useClaritasStore((s) => s.toggleMistakeResolved);
  const deleteMistake = useClaritasStore((s) => s.deleteMistake);
  const openGrammarLesson = useClaritasStore((s) => s.openGrammarLesson);

  const [categoryFilter, setCategoryFilter] = useState<'all' | MistakeCategory>('all');
  const [showResolved, setShowResolved] = useState(true);
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [retryInput, setRetryInput] = useState('');
  const [retryResult, setRetryResult] = useState<Record<string, boolean>>({});

  // Inline edit draft for auto-captured or manual mistakes
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editIncorrect, setEditIncorrect] = useState('');
  const [editCorrected, setEditCorrected] = useState('');
  const [editArabic, setEditArabic] = useState('');

  // Manual modal
  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<MistakeCategory>('grammar');
  const [incorrectEn, setIncorrectEn] = useState('');
  const [correctedEn, setCorrectedEn] = useState('');
  const [arabicExplanation, setArabicExplanation] = useState('');

  const canSaveManual =
    incorrectEn.trim().length > 0 &&
    correctedEn.trim().length > 0 &&
    arabicExplanation.trim().length > 0;

  const filtered = useMemo(() => {
    return mistakes.filter((m) => {
      if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
      if (!showResolved && m.resolved) return false;
      return true;
    });
  }, [mistakes, categoryFilter, showResolved]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSaveManual) return;
    logMistake({ category, incorrectEn, correctedEn, arabicExplanation });
    setIncorrectEn('');
    setCorrectedEn('');
    setArabicExplanation('');
    setModalOpen(false);
  };

  const startEdit = (m: RecurringMistake) => {
    setEditingId(m.id);
    setEditIncorrect(m.incorrectEn);
    setEditCorrected(m.correctedEn);
    setEditArabic(m.arabicExplanation);
  };

  const handleSaveEdit = (id: string) => {
    if (!editIncorrect.trim() || !editCorrected.trim() || !editArabic.trim()) return;
    updateMistake(id, {
      incorrectEn: editIncorrect,
      correctedEn: editCorrected,
      arabicExplanation: editArabic,
    });
    setEditingId(null);
  };

  const handleCheckRetry = (m: RecurringMistake) => {
    const ok = normalizeText(retryInput) === normalizeText(m.correctedEn);
    setRetryResult((prev) => ({ ...prev, [m.id]: ok }));
    if (ok && !m.resolved) {
      toggleMistakeResolved(m.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
            My Mistakes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {filtered.filter((m) => !m.resolved).length} active in view · automatically drafted from wrong answers
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium"
        >
          <Plus className="w-4 h-4" />
          Log mistake
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#3B82F6] text-white'
                  : 'bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={showResolved}
            onChange={(e) => setShowResolved(e.target.checked)}
            className="rounded accent-[#3B82F6]"
          />
          Show resolved
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#0B1220] dark:text-white">No mistakes tracked here</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Wrong answers in Grammar, Vocabulary, Stories, Listening, or Reading appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => {
            const isEditing = editingId === m.id;
            return (
              <article
                key={m.id}
                className={`rounded-2xl bg-white dark:bg-[#0E1628] border p-5 space-y-3 ${
                  m.resolved
                    ? 'border-emerald-500/25 opacity-85'
                    : 'border-slate-200/80 dark:border-slate-800/80'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="capitalize font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                      {m.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">Repeated {m.occurrenceCount}×</span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(m.lastSeenAt).toLocaleDateString()}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {m.relatedLessonId && m.relatedLessonId.startsWith('gr_') && (
                      <button
                        type="button"
                        onClick={() => openGrammarLesson(m.relatedLessonId!)}
                        className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        Lesson
                        <ArrowUpRight className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => (isEditing ? setEditingId(null) : startEdit(m))}
                      aria-label="Edit mistake"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRetryingId(retryingId === m.id ? null : m.id);
                        setRetryInput('');
                      }}
                      className="inline-flex items-center gap-1 h-7 px-2 rounded-md border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-[#3B82F6] dark:text-[#93C5FD]"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Retry
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleMistakeResolved(m.id)}
                      aria-label={m.resolved ? 'Mark unresolved' : 'Mark resolved'}
                      className={`w-7 h-7 rounded-md flex items-center justify-center ${
                        m.resolved
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMistake(m.id)}
                      aria-label="Delete mistake"
                      className="w-7 h-7 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {m.promptEn && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">Prompt: {m.promptEn}</p>
                )}

                {isEditing ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        value={editIncorrect}
                        onChange={(e) => setEditIncorrect(e.target.value)}
                        aria-label="Edit incorrect answer"
                        className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                      />
                      <input
                        type="text"
                        value={editCorrected}
                        onChange={(e) => setEditCorrected(e.target.value)}
                        aria-label="Edit corrected answer"
                        className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                      />
                    </div>
                    <textarea
                      dir="rtl"
                      rows={2}
                      value={editArabic}
                      onChange={(e) => setEditArabic(e.target.value)}
                      aria-label="Edit Arabic explanation"
                      className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(m.id)}
                        className="h-8 px-3 rounded-lg bg-[#3B82F6] text-white text-xs font-medium"
                      >
                        Update
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="grid sm:grid-cols-2 gap-3 text-sm">
                      <div className="rounded-lg bg-rose-500/10 px-3.5 py-2.5 text-rose-800 dark:text-rose-200">
                        <p className="text-[10px] font-medium uppercase tracking-wide opacity-75">
                          Your answer
                        </p>
                        <p className="mt-0.5 line-through">{m.incorrectEn}</p>
                      </div>
                      <div className="rounded-lg bg-emerald-500/10 px-3.5 py-2.5 text-emerald-800 dark:text-emerald-200">
                        <p className="text-[10px] font-medium uppercase tracking-wide opacity-75">
                          Correct
                        </p>
                        <p className="mt-0.5 font-medium">{m.correctedEn}</p>
                      </div>
                    </div>

                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-[13px] text-slate-600 dark:text-slate-300 text-right leading-relaxed"
                    >
                      <BilingualText text={m.arabicExplanation} forceArabic />
                    </p>
                  </>
                )}

                {retryingId === m.id && (
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={retryInput}
                      onChange={(e) => setRetryInput(e.target.value)}
                      placeholder="Type the correct answer..."
                      className="flex-1 min-w-[200px] h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleCheckRetry(m)}
                      className="h-9 px-3.5 rounded-lg bg-[#3B82F6] text-white text-xs font-medium"
                    >
                      Check
                    </button>
                    {retryResult[m.id] !== undefined && (
                      <span
                        className={`text-xs font-medium ${
                          retryResult[m.id]
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-500'
                        }`}
                      >
                        {retryResult[m.id] ? 'Correct — marked resolved' : 'Try again'}
                      </span>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Manual Log Modal — button visually disabled until all 3 fields are valid */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-[#040814]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleManualSubmit}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                Log Mistake
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Category
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as MistakeCategory)}
                  className="mt-1 w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm capitalize"
                >
                  {CATEGORIES.filter((c) => c !== 'all').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Incorrect phrase
                <input
                  type="text"
                  value={incorrectEn}
                  onChange={(e) => setIncorrectEn(e.target.value)}
                  placeholder="e.g. He are my teacher"
                  className="mt-1 w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Corrected phrase
                <input
                  type="text"
                  value={correctedEn}
                  onChange={(e) => setCorrectedEn(e.target.value)}
                  placeholder="e.g. He is my teacher"
                  className="mt-1 w-full h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                />
              </label>

              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Arabic explanation
                <textarea
                  dir="rtl"
                  rows={3}
                  value={arabicExplanation}
                  onChange={(e) => setArabicExplanation(e.target.value)}
                  placeholder="اكتب شرحاً مبسطاً بالعربية..."
                  className="mt-1 w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 px-4 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!canSaveManual}
                className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 dark:disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-medium transition-colors"
              >
                Save mistake
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
