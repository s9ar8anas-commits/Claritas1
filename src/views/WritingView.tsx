import { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, PenTool, XCircle } from 'lucide-react';
import { WRITING_TASKS } from '../data/skillsData';
import { useClaritasStore } from '../store/useClaritasStore';
import { evaluateWritingDraft } from '../utils/writingFeedback';
import { ArabicExplanationBlock } from '../components/bilingual/ArabicExplanationBlock';
import { BilingualText } from '../components/bilingual/BilingualText';

export function WritingView() {
  const completedIds = useClaritasStore((s) => s.snapshot.writingCompletedIds);
  const completeSkillItem = useClaritasStore((s) => s.completeSkillItem);

  const [selectedId, setSelectedId] = useState(WRITING_TASKS[0].id);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [checkedId, setCheckedId] = useState<string | null>(null);
  const [showModel, setShowModel] = useState(false);

  const task = WRITING_TASKS.find((t) => t.id === selectedId) ?? WRITING_TASKS[0];
  const draft = drafts[task.id] ?? '';
  const isCompleted = completedIds.includes(task.id);

  const report = useMemo(
    () =>
      evaluateWritingDraft(draft, {
        minWords: task.minWords,
        targetKeywords: task.targetKeywords,
      }),
    [draft, task],
  );

  const handleCheck = () => {
    setCheckedId(task.id);
    if (report.wordCount >= task.minWords) {
      completeSkillItem('writing', task.id, task.title, 6);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Writing
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {completedIds.length}/{WRITING_TASKS.length} tasks completed · offline rule-based feedback
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {WRITING_TASKS.map((item) => {
            const active = item.id === task.id;
            const done = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedId(item.id);
                  setShowModel(false);
                }}
                className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-white dark:bg-[#121D36] border-[#3B82F6]/60'
                    : 'bg-white dark:bg-[#0E1628] border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <PenTool className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span className="font-semibold">{item.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{item.title}</p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                  {task.level} · {task.category}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white mt-0.5">
                  {task.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{task.promptEn}</p>
              </div>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                </span>
              )}
            </div>

            <ArabicExplanationBlock title="نصيحة للكتابة" text={task.arabicTip} />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>Suggested phrases: {task.targetKeywords.join(', ')}</span>
                <span className="tabular-nums">
                  {report.wordCount} / {task.minWords} min words
                </span>
              </div>
              <textarea
                rows={6}
                value={draft}
                onChange={(e) => setDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))}
                placeholder="Write your response here..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] p-4 text-sm text-[#0B1220] dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-[#3B82F6]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCheck}
                disabled={draft.trim().length === 0}
                className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-45 text-white text-sm font-medium transition-colors"
              >
                Check writing
              </button>
              <button
                type="button"
                onClick={() => setShowModel((v) => !v)}
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {showModel ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showModel ? 'Hide model answer' : 'Show model answer'}
              </button>
            </div>

            {showModel && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200 dark:border-slate-800 p-4 space-y-1">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Model answer
                </p>
                <p className="text-sm text-[#0B1220] dark:text-slate-100 leading-relaxed">
                  {task.modelAnswerEn}
                </p>
              </div>
            )}

            {checkedId === task.id && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A1020] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Checklist score (rule-based, offline)
                  </p>
                  <span className="text-sm font-semibold text-[#3B82F6] dark:text-[#93C5FD] tabular-nums">
                    {report.scorePercent}%
                  </span>
                </div>
                <div className="space-y-2">
                  {report.checks.map((item) => (
                    <div key={item.id} className="flex items-start gap-2.5 text-xs">
                      {item.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="font-medium text-[#0B1220] dark:text-slate-100">{item.label}</p>
                        {!item.passed && (
                          <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                            <BilingualText text={item.tipAr} forceArabic />
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
