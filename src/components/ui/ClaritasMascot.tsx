export type MascotMood = 'idle' | 'happy' | 'cheer' | 'oops' | 'thinking';

interface ClaritasMascotProps {
  mood?: MascotMood;
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'w-9 h-9',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

/**
 * Noor — Claritas's friendly geometric owl-lantern companion offering warm,
 * encouraging micro-copy without cluttering study surfaces.
 */
export function ClaritasMascot({ mood = 'idle', message, size = 'md' }: ClaritasMascotProps) {
  const isHappy = mood === 'happy' || mood === 'cheer';
  const isOops = mood === 'oops';

  return (
    <div className="flex items-center gap-3">
      <div
        className={`${SIZE_MAP[size]} shrink-0 rounded-2xl flex items-center justify-center bg-gradient-to-br from-[#3B82F6]/15 to-[#8B5CF6]/20 border border-[#3B82F6]/25 ${
          isHappy ? 'animate-claritas-pop' : ''
        }`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 48 48" className="w-[82%] h-[82%]" fill="none">
          {/* Outer ears */}
          <path d="M12 16L17 8L22 14" fill="#6366F1" />
          <path d="M36 16L31 8L26 14" fill="#3B82F6" />
          {/* Body */}
          <rect x="10" y="13" width="28" height="27" rx="12" fill="url(#noorBody)" />
          {/* Belly glow */}
          <ellipse cx="24" cy="31" rx="9" ry="7" fill="#E0E7FF" fillOpacity="0.92" />
          {/* Eyes */}
          {isHappy ? (
            <>
              <path
                d="M15.5 22C16.8 19.5 19.7 19.5 21 22"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M27 22C28.3 19.5 31.2 19.5 32.5 22"
                stroke="#0F172A"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </>
          ) : isOops ? (
            <>
              <circle cx="18.2" cy="21.5" r="3.4" fill="white" />
              <circle cx="29.8" cy="21.5" r="3.4" fill="white" />
              <circle cx="18.2" cy="22" r="1.4" fill="#0F172A" />
              <circle cx="29.8" cy="22" r="1.4" fill="#0F172A" />
            </>
          ) : (
            <>
              <circle cx="18.2" cy="21.5" r="3.6" fill="white" />
              <circle cx="29.8" cy="21.5" r="3.6" fill="white" />
              <circle cx="18.6" cy="21.5" r="1.7" fill="#0F172A" />
              <circle cx="30.2" cy="21.5" r="1.7" fill="#0F172A" />
              <circle cx="19.3" cy="20.8" r="0.6" fill="white" />
              <circle cx="30.9" cy="20.8" r="0.6" fill="white" />
            </>
          )}
          {/* Beak */}
          <path d="M21.8 24.5L24 27.6L26.2 24.5H21.8Z" fill="#F59E0B" />
          {/* Spark for cheer */}
          {mood === 'cheer' && (
            <path d="M40 7L41 10L44 11L41 12L40 15L39 12L36 11L39 10L40 7Z" fill="#FBBF24" />
          )}
          <defs>
            <linearGradient id="noorBody" x1="10" y1="13" x2="38" y2="40" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3B82F6" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      {message && (
        <p className="text-xs sm:text-[13px] font-medium text-slate-700 dark:text-slate-200 leading-snug">
          {message}
        </p>
      )}
    </div>
  );
}
