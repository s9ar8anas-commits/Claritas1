import { CefrLevel } from '../../types/claritas';

const LEVEL_PALETTE: Record<CefrLevel, { from: string; to: string; accent: string; soft: string }> = {
  A1: { from: '#3B82F6', to: '#60A5FA', accent: '#93C5FD', soft: 'rgba(59,130,246,0.12)' },
  A2: { from: '#0EA5E9', to: '#38BDF8', accent: '#7DD3FC', soft: 'rgba(14,165,233,0.12)' },
  B1: { from: '#6366F1', to: '#818CF8', accent: '#C7D2FE', soft: 'rgba(99,102,241,0.12)' },
  B2: { from: '#8B5CF6', to: '#A78BFA', accent: '#DDD6FE', soft: 'rgba(139,92,246,0.12)' },
  C1: { from: '#10B981', to: '#34D399', accent: '#A7F3D0', soft: 'rgba(16,185,129,0.12)' },
  C2: { from: '#F59E0B', to: '#FBBF24', accent: '#FDE68A', soft: 'rgba(245,158,11,0.12)' },
};

interface LessonIllustrationProps {
  level: CefrLevel;
  variant:
    | 'clock'
    | 'layers'
    | 'link'
    | 'branch'
    | 'sparkles'
    | 'target'
    | 'book'
    | 'shield'
    | 'vocab'
    | 'dialogue';
  label?: string;
  compact?: boolean;
}

/**
 * Crisp geometric SVG illustration matching lesson level and topic.
 * Adapts cleanly to both light and dark themes with zero external image dependencies.
 */
export function LessonIllustration({
  level,
  variant,
  label,
  compact = false,
}: LessonIllustrationProps) {
  const p = LEVEL_PALETTE[level];
  const gradId = `ill-${variant}-${level}`;

  return (
    <div
      className={`relative overflow-hidden rounded-xl flex items-center justify-center shrink-0 border border-slate-200/70 dark:border-slate-700/50 ${
        compact ? 'w-20 h-20 sm:w-28 sm:h-20' : 'w-full sm:w-44 h-28 sm:h-28'
      }`}
      style={{ background: p.soft }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 112"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.from} />
            <stop offset="100%" stopColor={p.to} />
          </linearGradient>
        </defs>

        {/* Soft geometric backdrop shapes */}
        <circle cx="148" cy="24" r="34" fill={p.from} fillOpacity="0.12" />
        <circle cx="28" cy="96" r="28" fill={p.to} fillOpacity="0.14" />

        {variant === 'clock' && (
          <g>
            <circle cx="90" cy="56" r="30" fill={`url(#${gradId})`} fillOpacity="0.2" stroke={p.from} strokeWidth="3.5" />
            <path d="M90 38V56L104 65" stroke={p.from} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="90" cy="56" r="4" fill={p.from} />
          </g>
        )}

        {variant === 'layers' && (
          <g>
            <path d="M90 26L130 44L90 62L50 44L90 26Z" fill={`url(#${gradId})`} />
            <path d="M56 58L90 74L124 58" stroke={p.from} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M56 72L90 88L124 72" stroke={p.to} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
          </g>
        )}

        {variant === 'link' && (
          <g>
            <rect x="44" y="40" width="48" height="32" rx="16" stroke={p.from} strokeWidth="5" />
            <rect x="88" y="40" width="48" height="32" rx="16" stroke={p.to} strokeWidth="5" />
            <circle cx="90" cy="56" r="6" fill={p.from} />
          </g>
        )}

        {variant === 'branch' && (
          <g>
            <path d="M52 56H86L116 32H132" stroke={p.from} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M86 56L116 80H132" stroke={p.to} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="52" cy="56" r="8" fill={`url(#${gradId})`} />
            <circle cx="132" cy="32" r="7" fill={p.from} />
            <circle cx="132" cy="80" r="7" fill={p.to} />
          </g>
        )}

        {variant === 'sparkles' && (
          <g>
            <path d="M90 22L97 46L121 53L97 60L90 84L83 60L59 53L83 46L90 22Z" fill={`url(#${gradId})`} />
            <circle cx="126" cy="32" r="5" fill={p.to} />
            <circle cx="54" cy="76" r="4" fill={p.from} />
          </g>
        )}

        {variant === 'target' && (
          <g>
            <circle cx="90" cy="56" r="30" stroke={p.from} strokeWidth="3.5" opacity="0.5" />
            <circle cx="90" cy="56" r="19" stroke={p.to} strokeWidth="4" />
            <circle cx="90" cy="56" r="8" fill={`url(#${gradId})`} />
          </g>
        )}

        {variant === 'book' && (
          <g>
            <rect x="46" y="28" width="42" height="56" rx="6" fill={`url(#${gradId})`} fillOpacity="0.88" />
            <rect x="92" y="28" width="42" height="56" rx="6" fill={p.from} fillOpacity="0.22" stroke={p.from} strokeWidth="2.5" />
            <path d="M102 44H124M102 56H120M102 68H116" stroke={p.from} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {variant === 'shield' && (
          <g>
            <path d="M90 24L122 36V58C122 76 107 86 90 92C73 86 58 76 58 58V36L90 24Z" fill={`url(#${gradId})`} fillOpacity="0.25" stroke={p.from} strokeWidth="4" />
            <path d="M77 57L86 66L104 48" stroke={p.from} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}

        {variant === 'vocab' && (
          <g>
            <rect x="42" y="30" width="96" height="52" rx="10" fill={`url(#${gradId})`} fillOpacity="0.16" stroke={p.from} strokeWidth="3" />
            <rect x="56" y="45" width="46" height="7" rx="3.5" fill={p.from} />
            <rect x="56" y="59" width="66" height="6" rx="3" fill={p.to} fillOpacity="0.65" />
            <circle cx="122" cy="48" r="6" fill={p.from} />
          </g>
        )}

        {variant === 'dialogue' && (
          <g>
            <rect x="38" y="26" width="68" height="34" rx="10" fill={`url(#${gradId})`} />
            <path d="M54 60L46 72L66 60Z" fill={p.from} />
            <rect x="78" y="52" width="64" height="32" rx="10" fill={p.from} fillOpacity="0.18" stroke={p.from} strokeWidth="3" />
            <path d="M124 84L132 94L112 84Z" fill={p.from} fillOpacity="0.3" />
            <path d="M52 43H88" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
            <path d="M92 68H126" stroke={p.from} strokeWidth="3.5" strokeLinecap="round" opacity="0.8" />
          </g>
        )}
      </svg>

      {label && (
        <span
          className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-semibold tracking-wide bg-white/85 dark:bg-[#0B1220]/85 text-slate-700 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60"
        >
          {label}
        </span>
      )}
    </div>
  );
}
