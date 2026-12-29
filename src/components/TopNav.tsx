import React from 'react';
import { BookOpen, Code2, FileText, Moon, RotateCcw, Search, Sun, Terminal } from 'lucide-react';
import { TabKey } from '../types';

interface TopNavProps {
  activeTab: TabKey;
  onChangeTab: (tab: TabKey) => void;
  answeredCount: number;
  totalQuestions: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenReset: () => void;
}

const TABS: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'theory', label: 'بنك الـ 200', icon: FileText },
  { key: 'practical', label: 'العملي (20)', icon: Terminal },
  { key: 'examples', label: 'الأمثلة (49)', icon: Code2 },
  { key: 'cheatsheet', label: 'الملخص', icon: BookOpen },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  onChangeTab,
  answeredCount,
  totalQuestions,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenReset,
}) => {
  const pct = totalQuestions > 0 ? Math.min(100, (answeredCount / totalQuestions) * 100) : 0;
  const radius = 11;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => onChangeTab('theory')}
          className="flex items-center gap-2 text-right whitespace-nowrap shrink-0 cursor-pointer group"
        >
          <span
            dir="ltr"
            className="font-sans text-[15px] font-bold tracking-tight text-slate-900 dark:text-zinc-50"
          >
            TM112
          </span>
          <span className="h-3.5 w-px bg-slate-300 dark:bg-zinc-700" aria-hidden="true" />
          <span className="text-[13px] font-semibold text-slate-600 dark:text-zinc-300 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
            بايثون
          </span>
        </button>

        {/* Primary nav links — Desktop */}
        <nav
          aria-label="الأقسام الرئيسية"
          className="hidden md:flex items-center gap-6 h-full"
        >
          {TABS.map(({ key, label }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onChangeTab(key)}
                className={`relative h-full inline-flex items-center text-[13.5px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-sky-700 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {label}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-600 dark:bg-sky-400 rounded-t-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Compact right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Progress ring strictly for /200 Theory */}
          <button
            type="button"
            onClick={() => onChangeTab('theory')}
            title={`تقدم بنك النظري: ${answeredCount} من ${totalQuestions}`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <svg className="h-6 w-6 -rotate-90" viewBox="0 0 28 28" aria-hidden="true">
              <circle
                cx="14"
                cy="14"
                r={radius}
                fill="none"
                strokeWidth="2.5"
                className="stroke-slate-200 dark:stroke-zinc-800"
              />
              <circle
                cx="14"
                cy="14"
                r={radius}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="stroke-sky-600 dark:stroke-sky-400 transition-all duration-300"
              />
            </svg>
            <span dir="ltr" className="font-mono text-[11.5px] tabular-nums">
              {answeredCount}/{totalQuestions}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 px-2.5 text-xs text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-slate-300 dark:hover:border-zinc-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="بحث سريع (اختصار /)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">بحث</span>
            <kbd
              dir="ltr"
              className="hidden lg:inline rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-1 py-0 text-[10px] font-mono text-slate-500 dark:text-zinc-400"
            >
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={onOpenReset}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:text-zinc-400 dark:hover:text-rose-400 dark:hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
            title="إعادة تعيين التقدم"
            aria-label="إعادة تعيين التقدم"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer shrink-0"
            title={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
            aria-label={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile compact tab bar (keeps sticky aggregate height <= 15%) */}
      <nav
        aria-label="تنقل الجوال"
        className="md:hidden flex items-center border-t border-slate-200/70 dark:border-zinc-800/70 overflow-x-auto px-2"
      >
        {TABS.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeTab(key)}
              className={`flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 text-[11.5px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-sky-600 text-sky-700 dark:border-sky-400 dark:text-sky-400'
                  : 'border-transparent text-slate-600 dark:text-zinc-400'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
};
