import { createNextQuestion, recordAnswer } from "./progressEngine.js";

/**
 * How many questions are known in advance. The aquarium seeds itself with this
 * many answers, so the number the player needs is already swimming when the
 * question appears instead of arriving from the edge a moment too late.
 */
export const QUESTION_LOOKAHEAD = 3;

/**
 * Look ahead by planning the coming questions as if each were answered
 * correctly. The real progress still records what actually happened, so mastery
 * and the review queue are untouched — a review simply surfaces once the
 * already-planned questions have been played rather than on the very next turn.
 */
/**
 * Plan one question whose answer is not already waiting in the queue. Two
 * queued questions sharing an answer would share a single fish, and catching it
 * would leave the following question without one — so they are kept distinct.
 * If the topic is too narrow to offer another answer, a repeat is accepted
 * rather than looping forever.
 */
const planDistinct = (progress, taken, random) => {
  let question = createNextQuestion(progress, random);
  for (let attempt = 0; attempt < 12 && taken.includes(question.answer); attempt += 1) {
    question = createNextQuestion(progress, random);
  }
  return question;
};

const planAhead = (progress, count, random) => {
  const questions = [];
  let planning = progress;
  for (let index = 0; index < count; index += 1) {
    const question = planDistinct(planning, questions.map((q) => q.answer), random);
    questions.push(question);
    planning = recordAnswer(planning, question, true);
  }
  return questions;
};

export const createQuestionQueue = (progress, random = Math.random) => ({
  progress,
  queue: planAhead(progress, QUESTION_LOOKAHEAD, random),
});

/**
 * Retire the question on screen and plan one more, so the queue always holds
 * `QUESTION_LOOKAHEAD` questions. The newcomer is planned from the real
 * progress plus the questions still waiting, which is what stops it repeating
 * one of them.
 */
export const advanceQuestionQueue = ({ progress, queue }, correct, random = Math.random) => {
  const [asked, ...waiting] = queue;
  const nextProgress = recordAnswer(progress, asked, correct);

  let planning = nextProgress;
  for (const question of waiting) planning = recordAnswer(planning, question, true);

  return {
    progress: nextProgress,
    queue: [...waiting, planDistinct(planning, waiting.map((q) => q.answer), random)],
  };
};

/** The numbers the aquarium has to be carrying right now. */
export const queuedAnswers = ({ queue }) => queue.map((question) => question.answer);
