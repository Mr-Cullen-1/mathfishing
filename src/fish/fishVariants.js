/**
 * The single place a fish is defined. Adding a colour to the game means adding
 * one entry here — the aquarium's motion, the artwork and the number's contrast
 * all read from it, so nothing can drift out of step.
 *
 * These are the project's original fish colours, restored on request.
 */

/**
 * Each variant carries
 *   body / light / dark — the three stops of the body gradient, and the fill
 *                         the tail and fins are painted in
 *   number              — the colour the fish's number is painted in, chosen for
 *                         contrast against the middle of that gradient
 *   numberShadow        — a hairline under the number so it survives the body's
 *                         shading without needing a badge behind it
 *   swim                — how this fish moves; the simulation reads it directly
 */
const variant = (id, colors, swim) => ({ id, ...colors, swim });

export const FISH_VARIANTS = {
  blue: variant(
    "blue",
    {
      light: "#bfe9ff",
      body: "#4d9eea",
      dark: "#2366a5",
      number: "#ffffff",
      numberShadow: "rgba(16,48,88,.55)",
    },
    { minSpeed: 18, maxSpeed: 35, turnRate: 0.56, wander: 0.62, tailBeat: 5.2, size: 1.02 },
  ),
  orange: variant(
    "orange",
    {
      light: "#ffd28d",
      body: "#ff9d42",
      dark: "#d96b18",
      number: "#65300a",
      numberShadow: "rgba(255,244,228,.55)",
    },
    { minSpeed: 24, maxSpeed: 44, turnRate: 0.72, wander: 0.78, tailBeat: 6.3, size: 0.9 },
  ),
  purple: variant(
    "purple",
    {
      light: "#e0c7ff",
      body: "#a779e8",
      dark: "#6840a4",
      number: "#ffffff",
      numberShadow: "rgba(48,22,90,.55)",
    },
    { minSpeed: 30, maxSpeed: 52, turnRate: 0.92, wander: 0.9, tailBeat: 7.2, size: 0.78 },
  ),
};

/** The bonus fish. They carry a reward caption rather than a number. */
export const SPECIAL_FISH_VARIANTS = {
  coin: variant(
    "coin",
    {
      light: "#fff1a8",
      body: "#ffd04a",
      dark: "#e39b13",
      number: "#5c3c02",
      numberShadow: "rgba(255,250,224,.6)",
    },
    { minSpeed: 35, maxSpeed: 58, turnRate: 1.02, wander: 1.04, tailBeat: 8.4, size: 0.82 },
  ),
  gold: variant(
    "gold",
    {
      light: "#fff3a3",
      body: "#ffb928",
      dark: "#d98400",
      number: "#5c3c02",
      numberShadow: "rgba(255,250,224,.6)",
    },
    { minSpeed: 22, maxSpeed: 39, turnRate: 0.62, wander: 0.58, tailBeat: 5.8, size: 1.04 },
  ),
};

const ALL_VARIANTS = { ...FISH_VARIANTS, ...SPECIAL_FISH_VARIANTS };

/** The colours a numbered fish may be spawned in. */
export const FISH_VARIANT_IDS = Object.keys(FISH_VARIANTS);

export const isSpecialVariant = (id) => id in SPECIAL_FISH_VARIANTS;

export const fishVariant = (id) => ALL_VARIANTS[id] ?? FISH_VARIANTS.blue;

export const fishSwim = (id) => fishVariant(id).swim;
