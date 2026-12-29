import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg bg-slate-900/95 dark:bg-amber-500/20 border border-slate-700 dark:border-amber-500/40 text-white dark:text-amber-200 px-3 py-1.5 text-xs font-medium shadow-lg backdrop-blur-md"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      Offline mode — using local data
    </div>
  );
}
