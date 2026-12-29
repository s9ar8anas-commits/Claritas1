import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Headphones,
  FileText,
  PenTool,
  BookMarked,
  Mic,
  MessageSquare,
  AlertCircle,
  TrendingUp,
  Settings,
  X,
} from 'lucide-react';
import { NavSectionId } from '../../types/claritas';
import { useClaritasStore } from '../../store/useClaritasStore';
import { ClaritasLogo } from '../ui/ClaritasLogo';

export interface NavItemConfig {
  id: NavSectionId;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
  group: 'Learn' | 'Skills' | 'Practice' | 'System';
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard, group: 'Learn' },
  { id: 'vocabulary', label: 'Vocabulary', shortLabel: 'Vocab', icon: BookOpen, group: 'Learn' },
  { id: 'grammar', label: 'Grammar', shortLabel: 'Grammar', icon: GraduationCap, group: 'Learn' },
  { id: 'stories', label: 'Stories', shortLabel: 'Stories', icon: BookMarked, group: 'Skills' },
  { id: 'listening', label: 'Listening', shortLabel: 'Listen', icon: Headphones, group: 'Skills' },
  { id: 'reading', label: 'Reading', shortLabel: 'Read', icon: FileText, group: 'Skills' },
  { id: 'writing', label: 'Writing', shortLabel: 'Write', icon: PenTool, group: 'Skills' },
  { id: 'pronunciation', label: 'Pronunciation Lab', shortLabel: 'Speak', icon: Mic, group: 'Practice' },
  { id: 'conversation', label: 'Conversation Studio', shortLabel: 'Chat', icon: MessageSquare, group: 'Practice' },
  { id: 'mistakes', label: 'My Mistakes', shortLabel: 'Mistakes', icon: AlertCircle, group: 'Practice' },
  { id: 'progress', label: 'Progress & Rewards', shortLabel: 'Progress', icon: TrendingUp, group: 'System' },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings, group: 'System' },
];

const GROUPS: readonly ('Learn' | 'Skills' | 'Practice' | 'System')[] = ['Learn', 'Skills', 'Practice', 'System'];

export function Sidebar() {
  const activeSection = useClaritasStore((s) => s.activeSection);
  const setActiveSection = useClaritasStore((s) => s.setActiveSection);
  const sidebarOpen = useClaritasStore((s) => s.sidebarOpen);
  const setSidebarOpen = useClaritasStore((s) => s.setSidebarOpen);
  const settings = useClaritasStore((s) => s.snapshot.settings);

  const initials = settings.displayName
    .split(/\s+/)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'CL';

  const navContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#0A1020] border-r border-slate-200/80 dark:border-slate-800/70">
      <div className="flex h-16 items-center justify-between px-5">
        <button
          type="button"
          onClick={() => setActiveSection('dashboard')}
          className="flex items-center gap-2.5 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
        >
          <ClaritasLogo className="w-7 h-7 shrink-0" />
          <span className="font-display text-[17px] font-semibold tracking-tight text-[#0B1220] dark:text-white whitespace-nowrap">
            Claritas
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        {GROUPS.map((group) => {
          const items = NAV_ITEMS.filter((item) => item.group === group);
          return (
            <div key={group}>
              <p className="px-3 mb-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
                {group}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSection === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setActiveSection(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13.5px] font-medium transition-all duration-150 whitespace-nowrap ${
                          isActive
                            ? 'bg-gradient-to-r from-[#3B82F6]/15 to-[#8B5CF6]/10 text-[#1D4ED8] dark:from-[#3B82F6]/20 dark:to-[#8B5CF6]/15 dark:text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        <Icon
                          className={`w-[17px] h-[17px] shrink-0 ${
                            isActive
                              ? 'text-[#3B82F6] dark:text-[#818CF8]'
                              : 'text-slate-400 dark:text-slate-500'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/70">
        <button
          type="button"
          onClick={() => setActiveSection('settings')}
          className="w-full flex items-center gap-3 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors text-left"
        >
          <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#8B5CF6] text-white text-xs font-semibold flex items-center justify-center shrink-0">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#0B1220] dark:text-slate-100 truncate">
              {settings.displayName}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              CEFR {settings.cefrLevel} <span aria-hidden="true">·</span> {settings.dailyGoalMinutes}m goal
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[236px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#040814]/70 backdrop-blur-xs transition-opacity"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[264px] max-w-[82vw] h-full shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
