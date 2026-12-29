import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Flag,
  Grid3X3,
  Send,
  XCircle,
} from 'lucide-react';
import { THEORY_QUESTIONS } from '../data';
import { ExamAttempt, PersistedState, TOPIC_LABELS, TopicKey } from '../types';
import { formatDuration, gradeQuestions, isQuestionCorrect } from '../utils/helpers';
import { CodeBlock } from './CodeBlock';
import { ResultsDashboard } from './ResultsDashboard';

interface TheoryModuleProps {
  state: PersistedState;
  onUpdateState: (updater: (prev: PersistedState) => PersistedState) => void;
  focusQuestionId: number | null;
  onClearFocus: () => void;
  onToast: (msg: string) => void;
}

type SectionFilter = 'all' | 'MCQ' | 'TF';
type QuizMode = 'practice' | 'exam';

export const TheoryModule: React.FC<TheoryModuleProps> = ({
  state,
  onUpdateState,
  focusQuestionId,
  onClearFocus,
  onToast,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>('all');
  const [topicFilter, setTopicFilter] = useState<TopicKey | 'all'>('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [mode, setMode] = useState<QuizMode>('practice');
  const [showMatrix, setShowMatrix] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [retryIds, setRetryIds] = useState<number[] | null>(null);
  const [retryAnswers, setRetryAnswers] = useState<Record<number, number | boolean>>({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  const activeAnswers = retryIds ? retryAnswers : state.answers;

  const filteredQuestions = useMemo(() => {
    if (retryIds) {
      const idSet = new Set(retryIds);
      return THEORY_QUESTIONS.filter((q) => idSet.has(q.id));
    }
    return THEORY_QUESTIONS.filter((q) => {
      if (sectionFilter !== 'all' && q.section !== sectionFilter) return false;
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      if (flaggedOnly && !state.flags.includes(q.id)) return false;
      return true;
    });
  }, [retryIds, sectionFilter, topicFilter, flaggedOnly, state.flags]);

  // Keep active index within range when filters change
  useEffect(() => {
    if (activeIndex >= filteredQuestions.length) {
      setActiveIndex(0);
    }
  }, [filteredQuestions.length, activeIndex]);

  // Jump to focused question from global search
  useEffect(() => {
    if (!focusQuestionId) return;
    setRetryIds(null);
    setSectionFilter('all');
    setTopicFilter('all');
    setFlaggedOnly(false);
    setShowResults(false);
    const idx = THEORY_QUESTIONS.findIndex((q) => q.id === focusQuestionId);
    if (idx >= 0) setActiveIndex(idx);
    onClearFocus();
  }, [focusQuestionId, onClearFocus]);

  // Optional exam timer
  useEffect(() => {
    if (!timerEnabled || showResults) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerEnabled, showResults]);

  const currentQuestion = filteredQuestions[activeIndex];
  const flagSet = useMemo(() => new Set(state.flags), [state.flags]);

  const handleSelectAnswer = (qId: number, value: number | boolean) => {
    if (retryIds) {
      setRetryAnswers((prev) => ({ ...prev, [qId]: value }));
      return;
    }
    onUpdateState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [qId]: value },
    }));
  };

  const handleToggleFlag = (qId: number) => {
    onUpdateState((prev) => {
      const exists = prev.flags.includes(qId);
      return {
        ...prev,
        flags: exists ? prev.flags.filter((id) => id !== qId) : [...prev.flags, qId],
      };
    });
  };

  const handleSubmitExam = () => {
    const scope = retryIds ? 'retry' : sectionFilter;
    const pool = retryIds
      ? filteredQuestions
      : sectionFilter === 'all'
        ? THEORY_QUESTIONS
        : THEORY_QUESTIONS.filter((q) => q.section === sectionFilter);

    const attempt: ExamAttempt = gradeQuestions(
      pool,
      activeAnswers,
      retryIds ? 'retry' : mode,
      scope,
      elapsedSec,
    );

    onUpdateState((prev) => ({
      ...prev,
      submittedExam: attempt,
      history: [attempt, ...prev.history].slice(0, 5),
    }));
    setTimerEnabled(false);
    setShowResults(true);
    onToast(`تم اعتماد النتيجة: ${attempt.correctCount}/${attempt.totalQuestions}`);
  };

  const handleStartRetry = (ids: number[]) => {
    setRetryIds(ids);
    setRetryAnswers({});
    setActiveIndex(0);
    setShowResults(false);
    setMode('practice');
    setElapsedSec(0);
    onToast(`بدء تدريب الأخطاء فقط (${ids.length} سؤال)`);
  };

  // Keyboard shortcuts for quiz
  useEffect(() => {
    if (showResults || !currentQuestion) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(filteredQuestions.length - 1, i + 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        handleToggleFlag(currentQuestion.id);
      } else if (currentQuestion.section === 'MCQ' && ['1', '2', '3', '4'].includes(e.key)) {
        e.preventDefault();
        handleSelectAnswer(currentQuestion.id, Number(e.key) - 1);
      } else if (currentQuestion.section === 'TF') {
        if (e.key.toLowerCase() === 't' || e.key.toLowerCase() === 'a') {
          e.preventDefault();
          handleSelectAnswer(currentQuestion.id, true);
        } else if (e.key.toLowerCase() === 'b' || e.key.toLowerCase() === 'x') {
          e.preventDefault();
          handleSelectAnswer(currentQuestion.id, false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (showResults && state.submittedExam) {
    return (
      <ResultsDashboard
        attempt={state.submittedExam}
        history={state.history}
        onBackToExam={() => {
          setShowResults(false);
          setRetryIds(null);
        }}
        onRetryWrong={handleStartRetry}
        onCopyToast={onToast}
      />
    );
  }

  const totalAnswered = Object.keys(state.answers).length;
  const userAns = currentQuestion ? activeAnswers[currentQuestion.id] : undefined;
  const showInstantFeedback = mode === 'practice' && userAns !== undefined;
  const isCurrentCorrect = currentQuestion ? isQuestionCorrect(currentQuestion, userAns) : false;

  return (
    <div className="space-y-6">
      {/* Compact Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-5">
        <div>
          <p className="text-xs font-medium text-sky-700 dark:text-sky-400 mb-1">
            القسم النظري المستقل · Lecture 3: Introduction to Python
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            {retryIds ? `تدريب إعادة الأخطاء (${retryIds.length} سؤال)` : 'بنك الأسئلة النظري — 200 سؤال'}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <span>القسم A: 100 اختيار من متعدد</span>
            <span aria-hidden="true">·</span>
            <span>القسم B: 100 صح أم خطأ</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono tabular-nums">
              Answered: {totalAnswered}/200
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {retryIds && (
            <button
              type="button"
              onClick={() => {
                setRetryIds(null);
                setActiveIndex(0);
              }}
              className="rounded-lg border border-slate-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              العودة لبنك الـ 200
            </button>
          )}
          {state.submittedExam && (
            <button
              type="button"
              onClick={() => setShowResults(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <BarChart3 className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
              <span>آخر نتيجة ({state.submittedExam.correctCount}/{state.submittedExam.totalQuestions})</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSubmitExam}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="h-3.5 w-3.5" />
            <span>تسليم وحساب النتيجة</span>
          </button>
        </div>
      </div>

      {/* Controls Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3">
        {/* Section filter */}
        <div className="flex flex-wrap items-center gap-2">
          {!retryIds && (
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-zinc-950 p-1">
              {(
                [
                  { id: 'all', label: 'الكل (200)' },
                  { id: 'MCQ', label: 'MCQ (100)' },
                  { id: 'TF', label: 'T/F (100)' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSectionFilter(s.id);
                    setActiveIndex(0);
                  }}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    sectionFilter === s.id
                      ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 shadow-sm'
                      : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {!retryIds && (
            <select
              value={topicFilter}
              onChange={(e) => {
                setTopicFilter(e.target.value as TopicKey | 'all');
                setActiveIndex(0);
              }}
              aria-label="تصفية حسب الموضوع"
              className="h-9 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 text-xs font-medium text-slate-700 dark:text-zinc-200 outline-none cursor-pointer"
            >
              <option value="all">كل الموضوعات</option>
              {(Object.keys(TOPIC_LABELS) as TopicKey[]).map((key) => (
                <option key={key} value={key}>
                  {TOPIC_LABELS[key].ar}
                </option>
              ))}
            </select>
          )}

          {!retryIds && (
            <button
              type="button"
              onClick={() => {
                setFlaggedOnly((v) => !v);
                setActiveIndex(0);
              }}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                flaggedOnly
                  ? 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              <span>المعلّمة ({state.flags.length})</span>
            </button>
          )}
        </div>

        {/* Mode & view toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-zinc-950 p-1">
            <button
              type="button"
              onClick={() => setMode('practice')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'practice'
                  ? 'bg-white dark:bg-zinc-800 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              تدريب فوري
            </button>
            <button
              type="button"
              onClick={() => setMode('exam')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'exam'
                  ? 'bg-white dark:bg-zinc-800 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-zinc-400'
              }`}
            >
              وضع الامتحان
            </button>
          </div>

          <button
            type="button"
            onClick={() => setTimerEnabled((v) => !v)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              timerEnabled
                ? 'border-sky-400 dark:border-sky-600 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300'
                : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
            title="تشغيل/إيقاف المؤقت"
          >
            <Clock className="h-3.5 w-3.5" />
            <span dir="ltr" className="font-mono tabular-nums">
              {formatDuration(elapsedSec)}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateState((prev) => ({ ...prev, examHallMode: !prev.examHallMode }))
            }
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              state.examHallMode
                ? 'border-slate-900 dark:border-zinc-200 bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900'
                : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
            title="إخفاء الترجمة العربية لمحاكاة قاعة الامتحان"
          >
            {state.examHallMode ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>قاعة الامتحان</span>
          </button>

          {!state.examHallMode && (
            <button
              type="button"
              onClick={() =>
                onUpdateState((prev) => ({ ...prev, showOptionGloss: !prev.showOptionGloss }))
              }
              className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                state.showOptionGloss
                  ? 'border-sky-400 dark:border-sky-600 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300'
                  : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
              }`}
            >
              ترجمة الخيارات
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowMatrix((v) => !v)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              showMatrix
                ? 'border-sky-400 dark:border-sky-600 bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300'
                : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800'
            }`}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
            <span>خريطة الأسئلة</span>
          </button>
        </div>
      </div>

      {/* Main Split: Question Stage + Optional Navigator Matrix */}
      <div className={`grid grid-cols-1 gap-6 ${showMatrix ? 'xl:grid-cols-12' : ''}`}>
        <div className={showMatrix ? 'xl:col-span-8' : 'max-w-4xl mx-auto w-full'}>
          {!currentQuestion ? (
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center">
              <p className="text-sm text-slate-600 dark:text-zinc-400">
                لا توجد أسئلة مطابقة للفلاتر المحددة حالياً.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFlaggedOnly(false);
                  setTopicFilter('all');
                  setSectionFilter('all');
                }}
                className="mt-4 rounded-lg bg-sky-600 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700 transition-colors cursor-pointer"
              >
                إظهار جميع الأسئلة (200)
              </button>
            </div>
          ) : (
            <article className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm space-y-6">
              {/* Question Metadata Row */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800 pb-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-zinc-400">
                  <span
                    dir="ltr"
                    className="font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-zinc-50"
                  >
                    Q{String(currentQuestion.id).padStart(3, '0')}
                    <span className="font-normal text-slate-400 dark:text-zinc-500"> / 200</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {currentQuestion.section === 'MCQ'
                      ? 'Section A · MCQ'
                      : 'Section B · True / False'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{TOPIC_LABELS[currentQuestion.topic].ar}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFlag(currentQuestion.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    flagSet.has(currentQuestion.id)
                      ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'text-slate-500 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{flagSet.has(currentQuestion.id) ? 'معلّم للمراجعة' : 'علّم للمراجعة'}</span>
                </button>
              </div>

              {/* English Question Stem (strict LTR) */}
              <div className="space-y-3">
                <h2
                  dir="ltr"
                  className="font-sans text-lg sm:text-[19px] font-semibold leading-relaxed text-slate-900 dark:text-zinc-50 text-left"
                >
                  {currentQuestion.stem}
                </h2>

                {/* Subtle compact Arabic gloss directly below stem (hidden in Exam-Hall Mode) */}
                {!state.examHallMode && (
                  <p
                    dir="rtl"
                    className="text-[13.5px] leading-relaxed text-slate-500 dark:text-zinc-400"
                  >
                    {currentQuestion.stemAr}
                  </p>
                )}

                {currentQuestion.code && (
                  <div className="pt-1">
                    <CodeBlock code={currentQuestion.code} label="Python Snippet" onCopy={onToast} />
                  </div>
                )}
              </div>

              {/* Options */}
              {currentQuestion.section === 'MCQ' ? (
                <div className="space-y-2.5" role="radiogroup" aria-label="خيارات الإجابة">
                  {currentQuestion.options.map((opt, idx) => {
                    const letter = ['A', 'B', 'C', 'D'][idx];
                    const selected = userAns === idx;
                    const isKey = currentQuestion.correctIndex === idx;

                    let style =
                      'border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-950/60 hover:border-sky-400 dark:hover:border-sky-600 text-slate-800 dark:text-zinc-100';

                    if (showInstantFeedback) {
                      if (isKey) {
                        style =
                          'border-emerald-500 dark:border-emerald-500/80 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100';
                      } else if (selected && !isKey) {
                        style =
                          'border-rose-500 dark:border-rose-500/80 bg-rose-50 dark:bg-rose-500/10 text-rose-950 dark:text-rose-100';
                      } else {
                        style =
                          'border-slate-200/70 dark:border-zinc-800/70 bg-transparent text-slate-500 dark:text-zinc-500';
                      }
                    } else if (selected) {
                      style =
                        'border-sky-600 dark:border-sky-500 bg-sky-50 dark:bg-sky-500/10 text-sky-950 dark:text-sky-100';
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectAnswer(currentQuestion.id, idx)}
                        className={`w-full rounded-xl border px-4 py-3.5 transition-colors cursor-pointer ${style}`}
                      >
                        <div dir="ltr" className="flex items-start justify-between gap-3 text-left">
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-md font-mono text-xs font-bold shrink-0 ${
                                showInstantFeedback && isKey
                                  ? 'bg-emerald-600 text-white'
                                  : showInstantFeedback && selected && !isKey
                                    ? 'bg-rose-600 text-white'
                                    : selected
                                      ? 'bg-sky-600 text-white'
                                      : 'bg-white dark:bg-zinc-900 border border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300'
                              }`}
                            >
                              {letter}
                            </span>
                            <span className="font-mono text-[13.5px] leading-snug pt-0.5">
                              {opt}
                            </span>
                          </div>
                          {showInstantFeedback && isKey && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                          )}
                          {showInstantFeedback && selected && !isKey && (
                            <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-1" />
                          )}
                        </div>
                        {!state.examHallMode && state.showOptionGloss && (
                          <div
                            dir="rtl"
                            className="mt-1.5 mr-9 text-right text-xs text-slate-500 dark:text-zinc-400"
                          >
                            {currentQuestion.optionsAr[idx]}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="صح أم خطأ">
                  {([
                    { value: true, label: 'True', labelAr: 'صح' },
                    { value: false, label: 'False', labelAr: 'خطأ' },
                  ] as const).map((choice) => {
                    const selected = userAns === choice.value;
                    const isKey = currentQuestion.answer === choice.value;

                    let style =
                      'border-slate-200 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-950/60 hover:border-sky-400 dark:hover:border-sky-600 text-slate-900 dark:text-zinc-100';

                    if (showInstantFeedback) {
                      if (isKey) {
                        style =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-100';
                      } else if (selected && !isKey) {
                        style =
                          'border-rose-500 bg-rose-50 dark:bg-rose-500/10 text-rose-900 dark:text-rose-100';
                      } else {
                        style =
                          'border-slate-200/70 dark:border-zinc-800/70 bg-transparent text-slate-400 dark:text-zinc-500';
                      }
                    } else if (selected) {
                      style =
                        'border-sky-600 dark:border-sky-500 bg-sky-50 dark:bg-sky-500/10 text-sky-900 dark:text-sky-100';
                    }

                    return (
                      <button
                        key={String(choice.value)}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => handleSelectAnswer(currentQuestion.id, choice.value)}
                        className={`flex items-center justify-between rounded-xl border px-5 py-4 transition-colors cursor-pointer ${style}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span dir="ltr" className="font-mono text-base font-bold">
                            {choice.label}
                          </span>
                          {!state.examHallMode && (
                            <span className="text-xs text-slate-500 dark:text-zinc-400">
                              ({choice.labelAr})
                            </span>
                          )}
                        </div>
                        {showInstantFeedback && isKey && (
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        )}
                        {showInstantFeedback && selected && !isKey && (
                          <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Instant Explanation in Practice Mode */}
              {showInstantFeedback && (
                <div
                  className={`rounded-xl border p-4 text-sm leading-relaxed ${
                    isCurrentCorrect
                      ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-950 dark:text-emerald-100'
                      : 'border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-500/10 text-rose-950 dark:text-rose-100'
                  }`}
                >
                  <div className="flex items-center gap-2 font-bold mb-1">
                    {isCurrentCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                        <span>إجابة صحيحة</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                        <span>إجابة غير صحيحة</span>
                      </>
                    )}
                  </div>
                  <p className="text-[13.5px] opacity-90">{currentQuestion.rationaleAr}</p>
                </div>
              )}

              {/* Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-zinc-800 pt-5">
                <button
                  type="button"
                  disabled={activeIndex === 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-zinc-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                  <span>السابق</span>
                </button>

                <span dir="ltr" className="font-mono text-xs tabular-nums text-slate-500 dark:text-zinc-400">
                  {activeIndex + 1} / {filteredQuestions.length}
                </span>

                <button
                  type="button"
                  disabled={activeIndex >= filteredQuestions.length - 1}
                  onClick={() =>
                    setActiveIndex((i) => Math.min(filteredQuestions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-zinc-100 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 hover:bg-slate-800 dark:hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <span>التالي</span>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>

              <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] text-slate-400 dark:text-zinc-500 pt-1">
                <span>اختصارات:</span>
                <span><kbd className="font-mono">1-4</kbd> اختيار MCQ</span>
                <span><kbd className="font-mono">T / X</kbd> صح / خطأ</span>
                <span><kbd className="font-mono">F</kbd> تعليم</span>
                <span><kbd className="font-mono">← →</kbd> تنقل</span>
              </div>
            </article>
          )}
        </div>

        {/* Navigator Matrix */}
        {showMatrix && (
          <aside className="xl:col-span-4 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 h-fit max-h-[75vh] flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
                خريطة الأسئلة ({filteredQuestions.length})
              </h3>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                <span>مجاب</span>
                <span>·</span>
                <span className="text-amber-600 dark:text-amber-400">معلّم</span>
              </div>
            </div>
            <div dir="ltr" className="grid grid-cols-8 sm:grid-cols-10 xl:grid-cols-6 gap-1.5 overflow-y-auto pr-1">
              {filteredQuestions.map((q, idx) => {
                const ans = activeAnswers[q.id];
                const isFlag = flagSet.has(q.id);
                const isCurrent = idx === activeIndex;
                const correct = mode === 'practice' && ans !== undefined && isQuestionCorrect(q, ans);
                const wrong = mode === 'practice' && ans !== undefined && !isQuestionCorrect(q, ans);

                let cls =
                  'bg-slate-100 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-400 border-transparent';
                if (correct) {
                  cls =
                    'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-400/50';
                } else if (wrong) {
                  cls =
                    'bg-rose-100 dark:bg-rose-500/20 text-rose-800 dark:text-rose-300 border-rose-400/50';
                } else if (ans !== undefined) {
                  cls =
                    'bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border-sky-400/50';
                }
                if (isFlag) {
                  cls += ' ring-2 ring-amber-400';
                }
                if (isCurrent) {
                  cls += ' ring-2 ring-slate-900 dark:ring-zinc-100';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`h-8 rounded-md border font-mono text-[11px] font-semibold tabular-nums transition-colors cursor-pointer ${cls}`}
                    title={`Question ${q.id}`}
                  >
                    {q.id}
                  </button>
                );
              })}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
