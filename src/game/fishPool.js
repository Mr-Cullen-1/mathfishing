import { shuffle } from "./answerGenerator.js";
import { FISH_VARIANT_IDS } from "../fish/fishVariants.js";
import { FISH_SHAPE_IDS } from "../fish/fishShapes.js";

// A fish is born with a number and keeps it for life. When a question needs a
// number that is not swimming yet, a new fish enters from the edge; when the
// tank gets crowded, a spare one swims out. Nothing ever re-labels itself, so
// the player can trust what they read on a fish.
// Colour and silhouette are picked independently, so six colours and three
// shapes give eighteen visibly different fish — enough that the player remembers
// "the round pink one was 7" instead of hunting through identical sprites.
// The colour list is owned by the fish variant config, so adding a colour there
// puts it into the game with no change here.
const TYPES = FISH_VARIANT_IDS;
const SHAPES = FISH_SHAPE_IDS;

export const POOL_TARGET = 6;
export const POOL_LIMIT = 9;

let sequence = 0;
const nextId = () => {
  sequence += 1;
  return `numbered-fish-${sequence}`;
};

const pick = (items, random) => items[Math.floor(random() * items.length)];

const takenValues = (pool) => new Set(pool.map((fish) => fish.value));

const makeFish = (value, random, fromEdge) => ({
  id: nextId(),
  type: pick(TYPES, random),
  shape: pick(SHAPES, random),
  value,
  fromEdge,
  leaving: false,
});

/** A plausible wrong number that no fish in the tank is wearing yet. */
const spareValue = (answer, taken, random) => {
  const offsets = shuffle([1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, 8, 9, 10], random);
  for (const offset of offsets) {
    const candidate = answer + offset;
    if (candidate >= 0 && !taken.has(candidate)) return candidate;
  }
  let candidate = 0;
  while (taken.has(candidate)) candidate += 1;
  return candidate;
};

const staying = (items) => items.filter((fish) => !fish.leaving);

/**
 * The tank opens carrying the answers to the first few questions, not just the
 * one on screen. Without that, only one fish in six is ever the one that
 * matters and the rest read as wallpaper.
 */
export const createFishPool = (answers, random = Math.random) => {
  const pool = [];
  for (const value of answers) {
    if (!pool.some((fish) => fish.value === value)) pool.push(makeFish(value, random, false));
  }
  const near = answers[0] ?? 0;
  while (pool.length < POOL_TARGET) {
    pool.push(makeFish(spareValue(near, takenValues(pool), random), random, false));
  }
  return shuffle(pool, random);
};

/**
 * Reconcile the tank with the questions that are queued: every queued answer has
 * to be swimming, the school stays a readable size, and surplus fish are marked
 * as leaving rather than deleted outright.
 *
 * Because the queue looks ahead, catching one fish frees exactly one slot and
 * the answer that just entered the far end of the queue swims in from the edge
 * to fill it — one fish in, one fish out, every round.
 */
export const syncFishPool = (pool, answers, random = Math.random) => {
  let next = pool;
  const wanted = new Set(answers);
  const near = answers[0] ?? 0;

  for (const value of answers) {
    if (!staying(next).some((fish) => fish.value === value)) {
      next = [...next, makeFish(value, random, true)];
    }
  }
  while (staying(next).length < POOL_TARGET) {
    next = [...next, makeFish(spareValue(near, takenValues(next), random), random, true)];
  }

  // Trim straight back to the target rather than letting the tank creep up to a
  // hard ceiling: a wrong answer still retires its number, so the school holds
  // a steady six and the rhythm stays one fish in, one fish out.
  const overflow = staying(next).length - POOL_TARGET;
  if (overflow > 0) {
    // Only ever send away a fish nobody is going to be asked for, oldest first.
    const spare = staying(next).filter((fish) => !wanted.has(fish.value));
    const leaving = new Set(spare.slice(0, overflow).map((fish) => fish.id));
    next = next.map((fish) => (leaving.has(fish.id) ? { ...fish, leaving: true } : fish));
  }
  return next;
};
