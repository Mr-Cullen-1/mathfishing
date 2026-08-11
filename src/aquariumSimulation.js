const TAU = Math.PI * 2;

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

const FISH_PROFILES = {
  blue: { minSpeed: 18, maxSpeed: 35, turnRate: 0.56, wander: 0.62, tail: 5.2, size: 1.02 },
  orange: { minSpeed: 24, maxSpeed: 44, turnRate: 0.72, wander: 0.78, tail: 6.3, size: 0.9 },
  purple: { minSpeed: 30, maxSpeed: 52, turnRate: 0.92, wander: 0.9, tail: 7.2, size: 0.78 },
  coin: { minSpeed: 35, maxSpeed: 58, turnRate: 1.02, wander: 1.04, tail: 8.4, size: 0.82 },
  gold: { minSpeed: 22, maxSpeed: 39, turnRate: 0.62, wander: 0.58, tail: 5.8, size: 1.04 },
};

/**
 * A small, DOM-rendered aquarium simulation. It owns exactly one RAF loop and
 * updates element transforms directly, leaving React's game UI independent of
 * the continuous movement work.
 */
export class AquariumSimulation {
  constructor({ container, onDeliver, onExpire }) {
    this.container = container;
    this.onDeliver = onDeliver;
    this.onExpire = onExpire;
    this.fish = new Map();
    this.frame = null;
    this.lastTime = 0;
    this.running = false;
    this.bounds = { width: 700, height: 480 };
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
  }

  addFish({ id, type, special = false, lifetime = null, x, y }) {
    const profile = FISH_PROFILES[type] || FISH_PROFILES.blue;
    const depth = randomBetween(0.76, 1.08);
    const personality = randomBetween(0.9, 1.1);
    const heading = randomBetween(-Math.PI, Math.PI);
    const radius = 44 * profile.size * depth;
    const fish = {
      id,
      type,
      special,
      lifetime,
      x: x ?? randomBetween(radius + 20, Math.max(radius + 21, this.bounds.width - radius - 20)),
      y: y ?? randomBetween(radius + 22, Math.max(radius + 23, this.bounds.height - radius - 22)),
      velocity: { x: Math.cos(heading) * profile.minSpeed, y: Math.sin(heading) * profile.minSpeed },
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
      tailFrequency: profile.tail * randomBetween(0.9, 1.1),
      depth,
      scale: profile.size * depth,
      radius,
      mode: "swimming",
      target: null,
      decisionIn: randomBetween(0.35, 1.2),
      speedIn: randomBetween(1.1, 2.8),
      hiddenUntil: 0,
      element: null,
      parts: null,
    };
    this.fish.set(id, fish);
    this.renderFish(fish);
    return fish;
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
          label: element.querySelector(".mf-fish-label"),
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

  getCatchTarget() {
    const candidates = [...this.fish.values()].filter(
      (fish) => !fish.special && fish.mode === "swimming" && fish.element,
    );
    if (!candidates.length) return null;
    const fish = candidates[Math.floor(Math.random() * candidates.length)];
    fish.mode = "reserved";
    fish.velocity.x = 0;
    fish.velocity.y = 0;
    fish.target = null;
    this.renderFish(fish);
    return {
      id: fish.id,
      type: fish.type,
      x: fish.x,
      y: fish.y,
      heading: fish.heading,
      scale: fish.scale,
    };
  }

  getBasketTarget() {
    return {
      x: Math.min(92, this.bounds.width * 0.2),
      y: Math.max(80, this.bounds.height - 104),
    };
  }

  attachFishToHook(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode !== "reserved") return false;
    fish.mode = "captured";
    this.renderFish(fish);
    return true;
  }

  deliverFish(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode !== "captured") return false;
    const delivered = { id: fish.id, type: fish.type };
    fish.mode = "respawning";
    fish.hiddenUntil = performance.now() / 1000 + 0.35;
    fish.spawnFromEdge = true;
    this.renderFish(fish);
    this.onDeliver?.(delivered);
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

  catchFish(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode !== "swimming") return false;
    fish.mode = "caught";
    fish.target = {
      x: Math.min(92, this.bounds.width * 0.2),
      y: Math.max(80, this.bounds.height - 104),
    };
    fish.targetSpeed = 145;
    return true;
  }

  takeCatchCandidate() {
    const fish = this.getCatchTarget();
    if (!fish) return null;
    this.attachFishToHook(fish.id);
    return fish;
  }

  finishCatch(id) {
    const fish = this.fish.get(id);
    if (!fish || fish.mode !== "captured") return;
    fish.mode = "respawning";
    fish.hiddenUntil = performance.now() / 1000 + 0.35;
    fish.spawnFromEdge = true;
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
    for (const fish of allFish) this.updateFish(fish, allFish, dt, now / 1000);
    this.frame = requestAnimationFrame(this.tick);
  }

  updateFish(fish, allFish, dt, elapsed) {
    if (fish.mode === "respawning") {
      if (elapsed >= fish.hiddenUntil) this.respawn(fish);
      return;
    }
    if (fish.mode === "captured" || fish.mode === "reserved") return;

    if (fish.special && fish.lifetime != null) {
      fish.lifetime -= dt;
      if (fish.lifetime <= 0) {
        this.onExpire?.(fish);
        this.fish.delete(fish.id);
        return;
      }
    }

    const force = fish.mode === "caught"
      ? this.catchForce(fish)
      : this.swimForce(fish, allFish, dt);

    fish.acceleration.x = force.x;
    fish.acceleration.y = force.y;
    const headingTarget = Math.atan2(
      Math.sin(fish.heading) * fish.speed + force.y * 1.6,
      Math.cos(fish.heading) * fish.speed + force.x * 1.6,
    );
    const catchBoost = fish.mode === "caught" ? 3.2 : 1;
    fish.heading = turnTowards(fish.heading, headingTarget, fish.turnRate * catchBoost * dt);

    fish.speedIn -= dt;
    if (fish.speedIn <= 0 && fish.mode === "swimming") {
      fish.targetSpeed = randomBetween(fish.minSpeed, fish.maxSpeed * 0.9);
      fish.speedIn = randomBetween(1.15, 3.25);
    }
    fish.speed = approach(fish.speed, fish.targetSpeed, (fish.mode === "caught" ? 145 : 12) * dt);
    fish.speed = clamp(fish.speed, fish.minSpeed * 0.82, fish.mode === "caught" ? 155 : fish.maxSpeed * 1.08);
    fish.velocity.x = Math.cos(fish.heading) * fish.speed;
    fish.velocity.y = Math.sin(fish.heading) * fish.speed;
    fish.x += fish.velocity.x * dt;
    fish.y += fish.velocity.y * dt;
    fish.phase += dt * (0.65 + fish.speed / fish.maxSpeed);
    fish.tailPhase += dt * (fish.tailFrequency + fish.speed / fish.maxSpeed * 2.8);

    if (fish.mode === "caught" && fish.target) {
      const distance = Math.hypot(fish.target.x - fish.x, fish.target.y - fish.y);
      if (distance < 22) {
        fish.mode = "respawning";
        fish.hiddenUntil = elapsed + 0.65;
        this.onDeliver?.(fish);
      }
    }
    this.renderFish(fish);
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

  catchForce(fish) {
    const dx = fish.target.x - fish.x;
    const dy = fish.target.y - fish.y;
    const distance = Math.max(1, Math.hypot(dx, dy));
    fish.targetSpeed = clamp(distance * 0.92 + 32, 54, 150);
    const force = { x: (dx / distance) * 19, y: (dy / distance) * 19 };
    this.applyBoundaryForce(fish, force, 0.55);
    return force;
  }

  applyBoundaryForce(fish, force, strength = 1) {
    const margin = Math.max(64, fish.radius * 1.75);
    const { width, height } = this.bounds;
    const push = (distance) => Math.pow(clamp((margin - distance) / margin, 0, 1), 2) * 4.4 * strength;
    force.x += push(fish.x);
    force.x -= push(width - fish.x);
    force.y += push(fish.y);
    force.y -= push(height - fish.y);
  }

  applyNeighbourForces(fish, allFish, force) {
    let alignX = 0;
    let alignY = 0;
    let centerX = 0;
    let centerY = 0;
    let nearCount = 0;
    for (const other of allFish) {
      if (other === fish || other.mode !== "swimming") continue;
      const dx = fish.x - other.x;
      const dy = fish.y - other.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 1 || distance > 185) continue;
      if (distance < fish.radius * 1.6) {
        const separation = Math.pow(1 - distance / (fish.radius * 1.6), 2) * 3.6;
        force.x += (dx / distance) * separation;
        force.y += (dy / distance) * separation;
      }
      alignX += Math.cos(other.heading);
      alignY += Math.sin(other.heading);
      centerX += other.x;
      centerY += other.y;
      nearCount += 1;
    }
    if (!nearCount) return;
    // Deliberately weak: aquarium fish occasionally acknowledge each other,
    // but never lock into a rigid school.
    force.x += (alignX / nearCount) * 0.08 + ((centerX / nearCount - fish.x) / 185) * 0.035;
    force.y += (alignY / nearCount) * 0.08 + ((centerY / nearCount - fish.y) / 185) * 0.035;
  }

  respawn(fish) {
    const profile = FISH_PROFILES[fish.type] || FISH_PROFILES.blue;
    const heading = randomBetween(-Math.PI, Math.PI);
    const edge = fish.spawnFromEdge ? Math.floor(randomBetween(0, 4)) : -1;
    if (edge === 0) {
      fish.x = -fish.radius;
      fish.y = randomBetween(fish.radius + 22, Math.max(fish.radius + 23, this.bounds.height - fish.radius - 22));
      fish.heading = randomBetween(-0.32, 0.32);
    } else if (edge === 1) {
      fish.x = this.bounds.width + fish.radius;
      fish.y = randomBetween(fish.radius + 22, Math.max(fish.radius + 23, this.bounds.height - fish.radius - 22));
      fish.heading = Math.PI + randomBetween(-0.32, 0.32);
    } else if (edge === 2) {
      fish.x = randomBetween(fish.radius + 20, Math.max(fish.radius + 21, this.bounds.width - fish.radius - 20));
      fish.y = -fish.radius;
      fish.heading = Math.PI / 2 + randomBetween(-0.32, 0.32);
    } else if (edge === 3) {
      fish.x = randomBetween(fish.radius + 20, Math.max(fish.radius + 21, this.bounds.width - fish.radius - 20));
      fish.y = this.bounds.height + fish.radius;
      fish.heading = -Math.PI / 2 + randomBetween(-0.32, 0.32);
    } else {
      fish.x = randomBetween(fish.radius + 20, Math.max(fish.radius + 21, this.bounds.width - fish.radius - 20));
      fish.y = randomBetween(fish.radius + 22, Math.max(fish.radius + 23, this.bounds.height - fish.radius - 22));
      fish.heading = heading;
    }
    fish.speed = randomBetween(fish.minSpeed, fish.maxSpeed * 0.72);
    fish.targetSpeed = randomBetween(fish.minSpeed, fish.maxSpeed * 0.86);
    fish.wanderAngle = randomBetween(-0.55, 0.55);
    fish.wanderTarget = fish.wanderAngle;
    fish.decisionIn = randomBetween(0.45, 1.2);
    fish.speedIn = randomBetween(1.2, 2.7);
    fish.mode = "swimming";
    fish.velocity.x = Math.cos(fish.heading) * fish.speed;
    fish.velocity.y = Math.sin(fish.heading) * fish.speed;
    fish.tailFrequency = profile.tail * randomBetween(0.9, 1.1);
    fish.spawnFromEdge = false;
    this.renderFish(fish);
  }

  renderFish(fish) {
    if (!fish.element) return;
    const hidden = fish.mode === "respawning" || fish.mode === "captured";
    const wave = Math.sin(fish.tailPhase);
    const delayedWave = Math.sin(fish.tailPhase - 0.75);
    const bodyWave = Math.sin(fish.phase * 1.5) * 0.55;
    fish.element.style.transform = `translate3d(${fish.x - 60}px, ${fish.y - 35}px, 0) rotate(${fish.heading}rad) scale(${fish.scale})`;
    fish.element.style.opacity = hidden ? "0" : `${fish.depth < 0.88 ? 0.72 : 1}`;
    fish.element.style.pointerEvents = hidden ? "none" : "auto";
    if (!fish.parts) return;
    if (fish.parts.body) fish.parts.body.style.transform = `translateY(${bodyWave}px)`;
    if (fish.parts.tailBase) fish.parts.tailBase.style.transform = `rotate(${wave * 11}deg)`;
    if (fish.parts.tailTip) fish.parts.tailTip.style.transform = `rotate(${delayedWave * 20}deg)`;
    if (fish.parts.fin) fish.parts.fin.style.transform = `rotate(${delayedWave * 6}deg)`;
    if (fish.parts.label) fish.parts.label.style.transform = `rotate(${-fish.heading}rad)`;
  }
}

export function fishProfile(type) {
  return FISH_PROFILES[type] || FISH_PROFILES.blue;
}
