import { useState } from 'react';
import { CheckCircle2, Headphones, Languages } from 'lucide-react';
import { LISTENING_TRACKS } from '../data/skillsData';
import { useClaritasStore } from '../store/useClaritasStore';
import { AudioPlaybackBar } from '../components/ui/AudioPlaybackBar';
import { BilingualText } from '../components/bilingual/BilingualText';
import { ExerciseEngine } from '../components/exercises/ExerciseEngine';

export function ListeningView() {
  const completedIds = useClaritasStore((s) => s.snapshot.listeningCompletedIds);
  const showArabicDefault = useClaritasStore((s) => s.snapshot.settings.showArabicByDefault);
  const audioSpeed = useClaritasStore((s) => s.snapshot.settings.audioSpeed);
  const updateSettings = useClaritasStore((s) => s.updateSettings);
  const completeSkillItem = useClaritasStore((s) => s.completeSkillItem);

  const [selectedId, setSelectedId] = useState(LISTENING_TRACKS[0].id);
  const [showTranscript, setShowTranscript] = useState(true);
  const [showArabic, setShowArabic] = useState(showArabicDefault);

  const track = LISTENING_TRACKS.find((t) => t.id === selectedId) ?? LISTENING_TRACKS[0];
  const fullScript = track.lines.map((l) => `${l.speaker}: ${l.en}`).join('. ');
  const isCompleted = completedIds.includes(track.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Listening
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {completedIds.length}/{LISTENING_TRACKS.length} dialogues completed
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Track list */}
        <div className="lg:col-span-4 space-y-2.5">
          {LISTENING_TRACKS.map((item) => {
            const active = item.id === track.id;
            const done = completedIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-colors flex items-start justify-between gap-3 ${
                  active
                    ? 'bg-white dark:bg-[#121D36] border-[#3B82F6]/60'
                    : 'bg-white dark:bg-[#0E1628] border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Headphones className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span className="font-semibold">{item.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.context}</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{item.title}</p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Active Player & Quiz */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                  {track.level} · {track.context}
                </p>
                <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white mt-0.5">
                  {track.title}
                </h2>
              </div>
              {isCompleted && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  Completed
                </span>
              )}
            </div>

            <AudioPlaybackBar
              audioSrc={track.audioSrc}
              fallbackText={fullScript}
              durationSec={track.durationSec}
              initialSpeed={audioSpeed}
              onSpeedChange={(s) => updateSettings({ audioSpeed: s })}
            />

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTranscript((v) => !v)}
                className="h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
              >
                {showTranscript ? 'Hide transcript' : 'Show transcript'}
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

            {showTranscript && (
              <div className="space-y-3 pt-1">
                {track.lines.map((line, i) => (
                  <div
                    key={i}
                    className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/70 dark:border-slate-800/80 p-3.5 space-y-1"
                  >
                    <p className="text-[11px] font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                      {line.speaker}
                    </p>
                    <p className="text-sm text-[#0B1220] dark:text-slate-100">{line.en}</p>
                    {showArabic && (
                      <p
                        dir="rtl"
                        lang="ar"
                        className="text-xs text-slate-600 dark:text-slate-300 text-right leading-relaxed"
                      >
                        <BilingualText text={line.ar} forceArabic />
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-white mb-3">
                Comprehension check
              </h3>
              <ExerciseEngine
                key={track.id}
                questions={track.questions}
                onComplete={() => completeSkillItem('listening', track.id, track.title, 4)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
