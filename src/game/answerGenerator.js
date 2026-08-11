const randomIndex = (items, random) => Math.floor(random() * items.length);

export const shuffle = (items, random = Math.random) => {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
};

const numberDistractors = (answer, random) => {
  const offsets = shuffle([-3, -2, -1, 1, 2, 3, -5, 4, 5, 10], random);
  const values = new Set();
  for (const offset of offsets) {
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) values.add(candidate);
    if (values.size === 3) return [...values];
  }
  let candidate = 0;
  while (values.size < 3) {
    if (candidate !== answer) values.add(candidate);
    candidate += 1;
  }
  return [...values];
};

export const generateAnswerOptions = (question, random = Math.random) => {
  const distractors = numberDistractors(question.answer, random);
  return shuffle([question.answer, ...distractors], random);
};
