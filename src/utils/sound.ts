/**
 * Synthesizes gentle offline UI feedback chimes via the Web Audio API.
 * Requires zero external MP3 assets and fails silently when audio is unavailable.
 */
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  try {
    return new Ctx();
  } catch {
    return null;
  }
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startOffsetSec: number,
  durationSec: number,
  volume = 0.08,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffsetSec);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffsetSec);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + startOffsetSec + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffsetSec + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffsetSec);
  osc.stop(ctx.currentTime + startOffsetSec + durationSec + 0.02);
}

export function playSuccessChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.14, 0.08, 'triangle'); // C5
  playTone(ctx, 659.25, 0.075, 0.18, 0.08, 'triangle'); // E5
}

export function playErrorChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 220, 0, 0.13, 0.06, 'sine'); // A3
  playTone(ctx, 185, 0.09, 0.18, 0.06, 'sine'); // F#3
}

export function playCelebrationChime(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.13, 0.07, 'triangle');
  playTone(ctx, 659.25, 0.08, 0.13, 0.07, 'triangle');
  playTone(ctx, 783.99, 0.16, 0.14, 0.07, 'triangle');
  playTone(ctx, 1046.5, 0.25, 0.32, 0.08, 'triangle');
}
