import React, { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { CHEAT_SECTIONS, EXAM_TRAPS } from '../data';
import { CodeBlock } from './CodeBlock';

interface CheatSheetModuleProps {
  focusSectionId: string | null;
  onClearFocus: () => void;
  onToast: (msg: string) => void;
}

export const CheatSheetModule: React.FC<CheatSheetModuleProps> = ({
  focusSectionId,
  onClearFocus,
  onToast,
}) => {
  useEffect(() => {
    if (!focusSectionId) return;
    window.setTimeout(() => {
      document.getElementById(focusSectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 60);
    onClearFocus();
  }, [focusSectionId, onClearFocus]);

  const jumpTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-zinc-800 pb-5">
        <p className="text-xs font-medium text-amber-700 dark:text-amber-400 mb-1">
          المرجع السريع ليلة الامتحان
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          ملخص الأدوات والدوال والأفخاخ الامتحانية
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => jumpTo('exam-traps')}
            className="rounded-lg bg-amber-100 dark:bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-900 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-500/25 transition-colors cursor-pointer"
          >
            الأفخاخ الامتحانية (8)
          </button>
          {CHEAT_SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => jumpTo(s.id)}
              className="rounded-lg bg-slate-200/70 dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              {s.titleAr}
            </button>
          ))}
        </div>
      </div>

      {/* High-Visibility Exam Traps */}
      <section id="exam-traps" className="scroll-mt-20 space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-zinc-100">
            أشهر الأفخاخ الامتحانية في TM112
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {EXAM_TRAPS.map((trap) => (
            <article
              key={trap.id}
              id={trap.id}
              className="scroll-mt-20 rounded-xl border border-amber-300/70 dark:border-amber-700/50 bg-white dark:bg-zinc-900 p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-amber-700 dark:text-amber-400">{trap.tag}</span>
                <span dir="ltr" className="font-sans text-slate-500 dark:text-zinc-400">
                  {trap.titleEn}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50">
                {trap.titleAr}
              </h3>

              <CodeBlock code={trap.wrongCode} compact onCopy={onToast} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/70 dark:bg-rose-500/10 p-2.5">
                  <div className="flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400 mb-1">
                    <XCircle className="h-3.5 w-3.5" />
                    <span>التوقع الشائع الخاطئ</span>
                  </div>
                  <pre dir="ltr" className="font-mono text-[11.5px] text-rose-900 dark:text-rose-200 whitespace-pre-wrap">
                    {trap.wrongExpectation}
                  </pre>
                </div>
                <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-500/10 p-2.5">
                  <div className="flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>الناتج الفعلي الصحيح</span>
                  </div>
                  <pre dir="ltr" className="font-mono text-[11.5px] text-emerald-900 dark:text-emerald-200 whitespace-pre-wrap">
                    {trap.actualResult}
                  </pre>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                {trap.explanationAr}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Structured Reference Tables */}
      <div className="space-y-8">
        {CHEAT_SECTIONS.map((sec) => (
          <section key={sec.id} id={sec.id} className="scroll-mt-20 space-y-3">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
                  {sec.titleAr}
                </h2>
                <span dir="ltr" className="font-sans text-xs text-slate-500 dark:text-zinc-400">
                  {sec.titleEn}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {sec.summaryAr}
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <table className="w-full text-xs sm:text-[13px]">
                <thead className="bg-slate-50 dark:bg-zinc-950 text-slate-600 dark:text-zinc-400 border-b border-slate-200 dark:border-zinc-800">
                  <tr>
                    <th className="px-4 py-3 text-left font-mono" dir="ltr">
                      Syntax
                    </th>
                    <th className="px-4 py-3 text-right font-semibold">الوصف</th>
                    <th className="px-4 py-3 text-left font-mono" dir="ltr">
                      Example
                    </th>
                    <th className="px-4 py-3 text-left font-mono" dir="ltr">
                      Result
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/80">
                  {sec.rows.map((row, i) => (
                    <tr
                      key={i}
                      className="hover:bg-slate-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                    >
                      <td
                        dir="ltr"
                        className="px-4 py-3 font-mono font-medium text-sky-700 dark:text-sky-400 whitespace-nowrap"
                      >
                        {row.syntax}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-zinc-200">
                        {row.descriptionAr}
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 py-3 font-mono text-slate-700 dark:text-zinc-300 whitespace-nowrap"
                      >
                        {row.example}
                      </td>
                      <td
                        dir="ltr"
                        className="px-4 py-3 font-mono font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap"
                      >
                        {row.result}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {sec.notesAr && sec.notesAr.length > 0 && (
              <ul className="space-y-1 text-xs text-slate-600 dark:text-zinc-400 list-disc pr-5">
                {sec.notesAr.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};
