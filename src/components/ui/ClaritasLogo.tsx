interface ClaritasLogoProps {
  className?: string;
}

export function ClaritasLogo({ className = 'w-7 h-7' }: ClaritasLogoProps) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="claritas-logo-grad" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#8B5CF6" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#claritas-logo-grad)" />
      <path
        d="M20.8 11.4a6.8 6.8 0 1 0 0 9.2"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx="21.4" cy="16" r="1.9" fill="#FFFFFF" />
    </svg>
  );
}
