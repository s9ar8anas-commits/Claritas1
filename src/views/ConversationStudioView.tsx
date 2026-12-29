import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Languages,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { CONVERSATION_SCENARIOS } from '../data/skillsData';
import { CefrLevel } from '../types/claritas';
import { useClaritasStore } from '../store/useClaritasStore';
import { speakEnglishText } from '../utils/vocabularyHelpers';
import { BilingualText } from '../components/bilingual/BilingualText';
import { ClaritasMascot } from '../components/ui/ClaritasMascot';
import { LessonIllustration } from '../components/ui/LessonIllustration';

const LEVELS: readonly ('ALL' | CefrLevel)[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function ConversationStudioView() {
  const showArabicByDefault = useClaritasStore((s) => s.snapshot.settings.showArabicByDefault);
  const audioSpeed = useClaritasStore((s) => s.snapshot.settings.audioSpeed);
  const completeSkillItem = useClaritasStore((s) => s.completeSkillItem);
  const conversationCompletedIds = useClaritasStore((s) => s.snapshot.conversationCompletedIds);

  const [levelFilter, setLevelFilter] = useState<'ALL' | CefrLevel>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showArabic, setShowArabic] = useState(showArabicByDefault);
  const [visibleTurns, setVisibleTurns] = useState(1);
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);

  const filtered = CONVERSATION_SCENARIOS.filter((s) =>
    levelFilter === 'ALL' ? true : s.level === levelFilter,
  );
  const scenario = selectedId
    ? CONVERSATION_SCENARIOS.find((s) => s.id === selectedId) ?? null
    : null;

  const openScenario = (id: string) => {
    setSelectedId(id);
    setVisibleTurns(1);
    setChosenIndex(null);
  };

  if (scenario) {
    const allTurnsShown = visibleTurns >= scenario.dialogue.length;
    const chosenOption = chosenIndex !== null ? scenario.roleplayChoices[chosenIndex] : null;
    const isCompleted = conversationCompletedIds.includes(scenario.id);

    const handleNextTurn = () => {
      const next = Math.min(scenario.dialogue.length, visibleTurns + 1);
      setVisibleTurns(next);
      const line = scenario.dialogue[next - 1];
      if (line) {
        speakEnglishText(line.en, audioSpeed);
      }
    };

    const handleChoice = (idx: number) => {
      setChosenIndex(idx);
      const choice = scenario.roleplayChoices[idx];
      if (choice?.isNatural) {
        completeSkillItem('conversation', scenario.id, scenario.title, 4);
      }
    };

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0B1220] dark:hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All conversation scenarios
        </button>

        <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                {scenario.level} · {scenario.context} · +20 XP
              </p>
              <h1 className="font-display text-2xl font-semibold text-[#0B1220] dark:text-white mt-0.5">
                {scenario.title}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setVisibleTurns(1);
                  setChosenIndex(null);
                }}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart
              </button>
              <button
                type="button"
                onClick={() => setShowArabic((v) => !v)}
                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                <Languages className="w-3.5 h-3.5" />
                {showArabic ? 'Hide Arabic' : 'Show Arabic'}
              </button>
            </div>
          </div>

          {/* Interactive Turn-by-Turn Chat */}
          <div className="space-y-3">
            {scenario.dialogue.slice(0, visibleTurns).map((turn, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-4 flex items-start justify-between gap-3 animate-claritas-pop ${
                  idx % 2 === 1
                    ? 'bg-[#3B82F6]/10 border-[#3B82F6]/25 sm:ml-8'
                    : 'bg-slate-50 dark:bg-[#0A1020] border-slate-200/70 dark:border-slate-800/80 sm:mr-8'
                }`}
              >
                <div className="space-y-1 flex-1">
                  <p className="text-[11px] font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                    {turn.speaker}
                  </p>
                  <p className="text-sm text-[#0B1220] dark:text-slate-100">{turn.en}</p>
                  {showArabic && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-xs text-slate-600 dark:text-slate-300 text-right leading-relaxed"
                    >
                      <BilingualText text={turn.ar} forceArabic />
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglishText(turn.en, audioSpeed)}
                  aria-label={`Play line by ${turn.speaker}`}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10 shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {!allTurnsShown && (
              <button
                type="button"
                onClick={handleNextTurn}
                className="h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-medium transition-colors"
              >
                Next turn ({visibleTurns}/{scenario.dialogue.length})
              </button>
            )}
          </div>

          {/* Useful expressions */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Useful expressions
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {scenario.usefulExpressions.map((expr) => (
                <div
                  key={expr.en}
                  className="rounded-lg border border-slate-200/80 dark:border-slate-800 px-3.5 py-2.5 space-y-0.5"
                >
                  <p className="text-xs font-semibold text-[#0B1220] dark:text-white">{expr.en}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 text-right" dir="rtl" lang="ar">
                    <BilingualText text={expr.ar} forceArabic />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Role-play reply step */}
          {allTurnsShown && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-3 animate-claritas-pop">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Your turn — choose the most natural reply
                </p>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-[#0B1220] dark:text-white">
                {scenario.roleplayPromptEn}
              </p>
              <div className="grid gap-2">
                {scenario.roleplayChoices.map((choice, idx) => {
                  const selected = chosenIndex === idx;
                  return (
                    <button
                      key={choice.textEn}
                      type="button"
                      onClick={() => handleChoice(idx)}
                      className={`text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors ${
                        selected
                          ? choice.isNatural
                            ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100'
                            : 'border-rose-500/50 bg-rose-500/10 text-rose-900 dark:text-rose-100'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1020] text-slate-700 dark:text-slate-200 hover:border-[#3B82F6]/50'
                      }`}
                    >
                      {choice.textEn}
                    </button>
                  );
                })}
              </div>

              {chosenOption && (
                <div
                  className={`rounded-xl p-4 border space-y-2 ${
                    chosenOption.isNatural
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-800 dark:text-emerald-200 animate-claritas-pop'
                      : 'bg-rose-500/10 border-rose-500/25 text-rose-800 dark:text-rose-200 animate-claritas-shake'
                  }`}
                >
                  <ClaritasMascot
                    mood={chosenOption.isNatural ? 'cheer' : 'oops'}
                    message={
                      chosenOption.isNatural
                        ? 'Natural phrasing! +20 XP earned.'
                        : 'Close — check the Arabic coaching note below.'
                    }
                    size="sm"
                  />
                  <div className="flex items-start justify-end gap-2 text-xs text-right" dir="rtl" lang="ar">
                    <BilingualText text={chosenOption.feedbackAr} forceArabic />
                    {chosenOption.isNatural ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const completedInView = filtered.filter((s) => conversationCompletedIds.includes(s.id)).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Conversation Studio
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {completedInView}/{filtered.length} {levelFilter !== 'ALL' ? `${levelFilter} ` : ''}guided offline dialogues completed (no live AI required)
        </p>
      </div>

      {/* Level Filter */}
      <div className="flex flex-wrap gap-1.5">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setLevelFilter(lvl)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              levelFilter === lvl
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Full-width illustrated scenario cards */}
      <div className="space-y-4">
        {filtered.map((item) => {
          const done = conversationCompletedIds.includes(item.id);
          return (
            <article
              key={item.id}
              className="w-full rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 hover:border-[#3B82F6]/45 transition-colors"
            >
              <LessonIllustration
                level={item.level}
                variant="dialogue"
                label={`${item.level} · ${item.dialogue.length} turns`}
              />

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                    {item.level}
                  </span>
                  <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">·</span>
                  <span className="text-slate-500 dark:text-slate-400">Guided turn-by-turn</span>
                  {done && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  )}
                </div>
                <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white">
                  {item.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300">{item.context}</p>
              </div>

              <div className="sm:shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800/80 flex sm:flex-col items-center sm:items-end justify-between">
                <button
                  type="button"
                  onClick={() => openScenario(item.id)}
                  className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  {done ? 'Practice again' : 'Start dialogue'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
