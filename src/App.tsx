import { useEffect } from 'react';
import { AppShell } from './components/layout/AppShell';
import {
  applyAccentToDocument,
  applyThemeToDocument,
  useClaritasStore,
} from './store/useClaritasStore';
import { DashboardView } from './views/DashboardView';
import { VocabularyView } from './views/VocabularyView';
import { GrammarView } from './views/GrammarView';
import { StoriesView } from './views/StoriesView';
import { ListeningView } from './views/ListeningView';
import { ReadingView } from './views/ReadingView';
import { WritingView } from './views/WritingView';
import { PronunciationLabView } from './views/PronunciationLabView';
import { ConversationStudioView } from './views/ConversationStudioView';
import { MyMistakesView } from './views/MyMistakesView';
import { ProgressView } from './views/ProgressView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  const activeSection = useClaritasStore((s) => s.activeSection);
  const theme = useClaritasStore((s) => s.snapshot.settings.theme);
  const accentTheme = useClaritasStore((s) => s.snapshot.settings.accentTheme);

  useEffect(() => {
    applyThemeToDocument(theme);

    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applyThemeToDocument('system');
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  useEffect(() => {
    applyAccentToDocument(accentTheme);
  }, [accentTheme]);

  const renderSection = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardView />;
      case 'vocabulary':
        return <VocabularyView />;
      case 'grammar':
        return <GrammarView />;
      case 'stories':
        return <StoriesView />;
      case 'listening':
        return <ListeningView />;
      case 'reading':
        return <ReadingView />;
      case 'writing':
        return <WritingView />;
      case 'pronunciation':
        return <PronunciationLabView />;
      case 'conversation':
        return <ConversationStudioView />;
      case 'mistakes':
        return <MyMistakesView />;
      case 'progress':
        return <ProgressView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return <AppShell>{renderSection()}</AppShell>;
}
