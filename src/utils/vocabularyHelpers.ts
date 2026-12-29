import { VocabularyEntry } from '../types/claritas';

/**
 * Returns a concise Arabic gloss shown on compact vocabulary cards.
 * Uses the entry's explicit arabicTranslation when present, otherwise extracts
 * the opening short phrase of the full Arabic explanation.
 */
export function getShortArabicGloss(
  entry: Pick<VocabularyEntry, 'target_phrase_en' | 'arabic_explanation' | 'arabicTranslation'>,
): string {
  if (entry.arabicTranslation && entry.arabicTranslation.trim().length > 0) {
    return entry.arabicTranslation.trim();
  }

  const cleaned = entry.arabic_explanation.trim().replace(/[。.]+$/u, '');
  const words = cleaned.split(/\s+/);
  if (words.length <= 5) {
    return cleaned;
  }
  return `${words.slice(0, 5).join(' ')}…`;
}

/**
 * Speaks an English phrase using the browser's native Web Speech API when available.
 * Returns true if speech playback was initiated, false if unsupported.
 */
export function speakEnglishText(text: string, rate = 0.96, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = Math.max(0.5, Math.min(1.5, rate));
    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore unsupported browser cancellation errors.
  }
}
