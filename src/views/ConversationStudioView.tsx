import { useState } from 'react';
import { CheckCircle2, Languages, MessageSquare, RotateCcw, Volume2, XCircle } from 'lucide-react';
import { CONVERSATION_SCENARIOS } from '../data/skillsData';
import { useClaritasStore } from '../store/useClaritasStore';
import { BilingualText } from '../components/bilingual/BilingualText';
import { ClaritasMascot } from '../components/ui/ClaritasMascot';
import { speakEnglishText } from '../utils/vocabularyHelpers';
import { playErrorChime, playSuccessChime } from '../utils/sound';

export function ConversationStudioView() {
  const completedIds = useClaritasStore((s) => s.snapshot.conversationCompletedIds);
  const showArabicDefault = useClaritasStore((s) => s.snapshot.settings.showArabicByDefault);
  const audioSpeed = useClaritasStore((s) => s.snapshot.settings.audioSpeed);
  const soundEnabled = useClaritasStore((s) => s.snapshot.settings.soundEnabled);
  const completeSkillItem = useClaritasStore((s) => s.completeSkillItem);

  const [selectedId, setSelectedId] = useState(CONVERSATION_SCENARIOS[0].id);
  const [showArabic, setShowArabic] = useState(showArabicDefault);
  const [visibleTurns, setVisibleTurns] = useState(1);
  const [chosenIndex, setChosenIndex] = useState<number | null>(null);

  const scenario =
    CONVERSATION_SCENARIOS.find((s) => s.id === selectedId) ?? CONVERSATION_SCENARIOS[0];
  const isCompleted = completedIds.includes(scenario.id);
  const chosenOption = chosenIndex !== null ? scenario.roleplayChoices[chosenIndex] : null;
  const allTurnsShown = visibleTurns >= scenario.dialogue.length;

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setVisibleTurns(1);
    setChosenIndex(null);
  };

  const handleNextTurn = () => {
    const nextCount = Math.min(scenario.dialogue.length, visibleTurns + 1);
    setVisibleTurns(nextCount);
    const line = scenario.dialogue[nextCount - 1];
    if (line) {
      speakEnglishText(line.en, audioSpeed);
    }
  };

  const handleChoice = (idx: number) => {
    setChosenIndex(idx);
    const opt = scenario.roleplayChoices[idx];
    if (opt.isNatural) {
      playSuccessChime(soundEnabled);
      completeSkillItem('conversation', scenario.id, scenario.title, 4);
    } else {
      playErrorChime(soundEnabled);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Conversation Studio
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {completedIds.length}/{CONVERSATION_SCENARIOS.length} guided offline dialogues completed (no live AI required)
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {CONVERSATION_SCENARIOS.map((item) => {
            const active = item.id === scenario.id;
            const done = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectScenario(item.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-white dark:bg-[#121D36] border-[#3B82F6]/60'
                    : 'bg-white dark:bg-[#0E1628] border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <MessageSquare className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span className="font-semibold">{item.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>Guided turn-by-turn</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.context}</p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                  {scenario.level} · {scenario.context} · +20 XP
                </p>
                <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white mt-0.5">
                  {scenario.title}
                </h2>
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
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/10 shrink-0"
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
      </div>
    </div>
  );
}
