import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Code2, FileText, Search, Terminal, X } from 'lucide-react';
import {
  CHEAT_SECTIONS,
  CODE_EXAMPLES,
  EXAM_TRAPS,
  PRACTICAL_PROBLEMS,
  THEORY_QUESTIONS,
} from '../data';
import { TabKey, TOPIC_LABELS } from '../types';

interface SearchResult {
  id: string;
  tab: TabKey;
  targetId: number | string;
  kindLabel: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (tab: TabKey, targetId?: number | string) => void;
}

export const SearchPalette: React.FC<SearchPaletteProps> = ({ open, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    const out: SearchResult[] = [];

    const match = (text: string) => !q || text.toLowerCase().includes(q);

    for (const item of EXAM_TRAPS) {
      if (match(item.titleAr) || match(item.titleEn) || match(item.wrongCode) || match(item.explanationAr)) {
        out.push({
          id: `trap-${item.id}`,
          tab: 'cheatsheet',
          targetId: item.id,
          kindLabel: 'فخ امتحاني',
          title: item.titleAr,
          subtitle: item.titleEn,
          icon: BookOpen,
        });
      }
    }

    for (const item of PRACTICAL_PROBLEMS) {
      if (match(item.titleAr) || match(item.titleEn) || match(item.statementAr) || match(item.code)) {
        out.push({
          id: `prac-${item.id}`,
          tab: 'practical',
          targetId: item.id,
          kindLabel: `عملي #${item.id}`,
          title: item.titleAr,
          subtitle: item.titleEn,
          icon: Terminal,
        });
      }
    }

    for (const item of CODE_EXAMPLES) {
      if (match(item.titleAr) || match(item.titleEn) || match(item.code) || match(item.output)) {
        out.push({
          id: `ex-${item.id}`,
          tab: 'examples',
          targetId: item.id,
          kindLabel: `مثال #${item.id}`,
          title: item.titleAr,
          subtitle: item.titleEn,
          icon: Code2,
        });
      }
    }

    for (const item of THEORY_QUESTIONS) {
      if (
        match(item.stem) ||
        match(item.stemAr) ||
        match(item.code ?? '') ||
        match(`q${item.id}`) ||
        match(String(item.id))
      ) {
        out.push({
          id: `th-${item.id}`,
          tab: 'theory',
          targetId: item.id,
          kindLabel: `${item.section} #${item.id}`,
          title: item.stem.slice(0, 88),
          subtitle: `${TOPIC_LABELS[item.topic].ar} · ${item.stemAr.slice(0, 64)}`,
          icon: FileText,
        });
      }
      if (out.length >= 40) break;
    }

    if (out.length < 40) {
      for (const sec of CHEAT_SECTIONS) {
        if (match(sec.titleAr) || match(sec.titleEn) || match(sec.summaryAr)) {
          out.push({
            id: `cs-${sec.id}`,
            tab: 'cheatsheet',
            targetId: sec.id,
            kindLabel: 'ملخص',
            title: sec.titleAr,
            subtitle: sec.titleEn,
            icon: BookOpen,
          });
        }
      }
    }

    return out.slice(0, 30);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 backdrop-blur-sm pt-16 sm:pt-24 px-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="البحث الشامل"
        className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-zinc-800 px-4 py-3">
          <Search className="h-4 w-4 text-slate-400 dark:text-zinc-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في 200 سؤال نظري، 20 مسألة عملية، 49 مثالاً، والملخص..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            aria-label="إغلاق البحث"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/70">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-zinc-400">
              لا توجد نتائج مطابقة لعبارة "{query}"
            </div>
          ) : (
            results.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onNavigate(r.tab, r.targetId);
                    onClose();
                  }}
                  className="w-full flex items-start gap-3 px-4 py-3 text-right hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                >
                  <Icon className="h-4 w-4 mt-1 text-sky-600 dark:text-sky-400 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13.5px] font-medium text-slate-900 dark:text-zinc-100">
                        {r.title}
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] text-slate-500 dark:text-zinc-400 shrink-0"
                      >
                        {r.kindLabel}
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                      {r.subtitle}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
