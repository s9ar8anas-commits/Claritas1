import { useState } from 'react';
import { BookMarked, CheckCircle2, Languages, Volume2 } from 'lucide-react';
import { BILINGUAL_STORIES, StorySceneKey } from '../data/storiesData';
import { useClaritasStore } from '../store/useClaritasStore';
import { BilingualText } from '../components/bilingual/BilingualText';
import { ExerciseEngine } from '../components/exercises/ExerciseEngine';
import { speakEnglishText } from '../utils/vocabularyHelpers';

function StoryIllustration({ scene }: { scene: StorySceneKey }) {
  return (
    <div className="w-full h-36 sm:h-40 rounded-xl bg-gradient-to-br from-[#0F1B35] via-[#172554] to-[#312E81] flex items-center justify-center overflow-hidden border border-white/10">
      <svg viewBox="0 0 280 120" className="w-full h-full max-w-[300px]" fill="none" aria-hidden="true">
        <circle cx="220" cy="30" r="18" fill="#FDE68A" fillOpacity="0.85" />
        <path d="M0 96 Q70 78 140 92 T280 86 L280 120 L0 120 Z" fill="#1E293B" />
        {scene === 'cafe' && (
          <>
            <rect x="78" y="64" width="38" height="30" rx="6" fill="#93C5FD" />
            <path d="M116 70 Q128 70 128 79 Q128 88 116 88" stroke="#93C5FD" strokeWidth="4" />
            <path d="M88 54 Q92 46 88 38" stroke="#E0E7FF" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M102 54 Q106 46 102 38" stroke="#E0E7FF" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="148" y="68" width="34" height="26" rx="5" fill="#C4B5FD" />
            <path d="M182 74 Q192 74 192 81 Q192 88 182 88" stroke="#C4B5FD" strokeWidth="4" />
          </>
        )}
        {scene === 'train' && (
          <>
            <rect x="50" y="54" width="124" height="38" rx="8" fill="#60A5FA" />
            <rect x="64" y="63" width="24" height="14" rx="3" fill="#E0F2FE" />
            <rect x="96" y="63" width="24" height="14" rx="3" fill="#E0F2FE" />
            <rect x="128" y="63" width="24" height="14" rx="3" fill="#E0F2FE" />
            <circle cx="76" cy="94" r="7" fill="#0F172A" />
            <circle cx="148" cy="94" r="7" fill="#0F172A" />
          </>
        )}
        {scene === 'notebook' && (
          <>
            <rect x="92" y="34" width="96" height="64" rx="8" fill="#3B82F6" />
            <rect x="104" y="42" width="76" height="48" rx="4" fill="#EFF6FF" />
            <path d="M114 54 H168 M114 64 H160 M114 74 H152" stroke="#6366F1" strokeWidth="3" strokeLinecap="round" />
          </>
        )}
        {scene === 'mountain' && (
          <>
            <path d="M40 98 L108 32 L176 98 Z" fill="#4F46E5" />
            <path d="M118 98 L178 44 L238 98 Z" fill="#3B82F6" />
            <path d="M90 50 L108 32 L126 50 L114 48 L108 54 L100 48 Z" fill="#E0E7FF" />
          </>
        )}
      </svg>
    </div>
  );
}

export function StoriesView() {
  const completedIds = useClaritasStore((s) => s.snapshot.storiesCompletedIds);
  const showArabicDefault = useClaritasStore((s) => s.snapshot.settings.showArabicByDefault);
  const audioSpeed = useClaritasStore((s) => s.snapshot.settings.audioSpeed);
  const completeSkillItem = useClaritasStore((s) => s.completeSkillItem);

  const [selectedId, setSelectedId] = useState(BILINGUAL_STORIES[0].id);
  const [showArabic, setShowArabic] = useState(showArabicDefault);

  const story = BILINGUAL_STORIES.find((s) => s.id === selectedId) ?? BILINGUAL_STORIES[0];
  const isCompleted = completedIds.includes(story.id);
  const fullStoryText = story.segments.map((s) => s.en).join(' ');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Stories
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
          {completedIds.length}/{BILINGUAL_STORIES.length} illustrated bilingual mini-stories completed
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2.5">
          {BILINGUAL_STORIES.map((item) => {
            const active = item.id === story.id;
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
                    <BookMarked className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span className="font-semibold">{item.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readMinutes} min</span>
                  </div>
                  <p className="text-sm font-semibold text-[#0B1220] dark:text-white">{item.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8">
          <article className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-7 space-y-6">
            <StoryIllustration scene={story.scene} />

            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#3B82F6] dark:text-[#93C5FD]">
                  {story.level} · Illustrated Story · +35 XP
                </p>
                <h2 className="font-display text-xl font-semibold text-[#0B1220] dark:text-white mt-0.5">
                  {story.title}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishText(fullStoryText, audioSpeed)}
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Listen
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

            <div className="space-y-4">
              {story.segments.map((seg, idx) => (
                <div key={idx} className="space-y-1.5">
                  <p className="text-[15.5px] leading-relaxed text-[#0B1220] dark:text-slate-100">
                    {seg.en}
                  </p>
                  {showArabic && (
                    <p
                      dir="rtl"
                      lang="ar"
                      className="text-sm leading-relaxed text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#0A1020] rounded-lg px-3.5 py-2 text-right"
                    >
                      <BilingualText text={seg.ar} forceArabic />
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800/80">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-sm font-semibold text-[#0B1220] dark:text-white">
                  Story comprehension
                </h3>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Completed
                  </span>
                )}
              </div>
              <ExerciseEngine
                key={story.id}
                questions={story.questions}
                onComplete={() => completeSkillItem('stories', story.id, story.title, story.readMinutes + 2)}
              />
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
