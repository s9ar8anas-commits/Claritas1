import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2 } from 'lucide-react';
import { getBundledAudioSrc, stopSpeaking } from '../../utils/vocabularyHelpers';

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
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [speed, setSpeed] = useState(initialSpeed);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [actualDuration, setActualDuration] = useState(durationSec);

  const resolvedSrc = audioSrc ?? getBundledAudioSrc(fallbackText);
  const hasBundledAudio = Boolean(resolvedSrc);

  useEffect(() => {
    setSpeed(initialSpeed);
    if (audioRef.current) audioRef.current.playbackRate = initialSpeed;
  }, [initialSpeed]);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setActualDuration(durationSec);
    return () => {
      stopSpeaking();
      audioRef.current?.pause();
    };
  }, [resolvedSrc, fallbackText, durationSec]);

  const togglePlay = () => {
    if (!audioRef.current || !resolvedSrc) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      stopSpeaking();
      audioRef.current.playbackRate = speed;
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleRestart = () => {
    if (!audioRef.current || !resolvedSrc) return;
    audioRef.current.currentTime = 0;
    setCurrentTime(0);
    audioRef.current.playbackRate = speed;
    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  };

  const handleScrub = (nextTime: number) => {
    setCurrentTime(nextTime);
    if (audioRef.current) audioRef.current.currentTime = nextTime;
  };

  const handleSpeed = (next: number) => {
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
    onSpeedChange?.(next);
  };

  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-[#0A1020] border border-slate-200/80 dark:border-slate-800 p-3.5 space-y-2.5">
      {resolvedSrc && (
        <audio
          ref={audioRef}
          src={resolvedSrc}
          preload="metadata"
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setActualDuration(d);
          }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          disabled={!hasBundledAudio}
          aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
          className="w-9 h-9 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-colors"
        >
          {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
        </button>

        <button
          type="button"
          onClick={handleRestart}
          disabled={!hasBundledAudio}
          aria-label="Replay audio"
          className="w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 disabled:opacity-40 flex items-center justify-center shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>

        <div className="flex-1 min-w-[140px] flex items-center gap-2">
          <span className="text-[11px] font-mono tabular-nums text-slate-500 w-8">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            aria-label="Audio playback position"
            min={0}
            max={Math.max(1, actualDuration)}
            step={0.1}
            value={currentTime}
            onChange={(e) => handleScrub(Number(e.target.value))}
            className="flex-1 accent-[#3B82F6] h-1.5 cursor-pointer"
          />
          <span className="text-[11px] font-mono tabular-nums text-slate-500 w-8 text-right">
            {formatTime(actualDuration)}
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800 p-0.5">
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => handleSpeed(s)}
              className={`px-2 py-1 rounded text-[11px] font-medium tabular-nums transition-colors ${
                speed === s
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Volume2 className="w-3.5 h-3.5" />
          {hasBundledAudio ? 'Bundled offline audio (MP3)' : 'Audio clip unavailable'}
        </span>
        {!hasBundledAudio && <span>Run npm run generate:audio to bundle clip.</span>}
      </div>
    </div>
  );
}
