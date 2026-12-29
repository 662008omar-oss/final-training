import { TheoryQuestion } from '../types';
import { MCQ_QUESTIONS } from './mcqQuestions';
import { TF_QUESTIONS } from './tfQuestions';

export { MCQ_QUESTIONS } from './mcqQuestions';
export { TF_QUESTIONS } from './tfQuestions';
export { PRACTICAL_PROBLEMS } from './practicalProblems';
export { CODE_EXAMPLES } from './codeExamples';
export { CHEAT_SECTIONS, EXAM_TRAPS } from './cheatSheet';

// Strictly 200 theory questions in exact original order (1-100 MCQ, 101-200 T/F)
export const THEORY_QUESTIONS: TheoryQuestion[] = [
  ...MCQ_QUESTIONS,
  ...TF_QUESTIONS,
];
