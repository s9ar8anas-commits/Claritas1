import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { speakEnglishText, stopSpeaking } from '../../utils/vocabularyHelpers';

interface AudioPlaybackBarProps {
  audioSrc?: string;
  fallbackText: string;
  durationSec: number;
  initialSpeed?: number;
  onSpeedChange?: (speed: number) => void;
}

const SPEEDS = [0.75, 1, 1.25] as const;

export function AudioPlaybackBar({
  audioSrc,
  fallbackText,
  durationSec,
  initialSpeed = 1,
  onSpeedChange,
}: AudioPlaybackBarProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(initialSpeed);
  const [volume, setVolume] = useState<number>(0.9);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setSpeed(initialSpeed);
  }, [initialSpeed]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = volume;
    }
  }, [speed, volume]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      stopSpeaking();
    };
  }, [fallbackText, audioSrc]);

  const stopAll = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopSpeaking();
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    setSpeechNotice(null);
    if (isPlaying) {
      stopAll();
      return;
    }

    if (audioSrc && audioRef.current) {
      audioRef.current.playbackRate = speed;
      audioRef.current.volume = volume;
      audioRef.current.play().then(
        () => setIsPlaying(true),
        () => setSpeechNotice('Could not load local audio file.'),
      );
      return;
    }

    const started = speakEnglishText(fallbackText, speed, () => {
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setIsPlaying(false);
      setElapsedSec(durationSec);
    });

    if (!started) {
      setSpeechNotice('Audio playback is unavailable in this browser.');
      return;
    }

    setElapsedSec(0);
    setIsPlaying(true);
    const tickMs = 250;
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + (tickMs / 1000) * speed;
        return next >= durationSec ? durationSec : next;
      });
    }, tickMs);
  };

  const handleReplay = () => {
    stopAll();
    setElapsedSec(0);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
    window.setTimeout(() => handleTogglePlay(), 40);
  };

  const handleSpeedSelect = (nextSpeed: number) => {
    setSpeed(nextSpeed);
    onSpeedChange?.(nextSpeed);
  };

  const progressPct = durationSec > 0 ? Math.min(100, Math.round((elapsedSec / durationSec) * 100)) : 0;

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800/80 p-4 space-y-3">
      {audioSrc && (
        <audio
          ref={audioRef}
          src={audioSrc}
          onTimeUpdate={(e) => setElapsedSec(e.currentTarget.currentTime)}
          onEnded={() => setIsPlaying(false)}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
            className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay audio"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#0E1628] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700/70 bg-white dark:bg-[#0E1628] p-0.5">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSpeedSelect(s)}
                className={`px-2 py-1 text-xs font-medium rounded-md tabular-nums transition-colors ${
                  speed === s
                    ? 'bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#93C5FD]'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          {audioSrc && (
            <label className="hidden sm:flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Volume2 className="w-4 h-4" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Audio volume"
                className="w-16 accent-[#3B82F6]"
              />
            </label>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span className="tabular-nums">
            {Math.floor(elapsedSec)}s / {durationSec}s
          </span>
          <span>
            {audioSrc ? 'Local audio file' : 'Browser speech preview (no local MP3 bundled)'}
          </span>
        </div>
      </div>

      {speechNotice && (
        <p className="text-xs text-amber-700 dark:text-amber-300" role="status">
          {speechNotice}
        </p>
      )}
    </div>
  );
}
