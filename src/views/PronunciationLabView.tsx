import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { PRONUNCIATION_SOUNDS, PronunciationSoundItem } from '../data/skillsData';
import { useClaritasStore } from '../store/useClaritasStore';
import { speakEnglishText } from '../utils/vocabularyHelpers';
import { ArabicExplanationBlock } from '../components/bilingual/ArabicExplanationBlock';

type SoundFilter = 'all' | PronunciationSoundItem['category'];

const FILTERS: { id: SoundFilter; label: string }[] = [
  { id: 'all', label: 'All sounds' },
  { id: 'vowel', label: 'Vowels' },
  { id: 'consonant', label: 'Consonants' },
  { id: 'minimal_pair', label: 'Minimal pairs' },
  { id: 'stress', label: 'Word stress' },
];

export function PronunciationLabView() {
  const audioSpeed = useClaritasStore((s) => s.snapshot.settings.audioSpeed);
  const [filter, setFilter] = useState<SoundFilter>('all');
  const [speechStatus, setSpeechStatus] = useState<string | null>(null);

  const items =
    filter === 'all'
      ? PRONUNCIATION_SOUNDS
      : PRONUNCIATION_SOUNDS.filter((item) => item.category === filter);

  const handleSpeak = (text: string) => {
    const clean = text.replace(/\(.*?\)/g, '').replace(/\//g, ', ').replace(/ˈ/g, '');
    const ok = speakEnglishText(clean, audioSpeed);
    if (!ok) {
      setSpeechStatus('Bundled audio clip is unavailable for this item.');
    } else {
      setSpeechStatus(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Pronunciation Lab
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          IPA targets, minimal pairs, and Arabic articulation coaching · bundled offline MP3 audio
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === f.id
                ? 'bg-[#3B82F6] text-white'
                : 'bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {speechStatus && (
        <p className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          {speechStatus}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-sm font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                  {item.symbol}
                </p>
                <h2 className="font-display text-lg font-semibold text-[#0B1220] dark:text-white mt-0.5">
                  {item.title}
                </h2>
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 capitalize">
                {item.category.replace('_', ' ')}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {item.examples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => handleSpeak(ex)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-[#0B1220] dark:text-slate-100 hover:border-[#3B82F6]/50 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#3B82F6]" />
                  {ex}
                </button>
              ))}
            </div>

            <ArabicExplanationBlock title="إرشاد النطق" text={item.arabicCoaching} />
          </article>
        ))}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        Audio examples play from bundled local MP3 files and work fully offline on desktop and mobile. Microphone pronunciation scoring is not bundled in this offline build.
      </p>
    </div>
  );
}
