import { VocabularyEntry } from '../types/claritas';
import { VOCABULARY_SHORT_GLOSS } from '../data/phase1Seed';
import { AUDIO_MANIFEST } from '../data/audioManifest';

let activeAudio: HTMLAudioElement | null = null;

/**
 * Returns the concise Arabic meaning shown directly on compact Vocabulary cards.
 */
export function getShortArabicGloss(entry: VocabularyEntry): string {
  if (entry.arabicTranslation?.trim()) {
    return entry.arabicTranslation.trim();
  }
  const curated = VOCABULARY_SHORT_GLOSS[entry.target_phrase_en.toLowerCase()];
  if (curated) {
    return curated;
  }
  const firstClause = entry.arabic_explanation.split(/[،.:؛]/)[0]?.trim() ?? '';
  return firstClause.length > 0 && firstClause.length <= 42
    ? firstClause
    : entry.arabic_explanation.slice(0, 42);
}

/**
 * Returns the bundled local MP3 path for a spoken item, if present.
 */
export function getBundledAudioSrc(text: string): string | null {
  const key = text.trim();
  return AUDIO_MANIFEST[key] ?? null;
}

/**
 * Plays bundled local MP3 audio via HTMLAudioElement (100% offline, no browser TTS API).
 */
export function speakEnglishText(text: string, rate = 1.0, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') {
    onEnd?.();
    return false;
  }

  const src = getBundledAudioSrc(text);
  if (!src) {
    onEnd?.();
    return false;
  }

  try {
    stopSpeaking();
    const audio = new Audio(src);
    audio.playbackRate = Math.max(0.5, Math.min(2, rate));
    activeAudio = audio;

    audio.addEventListener('ended', () => {
      if (activeAudio === audio) activeAudio = null;
      onEnd?.();
    });
    audio.addEventListener('error', () => {
      if (activeAudio === audio) activeAudio = null;
      onEnd?.();
    });

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (activeAudio === audio) activeAudio = null;
        onEnd?.();
      });
    }
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (!activeAudio) return;
  try {
    activeAudio.pause();
    activeAudio.currentTime = 0;
  } catch {
    // Ignore pause failures
  }
  activeAudio = null;
}
