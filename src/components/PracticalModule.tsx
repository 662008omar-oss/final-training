import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  Search,
} from 'lucide-react';
import { PRACTICAL_PROBLEMS } from '../data';
import { PersistedState, TOPIC_LABELS, TopicKey } from '../types';
import { CodeBlock } from './CodeBlock';

interface PracticalModuleProps {
  state: PersistedState;
  onUpdateState: (updater: (prev: PersistedState) => PersistedState) => void;
  focusProblemId: number | null;
  onClearFocus: () => void;
  onToast: (msg: string) => void;
}

const DIFF_LABELS = {
  easy: 'سهل',
  medium: 'متوسط',
  hard: 'متقدم',
};

export const PracticalModule: React.FC<PracticalModuleProps> = ({
  state,
  onUpdateState,
  focusProblemId,
  onClearFocus,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicKey | 'all'>('all');
  const [diffFilter, setDiffFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [openId, setOpenId] = useState<number>(1);

  useEffect(() => {
    if (!focusProblemId) return;
    setQuery('');
    setTopicFilter('all');
    setDiffFilter('all');
    setBookmarkedOnly(false);
    setOpenId(focusProblemId);
    window.setTimeout(() => {
      document.getElementById(`prac-${focusProblemId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
    onClearFocus();
  }, [focusProblemId, onClearFocus]);

  const masteredSet = useMemo(() => new Set(state.masteredProblems), [state.masteredProblems]);
  const bookmarkSet = useMemo(() => new Set(state.bookmarkedProblems), [state.bookmarkedProblems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRACTICAL_PROBLEMS.filter((p) => {
      if (topicFilter !== 'all' && p.topic !== topicFilter) return false;
      if (diffFilter !== 'all' && p.difficulty !== diffFilter) return false;
      if (bookmarkedOnly && !bookmarkSet.has(p.id)) return false;
      if (
        q &&
        !`${p.id} ${p.titleAr} ${p.titleEn} ${p.statementAr} ${p.code}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, topicFilter, diffFilter, bookmarkedOnly, bookmarkSet]);

  const toggleMastered = (id: number) => {
    onUpdateState((prev) => {
      const exists = prev.masteredProblems.includes(id);
      return {
        ...prev,
        masteredProblems: exists
          ? prev.masteredProblems.filter((x) => x !== id)
          : [...prev.masteredProblems, id],
      };
    });
  };

  const toggleBookmark = (id: number) => {
    onUpdateState((prev) => {
      const exists = prev.bookmarkedProblems.includes(id);
      return {
        ...prev,
        bookmarkedProblems: exists
          ? prev.bookmarkedProblems.filter((x) => x !== id)
          : [...prev.bookmarkedProblems, id],
      };
    });
  };

  const masteredCount = state.masteredProblems.length;
  const pct = Math.round((masteredCount / PRACTICAL_PROBLEMS.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-5">
        <div>
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-1">
            المسار العملي المستقل · لا يُحتسب ضمن نتيجة الـ 200 سؤال
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            المسائل البرمجية الـ 20 — الحلول النموذجية
          </h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            مرجع قراءة وتحليل شامل لكل مسألة: المتطلبات، الكود المرجعي، المدخلات النموذجية، والمخرج المتوقع دون محرر تشغيل.
          </p>
        </div>

        <div className="sm:w-52 shrink-0">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-600 dark:text-zinc-400 font-medium">إنجاز المسار العملي</span>
            <span dir="ltr" className="font-mono font-semibold tabular-nums text-slate-900 dark:text-zinc-100">
              {masteredCount}/20 ({pct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-teal-600 dark:bg-teal-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث في المسائل العملية الـ 20..."
            className="h-10 w-full rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pr-9 pl-3 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:border-sky-500"
          />
        </div>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value as TopicKey | 'all')}
          className="h-10 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-medium text-slate-700 dark:text-zinc-200 outline-none cursor-pointer"
        >
          <option value="all">كل الموضوعات</option>
          {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((key) => (
            <option key={key} value={key}>
              {TOPIC_LABELS[key].ar}
            </option>
          ))}
        </select>

        <select
          value={diffFilter}
          onChange={(e) => setDiffFilter(e.target.value as 'all' | 'easy' | 'medium' | 'hard')}
          className="h-10 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 text-xs font-medium text-slate-700 dark:text-zinc-200 outline-none cursor-pointer"
        >
          <option value="all">كل المستويات</option>
          <option value="easy">سهل</option>
          <option value="medium">متوسط</option>
          <option value="hard">متقدم</option>
        </select>

        <button
          type="button"
          onClick={() => setBookmarkedOnly((v) => !v)}
          className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            bookmarkedOnly
              ? 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
              : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span>المحفوظة ({state.bookmarkedProblems.length})</span>
        </button>
      </div>

      {/* Problem List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
          لا توجد مسائل مطابقة للبحث.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((p) => {
            const expanded = openId === p.id;
            const mastered = masteredSet.has(p.id);
            const bookmarked = bookmarkSet.has(p.id);

            return (
              <article
                key={p.id}
                id={`prac-${p.id}`}
                className="scroll-mt-20 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden"
              >
                <div className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70 dark:hover:bg-zinc-800/40 transition-colors">
                  <button
                    type="button"
                    onClick={() => setOpenId(expanded ? 0 : p.id)}
                    className="flex-1 flex items-start gap-3 text-right cursor-pointer min-w-0"
                  >
                    <span
                      dir="ltr"
                      className={`mt-0.5 font-mono text-xs font-bold tabular-nums shrink-0 ${
                        mastered
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      P{String(p.id).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-[15px] font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {p.titleAr}
                      </h2>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                        <span dir="ltr" className="font-sans">
                          {p.titleEn}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{TOPIC_LABELS[p.topic].ar}</span>
                        <span aria-hidden="true">·</span>
                        <span>{DIFF_LABELS[p.difficulty]}</span>
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleMastered(p.id)}
                      title={mastered ? 'إلغاء علامة الإتقان' : 'تمييز كمتقَن'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                        mastered
                          ? 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(p.id)}
                      title={bookmarked ? 'إزالة من المحفوظات' : 'حفظ المسألة'}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                        bookmarked
                          ? 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15'
                          : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setOpenId(expanded ? 0 : p.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                      aria-label={expanded ? 'طي التفاصيل' : 'عرض التفاصيل'}
                    >
                      {expanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-slate-100 dark:border-zinc-800 px-5 py-5 space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-sm text-slate-800 dark:text-zinc-100 leading-relaxed">
                        {p.statementAr}
                      </p>
                      <p dir="ltr" className="text-xs font-sans text-slate-500 dark:text-zinc-400 text-left">
                        {p.statementEn}
                      </p>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-zinc-300">
                      <span className="font-semibold text-slate-900 dark:text-zinc-100">
                        متطلبات الإدخال:{' '}
                      </span>
                      {p.inputReqAr}
                    </div>

                    {p.noteAr && (
                      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-500/10 p-3 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                        <Info className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <span>{p.noteAr}</span>
                      </div>
                    )}

                    <CodeBlock code={p.code} label="Reference Solution (Python 3)" onCopy={onToast} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <CodeBlock
                        code={p.sampleStdin}
                        label="Sample stdin"
                        compact
                        isOutput
                        onCopy={onToast}
                      />
                      <CodeBlock
                        code={p.expectedOutput}
                        label="Expected Output"
                        compact
                        isOutput
                        onCopy={onToast}
                      />
                    </div>

                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed pt-1">
                      <span className="font-semibold text-slate-900 dark:text-zinc-100">
                        شرح الحل:{' '}
                      </span>
                      {p.explanationAr}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
