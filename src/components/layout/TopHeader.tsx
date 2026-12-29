import { Gem, Heart, Infinity as InfinityIcon, Menu, Moon, Sun, Zap } from 'lucide-react';
import { useClaritasStore } from '../../store/useClaritasStore';
import { NAV_ITEMS } from './Sidebar';
import { PWAInstallButton } from '../pwa/PWAInstallButton';

export function TopHeader() {
  const activeSection = useClaritasStore((s) => s.activeSection);
  const setActiveSection = useClaritasStore((s) => s.setActiveSection);
  const setSidebarOpen = useClaritasStore((s) => s.setSidebarOpen);
  const settings = useClaritasStore((s) => s.snapshot.settings);
  const gamification = useClaritasStore((s) => s.snapshot.gamification);
  const updateSettings = useClaritasStore((s) => s.updateSettings);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection) ?? NAV_ITEMS[0];
  const isDark =
    settings.theme === 'dark' ||
    (settings.theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches);

  const toggleTheme = () => {
    updateSettings({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <header className="sticky top-0 z-30 h-14 lg:h-16 bg-[#F4F6FA]/85 dark:bg-[#080D1A]/85 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 -ml-1.5 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/5 transition-colors shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
            Claritas
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="font-display font-semibold text-[#0B1220] dark:text-white truncate whitespace-nowrap">
            {currentNav.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
        <PWAInstallButton />

        {/* Live XP / Gems / Hearts telemetry */}
        <button
          type="button"
          onClick={() => setActiveSection('progress')}
          aria-label="View XP, gems, and rewards"
          className="hidden sm:inline-flex items-center gap-3 text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200 hover:opacity-80 transition-opacity"
        >
          <span className="inline-flex items-center gap-1 text-amber-500">
            <Zap className="w-3.5 h-3.5" />
            {gamification.totalXp} XP
          </span>
          <span className="inline-flex items-center gap-1 text-sky-500">
            <Gem className="w-3.5 h-3.5" />
            {gamification.gems}
          </span>
          <span className="inline-flex items-center gap-1 text-rose-500">
            <Heart className="w-3.5 h-3.5 fill-current" />
            {settings.unlimitedHearts ? (
              <InfinityIcon className="w-3.5 h-3.5" />
            ) : (
              gamification.hearts
            )}
          </span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-2.5 sm:px-3 rounded-lg border border-slate-200/90 dark:border-slate-700/60 bg-white dark:bg-[#0E1628] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-nowrap shrink-0"
        >
          {isDark ? <Sun className="w-3.5 h-3.5 shrink-0" /> : <Moon className="w-3.5 h-3.5 shrink-0" />}
          <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
        </button>
      </div>
    </header>
  );
}
