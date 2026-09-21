import { fishSwim } from "./fish/fishVariants";
import { FISH_VIEWBOX } from "./fish/fishShapes";

const TAU = Math.PI * 2;

/** Where the surface sits inside the tank. Sky above it, water below. */
export const WATER_LINE_RATIO = 0.31;
/** How much of the tank the sea floor occupies at the bottom. */
export const SEABED_RATIO = 0.15;
/**
 * How far below the surface the fish keep. Generous on purpose: the school sits
 * clear of the waterline and the boat instead of crowding them.
 */
const SURFACE_CLEARANCE = 48;
/** How far above the sand the fish keep, so none of them bury themselves. */
const FLOOR_CLEARANCE = 8;
/**
 * A fish never points more than this far from horizontal. Left-facing fish are
 * mirrored rather than rotated past vertical, which is what keeps them from
 * swimming belly-up or hanging nose-down.
 */
const MAX_PITCH = 0.6;
/** One blink lasts this long, eyes shut at the halfway point. */
const BLINK_TIME = 0.15;
/**
 * How close to a side wall a fish may drift. Far enough in that the boat can
 * always bring its rod over it, and that its number is never clipped.
 */
const WALL_CLEARANCE = 56;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const lerp = (from, to, amount) => from + (to - from) * amount;
const randomBetween = (min, max) => min + Math.random() * (max - min);

function wrapAngle(angle) {
  let next = angle;
  while (next > Math.PI) next -= TAU;
  while (next < -Math.PI) next += TAU;
  return next;
}

function turnTowards(current, target, maxTurn) {
  const delta = wrapAngle(target - current);
  return current + clamp(delta, -maxTurn, maxTurn);
}

function approach(current, target, maxDelta) {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

/** The sprite scales with the tank, but never past the point of readability. */
const SPRITE_MIN = 88;
const SPRITE_MAX = 124;
const SPRITE_OF_TANK = 0.13;

/**
 * A small, DOM-rendered aquarium simulation. It owns exactly one RAF loop and
 * updates element transforms directly, leaving React's game UI independent of
 * the continuous movement work.
 *
 * Numbered fish are created and destroyed by the game: each one carries the
 * answer it stands for, so the simulation never renames a fish mid-swim. It
 * only ever adds a newcomer at the edge or lets a spare fish swim out of frame.
 */
export class AquariumSimulation {
  constructor({ container, onExpire, onLeave, onResize }) {
    this.container = container;
    this.onExpire = onExpire;
    this.onLeave = onLeave;
    this.onResize = onResize;
    this.fish = new Map();
    this.frame = null;
    this.lastTime = 0;
    this.running = false;
    this.bounds = { width: 700, height: 480 };
    this.insetTop = 84;
    this.spriteWidth = SPRITE_MAX;
    this.spriteHeight = SPRITE_MAX * (FISH_VIEWBOX.height / FISH_VIEWBOX.width);
    this.resize = this.resize.bind(this);
    this.tick = this.tick.bind(this);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(container);
    this.resize();
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    this.bounds.width = Math.max(1, rect.width);
    this.bounds.height = Math.max(1, rect.height);
    // Everything above the surface is sky and belongs to the boat; everything
    // below floorY is sand. Fish live strictly between the two.
    this.insetTop = this.bounds.height * WATER_LINE_RATIO + SURFACE_CLEARANCE;
    this.floorY = this.bounds.height * (1 - SEABED_RATIO) - FLOOR_CLEARANCE;
    // Fish shrink with the tank so a phone does not end up with six whales, but
    // never below the size at which their number stops being easy to read.
    this.spriteWidth = clamp(this.bounds.width * SPRITE_OF_TANK, SPRITE_MIN, SPRITE_MAX);
    this.spriteHeight = this.spriteWidth * (FISH_VIEWBOX.height / FISH_VIEWBOX.width);
    this.onResize?.({
      width: this.bounds.width,
      height: this.bounds.height,
      spriteWidth: this.spriteWidth,
      spriteHeight: this.spriteHeight,
    });
  }

  hasFish(id) {
    return this.fish.has(id);
  }

  listNormalIds() {
    return [...this.fish.values()].filter((fish) => !fish.special).map((fish) => fish.id);
  }

  addFish({ id, type, special = false, lifetime = null, fromEdge = false }) {
    const profile = fishSwim(type);
    const depth = randomBetween(0.76, 1.08);
    const personality = randomBetween(0.9, 1.1);
    const heading = randomBetween(-Math.PI, Math.PI);
    const radius = this.spriteWidth * 0.37 * profile.size * depth;
    const fish = {
      id,
      type,
      special,
      lifetime,
      x: 0,
      y: 0,
      velocity: { x: 0, y: 0 },
      acceleration: { x: 0, y: 0 },
      heading,
      speed: randomBetween(profile.minSpeed, profile.maxSpeed * 0.76),
      targetSpeed: randomBetween(profile.minSpeed, profile.maxSpeed * 0.82),
      maxSpeed: profile.maxSpeed * personality * depth,
      minSpeed: profile.minSpeed * personality * depth,
      turnRate: profile.turnRate * randomBetween(0.85, 1.15),
      wanderAngle: randomBetween(-0.6, 0.6),
      wanderTarget: randomBetween(-0.75, 0.75),
      wanderStrength: profile.wander * randomBetween(0.85, 1.15),
      phase: randomBetween(0, TAU),
      tailPhase: randomBetween(0, TAU),
      tailFrequency: profile.tailBeat * randomBetween(0.9, 1.1),
      depth,
      scale: profile.size * depth,
      radius,
      mode: "swimming",
      target: null,
      dash: 0,
      blink: 0,
      blinkIn: randomBetween(0.8, 6),
      decisionIn: randomBetween(0.35, 1.2),
      speedIn: randomBetween(1.1, 2.8),
      element: null,
      parts: null,
    };
    if (fromEdge) this.placeAtEdge(fish);
    else this.placeInside(fish);
    this.fish.set(id, fish);
    this.renderFish(fish);
    return fish;
  }

  /** How far the nearest other fish is from a candidate spot. */
  clearanceAt(x, y, exclude) {
    let nearest = Infinity;
    for (const other of this.fish.values()) {
      if (other === exclude || other.mode === "respawning") continue;
      nearest = Math.min(nearest, Math.hypot(x - other.x, y - other.y));
    }
    return nearest;
  }

  /**
   * Pick the emptiest of a handful of candidate spots rather than a single
   * random one. Purely random placement is what lets a tank of six open with
   * four fish stacked on top of each other.
   */
  bestSpot(fish, candidate, tries = 10) {
    let best = null;
    let bestClearance = -1;
    for (let attempt = 0; attempt < tries; attempt += 1) {
      const spot = candidate();
      const clearance = this.clearanceAt(spot.x, spot.y, fish);
      if (clearance > bestClearance) {
        bestClearance = clearance;
        best = spot;
      }
      if (clearance > fish.radius * 3.2) break;
    }
    return best;
  }

  placeInside(fish) {
    const top = this.insetTop + fish.radius;
    const bottom = Math.max(top + 1, this.floorY - fish.radius);
    const left = fish.radius + 20;
    const right = Math.max(left + 1, this.bounds.width - fish.radius - 20);
    const spot = this.bestSpot(fish, () => ({
      x: randomBetween(left, right),
      y: randomBetween(top, bottom),
    }));
    fish.x = spot.x;
    fish.y = spot.y;
    fish.velocity.x = Math.cos(fish.heading) * fish.speed;
    fish.velocity.y = Math.sin(fish.heading) * fish.speed;
  }

  /** Newcomers always swim in from the side, so a fresh number never pops into being. */
  placeAtEdge(fish) {
    const top = this.insetTop + fish.radius;
    const bottom = Math.max(top + 1, this.floorY - fish.radius);
    // Enter from whichever side and depth has the most room, so the newcomer
    // does not swim straight into the fish already there.
    const spot = this.bestSpot(fish, () => {
      const left = Math.random() < 0.5;
      return { fromLeft: left, x: left ? fish.radius + 26 : this.bounds.width - fish.radius - 26, y: randomBetween(top, bottom) };
    }, 8);
    const fromLeft = spot.fromLeft;
    fish.x = fromLeft ? -fish.radius - 12 : this.bounds.width + fish.radius + 12;
    fish.y = spot.y;
    fish.heading = fromLeft ? randomBetween(-0.26, 0.26) : Math.PI + randomBetween(-0.26, 0.26);
    fish.speed = randomBetween(fish.minSpeed * 1.3, fish.maxSpeed * 0.9);
    fish.targetSpeed = randomBetween(fish.minSpeed, fish.maxSpeed * 0.82);
    fish.velocity.x = Math.cos(fish.heading) * fish.speed;
    fish.velocity.y = Math.sin(fish.heading) * fish.speed;
  }

  attachNode(id, element) {
    const fish = this.fish.get(id);
    if (!fish) return;
    fish.element = element;
    fish.parts = element
      ? {
          body: element.querySelector(".aquarium-fish-body"),
          tailBase: element.querySelector(".aquarium-tail-base"),
          tailTip: element.querySelector(".aquarium-tail-tip"),
          fin: element.querySelector(".aquarium-fish-fin"),
          eye: element.querySelector(".aquarium-fish-eye"),
          pupil: element.querySelector(".aquarium-eye-pupil"),
          label: element.querySelector(".mf-fish-label"),
          badge: element.querySelector(".mf-fish-badge"),
        }
      : null;
    this.renderFish(fish);
  }

  detachNode(id) {
    const fish = this.fish.get(id);
    if (!fish) return;
    fish.element = null;
    fish.parts = null;
  }

  removeFish(id) {
    this.fish.delete(id);
  }

  /** Freeze the fish the player picked so the boat can sail to a fixed spot. */
  reserveFish(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode !== "swimming") return null;
    fish.mode = "reserved";
    fish.velocity.x = 0;
    fish.velocity.y = 0;
    fish.target = null;
    this.renderFish(fish);
    return { id: fish.id, type: fish.type, x: fish.x, y: fish.y, scale: fish.scale };
  }

  attachFishToHook(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode !== "reserved") return false;
    fish.mode = "captured";
    this.renderFish(fish);
    return true;
  }

  releaseCatch(id) {
    const fish = this.fish.get(id);
    if (!fish || (fish.mode !== "reserved" && fish.mode !== "captured")) return false;
    fish.mode = "swimming";
    fish.target = null;
    fish.targetSpeed = randomBetween(fish.minSpeed, fish.maxSpeed * 0.82);
    fish.speedIn = randomBetween(0.8, 1.6);
    this.renderFish(fish);
    return true;
  }

  /** A wrong pick: the fish shakes off the hook and bolts. */
  scareFish(id) {
    const fish = this.fish.get(id);
    if (!fish) return false;
    fish.mode = "swimming";
    fish.target = null;
    fish.dash = 0.9;
    fish.speed = fish.maxSpeed * 1.7;
    fish.targetSpeed = fish.maxSpeed * 1.7;
    fish.speedIn = 0.9;
    fish.wanderTarget = Math.random() < 0.5 ? -1.05 : 1.05;
    return true;
  }

  /** Too many spare fish on screen: let one quietly swim out of frame. */
  sendAway(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode === "leaving" || fish.mode === "captured" || fish.mode === "reserved") return false;
    const toLeft = fish.x < this.bounds.width / 2;
    fish.mode = "leaving";
    fish.target = {
      x: toLeft ? -190 : this.bounds.width + 190,
      y: clamp(fish.y + randomBetween(-50, 50), this.insetTop, this.floorY),
    };
    fish.targetSpeed = 104;
    return true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
    if (this.frame) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  destroy() {
    this.stop();
    this.resizeObserver.disconnect();
    this.fish.clear();
  }

  tick(now) {
    if (!this.running) return;
    const dt = Math.min(0.042, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;
    const allFish = [...this.fish.values()];
    for (const fish of allFish) this.updateFish(fish, allFish, dt);
    this.frame = requestAnimationFrame(this.tick);
  }

  updateFish(fish, allFish, dt) {
    if (fish.mode === "captured") return;
    this.advanceBlink(fish, dt);

    if (fish.mode === "reserved") {
      // Held in place for the hook, but still visibly breathing.
      fish.tailPhase += dt * fish.tailFrequency * 0.45;
      fish.phase += dt * 0.5;
      this.renderFish(fish);
      return;
    }

    if (fish.special && fish.lifetime != null) {
      fish.lifetime -= dt;
      if (fish.lifetime <= 0) {
        this.onExpire?.(fish);
        this.fish.delete(fish.id);
        return;
      }
    }

    if (fish.mode === "leaving" && (fish.x < -180 || fish.x > this.bounds.width + 180)) {
      this.fish.delete(fish.id);
      this.onLeave?.(fish.id);
      return;
    }

    const force = fish.mode === "leaving" ? this.leaveForce(fish) : this.swimForce(fish, allFish, dt);

    fish.acceleration.x = force.x;
    fish.acceleration.y = force.y;
    const headingTarget = Math.atan2(
      Math.sin(fish.heading) * fish.speed + force.y * 1.6,
      Math.cos(fish.heading) * fish.speed + force.x * 1.6,
    );
    const turnBoost = fish.mode === "leaving" ? 2.4 : fish.dash > 0 ? 1.8 : 1;
    fish.heading = turnTowards(fish.heading, headingTarget, fish.turnRate * turnBoost * dt);

    fish.dash = Math.max(0, fish.dash - dt);
    fish.speedIn -= dt;
    if (fish.speedIn <= 0 && fish.mode === "swimming") {
      fish.targetSpeed = randomBetween(fish.minSpeed, fish.maxSpeed * 0.9);
      fish.speedIn = randomBetween(1.15, 3.25);
    }
    const hurrying = fish.mode === "leaving" || fish.dash > 0;
    fish.speed = approach(fish.speed, fish.targetSpeed, (hurrying ? 120 : 12) * dt);
    fish.speed = clamp(
      fish.speed,
      fish.minSpeed * 0.82,
      fish.mode === "leaving" ? 150 : fish.dash > 0 ? fish.maxSpeed * 1.85 : fish.maxSpeed * 1.08,
    );
    fish.velocity.x = Math.cos(fish.heading) * fish.speed;
    fish.velocity.y = Math.sin(fish.heading) * fish.speed;
    fish.x += fish.velocity.x * dt;
    fish.y += fish.velocity.y * dt;
    if (fish.mode !== "leaving") {
      // Hard rails behind the soft boundary force: however hard a fish wanders,
      // its fins never break the surface and never sink into the sand, and it
      // never drifts so far into a wall that the boat's rod cannot reach it.
      const ceiling = this.insetTop + 30 * fish.scale;
      const floor = Math.max(ceiling, this.floorY - 10 * fish.scale);
      fish.y = clamp(fish.y, ceiling, floor);
      fish.x = clamp(fish.x, WALL_CLEARANCE, Math.max(WALL_CLEARANCE, this.bounds.width - WALL_CLEARANCE));
    }
    fish.phase += dt * (0.65 + fish.speed / fish.maxSpeed);
    fish.tailPhase += dt * (fish.tailFrequency + (fish.speed / fish.maxSpeed) * 2.8);

    this.renderFish(fish);
  }

  advanceBlink(fish, dt) {
    if (fish.blink > 0) {
      fish.blink = Math.max(0, fish.blink - dt);
      return;
    }
    fish.blinkIn -= dt;
    if (fish.blinkIn <= 0) {
      fish.blink = BLINK_TIME;
      fish.blinkIn = randomBetween(2.6, 7.4);
    }
  }

  swimForce(fish, allFish, dt) {
    fish.decisionIn -= dt;
    if (fish.decisionIn <= 0) {
      fish.wanderTarget = clamp(fish.wanderTarget + randomBetween(-0.62, 0.62), -1.1, 1.1);
      fish.decisionIn = randomBetween(0.38, 1.25);
    }
    fish.wanderAngle = lerp(fish.wanderAngle, fish.wanderTarget, Math.min(1, dt * 0.85));
    const direction = fish.heading + fish.wanderAngle;
    const force = {
      x: Math.cos(direction) * fish.wanderStrength,
      y: Math.sin(direction) * fish.wanderStrength,
    };
    this.applyBoundaryForce(fish, force);
    this.applyNeighbourForces(fish, allFish, force);
    return force;
  }

  leaveForce(fish) {
    const dx = fish.target.x - fish.x;
    const dy = fish.target.y - fish.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    return { x: (dx / distance) * 21, y: (dy / distance) * 21 };
  }

  applyBoundaryForce(fish, force, strength = 1) {
    const margin = Math.max(64, fish.radius * 1.75);
    // The surface and the sand are gentler walls than the sides, so fish cruise
    // near them instead of leaving dead bands top and bottom.
    const surfaceMargin = Math.max(46, fish.radius * 1.2);
    const { width } = this.bounds;
    const push = (distance, span = margin) =>
      Math.pow(clamp((span - distance) / span, 0, 1), 2) * 4.4 * strength;
    force.x += push(fish.x);
    force.x -= push(width - fish.x);
    force.y += push(fish.y - this.insetTop, surfaceMargin);
    force.y -= push(this.floorY - fish.y, surfaceMargin);
  }

  applyNeighbourForces(fish, allFish, force) {
    // Separation only, and firm. Every fish carries a number the player has to
    // read, so they must stay spread out; the cohesion term a flocking model
    // would normally have is exactly what used to pile them into one corner.
    const personal = fish.radius * 2.6;
    let alignX = 0;
    let alignY = 0;
    let nearCount = 0;
    for (const other of allFish) {
      if (other === fish || other.mode !== "swimming") continue;
      const dx = fish.x - other.x;
      const dy = fish.y - other.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1 || distance > 220) continue;
      if (distance < personal) {
        const separation = Math.pow(1 - distance / personal, 2) * 7.2;
        force.x += (dx / distance) * separation;
        force.y += (dy / distance) * separation;
      }
      alignX += Math.cos(other.heading);
      alignY += Math.sin(other.heading);
      nearCount += 1;
    }
    if (!nearCount) return;
    // A trace of alignment keeps the school looking like one species without
    // pulling anybody together.
    force.x += (alignX / nearCount) * 0.06;
    force.y += (alignY / nearCount) * 0.06;
  }

  /**
   * A fish is drawn facing right, so swimming left is a mirror — never a 180°
   * rotation, which would put it belly-up. The remaining tilt is clamped so no
   * fish ever hangs vertically nose-up or nose-down.
   */
  pose(fish) {
    const heading = wrapAngle(fish.heading);
    const facingLeft = Math.abs(heading) > Math.PI / 2;
    const base = facingLeft ? Math.sign(heading) * Math.PI : 0;
    const pitch = clamp(wrapAngle(heading - base), -MAX_PITCH, MAX_PITCH);
    return { angle: base + pitch, flip: facingLeft ? -1 : 1, pitch };
  }

  renderFish(fish) {
    if (!fish.element) return;
    const hidden = fish.mode === "captured";
    const { angle, flip, pitch } = this.pose(fish);
    const wave = Math.sin(fish.tailPhase);
    const delayedWave = Math.sin(fish.tailPhase - 0.75);
    const bodyWave = Math.sin(fish.phase * 1.5) * 0.55;
    // The sprite is centred on the fish's own point, whatever size the tank
    // has scaled it to.
    fish.element.style.transform =
      `translate3d(${fish.x - this.spriteWidth / 2}px, ${fish.y - this.spriteHeight / 2}px, 0)` +
      ` rotate(${angle}rad) scale(${fish.scale}) scaleY(${flip})`;
    fish.element.style.opacity = hidden ? "0" : `${fish.depth < 0.88 ? 0.72 : 1}`;
    fish.element.style.pointerEvents = hidden ? "none" : "auto";
    if (!fish.parts) return;
    if (fish.parts.body) fish.parts.body.style.transform = `translateY(${bodyWave}px)`;
    if (fish.parts.tailBase) fish.parts.tailBase.style.transform = `rotate(${wave * 11}deg)`;
    if (fish.parts.tailTip) fish.parts.tailTip.style.transform = `rotate(${delayedWave * 14}deg)`;
    if (fish.parts.fin) fish.parts.fin.style.transform = `rotate(${delayedWave * 6}deg)`;
    if (fish.parts.eye) {
      const blink = fish.blink > 0 ? Math.sin(Math.PI * (fish.blink / BLINK_TIME)) : 0;
      fish.parts.eye.style.transform = `scaleY(${1 - blink * 0.92})`;
    }
    // The pupil drifts the way the fish is looking, which is most of what makes
    // a two-circle eye feel alive.
    if (fish.parts.pupil) fish.parts.pupil.style.transform = `translateY(${Math.sin(pitch) * 2.4}px)`;
    // The number rides on the body, so the sprite's mirror and rotation are
    // cancelled out to keep it upright and the right way round. Depth is only
    // half-cancelled: the number still shrinks with a distant fish, as part of
    // the drawing should, but never by the full amount.
    if (fish.parts.label || fish.parts.badge) {
      const depthScale = Math.pow(1 / fish.scale, 0.5);
      const upright = `translate(-50%, -50%) scale(${depthScale}) scaleY(${flip}) rotate(${-angle}rad)`;
      if (fish.parts.label) fish.parts.label.style.transform = upright;
      if (fish.parts.badge) fish.parts.badge.style.transform = upright;
    }
  }
}
