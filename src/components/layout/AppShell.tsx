import { ReactNode } from 'react';
import { LayoutDashboard, BookOpen, GraduationCap, AlertCircle, MoreHorizontal } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { TopHeader } from './TopHeader';
import { OfflineIndicator } from '../pwa/OfflineIndicator';
import { useClaritasStore } from '../../store/useClaritasStore';
import { NavSectionId } from '../../types/claritas';

interface AppShellProps {
  children: ReactNode;
}

const MOBILE_TABS: { id: NavSectionId | 'more'; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
  { id: 'vocabulary', label: 'Vocab', icon: BookOpen },
  { id: 'grammar', label: 'Grammar', icon: GraduationCap },
  { id: 'mistakes', label: 'Mistakes', icon: AlertCircle },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

export function AppShell({ children }: AppShellProps) {
  const activeSection = useClaritasStore((s) => s.activeSection);
  const setActiveSection = useClaritasStore((s) => s.setActiveSection);
  const setSidebarOpen = useClaritasStore((s) => s.setSidebarOpen);

  return (
    <div className="min-h-screen flex bg-[#F4F6FA] dark:bg-[#080D1A] text-[#0B1220] dark:text-[#E8EDF7]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopHeader />
        <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:py-8 max-w-[1220px] w-full mx-auto">
          {children}
        </main>
      </div>

      <OfflineIndicator />

      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-white/95 dark:bg-[#0A1020]/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-5 px-1"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isMore = tab.id === 'more';
          const isActive =
            (!isMore && activeSection === tab.id) ||
            (isMore &&
              ['stories', 'listening', 'reading', 'writing', 'pronunciation', 'conversation', 'progress', 'settings'].includes(
                activeSection,
              ));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => (isMore ? setSidebarOpen(true) : setActiveSection(tab.id as NavSectionId))}
              className={`flex flex-col items-center justify-center gap-1 text-[10.5px] font-medium transition-colors ${
                isActive
                  ? 'text-[#3B82F6] dark:text-[#A78BFA]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
