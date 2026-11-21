import { SOUNDS } from "./soundBank";

/**
 * A tiny Web Audio player for the game's effects.
 *
 * Everything is synthesised from the recipes in the sound bank, so the game
 * ships no audio files and carries no licensing or loading concerns. Nothing
 * here ever throws: a browser without Web Audio, or one that refuses to start a
 * context, simply plays a silent game.
 */
// The mute setting lives in memory only. The game runs inside a sandboxed LMS
// iframe where storage is unavailable, so nothing here touches localStorage.
let context = null;
let master = null;
let noise = null;
let muted = false;

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  if (master && context) {
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.setTargetAtTime(value ? 0 : 1, context.currentTime, 0.02);
  }
}

/**
 * Browsers refuse to start audio until the player has interacted with the page,
 * so this has to be called from a real click — the game does it from the button
 * that starts a round.
 */
export function unlockAudio() {
  try {
    if (!context) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      context = new Ctx();
      master = context.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(context.destination);
    }
    if (context.state === "suspended") context.resume();
    return context;
  } catch {
    context = null;
    return null;
  }
}

/** Close the audio context when the game unmounts, so a remount starts clean. */
export function disposeAudio() {
  const closing = context;
  context = null;
  master = null;
  noise = null;
  try {
    closing?.close();
  } catch {
    /* already closed */
  }
}

/** Two seconds of white noise, made once and shared by every noisy layer. */
function noiseBuffer() {
  if (noise) return noise;
  const frames = context.sampleRate * 2;
  noise = context.createBuffer(1, frames, context.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1;
  return noise;
}

function envelope(at, duration, peak, attack = 0.006) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.linearRampToValueAtTime(peak, at + Math.min(attack, duration * 0.5));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  return gain;
}

function filterFor(spec, at, duration, detune) {
  if (!spec) return null;
  const filter = context.createBiquadFilter();
  filter.type = spec.type ?? "lowpass";
  filter.Q.value = spec.q ?? 1;
  const from = Math.max(40, spec.from * detune);
  const to = Math.max(40, (spec.to ?? spec.from) * detune);
  filter.frequency.setValueAtTime(from, at);
  if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, at + duration);
  return filter;
}

function chain(source, filter, gain) {
  if (filter) {
    source.connect(filter);
    filter.connect(gain);
  } else {
    source.connect(gain);
  }
  gain.connect(master);
}

function playTone(layer, at, detune, volume) {
  const duration = layer.duration ?? 0.15;
  const osc = context.createOscillator();
  osc.type = layer.wave ?? "sine";
  const from = Math.max(20, layer.from * detune);
  const to = Math.max(20, (layer.to ?? layer.from) * detune);
  osc.frequency.setValueAtTime(from, at);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, at + duration);
  const gain = envelope(at, duration, (layer.gain ?? 0.2) * volume, layer.attack);
  chain(osc, filterFor(layer.filter, at, duration, detune), gain);
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

function playNoise(layer, at, detune, volume) {
  const duration = layer.duration ?? 0.2;
  const source = context.createBufferSource();
  source.buffer = noiseBuffer();
  source.loop = true;
  const gain = envelope(at, duration, (layer.gain ?? 0.15) * volume, layer.attack);
  chain(source, filterFor(layer.filter, at, duration, detune), gain);
  source.start(at, Math.random() * 1.5);
  source.stop(at + duration + 0.05);
}

function playClicks(layer, at, detune, volume) {
  const count = layer.count ?? 6;
  for (let index = 0; index < count; index += 1) {
    playNoise(layer, at + index * (layer.every ?? 0.05), detune, volume);
  }
}

const asLayers = (recipe) => (Array.isArray(recipe) ? recipe : [recipe]);

/**
 * Play one sound. `semitones` shifts the whole sound up the scale, which is how
 * a combo rings a step higher each catch; `gain` scales it for that one play.
 */
export function play(id, { semitones = 0, gain = 1 } = {}) {
  const recipe = SOUNDS[id];
  if (!recipe || muted || !context || context.state !== "running") return;
  const shift = Math.pow(2, semitones / 12);
  const now = context.currentTime + 0.005;

  for (const layer of asLayers(recipe)) {
    const wobble = layer.wobble === 0 ? 1 : 1 + (Math.random() - 0.5) * (layer.wobble ?? 0.06);
    const detune = shift * wobble;
    const at = now + (layer.delay ?? 0);
    try {
      if (layer.kind === "noise") playNoise(layer, at, detune, gain);
      else if (layer.kind === "clicks") playClicks(layer, at, detune, gain);
      else playTone(layer, at, detune, gain);
    } catch {
      /* one layer failing must never take the round down with it */
    }
  }
}
