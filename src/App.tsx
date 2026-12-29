import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { THEORY_QUESTIONS } from './data';
import { PersistedState, TabKey } from './types';
import {
  DEFAULT_STATE,
  loadPersistedState,
  savePersistedState,
  THEME_KEY,
} from './utils/helpers';
import { CheatSheetModule } from './components/CheatSheetModule';
import { ConfirmModal } from './components/ConfirmModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExamplesModule } from './components/ExamplesModule';
import { PracticalModule } from './components/PracticalModule';
import { SearchPalette } from './components/SearchPalette';
import { TopNav } from './components/TopNav';
import { TheoryModule } from './components/TheoryModule';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('theory');
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [focusQuestionId, setFocusQuestionId] = useState<number | null>(null);
  const [focusProblemId, setFocusProblemId] = useState<number | null>(null);
  const [focusExampleId, setFocusExampleId] = useState<number | null>(null);
  const [focusCheatId, setFocusCheatId] = useState<string | null>(null);

  // Persist app state in localStorage
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Apply & persist theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Global "/" shortcut to open search palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleUpdateState = useCallback(
    (updater: (prev: PersistedState) => PersistedState) => {
      setState((prev) => updater(prev));
    },
    [],
  );

  const handleNavigateFromSearch = useCallback((tab: TabKey, targetId?: number | string) => {
    setActiveTab(tab);
    if (tab === 'theory' && typeof targetId === 'number') {
      setFocusQuestionId(targetId);
    } else if (tab === 'practical' && typeof targetId === 'number') {
      setFocusProblemId(targetId);
    } else if (tab === 'examples' && typeof targetId === 'number') {
      setFocusExampleId(targetId);
    } else if (tab === 'cheatsheet' && typeof targetId === 'string') {
      setFocusCheatId(targetId);
    }
  }, []);

  const answeredCount = Object.keys(state.answers).length;

  return (
    <ErrorBoundary>
      <div
        dir="rtl"
        className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 transition-colors"
      >
        <TopNav
          activeTab={activeTab}
          onChangeTab={(tab) => setActiveTab(tab)}
          answeredCount={answeredCount}
          totalQuestions={THEORY_QUESTIONS.length}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenReset={() => setResetOpen(true)}
        />

        <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
          {activeTab === 'theory' && (
            <TheoryModule
              state={state}
              onUpdateState={handleUpdateState}
              focusQuestionId={focusQuestionId}
              onClearFocus={() => setFocusQuestionId(null)}
              onToast={showToast}
            />
          )}
          {activeTab === 'practical' && (
            <PracticalModule
              state={state}
              onUpdateState={handleUpdateState}
              focusProblemId={focusProblemId}
              onClearFocus={() => setFocusProblemId(null)}
              onToast={showToast}
            />
          )}
          {activeTab === 'examples' && (
            <ExamplesModule
              state={state}
              onUpdateState={handleUpdateState}
              focusExampleId={focusExampleId}
              onClearFocus={() => setFocusExampleId(null)}
              onToast={showToast}
            />
          )}
          {activeTab === 'cheatsheet' && (
            <CheatSheetModule
              focusSectionId={focusCheatId}
              onClearFocus={() => setFocusCheatId(null)}
              onToast={showToast}
            />
          )}
        </main>

        <footer className="no-print border-t border-slate-200 dark:border-zinc-800 py-5 px-4 sm:px-6 text-center text-xs text-slate-500 dark:text-zinc-500">
          TM112 / AOU · Lecture 3: Introduction to Python · جميع البيانات محفوظة محلياً في متصفحك (localStorage)
        </footer>

        <SearchPalette
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          onNavigate={handleNavigateFromSearch}
        />

        <ConfirmModal
          open={resetOpen}
          onCancel={() => setResetOpen(false)}
          onResetTheory={() => {
            setState((prev) => ({
              ...prev,
              answers: {},
              flags: [],
              submittedExam: null,
            }));
            setResetOpen(false);
            showToast('تم مسح إجابات بنك النظري (200 سؤال)');
          }}
          onResetAll={() => {
            setState(DEFAULT_STATE);
            setResetOpen(false);
            showToast('تم مسح جميع البيانات المحفوظة');
          }}
        />

        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="no-print fixed bottom-5 left-1/2 -translate-x-1/2 z-50 inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-900 dark:bg-zinc-100 px-4 py-2.5 text-xs font-medium text-white dark:text-zinc-900 shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
            <span>{toast}</span>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
