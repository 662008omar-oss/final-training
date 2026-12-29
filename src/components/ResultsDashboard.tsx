import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Printer,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { THEORY_QUESTIONS } from '../data';
import { ExamAttempt, TOPIC_LABELS, TopicKey } from '../types';
import { formatDateAr, formatDuration, isQuestionCorrect } from '../utils/helpers';
import { CodeBlock } from './CodeBlock';

interface ResultsDashboardProps {
  attempt: ExamAttempt;
  history: ExamAttempt[];
  onBackToExam: () => void;
  onRetryWrong: (wrongIds: number[]) => void;
  onCopyToast: (msg: string) => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  attempt,
  history,
  onBackToExam,
  onRetryWrong,
  onCopyToast,
}) => {
  const [reviewFilter, setReviewFilter] = useState<'wrong' | 'all' | 'unanswered'>('wrong');

  const scopedQuestions = useMemo(() => {
    if (attempt.scope === 'MCQ') return THEORY_QUESTIONS.filter((q) => q.section === 'MCQ');
    if (attempt.scope === 'TF') return THEORY_QUESTIONS.filter((q) => q.section === 'TF');
    if (attempt.scope === 'retry') {
      const ids = new Set(Object.keys(attempt.answersSnapshot).map(Number));
      return THEORY_QUESTIONS.filter((q) => ids.has(q.id));
    }
    return THEORY_QUESTIONS;
  }, [attempt]);

  const wrongIds = useMemo(() => {
    return scopedQuestions
      .filter((q) => !isQuestionCorrect(q, attempt.answersSnapshot[q.id]))
      .map((q) => q.id);
  }, [scopedQuestions, attempt.answersSnapshot]);

  const reviewItems = useMemo(() => {
    return scopedQuestions.filter((q) => {
      const ans = attempt.answersSnapshot[q.id];
      const ok = isQuestionCorrect(q, ans);
      if (reviewFilter === 'wrong') return !ok && ans !== undefined;
      if (reviewFilter === 'unanswered') return ans === undefined;
      return true;
    });
  }, [scopedQuestions, attempt.answersSnapshot, reviewFilter]);

  const topicStats = useMemo(() => {
    return (Object.keys(TOPIC_LABELS) as TopicKey[])
      .map((key) => {
        const entry = attempt.topicBreakdown[key] ?? { correct: 0, total: 0 };
        const pct = entry.total > 0 ? Math.round((entry.correct / entry.total) * 100) : 0;
        return { key, ...entry, pct };
      })
      .filter((t) => t.total > 0);
  }, [attempt.topicBreakdown]);

  const weakTopics = topicStats.filter((t) => t.pct < 65).sort((a, b) => a.pct - b.pct);

  const mcqPct = attempt.mcqTotal > 0 ? Math.round((attempt.mcqCorrect / attempt.mcqTotal) * 100) : 0;
  const tfPct = attempt.tfTotal > 0 ? Math.round((attempt.tfCorrect / attempt.tfTotal) * 100) : 0;

  return (
    <div className="space-y-8">
      {/* Header actions */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToExam}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          <ArrowRight className="h-4 w-4" />
          <span>العودة إلى بنك الأسئلة</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {wrongIds.length > 0 && (
            <button
              type="button"
              onClick={() => onRetryWrong(wrongIds)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" />
              <span>إعادة الأخطاء فقط ({wrongIds.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="h-4 w-4" />
            <span>طباعة / تصدير التقرير</span>
          </button>
        </div>
      </div>

      {/* Print-only report title */}
      <div className="print-only hidden border-b border-slate-300 pb-4 mb-4">
        <h1 className="text-2xl font-bold text-slate-900">
          تقرير نتيجة الامتحان النظري — TM112 (Lecture 3: Python)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          تاريخ المحاولة: {formatDateAr(attempt.timestamp)} · المدة: {formatDuration(attempt.durationSec)}
        </p>
      </div>

      {/* Score Overview Card */}
      <section className="print-card rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 mb-2">
              <span>تقرير الأداء</span>
              <span aria-hidden="true">·</span>
              <span>
                {attempt.scope === 'all'
                  ? 'الامتحان الكامل (200 سؤال)'
                  : attempt.scope === 'MCQ'
                    ? 'اختيار من متعدد (100)'
                    : attempt.scope === 'TF'
                      ? 'صح أم خطأ (100)'
                      : 'إعادة الأخطاء'}
              </span>
              <span aria-hidden="true">·</span>
              <span dir="ltr" className="font-mono tabular-nums">
                {formatDuration(attempt.durationSec)}
              </span>
            </div>

            <div className="flex items-baseline gap-3">
              <span
                dir="ltr"
                className="font-mono text-4xl sm:text-5xl font-bold tabular-nums text-slate-900 dark:text-zinc-50"
              >
                {attempt.correctCount}
                <span className="text-xl sm:text-2xl text-slate-400 dark:text-zinc-500 font-medium">
                  /{attempt.totalQuestions}
                </span>
              </span>
              <span
                dir="ltr"
                className="font-mono text-xl font-semibold tabular-nums text-sky-600 dark:text-sky-400"
              >
                {attempt.percentage.toFixed(1)}%
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 text-sm font-semibold">
              {attempt.passed ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
                  <Award className="h-4 w-4" />
                  ناجح (Passed — ≥ 50%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
                  <XCircle className="h-4 w-4" />
                  يحتاج مراجعة إضافية (&lt; 50%)
                </span>
              )}
            </div>
          </div>

          {/* Section breakdown bars */}
          <div className="w-full md:w-80 space-y-4">
            {attempt.mcqTotal > 0 && (
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-zinc-300">
                    القسم A: اختيار من متعدد
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums text-slate-600 dark:text-zinc-400">
                    {attempt.mcqCorrect}/{attempt.mcqTotal} ({mcqPct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-sky-600 dark:bg-sky-500 transition-all duration-300"
                    style={{ width: `${mcqPct}%` }}
                  />
                </div>
              </div>
            )}
            {attempt.tfTotal > 0 && (
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-slate-700 dark:text-zinc-300">
                    القسم B: صح أم خطأ
                  </span>
                  <span dir="ltr" className="font-mono tabular-nums text-slate-600 dark:text-zinc-400">
                    {attempt.tfCorrect}/{attempt.tfTotal} ({tfPct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-teal-600 dark:bg-teal-500 transition-all duration-300"
                    style={{ width: `${tfPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Topic Breakdown & Weak Areas */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="print-card lg:col-span-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100 mb-5">
            التحليل حسب الموضوع
          </h2>
          <div className="space-y-4">
            {topicStats.map((t) => {
              const barColor =
                t.pct >= 80
                  ? 'bg-emerald-600 dark:bg-emerald-500'
                  : t.pct >= 65
                    ? 'bg-sky-600 dark:bg-sky-500'
                    : 'bg-rose-600 dark:bg-rose-500';
              return (
                <div key={t.key}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-zinc-200">
                      {TOPIC_LABELS[t.key].ar}
                      <span className="text-slate-400 dark:text-zinc-500 mx-1.5">·</span>
                      <span dir="ltr" className="text-slate-500 dark:text-zinc-400 font-sans">
                        {TOPIC_LABELS[t.key].en}
                      </span>
                    </span>
                    <span dir="ltr" className="font-mono tabular-nums text-slate-600 dark:text-zinc-300">
                      {t.correct}/{t.total} ({t.pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${barColor} transition-all duration-300`}
                      style={{ width: `${t.pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="print-card rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-zinc-100 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            <span>نقاط تحتاج تركيزاً</span>
          </h2>
          {weakTopics.length === 0 ? (
            <div className="text-sm text-emerald-700 dark:text-emerald-400 leading-relaxed">
              أداء متوازن وممتاز في جميع الموضوعات (65% فأعلى).
            </div>
          ) : (
            <ul className="space-y-3">
              {weakTopics.map((wt) => (
                <li
                  key={wt.key}
                  className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-2.5 last:border-0 last:pb-0 text-sm"
                >
                  <span className="font-medium text-slate-800 dark:text-zinc-200">
                    {TOPIC_LABELS[wt.key].ar}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-semibold tabular-nums text-rose-600 dark:text-rose-400"
                  >
                    {wt.pct}%
                  </span>
                </li>
              ))}
            </ul>
          )}

          {/* Recent 5 attempts */}
          {history.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-200 dark:border-zinc-800">
              <h3 className="text-xs font-bold text-slate-600 dark:text-zinc-400 mb-3">
                آخر المحاولات المحفوظة (حتى 5)
              </h3>
              <div className="space-y-2">
                {history.slice(0, 5).map((h) => (
                  <div
                    key={h.id}
                    className="flex items-center justify-between text-xs text-slate-600 dark:text-zinc-400"
                  >
                    <span className="truncate">{formatDateAr(h.timestamp)}</span>
                    <span
                      dir="ltr"
                      className="font-mono tabular-nums font-medium text-slate-800 dark:text-zinc-200 shrink-0 mr-2"
                    >
                      {h.correctCount}/{h.totalQuestions} ({h.percentage.toFixed(0)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Full Answer Review */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-100">
            مراجعة الإجابات التفصيلية
          </h2>
          <div className="no-print inline-flex items-center gap-1 rounded-lg bg-slate-200/70 dark:bg-zinc-900 p-1">
            {(
              [
                { id: 'wrong', label: 'الأخطاء فقط' },
                { id: 'unanswered', label: 'غير المجاب' },
                { id: 'all', label: 'الكل' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReviewFilter(opt.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  reviewFilter === opt.id
                    ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                    : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {reviewItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center text-sm text-slate-500 dark:text-zinc-400">
            لا توجد أسئلة ضمن هذا الفلتر.
          </div>
        ) : (
          <div className="space-y-4">
            {reviewItems.map((q) => {
              const userAns = attempt.answersSnapshot[q.id];
              const correct = isQuestionCorrect(q, userAns);
              const userLabel =
                userAns === undefined
                  ? 'لم يُجب'
                  : q.section === 'MCQ'
                    ? `${['A', 'B', 'C', 'D'][userAns as number]}: ${q.options[userAns as number]}`
                    : userAns
                      ? 'True'
                      : 'False';
              const keyLabel =
                q.section === 'MCQ'
                  ? `${['A', 'B', 'C', 'D'][q.correctIndex]}: ${q.options[q.correctIndex]}`
                  : q.answer
                    ? 'True'
                    : 'False';

              return (
                <article
                  key={q.id}
                  className="print-card rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-zinc-400">
                      <span dir="ltr" className="font-mono font-semibold text-slate-800 dark:text-zinc-200">
                        Q{String(q.id).padStart(3, '0')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{q.section === 'MCQ' ? 'اختيار من متعدد' : 'صح أم خطأ'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{TOPIC_LABELS[q.topic].ar}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        correct
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {correct ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          إجابة صحيحة
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" />
                          {userAns === undefined ? 'غير مجاب' : 'إجابة خاطئة'}
                        </>
                      )}
                    </span>
                  </div>

                  <p dir="ltr" className="font-sans text-sm font-medium text-slate-900 dark:text-zinc-100 text-left">
                    {q.stem}
                  </p>
                  {q.code && <CodeBlock code={q.code} compact onCopy={onCopyToast} />}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                    <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/70 px-3 py-2">
                      <span className="text-slate-500 dark:text-zinc-400 block mb-0.5">إجابتك:</span>
                      <span
                        dir="ltr"
                        className={`font-mono font-medium block text-left ${
                          correct
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {userLabel}
                      </span>
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950/70 px-3 py-2">
                      <span className="text-slate-500 dark:text-zinc-400 block mb-0.5">
                        الإجابة المعتمدة:
                      </span>
                      <span
                        dir="ltr"
                        className="font-mono font-medium text-emerald-700 dark:text-emerald-400 block text-left"
                      >
                        {keyLabel}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed pt-1">
                    <span className="font-semibold text-slate-800 dark:text-zinc-100">التعليل: </span>
                    {q.rationaleAr}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
