import { getAvailableTopics, generateQuestion } from "./questionGenerator.js";

const masteryFor = (progress, skill) => progress.mastery[skill] ?? { correct: 0, incorrect: 0, supportLevel: 0 };

export const createProgress = ({ grade = 1, topicIds, mode = "normal" } = {}) => ({
  grade,
  topicIds,
  mode,
  attempts: 0,
  streak: 0,
  mastery: {},
  reviewQueue: [],
  recentSignatures: [],
  lastSkill: null,
});

const selectPracticeTarget = (progress, topics) => {
  const dueReview = progress.reviewQueue
    .filter((review) => review.dueAttempt <= progress.attempts)
    .sort((left, right) => left.dueAttempt - right.dueAttempt)[0];
  if (dueReview) return { ...dueReview, topicId: dueReview.skill, reason: dueReview.kind };

  const scored = topics.map((topic) => ({ topic, mastery: masteryFor(progress, topic.id) }));
  const minimumScore = Math.min(...scored.map(({ mastery }) => mastery.correct - mastery.incorrect * 2));
  const weakest = scored.filter(({ mastery }) => mastery.correct - mastery.incorrect * 2 === minimumScore);
  const alternative = weakest.filter(({ topic }) => topic.id !== progress.lastSkill);
  return { topicId: (alternative[0] ?? weakest[0]).topic.id, reason: "practice" };
};

export const planNextQuestion = (progress) => {
  const topics = getAvailableTopics(progress.grade, progress.topicIds);
  if (!topics.length) throw new Error(`No playable topics configured for grade ${progress.grade}`);

  const target = selectPracticeTarget(progress, topics);
  // Mode is selected before the session and remains the only source of
  // mathematical difficulty. Review kind and player performance choose the
  // next skill, never the Normal/Hard template.
  const difficulty = progress.mode;

  return { ...target, difficulty };
};

export const createNextQuestion = (progress, random = Math.random) => {
  const plan = planNextQuestion(progress);
  const question = generateQuestion({
    grade: progress.grade,
    topicId: plan.topicId,
    difficulty: plan.difficulty,
    recentSignatures: progress.recentSignatures,
    random,
  });
  return { ...question, selectionReason: plan.reason };
};

export const recordAnswer = (progress, question, correct) => {
  const before = masteryFor(progress, question.skill);
  const mastery = {
    ...progress.mastery,
    [question.skill]: {
      correct: before.correct + (correct ? 1 : 0),
      incorrect: before.incorrect + (correct ? 0 : 1),
      supportLevel: correct ? Math.max(0, before.supportLevel - 1) : before.supportLevel + 1,
    },
  };
  const attempts = progress.attempts + 1;
  // Consume only the review that produced this question. A future recheck for
  // the same skill must remain queued while intervening practice is answered.
  let consumedReview = false;
  const reviewQueue = progress.reviewQueue.filter((review) => {
    const isCurrentReview =
      !consumedReview &&
      review.skill === question.skill &&
      review.kind === question.selectionReason &&
      review.dueAttempt <= progress.attempts;
    if (isCurrentReview) consumedReview = true;
    return !isCurrentReview;
  });

  if (!correct) {
    reviewQueue.push(
      { skill: question.skill, dueAttempt: attempts, kind: "reinforce" },
      { skill: question.skill, dueAttempt: attempts + 4, kind: "recheck" },
    );
  }

  return {
    ...progress,
    attempts,
    streak: correct ? progress.streak + 1 : 0,
    mastery,
    reviewQueue,
    recentSignatures: [...progress.recentSignatures, question.signature].slice(-5),
    lastSkill: question.skill,
  };
};
