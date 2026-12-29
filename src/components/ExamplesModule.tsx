import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, Search, Table } from 'lucide-react';
import { CODE_EXAMPLES } from '../data';
import { PersistedState, TOPIC_LABELS, TopicKey } from '../types';
import { CodeBlock } from './CodeBlock';

interface ExamplesModuleProps {
  state: PersistedState;
  onUpdateState: (updater: (prev: PersistedState) => PersistedState) => void;
  focusExampleId: number | null;
  onClearFocus: () => void;
  onToast: (msg: string) => void;
}

export const ExamplesModule: React.FC<ExamplesModuleProps> = ({
  state,
  onUpdateState,
  focusExampleId,
  onClearFocus,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [topicFilter, setTopicFilter] = useState<TopicKey | 'all'>('all');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [openExplainId, setOpenExplainId] = useState<number | null>(1);

  useEffect(() => {
    if (!focusExampleId) return;
    setQuery('');
    setTopicFilter('all');
    setBookmarkedOnly(false);
    setOpenExplainId(focusExampleId);
    window.setTimeout(() => {
      document.getElementById(`ex-${focusExampleId}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
    onClearFocus();
  }, [focusExampleId, onClearFocus]);

  const bookmarkSet = useMemo(() => new Set(state.bookmarkedExamples), [state.bookmarkedExamples]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODE_EXAMPLES.filter((ex) => {
      if (topicFilter !== 'all' && ex.topic !== topicFilter) return false;
      if (bookmarkedOnly && !bookmarkSet.has(ex.id)) return false;
      if (
        q &&
        !`${ex.id} ${ex.titleAr} ${ex.titleEn} ${ex.code} ${ex.output}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [query, topicFilter, bookmarkedOnly, bookmarkSet]);

  const toggleBookmark = (id: number) => {
    onUpdateState((prev) => {
      const exists = prev.bookmarkedExamples.includes(id);
      return {
        ...prev,
        bookmarkedExamples: exists
          ? prev.bookmarkedExamples.filter((x) => x !== id)
          : [...prev.bookmarkedExamples, id],
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-1">
            تحليل وتتبع المخرجات · بدون محرر تشغيل
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            شرح الأمثلة والأكواد — 49 مثالاً
          </h1>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-zinc-400">
            مقسمة حسب الموضوع مع الناتج المتوقع، شرح عربي سطراً بسطر، وجداول تتبع المتغيرات (Step Trace) للحلقات والشروط.
          </p>
        </div>
        <span dir="ltr" className="font-mono text-xs tabular-nums text-slate-500 dark:text-zinc-400">
          Showing {filtered.length} / {CODE_EXAMPLES.length}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-zinc-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالكود أو المخرج أو عنوان المثال..."
            className="h-10 w-full rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pr-9 pl-3 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none focus:border-sky-500"
          />
        </div>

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
          <span>المحفوظة ({state.bookmarkedExamples.length})</span>
        </button>
      </div>

      {/* Topic Pills (interactive filter buttons) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setTopicFilter('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            topicFilter === 'all'
              ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
              : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
          }`}
        >
          الكل ({CODE_EXAMPLES.length})
        </button>
        {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((key) => {
          const count = CODE_EXAMPLES.filter((e) => e.topic === key).length;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTopicFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                topicFilter === key
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-200/70 text-slate-700 hover:bg-slate-200 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
              }`}
            >
              {TOPIC_LABELS[key].ar} ({count})
            </button>
          );
        })}
      </div>

      {/* Examples Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center text-sm text-slate-500 dark:text-zinc-400">
          لا توجد أمثلة مطابقة للبحث.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((ex) => {
            const bookmarked = bookmarkSet.has(ex.id);
            const showDetails = openExplainId === ex.id || Boolean(ex.trace && ex.id === focusExampleId);

            return (
              <article
                key={ex.id}
                id={`ex-${ex.id}`}
                className="scroll-mt-20 flex flex-col rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 mb-1">
                      <span dir="ltr" className="font-mono font-bold tabular-nums text-sky-700 dark:text-sky-400">
                        Ex {String(ex.id).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{TOPIC_LABELS[ex.topic].ar}</span>
                      {ex.trace && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-teal-700 dark:text-teal-400">
                            <Table className="h-3 w-3" />
                            Step Trace
                          </span>
                        </>
                      )}
                    </div>
                    <h2 className="text-[15px] font-bold text-slate-900 dark:text-zinc-100">
                      {ex.titleAr}
                    </h2>
                    <p dir="ltr" className="text-xs font-sans text-slate-500 dark:text-zinc-400 text-left mt-0.5">
                      {ex.titleEn}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleBookmark(ex.id)}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg shrink-0 transition-colors cursor-pointer ${
                      bookmarked
                        ? 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15'
                        : 'text-slate-400 hover:bg-slate-100 dark:text-zinc-500 dark:hover:bg-zinc-800'
                    }`}
                    title={bookmarked ? 'إزالة من المحفوظات' : 'حفظ المثال'}
                  >
                    <Bookmark className="h-4 w-4" />
                  </button>
                </div>

                <CodeBlock code={ex.code} label="Python" compact onCopy={onToast} />
                <CodeBlock
                  code={ex.output === '' ? '(empty string)' : ex.output}
                  label="Expected Output"
                  compact
                  isOutput
                  onCopy={onToast}
                />

                <div className="pt-1 mt-auto">
                  <button
                    type="button"
                    onClick={() => setOpenExplainId(showDetails ? null : ex.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
                  >
                    <span>
                      {showDetails
                        ? 'إخفاء الشرح والتتبّع'
                        : ex.trace
                          ? 'عرض الشرح وجدول التتبّع (Step Trace)'
                          : 'عرض الشرح سطراً بسطر'}
                    </span>
                    {showDetails ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>

                  {showDetails && (
                    <div className="mt-3 space-y-3 border-t border-slate-100 dark:border-zinc-800 pt-3">
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-zinc-300 leading-relaxed list-disc pr-4">
                        {ex.lineByLineAr.map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>

                      {ex.trace && (
                        <div className="overflow-x-auto rounded-lg border border-slate-200 dark:border-zinc-800">
                          <table className="w-full text-xs">
                            <thead className="bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 border-b border-slate-200 dark:border-zinc-800">
                              <tr>
                                <th className="px-2.5 py-2 text-center font-mono">Step</th>
                                {ex.trace.varNames.map((v) => (
                                  <th
                                    key={v}
                                    dir="ltr"
                                    className="px-2.5 py-2 text-center font-mono"
                                  >
                                    {v}
                                  </th>
                                ))}
                                <th className="px-2.5 py-2 text-right font-medium">ملاحظة</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/70">
                              {ex.trace.rows.map((r) => (
                                <tr key={r.step} className="text-slate-700 dark:text-zinc-300">
                                  <td className="px-2.5 py-2 text-center font-mono tabular-nums text-slate-500 dark:text-zinc-400">
                                    {r.step}
                                  </td>
                                  {ex.trace!.varNames.map((v) => (
                                    <td
                                      key={v}
                                      dir="ltr"
                                      className="px-2.5 py-2 text-center font-mono tabular-nums"
                                    >
                                      {r.vars[v]}
                                    </td>
                                  ))}
                                  <td className="px-2.5 py-2 text-right text-slate-600 dark:text-zinc-400">
                                    {r.noteAr}
                                    {r.output && (
                                      <span
                                        dir="ltr"
                                        className="block font-mono text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5 text-left"
                                      >
                                        → {r.output}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
