export type TabKey = 'theory' | 'practical' | 'examples' | 'cheatsheet';

export type TopicKey =
  | 'basics'
  | 'variables'
  | 'strings'
  | 'operators'
  | 'io_casting'
  | 'conditionals'
  | 'loops'
  | 'functions_math';

export const TOPIC_LABELS: Record<TopicKey, { ar: string; en: string }> = {
  basics: { ar: 'الأساسيات والطباعة', en: 'Basics & Output' },
  variables: { ar: 'المتغيرات والأنواع', en: 'Variables & Types' },
  strings: { ar: 'النصوص والفهرسة', en: 'Strings & Slicing' },
  operators: { ar: 'العمليات والمنطق', en: 'Operators & Logic' },
  io_casting: { ar: 'الإدخال والتحويل', en: 'Input & Casting' },
  conditionals: { ar: 'الشروط if/elif/else', en: 'Conditionals' },
  loops: { ar: 'الحلقات for/while', en: 'Loops & Control' },
  functions_math: { ar: 'الدوال المدمجة وmath', en: 'Built-ins & math' },
};

export interface BaseQuestion {
  id: number;
  section: 'MCQ' | 'TF';
  topic: TopicKey;
  stem: string;
  stemAr: string;
  code?: string;
  rationaleAr: string;
}

export interface MCQQuestion extends BaseQuestion {
  section: 'MCQ';
  options: [string, string, string, string];
  optionsAr: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

export interface TFQuestion extends BaseQuestion {
  section: 'TF';
  answer: boolean;
}

export type TheoryQuestion = MCQQuestion | TFQuestion;

export interface ExamAttempt {
  id: string;
  timestamp: string;
  mode: 'exam' | 'practice' | 'retry';
  scope: 'all' | 'MCQ' | 'TF' | 'retry';
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  mcqCorrect: number;
  mcqTotal: number;
  tfCorrect: number;
  tfTotal: number;
  percentage: number;
  passed: boolean;
  durationSec: number;
  answersSnapshot: Record<number, number | boolean>;
  topicBreakdown: Record<TopicKey, { correct: number; total: number }>;
}

export interface PracticalProblem {
  id: number;
  titleEn: string;
  titleAr: string;
  topic: TopicKey;
  difficulty: 'easy' | 'medium' | 'hard';
  statementAr: string;
  statementEn: string;
  inputReqAr: string;
  code: string;
  sampleStdin: string;
  expectedOutput: string;
  noteAr?: string;
  explanationAr: string;
}

export interface TraceRow {
  step: number;
  line: string;
  vars: Record<string, string>;
  output?: string;
  noteAr: string;
}

export interface CodeExample {
  id: number;
  titleEn: string;
  titleAr: string;
  topic: TopicKey;
  code: string;
  output: string;
  lineByLineAr: string[];
  trace?: {
    varNames: string[];
    rows: TraceRow[];
  };
}

export interface ExamTrap {
  id: string;
  titleAr: string;
  titleEn: string;
  wrongCode: string;
  wrongExpectation: string;
  actualResult: string;
  explanationAr: string;
  tag: string;
}

export interface CheatSection {
  id: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  rows: {
    syntax: string;
    descriptionAr: string;
    example: string;
    result: string;
  }[];
  notesAr?: string[];
}

export interface PersistedState {
  answers: Record<number, number | boolean>;
  flags: number[];
  submittedExam: ExamAttempt | null;
  history: ExamAttempt[];
  masteredProblems: number[];
  bookmarkedProblems: number[];
  bookmarkedExamples: number[];
  examHallMode: boolean;
  showOptionGloss: boolean;
}
