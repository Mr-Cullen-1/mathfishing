import { getTopic, getPlayableTopics } from "../data/curriculum.js";

const randomInt = (min, max, random) => min + Math.floor(random() * (max - min + 1));
const choose = (items, random) => items[Math.floor(random() * items.length)];

const addition = (max, difficulty, random) => {
  if (difficulty === "hard") {
    const addend = randomInt(2, Math.max(2, max - 2), random);
    const missing = randomInt(1, Math.max(1, max - addend), random);
    const total = missing + addend;
    return { text: `${addend} + ? = ${total}`, answer: missing, signature: `add-missing:${addend}:${total}` };
  }
  const left = randomInt(1, Math.max(1, max - 1), random);
  const right = randomInt(1, Math.max(1, max - left), random);
  return { text: `${left} + ${right}`, answer: left + right, signature: `add:${left}:${right}` };
};

const missingAddend = (max, difficulty, random) => {
  const known = randomInt(1, Math.max(1, max - 2), random);
  const answer = randomInt(1, Math.max(1, max - known), random);
  const total = known + answer;
  return difficulty === "hard"
    ? { text: `? + ${known} = ${total}`, answer, signature: `missing-left:${known}:${total}` }
    : { text: `${known} + ? = ${total}`, answer, signature: `missing-right:${known}:${total}` };
};

const subtraction = (max, difficulty, random) => {
  const answer = randomInt(1, Math.max(1, max - 1), random);
  const subtrahend = randomInt(1, Math.max(1, max - answer), random);
  const minuend = answer + subtrahend;
  return difficulty === "hard"
    ? { text: `? − ${subtrahend} = ${answer}`, answer: minuend, signature: `missing-minuend:${subtrahend}:${answer}` }
    : { text: `${minuend} − ${subtrahend}`, answer, signature: `subtract:${minuend}:${subtrahend}` };
};

const compareNumbers = (difficulty, random, min = 0, max = 10) => {
  const lower = randomInt(min, Math.max(min, max - 2), random);
  const higher = randomInt(lower + 1, max, random);
  return difficulty === "hard"
    ? { text: `Какое число на ${higher - lower} больше ${lower}?`, answer: higher, signature: `more-by:${lower}:${higher}` }
    : { text: `Какое число больше: ${lower} или ${higher}?`, answer: higher, signature: `compare:${lower}:${higher}` };
};

const crossingTen = (difficulty, random) => {
  const left = randomInt(6, 9, random);
  const right = randomInt(11 - left, 9, random);
  const total = left + right;
  return difficulty === "hard"
    ? { text: `${left} + ? = ${total}`, answer: right, signature: `cross-missing:${left}:${total}` }
    : { text: `${left} + ${right}`, answer: total, signature: `cross-add:${left}:${right}` };
};

const underHundred = (difficulty, random) => {
  const tens = randomInt(2, 8, random) * 10;
  const ones = randomInt(1, 9, random);
  return difficulty === "hard"
    ? { text: `${tens + ones} − ? = ${tens}`, answer: ones, signature: `hundred-missing:${tens}:${ones}` }
    : { text: `${tens} + ${ones}`, answer: tens + ones, signature: `hundred-add:${tens}:${ones}` };
};

const BUILDERS = {
  numbers_1_10: ({ difficulty, random }) => compareNumbers(difficulty, random),
  composition_2_10: ({ difficulty, random }) => missingAddend(10, difficulty, random),
  addition_subtraction_5: ({ difficulty, random }) => choose([addition, subtraction], random)(5, difficulty, random),
  addition_subtraction_10: ({ difficulty, random }) => choose([addition, subtraction, missingAddend], random)(10, difficulty, random),
  numbers_11_20: ({ difficulty, random }) => compareNumbers(difficulty, random, 11, 20),
  crossing_ten_20: ({ difficulty, random }) => crossingTen(difficulty, random),
  numbers_21_100: ({ difficulty, random }) => underHundred(difficulty, random),
  addition_subtraction_100: ({ difficulty, random }) => choose([
    () => underHundred(difficulty, random),
    () => subtraction(100, difficulty, random),
  ], random)(),
};

export const generateQuestion = ({ grade, topicId, difficulty = "normal", recentSignatures = [], random = Math.random }) => {
  const topic = getTopic(grade, topicId);
  const builder = BUILDERS[topicId];
  if (!topic?.playable || !builder) throw new Error(`No Math Fishing template for ${grade}:${topicId}`);

  let generated;
  for (let attempt = 0; attempt < 24; attempt += 1) {
    generated = builder({ difficulty, random });
    if (!recentSignatures.includes(`${topicId}:${generated.signature}`)) break;
  }
  const signature = `${topicId}:${generated.signature}`;
  return {
    id: `${grade}:${signature}:${difficulty}`,
    grade,
    block: topic.block,
    topicId,
    topic: topic.title,
    skill: topicId,
    difficulty,
    answerType: "number",
    ...generated,
    signature,
  };
};

export const getAvailableTopics = (grade, topicIds) => getPlayableTopics(grade, topicIds).filter((topic) => BUILDERS[topic.id]);
