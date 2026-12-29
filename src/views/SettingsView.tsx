import { useEffect, useState } from 'react';
import { Check, Download, RotateCcw, Upload } from 'lucide-react';
import { ArabicFontScale, CefrLevel, ThemeMode } from '../types/claritas';
import { useClaritasStore } from '../store/useClaritasStore';
import { ArabicExplanationBlock } from '../components/bilingual/ArabicExplanationBlock';

const LEVELS: readonly CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export function SettingsView() {
  const settings = useClaritasStore((s) => s.snapshot.settings);
  const updateSettings = useClaritasStore((s) => s.updateSettings);
  const exportBackup = useClaritasStore((s) => s.exportBackup);
  const importBackup = useClaritasStore((s) => s.importBackup);
  const resetDatabase = useClaritasStore((s) => s.resetDatabase);

  const [displayName, setDisplayName] = useState(settings.displayName);
  const [cefrLevel, setCefrLevel] = useState<CefrLevel>(settings.cefrLevel);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(settings.dailyGoalMinutes);
  const [dailyWordTarget, setDailyWordTarget] = useState(settings.dailyWordTarget);
  const [theme, setTheme] = useState<ThemeMode>(settings.theme);
  const [arabicFontScale, setArabicFontScale] = useState<ArabicFontScale>(settings.arabicFontScale);
  const [showArabicByDefault, setShowArabicByDefault] = useState(settings.showArabicByDefault);
  const [audioSpeed, setAudioSpeed] = useState(settings.audioSpeed);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundEnabled);
  const [unlimitedHearts, setUnlimitedHearts] = useState(settings.unlimitedHearts);

  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [backupJsonInput, setBackupJsonInput] = useState('');
  const [importNotice, setImportNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmingReset, setConfirmingReset] = useState(false);

  // Sync only theme when toggled from TopHeader so unsaved draft fields are never overwritten.
  useEffect(() => {
    setTheme(settings.theme);
  }, [settings.theme]);

  const syncAllFromStore = () => {
    const latest = useClaritasStore.getState().snapshot.settings;
    setDisplayName(latest.displayName);
    setCefrLevel(latest.cefrLevel);
    setDailyGoalMinutes(latest.dailyGoalMinutes);
    setDailyWordTarget(latest.dailyWordTarget);
    setTheme(latest.theme);
    setArabicFontScale(latest.arabicFontScale);
    setShowArabicByDefault(latest.showArabicByDefault);
    setAudioSpeed(latest.audioSpeed);
    setSoundEnabled(latest.soundEnabled);
    setUnlimitedHearts(latest.unlimitedHearts);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      displayName,
      cefrLevel,
      dailyGoalMinutes,
      dailyWordTarget,
      theme,
      arabicFontScale,
      showArabicByDefault,
      audioSpeed,
      soundEnabled,
      unlimitedHearts,
    });
    setSaveNotice('Settings saved locally.');
    window.setTimeout(() => setSaveNotice(null), 2500);
  };

  const handleExport = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `claritas-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const result = importBackup(content);
      if (result.ok) {
        syncAllFromStore();
        setImportNotice({ ok: true, msg: 'Backup restored successfully.' });
      } else {
        setImportNotice({ ok: false, msg: result.error ?? 'Invalid backup file.' });
      }
    };
    reader.readAsText(file);
  };

  const handleImportPaste = () => {
    const result = importBackup(backupJsonInput);
    if (result.ok) {
      syncAllFromStore();
      setBackupJsonInput('');
      setImportNotice({ ok: true, msg: 'Backup restored successfully.' });
    } else {
      setImportNotice({ ok: false, msg: result.error ?? 'Invalid backup JSON.' });
    }
  };

  const handleConfirmReset = () => {
    resetDatabase();
    syncAllFromStore();
    setConfirmingReset(false);
    setSaveNotice('Local data reset to defaults.');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-[#0B1220] dark:text-white">
          Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Manage your profile, learning goals, Arabic bidi display, sound, hearts, and offline backups
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-5"
      >
        <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
          Learner preferences
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Display name
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm text-[#0B1220] dark:text-white"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Current CEFR level
            <select
              value={cefrLevel}
              onChange={(e) => setCefrLevel(e.target.value as CefrLevel)}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm text-[#0B1220] dark:text-white"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Daily study goal (minutes)
            <input
              type="number"
              min={5}
              max={180}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm tabular-nums text-[#0B1220] dark:text-white"
            />
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Audio playback speed
            <select
              value={audioSpeed}
              onChange={(e) => setAudioSpeed(Number(e.target.value))}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm tabular-nums text-[#0B1220] dark:text-white"
            >
              <option value={0.75}>0.75x (Slow)</option>
              <option value={1}>1.0x (Normal)</option>
              <option value={1.25}>1.25x (Faster)</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Theme
            <select
              value={theme}
              onChange={(e) => {
                const next = e.target.value as ThemeMode;
                setTheme(next);
                updateSettings({ theme: next });
              }}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm text-[#0B1220] dark:text-white"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Arabic font size
            <select
              value={arabicFontScale}
              onChange={(e) => setArabicFontScale(e.target.value as ArabicFontScale)}
              className="mt-1.5 w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] text-sm text-[#0B1220] dark:text-white"
            >
              <option value="standard">Standard</option>
              <option value="comfortable">Comfortable</option>
              <option value="large">Large</option>
            </select>
          </label>
        </div>

        {/* Live Bilingual Bidi Preview across all font scales */}
        <ArabicExplanationBlock
          label="Arabic & English Bidi Preview"
          explanation="راجع درس Present Simple في قسم Grammar داخل Claritas لتحسين الطلاقة."
          tip="تظهر المصطلحات الإنجليزية مثل Verb to Be و Vocabulary معزولة تلقائياً داخل النص العربي حتى تبقى علامات الترقيم في مكانها الصحيح."
          fontScale={arabicFontScale}
          compact
        />

        <div className="space-y-2.5 pt-1">
          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={showArabicByDefault}
              onChange={(e) => setShowArabicByDefault(e.target.checked)}
              className="rounded accent-[#3B82F6]"
            />
            Show Arabic translations by default in Listening, Reading, Stories, and Conversation
          </label>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="rounded accent-[#3B82F6]"
            />
            Enable gentle sound chimes on correct and incorrect answers
          </label>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={unlimitedHearts}
              onChange={(e) => setUnlimitedHearts(e.target.checked)}
              className="rounded accent-[#3B82F6]"
            />
            Unlimited Hearts (practice freely without losing hearts on mistakes)
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-medium transition-colors"
          >
            <Check className="w-4 h-4" />
            Save changes
          </button>
          {saveNotice && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400" role="status">
              {saveNotice}
            </span>
          )}
        </div>
      </form>

      {/* Backup & Restore */}
      <section className="rounded-2xl bg-white dark:bg-[#0E1628] border border-slate-200/80 dark:border-slate-800/80 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
              Backup & Restore
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Export your complete offline database or restore from a validated JSON backup
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              Import file
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={(e) => handleImportFile(e.target.files?.[0])}
              />
            </label>
          </div>
        </div>

        <div className="space-y-2">
          <textarea
            dir="ltr"
            rows={4}
            value={backupJsonInput}
            onChange={(e) => setBackupJsonInput(e.target.value)}
            placeholder="Or paste Claritas backup JSON here..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0A1020] p-3 font-mono text-xs text-[#0B1220] dark:text-slate-100"
          />
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!backupJsonInput.trim()}
              onClick={handleImportPaste}
              className="h-8 px-3.5 rounded-lg bg-[#3B82F6] disabled:opacity-45 text-white text-xs font-medium"
            >
              Restore pasted JSON
            </button>
            {importNotice && (
              <span
                role="status"
                className={`text-xs font-medium ${
                  importNotice.ok
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {importNotice.msg}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Reset */}
      <section className="rounded-2xl bg-white dark:bg-[#0E1628] border border-rose-500/25 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0B1220] dark:text-white">
            Reset local data
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Clears saved progress, XP, vocabulary edits, and tracked mistakes in this browser.
          </p>
        </div>

        {!confirmingReset ? (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-rose-500/40 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset data
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmReset}
              className="h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium"
            >
              Confirm reset
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
