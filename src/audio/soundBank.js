/**
 * Every sound in the game, written as a recipe rather than shipped as a file.
 *
 * Each entry is one layer or a list of them. A layer is either
 *   tone   — an oscillator sweeping `from` Hz to `to` Hz
 *   noise  — filtered white noise, the filter optionally sweeping too
 *   clicks — a burst of very short noise ticks, for the reel
 *
 * Shared fields: `duration`, `gain`, `attack`, `delay` (from the trigger) and
 * `wobble` (how much the pitch is randomised per play, so a sound repeated
 * twenty times in a round never becomes a machine noise).
 *
 * Levels are deliberately low. Several of these overlap during a catch, and a
 * children's game should sit under the conversation in the room, not over it.
 */
export const SOUNDS = {
  /** A fish is chosen. */
  pick: {
    kind: "tone",
    wave: "triangle",
    from: 640,
    to: 900,
    duration: 0.09,
    attack: 0.004,
    gain: 0.22,
    wobble: 0.05,
  },

  /** The rod casts and the line hits the water. */
  cast: [
    { kind: "noise", duration: 0.26, gain: 0.12, attack: 0.02, filter: { type: "bandpass", from: 2400, to: 520, q: 0.7 } },
    { kind: "noise", delay: 0.05, duration: 0.2, gain: 0.16, filter: { type: "bandpass", from: 900, to: 2600, q: 1.1 } },
    { kind: "tone", delay: 0.05, wave: "sine", from: 200, to: 90, duration: 0.14, gain: 0.14 },
  ],

  /** The hook takes the fish. */
  hook: {
    kind: "tone",
    wave: "sine",
    from: 760,
    to: 170,
    duration: 0.15,
    attack: 0.003,
    gain: 0.3,
    wobble: 0.07,
  },

  /** Winding the line back in. */
  reel: { kind: "clicks", count: 7, every: 0.05, duration: 0.018, gain: 0.09, filter: { type: "bandpass", from: 2600, to: 2600, q: 2.4 } },

  /** The fish drops into the basket. */
  stow: [
    { kind: "tone", wave: "sine", from: 330, to: 95, duration: 0.17, gain: 0.26, wobble: 0.08 },
    { kind: "noise", duration: 0.12, gain: 0.1, filter: { type: "lowpass", from: 1400, to: 400, q: 0.8 } },
  ],

  /** A wrong pick: soft and short, never a scold. */
  wrong: [
    { kind: "tone", wave: "square", from: 300, to: 196, duration: 0.2, gain: 0.07, filter: { type: "lowpass", from: 900, to: 700, q: 0.9 } },
    { kind: "tone", delay: 0.09, wave: "square", from: 232, to: 150, duration: 0.22, gain: 0.06, filter: { type: "lowpass", from: 800, to: 600, q: 0.9 } },
  ],

  /** Combo chime. Played with `semitones` so each catch in a run rings higher. */
  combo: [
    { kind: "tone", wave: "sine", from: 988, to: 988, duration: 0.14, gain: 0.14, wobble: 0 },
    { kind: "tone", delay: 0.07, wave: "sine", from: 1319, to: 1319, duration: 0.24, gain: 0.12, wobble: 0 },
  ],

  /** The bonus coin fish. */
  coin: [
    { kind: "tone", wave: "square", from: 988, to: 988, duration: 0.07, gain: 0.1, wobble: 0, filter: { type: "lowpass", from: 5000, to: 5000, q: 0.7 } },
    { kind: "tone", delay: 0.07, wave: "square", from: 1319, to: 1319, duration: 0.22, gain: 0.09, wobble: 0, filter: { type: "lowpass", from: 5000, to: 5000, q: 0.7 } },
  ],

  /** The gold fish: the same idea, three notes and a shimmer. */
  gold: [
    { kind: "tone", wave: "triangle", from: 784, to: 784, duration: 0.1, gain: 0.13, wobble: 0 },
    { kind: "tone", delay: 0.09, wave: "triangle", from: 988, to: 988, duration: 0.1, gain: 0.13, wobble: 0 },
    { kind: "tone", delay: 0.18, wave: "triangle", from: 1319, to: 1319, duration: 0.32, gain: 0.14, wobble: 0 },
    { kind: "noise", delay: 0.18, duration: 0.4, gain: 0.05, filter: { type: "bandpass", from: 5200, to: 7600, q: 2 } },
  ],

  /** Countdown tick. */
  tick: { kind: "tone", wave: "sine", from: 1180, to: 1180, duration: 0.05, gain: 0.12, wobble: 0 },

  /** The last seconds of the round: the same tick, tighter and brighter. */
  hurry: { kind: "tone", wave: "sine", from: 1480, to: 1480, duration: 0.045, gain: 0.1, wobble: 0 },

  /** Countdown finishes — go fishing. */
  go: [
    { kind: "tone", wave: "triangle", from: 523, to: 523, duration: 0.11, gain: 0.16, wobble: 0 },
    { kind: "tone", delay: 0.1, wave: "triangle", from: 784, to: 784, duration: 0.26, gain: 0.16, wobble: 0 },
  ],

  /** Session over. */
  finish: [
    { kind: "tone", wave: "triangle", from: 523, to: 523, duration: 0.14, gain: 0.15, wobble: 0 },
    { kind: "tone", delay: 0.13, wave: "triangle", from: 659, to: 659, duration: 0.14, gain: 0.15, wobble: 0 },
    { kind: "tone", delay: 0.26, wave: "triangle", from: 784, to: 784, duration: 0.14, gain: 0.15, wobble: 0 },
    { kind: "tone", delay: 0.39, wave: "triangle", from: 1047, to: 1047, duration: 0.5, gain: 0.17, wobble: 0 },
  ],
};
