import { ExamAttempt, PersistedState, TheoryQuestion, TopicKey } from '../types';

export const STORAGE_KEY = 'tm112_python_prep_v1';
export const THEME_KEY = 'tm112_theme';

export const DEFAULT_STATE: PersistedState = {
  answers: {},
  flags: [],
  submittedExam: null,
  history: [],
  masteredProblems: [],
  bookmarkedProblems: [],
  bookmarkedExamples: [],
  examHallMode: false,
  showOptionGloss: false,
};

export function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      answers: parsed.answers && typeof parsed.answers === 'object' ? parsed.answers : {},
      flags: Array.isArray(parsed.flags) ? parsed.flags : [],
      submittedExam: parsed.submittedExam ?? null,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 5) : [],
      masteredProblems: Array.isArray(parsed.masteredProblems) ? parsed.masteredProblems : [],
      bookmarkedProblems: Array.isArray(parsed.bookmarkedProblems) ? parsed.bookmarkedProblems : [],
      bookmarkedExamples: Array.isArray(parsed.bookmarkedExamples) ? parsed.bookmarkedExamples : [],
      examHallMode: Boolean(parsed.examHallMode),
      showOptionGloss: Boolean(parsed.showOptionGloss),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function isQuestionCorrect(q: TheoryQuestion, userAnswer: number | boolean | undefined): boolean {
  if (userAnswer === undefined) return false;
  if (q.section === 'MCQ') {
    return userAnswer === q.correctIndex;
  }
  return userAnswer === q.answer;
}

export function gradeQuestions(
  questions: TheoryQuestion[],
  answers: Record<number, number | boolean>,
  mode: 'exam' | 'practice' | 'retry',
  scope: 'all' | 'MCQ' | 'TF' | 'retry',
  durationSec: number,
): ExamAttempt {
  let correctCount = 0;
  let answeredCount = 0;
  let mcqCorrect = 0;
  let mcqTotal = 0;
  let tfCorrect = 0;
  let tfTotal = 0;

  const topicBreakdown: Record<TopicKey, { correct: number; total: number }> = {
    basics: { correct: 0, total: 0 },
    variables: { correct: 0, total: 0 },
    strings: { correct: 0, total: 0 },
    operators: { correct: 0, total: 0 },
    io_casting: { correct: 0, total: 0 },
    conditionals: { correct: 0, total: 0 },
    loops: { correct: 0, total: 0 },
    functions_math: { correct: 0, total: 0 },
  };

  const answersSnapshot: Record<number, number | boolean> = {};

  for (const q of questions) {
    topicBreakdown[q.topic].total += 1;
    if (q.section === 'MCQ') mcqTotal += 1;
    else tfTotal += 1;

    const ans = answers[q.id];
    if (ans !== undefined) {
      answeredCount += 1;
      answersSnapshot[q.id] = ans;
      if (isQuestionCorrect(q, ans)) {
        correctCount += 1;
        topicBreakdown[q.topic].correct += 1;
        if (q.section === 'MCQ') mcqCorrect += 1;
        else tfCorrect += 1;
      }
    }
  }

  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 1000) / 10 : 0;

  return {
    id: `att-${Date.now()}`,
    timestamp: new Date().toISOString(),
    mode,
    scope,
    totalQuestions,
    answeredCount,
    correctCount,
    mcqCorrect,
    mcqTotal,
    tfCorrect,
    tfTotal,
    percentage,
    passed: percentage >= 50,
    durationSec,
    answersSnapshot,
    topicBreakdown,
  };
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatDateAr(iso: string): string {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}
