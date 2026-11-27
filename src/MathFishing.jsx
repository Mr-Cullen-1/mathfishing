import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Fish, Flame, RotateCcw, Sparkles, Star, Volume2, VolumeX, X } from "lucide-react";
import styles from "./mathfishing.css?inline";
import mascotUrl from "./assets/mascot-boat.png";
import { Ambient, Instruction } from "./Intro.jsx";
import { Chest, Hourglass, Island, Scenery, Sign, Sparks, Trophy, WaveSurface } from "./IntroScenery";
import { AquariumSimulation, SEABED_RATIO, WATER_LINE_RATIO } from "./aquariumSimulation";
import { FishArtwork } from "./fish/FishArtwork";
import { FishSprite } from "./fish/FishSprite";
import { disposeAudio, play, unlockAudio, useMuteSetting } from "./audio/useSound";
import { createFishPool, syncFishPool } from "./game/fishPool";
import { createProgress } from "./game/progressEngine";
import { advanceQuestionQueue, createQuestionQueue, queuedAnswers } from "./game/questionQueue";
import { rewardForCorrectAnswer, specialFishReward } from "./game/rewardEngine";

/**
 * Math Fishing — GameLab component.
 *
 * One self-contained React component: the host mounts it (inside an isolated
 * iframe) and listens to its callbacks. It owns no React root, makes no network
 * requests, touches no storage and loads no external file.
 *
 *   <MathFishing
 *     classLevel={1}
 *     lang="uz"
 *     config={{ onEvent, translations }}
 *     onFinished={(result) => ...}   // once per finished 60-second round
 *     onExit={(metadata) => ...}     // the player pressed an exit button
 *   />
 */

export const GAME_ID = "math-fishing";
export const GAME_VERSION = "1.0.0";

/** How long one fishing round lasts. The timer bar reads as a share of this. */
const ROUND_SECONDS = 60;

const DEFAULT_GAME_PROFILE = {
  grade: 1,
  topicIds: ["addition_subtraction_10"],
};

/**
 * The one way to play. The reward and question engines still understand a
 * "hard" mode, but the game no longer offers it to the player.
 */
const ROUND_MODE = "normal";

const createRound = (profile, mode) =>
  createQuestionQueue(createProgress({ ...profile, mode }));

const clampNumber = (value, min, max) => Math.max(min, Math.min(max, value));

// Interface language is Uzbek (Latin) only. Apostrophes are U+2018 / U+2019.
const DEFAULT_COPY = {
  exit: "Chiqish",
  intro: {
    stepOf: "Qadam {n} / {total}",
    skip: "O‘tkazib yuborish",
    back: "Orqaga",
    next: "Keyingi",
    start: "Baliq ovini boshlash",
    ballUnit: "ball",
    questionLabel: "MISOL",
    fishAria: "{n} raqamli baliq",
    s1: {
      title: "Misolni o‘qing",
      text: "Ekranda bitta misol chiqadi. 60 soniya ichida iloji boricha ko‘proq misol yeching.",
      caption: "Javob — 4. Baliqlar orasidan uni toping.",
    },
    s2: {
      title: "Javobli baliqni bosing",
      text: "Suvda sonlar yozilgan baliqlar suzadi. To‘g‘ri javob yozilgan baliqni bosing — robot-baliqchi uni tutadi. Sinab ko‘ring!",
      caption: "Qaysi baliqda javob bor?",
      good: "Barakalla! Javob 5 edi.",
      bad: "Bu javob emas. Boshqa baliqni sinab ko‘ring.",
    },
    s3: {
      title: "To‘g‘ri yoki xato?",
      text: "To‘g‘ri javob ball va vaqt beradi, seriyani oshiradi. Xato javob vaqtni kamaytiradi va seriyani uzadi.",
      choose: "Natijani tanlang",
      good: "To‘g‘ri javob",
      bad: "Xato javob",
      goodScore: "+5 ball",
      goodTime: "+0,5 soniya",
      goodStreak: "Seriya +1",
      badScore: "Ball o‘zgarmaydi",
      badTime: "−3 soniya",
      badStreak: "Seriya 0 ga tushadi",
    },
    s4: {
      title: "Seriya va bonus baliqlar",
      text: "Ketma-ket to‘g‘ri javoblar qo‘shimcha ball beradi. Sariq va oltin baliqlarni tez bosing — ular bir necha soniyada yo‘qoladi. Tayyor bo‘lsangiz — boshlaymiz!",
      streakTitle: "Seriya bonusi",
      inRow: "ta",
      coin: "Bonus baliq",
      coinRule: "har 5-urinishda: +1 ball",
      coinPop: "+1 ball",
      gold: "Oltin baliq",
      goldRule: "har 10-urinishda: +10 ball",
      goldPop: "+10 ball",
    },
  },
  countdown: { ready: "To‘rlaringizni tayyorlang!", go: "Baliq oviga!", time: "60 soniya" },
  game: {
    ballUnit: "ball",
    scoreLabel: "Ball",
    streakLabel: "Seriya",
    gold: "OLTIN",
    bonusFish: "Bonus baliq",
    greatCatch: "Ajoyib tutish!",
    question: "MISOL",
    basket: "Savat",
    instruction: "Javobi yozilgan baliqni bosing — robot-baliqchi qayig‘ida suzib borib uni tutadi.",
    fishAria: "{n} raqamli baliqni tanlash",
    pointsNormal: "+5 ball",
    seconds: "s",
    swimmingFish: "Suzayotgan baliqlar",
    caughtFishBasket: "Robotning tutilgan baliqlar savati",
    soundOff: "Ovozni o‘chirish",
    soundOn: "Ovozni yoqish",
    timeLeft: "Qolgan vaqt",
    caughtTitle: "Tutilgan baliqlar",
  },
  results: {
    complete: "Sessiya yakunlandi",
    legendary: "Afsonaviy!",
    fantastic: "Ajoyib!",
    nice: "Yaxshi ov!",
    summary: "Matematikada ajoyib natija ko‘rsatdingiz.",
    points: "ball",
    fish: "tutilgan baliqlar",
    streak: "eng uzun seriya",
    streakNote: "Ajoyib seriya! Ketma-ket to‘g‘ri javoblar — haqiqiy mahorat.",
    retryNote: "Yana o‘ynang va seriyangizni oshiring!",
    again: "Yana o‘ynash",
  },
  error: {
    title: "O‘yinni yuklab bo‘lmadi",
    text: "Sahifani yangilang yoki qayta urinib ko‘ring.",
    retry: "Qayta urinish",
  },
};

const mergeCopy = (base, override) => {
  if (!override || typeof override !== "object") return base;
  const next = { ...base };
  for (const key of Object.keys(override)) {
    const value = override[key];
    if (value && typeof value === "object" && !Array.isArray(value) && base[key] && typeof base[key] === "object") {
      next[key] = mergeCopy(base[key], value);
    } else if (typeof value === "string") {
      next[key] = value;
    }
  }
  return next;
};

/** A host callback must never be able to break a round, sync or async. */
const callHost = (fn, ...args) => {
  if (typeof fn !== "function") return;
  try {
    const out = fn(...args);
    if (out && typeof out.catch === "function") out.catch(() => {});
  } catch {
    /* the host's problem, not the game's */
  }
};

const makeId = () => {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch {
    /* insecure context */
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 3) | 8).toString(16);
  });
};

function ExitButton({ onClick, label, iconOnly = false }) {
  return (
    <button
      type="button"
      className={`mf-exit ${iconOnly ? "mf-exit--icon" : ""}`}
      onClick={onClick}
      aria-label={label}
    >
      <X size={20} aria-hidden="true" />
      {!iconOnly && <span>{label}</span>}
    </button>
  );
}

// Where the camera sits at each count. The scene is 260vh tall with the water
// starting at 95vh, so the dive carries the player from open sky, through the
// surface, down to the weeds — one plunge per tick.
const DIVE_STOPS = [-4, -52, -100, -160];

const DIVE_RAYS = [
  { x: 10, w: 150, angle: -7, delay: 0 },
  { x: 34, w: 220, angle: -3, delay: 3.2 },
  { x: 62, w: 130, angle: 4, delay: 1.6 },
  { x: 80, w: 190, angle: 8, delay: 4.6 },
];

const DIVE_BUBBLES = Array.from({ length: 16 }, (_, index) => ({
  x: (index * 37) % 96,
  size: 6 + ((index * 7) % 13),
  duration: 7 + ((index * 3) % 6),
  delay: (index * 0.9) % 8,
  bottom: 6 + ((index * 13) % 62),
}));

// Fish deep enough in the scene that they slide into view as the camera falls.
const DIVE_FISH = [
  { variant: "orange", top: "116vh", from: "-22vw", to: "116vw", duration: 6.4, delay: 0, flip: 1, scale: 0.8 },
  { variant: "purple", top: "152vh", from: "114vw", to: "-24vw", duration: 7.8, delay: 0.6, flip: -1, scale: 1 },
  { variant: "blue", top: "192vh", from: "-26vw", to: "118vw", duration: 8.6, delay: 1.4, flip: 1, scale: 0.88 },
  { variant: "orange", top: "222vh", from: "112vw", to: "-24vw", duration: 9.4, delay: 2.2, flip: -1, scale: 0.72 },
];

function Countdown({ done, copy, exitLabel, onExit, chips = [] }) {
  const reduceMotion = useReducedMotion();
  const [number, setNumber] = useState(3);

  useEffect(() => {
    if (number) {
      // Each tick a step higher, so the count itself climbs.
      play("tick", { semitones: (3 - number) * 3 });
    } else {
      play("go");
      play("cast");
    }
    if (!number) {
      const timeout = setTimeout(done, 520);
      return () => clearTimeout(timeout);
    }
    const timeout = setTimeout(() => setNumber((v) => v - 1), 800);
    return () => clearTimeout(timeout);
  }, [number, done]);

  const depth = 3 - number;

  return (
    <main className="countdown mf-dive">
      <motion.div
        className="mf-dive-scene"
        aria-hidden="true"
        initial={{ y: `${DIVE_STOPS[0]}vh` }}
        animate={{ y: `${(reduceMotion ? DIVE_STOPS[2] : DIVE_STOPS[depth])}vh` }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.82, ease: [0.33, 0, 0.2, 1] }}
      >
        <div className="mf-dive-sky">
          <span className="mf-dive-sun" />
          <span className="mf-dive-cloud one" />
          <span className="mf-dive-cloud two" />
          <span className="mf-dive-cloud three" />
          <div className="mf-dive-isle left"><Island id="mf-dive-isl-l" /></div>
          <div className="mf-dive-isle right"><Island id="mf-dive-isl-r" small flip /></div>
        </div>

        <div className="mf-dive-water">
          {!reduceMotion && DIVE_RAYS.map((ray) => (
            <span
              key={ray.x}
              className="mf-dive-ray"
              style={{ left: `${ray.x}%`, width: ray.w, transform: `rotate(${ray.angle}deg)`, animationDelay: `${ray.delay}s` }}
            />
          ))}
          {!reduceMotion && DIVE_BUBBLES.map((bubble, index) => (
            <span
              key={index}
              className="mf-dive-bubble"
              style={{
                left: `${bubble.x}%`,
                bottom: `${bubble.bottom}%`,
                width: bubble.size,
                height: bubble.size,
                animationDuration: `${bubble.duration}s`,
                animationDelay: `${bubble.delay}s`,
              }}
            />
          ))}
        </div>

        {DIVE_FISH.map((fish, index) => (
          <motion.div
            key={index}
            className="mf-dive-fish"
            style={{ top: fish.top }}
            initial={{ x: fish.from }}
            animate={{ x: reduceMotion ? fish.to : [fish.from, fish.to] }}
            transition={reduceMotion
              ? { duration: 0 }
              : { duration: fish.duration, delay: fish.delay, repeat: Infinity, ease: "linear" }}
          >
            <div style={{ transform: `scale(${fish.scale}) scaleX(${fish.flip})` }}>
              <FishArtwork variant={fish.variant} idPrefix={`dive-${index}`} />
            </div>
          </motion.div>
        ))}

        <div className="mf-dive-floor">
          <SeaFloor />
        </div>

        <div className="mf-dive-boat">
          <img src={mascotUrl} alt="" draggable="false" />
        </div>
        <WaveSurface className="mf-dive-wave" />
      </motion.div>

      <Sign />
      {onExit && <ExitButton onClick={onExit} label={exitLabel} />}

      <div className="mf-dive-hud">
        <div className="mf-dive-orb">
          {/* A ring of water pushed outward by every tick. */}
          <motion.span
            key={`ripple-${number}`}
            className="mf-dive-ripple"
            initial={{ scale: 0.55, opacity: 0.75 }}
            animate={{ scale: 2.1, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.85, ease: "easeOut" }}
          />
          <motion.div
            key={number}
            initial={{ scale: 0.45, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.25, opacity: 0 }}
            transition={{ type: "spring", stiffness: 210, damping: 14 }}
            className="count-number"
          >
            {number || <Fish size={112} />}
          </motion.div>
        </div>
        <h2>{number ? copy.ready : copy.go}</h2>
        {chips.length > 0 && (
          <motion.ul
            className="mf-dive-chips"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.3 }}
          >
            {chips.map((chip) => (
              <li className="mf-chip" key={chip}>{chip}</li>
            ))}
          </motion.ul>
        )}
      </div>
    </main>
  );
}

// Scenery lives behind the fish so a number is never hard to read. Each blade
// carries its own height, sway speed and delay, which is what keeps a row of
// identical shapes from looking like a row of identical shapes.
const SEAWEED = [
  // Five clumps. Blades inside a clump sit close together and overlap, which is
  // what makes them read as one plant instead of five separate blades of grass.
  { x: 3, h: 236, tone: "kelp", sway: 7.4, delay: 0 },
  { x: 4.6, h: 164, tone: "moss", sway: 6.2, delay: 1.1 },
  { x: 6, h: 272, tone: "kelp", sway: 8.6, delay: 0.4 },
  { x: 7.6, h: 128, tone: "moss", sway: 5.6, delay: 2 },
  { x: 22, h: 192, tone: "moss", sway: 6.8, delay: 0.7 },
  { x: 23.4, h: 136, tone: "algae", sway: 5.9, delay: 1.7 },
  { x: 24.8, h: 226, tone: "kelp", sway: 7.8, delay: 1.2 },
  { x: 41, h: 252, tone: "kelp", sway: 8.1, delay: 0.2 },
  { x: 42.6, h: 176, tone: "moss", sway: 6.5, delay: 1.4 },
  { x: 44.2, h: 120, tone: "algae", sway: 5.2, delay: 2.4 },
  { x: 45.6, h: 208, tone: "moss", sway: 7.2, delay: 0.6 },
  { x: 53, h: 144, tone: "moss", sway: 6.4, delay: 1.8 },
  { x: 54.4, h: 198, tone: "kelp", sway: 7.3, delay: 0.5 },
  { x: 63, h: 212, tone: "kelp", sway: 7.1, delay: 0.9 },
  { x: 64.5, h: 148, tone: "moss", sway: 6, delay: 1.9 },
  { x: 66, h: 262, tone: "kelp", sway: 8.4, delay: 0.5 },
  { x: 67.6, h: 182, tone: "algae", sway: 6.6, delay: 1.3 },
  { x: 75.5, h: 150, tone: "algae", sway: 5.8, delay: 2.1 },
  { x: 77, h: 206, tone: "moss", sway: 7, delay: 0.8 },
  { x: 85, h: 132, tone: "moss", sway: 5.4, delay: 2.2 },
  { x: 86.4, h: 220, tone: "moss", sway: 7.6, delay: 0.3 },
  { x: 88, h: 156, tone: "kelp", sway: 6.1, delay: 1.6 },
  { x: 89.6, h: 244, tone: "kelp", sway: 8.2, delay: 1 },
];

// Bright and saturated like the rest of the scene, but still a backdrop: the
// fish swim in front of it (and above the sand), so a number is never lost.
const WEED_TONES = {
  kelp: { light: "#43c96d", dark: "#10784a" },
  moss: { light: "#2fbf9f", dark: "#0e706c" },
  algae: { light: "#52bde0", dark: "#13699c" },
};

const STONES = [
  { x: 13, w: 128, tint: 0 },
  { x: 31, w: 74, tint: 1 },
  { x: 54, w: 104, tint: 1 },
  { x: 76, w: 70, tint: 0 },
];

// Warm finds on the sand: they are the only warm colour down there, which is
// what makes the floor worth a look. They sit on the sand, below the fish.
const DECOR_TONES = {
  coral: { fill: "#ff8a5c", line: "#c14f30" },
  pink: { fill: "#ff92b8", line: "#c8527c" },
  cream: { fill: "#ffe7d5", line: "#c2926f" },
  rose: { fill: "#ffc2cf", line: "#c27186" },
  yellow: { fill: "#ffd34d", line: "#d98a00" },
  red: { fill: "#ff7e6e", line: "#c93f31" },
};

// Spread along the floor and kept clear of the stones.
const SEA_DECOR = [
  { kind: "tube", x: 3, size: 86, bottom: 34, tilt: 0 },
  { kind: "star", x: 22, size: 42, bottom: 20, tilt: 14, tone: "yellow" },
  { kind: "shell", x: 27, size: 22, bottom: 15, tilt: -8, tone: "cream" },
  { kind: "branch", x: 40, size: 92, bottom: 34, tilt: 0 },
  { kind: "shell", x: 49, size: 26, bottom: 20, tilt: 6, tone: "rose" },
  { kind: "star", x: 62, size: 34, bottom: 30, tilt: -10, tone: "pink" },
  { kind: "tube", x: 69, size: 80, bottom: 34, tilt: 0 },
  { kind: "shell", x: 82, size: 30, bottom: 22, tilt: 12, tone: "cream" },
  { kind: "star", x: 91, size: 44, bottom: 18, tilt: -12, tone: "red" },
];

/** A chunky five-pointer: the thick matching stroke is what rounds its arms. */
function Starfish({ tone }) {
  const c = DECOR_TONES[tone] ?? DECOR_TONES.coral;
  const points = "M20 2 L24.7 13.5 L37.1 14.4 L27.6 22.5 L30.6 34.6 L20 28 L9.4 34.6 L12.4 22.5 L2.9 14.4 L15.3 13.5 Z";
  return (
    <svg viewBox="0 0 40 38" aria-hidden="true">
      <path d={points} fill={c.fill} stroke={c.fill} strokeWidth="7" strokeLinejoin="round" />
      <path d={points} fill="none" stroke={c.line} strokeWidth="2.4" strokeLinejoin="round" strokeOpacity=".55" />
      <circle cx="20" cy="19" r="1.7" fill={c.line} opacity=".4" />
      <circle cx="16" cy="14" r="1.2" fill={c.line} opacity=".3" />
      <circle cx="24" cy="15" r="1.2" fill={c.line} opacity=".3" />
    </svg>
  );
}

function Shell({ tone }) {
  const c = DECOR_TONES[tone] ?? DECOR_TONES.cream;
  return (
    <svg viewBox="0 0 30 26" aria-hidden="true">
      <path
        d="M15 24 C5 24 1 16 3 9 C5 3 10 2 15 2 C20 2 25 3 27 9 C29 16 25 24 15 24 Z"
        fill={c.fill}
        stroke={c.line}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M15 23 V3 M15 23 L7.5 5.5 M15 23 L22.5 5.5 M15 23 L3.6 10 M15 23 L26.4 10"
        fill="none"
        stroke={c.line}
        strokeWidth="1.4"
        strokeOpacity=".5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Purple tube coral: a clump of open-mouthed pipes. */
function TubeCoral() {
  const tube = (x, top, w) => (
    <g key={x}>
      <path d={`M${x} 80 V${top + 8} C${x} ${top - 4} ${x + w} ${top - 4} ${x + w} ${top + 8} V80 Z`} fill="#a65cf0" />
      <path d={`M${x + 3} 80 V${top + 10} C${x + 3} ${top + 4} ${x + 7} ${top + 4} ${x + 7} ${top + 10} V80 Z`} fill="#c996ff" opacity=".55" />
      <ellipse cx={x + w / 2} cy={top + 5} rx={w / 2 - 1} ry="4.4" fill="#5e2da8" />
    </g>
  );
  return (
    <svg viewBox="0 0 70 80" aria-hidden="true">
      {tube(4, 36, 20)}
      {tube(24, 14, 22)}
      {tube(46, 30, 20)}
    </svg>
  );
}

/** Orange branching coral. */
function BranchCoral() {
  return (
    <svg viewBox="0 0 70 80" aria-hidden="true">
      <g fill="none" stroke="#ff9a3c" strokeWidth="8" strokeLinecap="round">
        <path d="M35 80 C35 62 35 52 35 36" />
        <path d="M35 58 C28 50 20 46 14 34" />
        <path d="M35 52 C44 44 52 40 58 26" />
        <path d="M35 36 C33 26 28 18 30 8" />
        <path d="M14 34 C12 28 12 24 12 18" />
        <path d="M58 26 C60 22 62 18 62 12" />
      </g>
      <g fill="none" stroke="#ffc27a" strokeWidth="3" strokeLinecap="round" opacity=".7">
        <path d="M33 78 C33 62 33 52 33 38" />
      </g>
    </svg>
  );
}

const LIGHT_RAYS = [
  { x: 12, w: 78, angle: -7, speed: 13, delay: 0 },
  { x: 33, w: 112, angle: -3.5, speed: 17, delay: 2.4 },
  { x: 58, w: 64, angle: 4, speed: 11, delay: 1.2 },
  { x: 76, w: 96, angle: 7.5, speed: 15, delay: 3.1 },
];

function SeaweedBlade({ tone, index }) {
  const c = WEED_TONES[tone] ?? WEED_TONES.kelp;
  const id = `weed-${tone}-${index}`;
  // Two silhouettes alternate so neighbouring blades never mirror each other.
  const shape = index % 2
    ? "M30 160 C22 130 12 106 18 78 C23 54 34 34 27 4 C40 30 48 56 44 86 C40 116 40 138 36 160 Z"
    : "M30 160 C18 128 34 108 24 82 C16 60 28 36 31 2 C36 34 44 58 40 84 C36 112 42 134 36 160 Z";
  return (
    <svg viewBox="0 0 60 160" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={c.dark} />
          <stop offset="1" stopColor={c.light} />
        </linearGradient>
      </defs>
      <path d={shape} fill={`url(#${id})`} />
    </svg>
  );
}

function SeaFloor() {
  return (
    <div className="mf-seabed" aria-hidden="true">
      <div className="mf-weeds">
        {SEAWEED.map((weed, index) => (
          <span
            key={`${weed.x}-${index}`}
            className="mf-weed"
            style={{
              left: `${weed.x}%`,
              "--weed-height": `${Math.round(weed.h * 0.62)}%`,
              "--weed-sway": `${weed.sway}s`,
              "--weed-delay": `${weed.delay}s`,
            }}
          >
            <SeaweedBlade tone={weed.tone} index={index} />
          </span>
        ))}
      </div>

      {STONES.map((stone, index) => (
        <span key={stone.x} className="mf-stone" style={{ left: `${stone.x}%`, width: stone.w }}>
          <svg viewBox="0 0 80 46" aria-hidden="true">
            <defs>
              <linearGradient id={`stone-${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={stone.tint ? "#9d84ee" : "#8fa0f2"} />
                <stop offset="1" stopColor={stone.tint ? "#5238a8" : "#4a58b8"} />
              </linearGradient>
            </defs>
            <path
              d={stone.tint
                ? "M2 46 C3 27 17 9 38 9 C60 9 75 25 78 46 Z"
                : "M5 46 C2 30 14 12 34 10 C58 8 74 24 76 46 Z"}
              fill={`url(#stone-${index})`}
            />
            <path d="M16 24 C22 15 30 11 39 11 C33 16 26 21 21 29 Z" fill="rgba(255,255,255,.34)" />
          </svg>
        </span>
      ))}

      <div className="mf-sand">
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="mf-sand-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f6e5b4" />
              <stop offset=".45" stopColor="#e8cc90" />
              <stop offset="1" stopColor="#c9a762" />
            </linearGradient>
            <pattern id="mf-sand-grain" width="19" height="19" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="5" r="1.6" fill="rgba(255,255,255,.34)" />
              <circle cx="13" cy="13" r="1.3" fill="rgba(150,112,48,.18)" />
              <circle cx="15" cy="3" r="1" fill="rgba(255,255,255,.22)" />
            </pattern>
          </defs>
          <path
            d="M0 84 C110 48 230 100 350 74 C470 48 590 96 710 70 C830 44 950 92 1070 66 C1130 53 1170 60 1200 56 L1200 200 L0 200 Z"
            fill="url(#mf-sand-fill)"
          />
          <path
            d="M0 84 C110 48 230 100 350 74 C470 48 590 96 710 70 C830 44 950 92 1070 66 C1130 53 1170 60 1200 56 L1200 200 L0 200 Z"
            fill="url(#mf-sand-grain)"
          />
          <path
            d="M0 84 C110 48 230 100 350 74 C470 48 590 96 710 70 C830 44 950 92 1070 66 C1130 53 1170 60 1200 56"
            fill="none"
            stroke="rgba(255,251,226,.8)"
            strokeWidth="4"
          />
        </svg>
      </div>

      {SEA_DECOR.map((item) => (
        <span
          key={`${item.kind}-${item.x}`}
          className={`mf-decor is-${item.kind}`}
          style={{ left: `${item.x}%`, bottom: `${item.bottom}%`, width: item.size, transform: `rotate(${item.tilt}deg)` }}
        >
          {item.kind === "star" ? <Starfish tone={item.tone} />
            : item.kind === "shell" ? <Shell tone={item.tone} />
            : item.kind === "tube" ? <TubeCoral />
            : <BranchCoral />}
        </span>
      ))}

      {/* Depth haze: the floor sits far away, so the water tints its top edge
          and the seam between sand and open water stops being a hard line. */}
      <div className="mf-seabed-haze" />
    </div>
  );
}

function LightRays() {
  return (
    <div className="mf-rays" aria-hidden="true">
      {LIGHT_RAYS.map((ray) => (
        <span
          key={ray.x}
          className="mf-ray"
          style={{
            left: `${ray.x}%`,
            width: ray.w,
            "--ray-angle": `${ray.angle}deg`,
            "--ray-speed": `${ray.speed}s`,
            "--ray-delay": `${ray.delay}s`,
          }}
        />
      ))}
    </div>
  );
}


function Aquarium({
  containerRef,
  simulationRef,
  fish,
  onSelect,
  selectable,
  coinFish,
  goldFish,
  onCoinCollect,
  onGoldCollect,
  onExpired,
  onLeft,
  onResize,
  spriteWidth,
  spriteHeight,
  copy,
  reduceMotion,
}) {
  const engineRef = useRef(null);
  const nodesRef = useRef(new Map());
  const callbacksRef = useRef({ onExpired, onLeft, onResize });
  callbacksRef.current = { onExpired, onLeft, onResize };

  const setNode = useCallback((id, node) => {
    if (node) nodesRef.current.set(id, node);
    else nodesRef.current.delete(id);
    if (node) engineRef.current?.attachNode(id, node);
    else engineRef.current?.detachNode(id);
  }, []);

  // A passive effect on purpose: the water element's ref is only attached once
  // the whole commit is done, and this effect must run before the pool sync
  // below — which it does, because effects fire in declaration order.
  useEffect(() => {
    if (!containerRef.current) return undefined;
    const engine = new AquariumSimulation({
      container: containerRef.current,
      onExpire: (item) => callbacksRef.current.onExpired(item),
      onLeave: (id) => callbacksRef.current.onLeft(id),
      onResize: (bounds) => callbacksRef.current.onResize(bounds),
    });
    engineRef.current = engine;
    simulationRef.current = engine;
    engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
      simulationRef.current = null;
    };
  }, [containerRef, simulationRef]);

  // The pool of numbered fish is owned by the game; the simulation only mirrors
  // it. New entries swim in from the edge, departures are asked to swim out.
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const wanted = new Set(fish.map((item) => item.id));
    for (const item of fish) {
      if (!engine.hasFish(item.id)) {
        engine.addFish({ id: item.id, type: item.type, fromEdge: item.fromEdge });
        const node = nodesRef.current.get(item.id);
        if (node) engine.attachNode(item.id, node);
      }
      if (item.leaving) engine.sendAway(item.id);
    }
    for (const id of engine.listNormalIds()) {
      if (!wanted.has(id)) engine.removeFish(id);
    }
  }, [fish]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (reduceMotion) engine.stop();
    else engine.start();
  }, [reduceMotion]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!coinFish || !engine) return undefined;
    engine.addFish({ id: coinFish.id, type: "coin", special: true, lifetime: 4.2 });
    const node = nodesRef.current.get(coinFish.id);
    if (node) engine.attachNode(coinFish.id, node);
    return () => engine.removeFish(coinFish.id);
  }, [coinFish]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!goldFish || !engine) return undefined;
    engine.addFish({ id: goldFish.id, type: "gold", special: true, lifetime: 4.8 });
    const node = nodesRef.current.get(goldFish.id);
    if (node) engine.attachNode(goldFish.id, node);
    return () => engine.removeFish(goldFish.id);
  }, [goldFish]);

  return (
    <div
      className="mf-fish-school"
      aria-label={copy.swimmingFish}
      style={{ "--fish-size": `${spriteWidth}px`, "--fish-height": `${spriteHeight}px` }}
    >
      {fish.map((item) => (
        <FishSprite
          key={item.id}
          fishId={item.id}
          variant={item.type}
          shape={item.shape}
          number={item.value}
          setNode={setNode}
          onClick={() => onSelect(item)}
          disabled={!selectable || item.leaving}
          ariaLabel={copy.fishAria.replace("{n}", item.value)}
        />
      ))}
      {coinFish && (
        <FishSprite
          fishId={coinFish.id}
          variant="coin"
          shape="sleek"
          setNode={setNode}
          onClick={onCoinCollect}
          ariaLabel={copy.bonusFish}
          badge={`+${coinFish.reward} ${copy.ballUnit}`}
        />
      )}
      {goldFish && (
        <FishSprite
          fishId={goldFish.id}
          variant="gold"
          shape="round"
          setNode={setNode}
          onClick={onGoldCollect}
          ariaLabel={copy.gold}
          badge={`${copy.gold} · +${goldFish.reward} ${copy.ballUnit}`}
        />
      )}
    </div>
  );
}

// The boat is the mascot artwork (560 x 512) drawn at 150 px wide; the rod is drawn
// behind it, held in the raised hand, and its tip is where the line starts.
const BOAT_WIDTH = 150;
const BOAT_HEIGHT = 137;
const ROD_TIP_X = 142;
const ROD_TIP_Y = 6;
const LINE_REST = 14;
/** How deep the hull sits in the water, measured from the surface line. */
const HULL_DIP = 23;

/**
 * Where the rod tip sits inside the boat's box. Mirroring the boat mirrors its
 * children too, so a rod drawn at ROD_TIP_X lands on the far side when the boat
 * turns around — and that is the offset the sailing maths has to aim with.
 */
const rodTipX = (facing) => (facing === -1 ? BOAT_WIDTH - ROD_TIP_X : ROD_TIP_X);

/** Where the boat has to sit for its rod tip to be over `targetX`. */
const boatStationFor = (targetX, facing, waterWidth) =>
  clampNumber(targetX - rodTipX(facing), 4, Math.max(4, waterWidth - BOAT_WIDTH - 4));

/**
 * Which way the boat should turn for this catch.
 *
 * Facing the way it travels looks right, but near a wall only one facing can
 * actually put the rod over the fish — the boat runs out of tank before the rod
 * gets there. Reach wins; the travel direction decides everything in between.
 */
const boatFacingFor = (targetX, waterWidth, facing, currentTipX) => {
  const missBy = (option) =>
    Math.abs(boatStationFor(targetX, option, waterWidth) + rodTipX(option) - targetX);
  const rightMiss = missBy(1);
  const leftMiss = missBy(-1);
  if (rightMiss > 0.5 || leftMiss > 0.5) return leftMiss < rightMiss ? -1 : 1;
  if (targetX < currentTipX - 16) return -1;
  if (targetX > currentTipX + 16) return 1;
  return facing;
};

// One stage per beat of the catch. The game advances them on a timer so a
// dropped animation callback can never strand a round mid-flight.
const CATCH_STAGES = {
  sailing: { next: "casting", ms: 460 },
  casting: { next: "hooking", ms: 360 },
  hooking: { next: "reeling", ms: 170 },
  reeling: { next: "stowing", ms: 380 },
  stowing: { next: "delivered", ms: 220 },
  delivered: { next: "complete", ms: 340 },
  "sailing-miss": { next: "casting-miss", ms: 460 },
  "casting-miss": { next: "miss-feedback", ms: 360 },
  "miss-feedback": { next: "complete", ms: 620 },
};

const LINE_DOWN = ["casting", "casting-miss", "hooking"];
const LINE_UP = ["reeling", "stowing", "delivered"];
const HOOKED = ["hooking", "reeling", "stowing"];

function RobotBoat({ state, target, catches, waterWidth, waterHeight, facing = 1, onMove, copy, reduceMotion = false }) {
  const quick = (ms) => (reduceMotion ? 0.04 : ms / 1000);
  const aiming = Boolean(target) && state !== "idle";
  const idleSpan = Math.max(30, waterWidth - BOAT_WIDTH - 20);
  // The hull rides the surface line, dipped just far enough to look afloat.
  const boatTop = Math.max(2, waterHeight * WATER_LINE_RATIO - BOAT_HEIGHT + HULL_DIP);
  // Turning the boat round moves the rod to the other side, which is what lets
  // it reach a fish hugging either wall instead of running out of tank.
  const tipX = rodTipX(facing);

  const boatAnimate = aiming
    ? { x: boatStationFor(target.x, facing, waterWidth), y: 0, scaleX: facing }
    // A null first keyframe keeps the drift starting wherever the last catch
    // left the boat, so it never snaps back across the water.
    : { x: [null, idleSpan * 0.62, idleSpan * 0.24, idleSpan * 0.88, 10], y: [0, -4, 0, -3, 0], scaleX: facing };
  const boatTransition = aiming
    ? { duration: quick(CATCH_STAGES.sailing.ms), ease: "easeInOut", scaleX: { duration: quick(280) } }
    : {
        duration: reduceMotion ? 0 : 26,
        times: [0, 0.3, 0.52, 0.8, 1],
        repeat: Infinity,
        ease: "easeInOut",
        scaleX: { duration: quick(280), repeat: 0 },
      };

  const castLength = target ? Math.max(LINE_REST, target.y - boatTop - ROD_TIP_Y - 8) : 0;
  const lineHeight = LINE_DOWN.includes(state) ? castLength : LINE_UP.includes(state) ? LINE_REST : 0;
  const lineDuration = state === "casting" || state === "casting-miss"
    ? quick(CATCH_STAGES.casting.ms)
    : state === "reeling"
      ? quick(CATCH_STAGES.reeling.ms)
      : quick(340);

  return (
    <motion.div
      className="mf-boat"
      aria-hidden="true"
      initial={{ x: 18 }}
      animate={boatAnimate}
      transition={boatTransition}
      onUpdate={onMove}
      style={{ width: BOAT_WIDTH, height: BOAT_HEIGHT, top: boatTop }}
    >
      {/* The rod sits behind the artwork, so it comes out from behind the raised
          hand. The count under the boat is the basket; nothing piles up here. */}
      <div className="mf-boat-rod">
        <svg viewBox="0 0 150 137" aria-hidden="true">
          <path d="M62 110 C92 84 120 46 142 6" fill="none" stroke="#7a4a1e" strokeWidth="4.4" strokeLinecap="round" />
          <path d="M62 110 C92 84 120 46 142 6" fill="none" stroke="rgba(255,226,170,.55)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      <img className="mf-boat-art" src={mascotUrl} alt="" draggable="false" />

      <motion.div
        className="mf-boat-line"
        style={{ left: ROD_TIP_X, top: ROD_TIP_Y }}
        animate={{ height: lineHeight }}
        transition={{ duration: lineDuration, ease: state === "reeling" ? "easeIn" : "easeOut" }}
      >
        {/* The shank sits on the line's own axis (viewBox x = 11 of 22, and the
            element is offset by half that), so the hook continues the line
            instead of hanging beside it. */}
        <span className="mf-boat-hook">
          <svg viewBox="0 0 22 26" aria-hidden="true">
            <path
              d="M11 0 V12.5 C11 20.6 3.6 21.3 3.2 14.6 C3.05 11.5 6.3 10.9 7.1 13.9"
              fill="none"
              stroke="#e6f1f8"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <AnimatePresence>
          {target && HOOKED.includes(state) && (
            <motion.div
              className="mf-boat-catch"
              key={target.id}
              initial={{ opacity: 0, scale: 0.6, rotate: -22 }}
              animate={
                state === "stowing"
                  ? { opacity: 0, scale: 0.34, rotate: 12, x: -78, y: 34 }
                  : { opacity: 1, scale: 1, rotate: state === "reeling" ? -8 : 0 }
              }
              exit={{ opacity: 0 }}
              transition={{ duration: quick(state === "stowing" ? CATCH_STAGES.stowing.ms : CATCH_STAGES.hooking.ms), ease: "easeOut" }}
            >
              <FishArtwork variant={target.type} shape={target.shape} idPrefix={`hooked-${target.id}`} />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Mirrored back so the caption stays readable when the boat turns. */}
      <span className="mf-boat-count" style={{ transform: `scaleX(${facing})` }}>
        {copy.basket}: {catches.length}
      </span>
    </motion.div>
  );
}

/**
 * The catch so far, shown as a basket the fish are piling into.
 *
 * The fish are drawn behind the basket's front wall, so only their top halves
 * clear the rim — which is all it takes to read "these are the ones I caught"
 * without turning the panel into a second aquarium.
 */
/**
 * How wide the row of fish may grow. The limit is the basket's mouth, not its
 * rim: below the rim the walls taper in, and a fish outside them shows against
 * the card instead of being hidden by the basket.
 */
const PILE_SPAN = 96;
/** The sprite's layout width; rotating it does not change the box CSS reserves. */
const PILE_FISH_BOX = 70;
/** Spacing when there is room to spare — roughly one fish wide. */
const PILE_MAX_PITCH = 30;

function CatchBasket({ catches, copy, reduceMotion = false }) {
  // Every fish caught is in the basket, so the count and the picture always
  // agree. The basket does not grow; the fish close ranks instead.
  const pitch = Math.min(PILE_MAX_PITCH, PILE_SPAN / Math.max(1, catches.length));
  const squeeze = (pitch - PILE_FISH_BOX) / 2;

  return (
    <div className="mf-catch-card">
      <div className="mf-catch-head">
        <Fish />
        <span>{copy.caughtTitle}</span>
        <strong>{catches.length}</strong>
      </div>

      <div className="mf-catch-stage" aria-label={copy.caughtFishBasket}>
        <div className="mf-catch-pile">
          {catches.map((item, index) => (
            <motion.span
              key={item.id}
              className="mf-catch-fish"
              style={{ marginInline: `${squeeze}px` }}
              // Dropped in nose first, so each one stands in the basket with its
              // tail clearing the rim.
              initial={{ y: -26, scale: 0.5, opacity: 0, rotate: 112 }}
              animate={{ y: 0, scale: 1, opacity: 1, rotate: 90 + ((index % 3) - 1) * 6 }}
              transition={reduceMotion ? { duration: 0.04 } : { type: "spring", stiffness: 340, damping: 18 }}
            >
              <FishArtwork variant={item.type} shape={item.shape} idPrefix={`caught-${item.id}`} />
            </motion.span>
          ))}
        </div>

        <div className="mf-catch-shell">
          <svg viewBox="0 0 160 80" aria-hidden="true">
            <defs>
              <linearGradient id="mf-catch-wood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#e3a553" />
                <stop offset="1" stopColor="#a8601f" />
              </linearGradient>
              <pattern id="mf-catch-weave" width="14" height="11" patternUnits="userSpaceOnUse">
                <path d="M0 5.5 H14" stroke="rgba(88,42,6,.34)" strokeWidth="2.4" />
                <path d="M3.5 0 V5.5 M10.5 5.5 V11" stroke="rgba(88,42,6,.3)" strokeWidth="2.2" />
              </pattern>
            </defs>
            <path
              d="M22 26 H138 L129 72 C128 77 124 79 119 79 H41 C36 79 32 77 31 72 Z"
              fill="url(#mf-catch-wood)"
              stroke="#7a4310"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M22 26 H138 L129 72 C128 77 124 79 119 79 H41 C36 79 32 77 31 72 Z" fill="url(#mf-catch-weave)" />
            <rect x="10" y="17" width="140" height="17" rx="8.5" fill="#f6c25a" stroke="#7a4310" strokeWidth="3" />
            <path d="M20 22.5 H140" stroke="rgba(255,255,255,.55)" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Game({ finish, copy, exitLabel, onExit, difficulty, profile = DEFAULT_GAME_PROFILE }) {
  const reduceMotion = useReducedMotion();
  const [round, setRound] = useState(() => createRound(profile, difficulty));
  const [time, setTime] = useState(ROUND_SECONDS);
  const [score, setScore] = useState(0);
  const [bonusPoints, setBonusPoints] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [catches, setCatches] = useState([]);
  const [coinFish, setCoinFish] = useState(null);
  const [goldFish, setGoldFish] = useState(null);
  const [catchState, setCatchState] = useState("idle");
  const [catchTarget, setCatchTarget] = useState(null);
  const [lockInput, setLockInput] = useState(false);
  // The round tracks its own tallies: the score moves the instant a fish is
  // chosen, but a catch is only drawn once the boat has finished its animation.
  const stats = useRef({ correct: 0, wrong: 0, bestStreak: 0, activeMs: 0 });
  const [fishPool, setFishPool] = useState(() => createFishPool(queuedAnswers(round)));
  const [water, setWater] = useState({ width: 0, height: 0, spriteWidth: 120, spriteHeight: 67 });
  const [boatFacing, setBoatFacing] = useState(1);
  const [muted, toggleMuted] = useMuteSetting();
  const boatXRef = useRef(18);
  const timer = useRef(null);
  const aquariumRef = useRef(null);
  const waterRef = useRef(null);
  const pendingRound = useRef(null);
  const finished = useRef(false);
  const targetRef = useRef(null);
  // Read by the catch-stage effect, which must not re-run when the combo moves.
  const comboRef = useRef(0);
  comboRef.current = combo;
  const { progress } = round;
  const question = round.queue[0];
  // The answers of the question on screen and the two behind it. The tank has to
  // be carrying all of them, so the next number is never a surprise arrival.
  const lookahead = queuedAnswers(round);
  const lookaheadKey = lookahead.join(",");

  useEffect(() => {
    timer.current = setInterval(() => {
      // A hidden tab neither runs the clock nor lets browsers slow it down.
      if (typeof document !== "undefined" && document.hidden) return;
      stats.current.activeMs += 100;
      setTime((t) => Math.max(0, +(t - 0.1).toFixed(1)));
    }, 100);
    return () => clearInterval(timer.current);
  }, []);

  // The closing seconds get a tick, one per second, so the pressure is audible
  // as well as visible.
  const secondsLeft = Math.ceil(time);
  useEffect(() => {
    if (secondsLeft > 0 && secondsLeft <= 10) play("hurry");
  }, [secondsLeft]);

  useEffect(() => {
    if (time <= 0) {
      if (finished.current) return;
      finished.current = true;
      clearInterval(timer.current);
      if (catchTarget?.id) aquariumRef.current?.releaseCatch(catchTarget.id);
      const { correct, wrong, bestStreak, activeMs } = stats.current;
      finish({
        score: score + bonusPoints,
        basePoints: score,
        bonusPoints,
        correct,
        wrong,
        bestStreak,
        durationSeconds: Math.round(activeMs / 1000),
      });
    }
  }, [time, score, bonusPoints, finish, catchTarget]);

  useEffect(() => {
    if (progress.attempts > 0 && progress.attempts % 5 === 0) {
      const id = `coin-${progress.attempts}`;
      setCoinFish({ id, reward: specialFishReward(difficulty, "coin") });
    }
  }, [progress.attempts, difficulty]);

  useEffect(() => {
    if ((progress.attempts > 0 && progress.attempts % 10 === 0) || combo === 10) {
      const id = `gold-${progress.attempts}-${combo}`;
      setGoldFish({ id, reward: specialFishReward(difficulty, "gold") });
    }
  }, [progress.attempts, combo, difficulty]);

  // Every queued answer has to be swimming. A number already in the tank is
  // reused, so catching one fish brings exactly one newcomer in from the edge.
  useEffect(() => {
    setFishPool((pool) => syncFishPool(pool, lookaheadKey.split(",").map(Number)));
  }, [lookaheadKey]);

  const completeRound = useCallback(() => {
    const pending = pendingRound.current;
    if (!pending || finished.current) return;
    pendingRound.current = null;
    targetRef.current = null;
    setFeedback(null);
    setRound((current) => advanceQuestionQueue(current, pending.correct));
    setCatchTarget(null);
    setCatchState("idle");
    setLockInput(false);
  }, []);

  const releaseFish = useCallback((id) => {
    setFishPool((pool) => pool.filter((item) => item.id !== id));
  }, []);

  // Where the boat is right now, so the next catch knows which way it must turn.
  const handleBoatMove = useCallback((latest) => {
    if (typeof latest?.x === "number") boatXRef.current = latest.x;
  }, []);

  // The simulation owns the sprite size, so the CSS that draws the number and
  // the maths that positions the fish can never disagree about how big it is.
  const handleWaterResize = useCallback(({ width, height, spriteWidth, spriteHeight }) => {
    setWater((current) =>
      Math.abs(current.width - width) < 1
      && Math.abs(current.height - height) < 1
      && Math.abs(current.spriteWidth - spriteWidth) < 1
        ? current
        : { width, height, spriteWidth, spriteHeight },
    );
  }, []);

  const collectBonusFish = (kind) => {
    if (kind === "coin" && coinFish) {
      play("coin");
      setBonusPoints((c) => c + coinFish.reward);
      setFeedback({ correct: true, bonus: coinFish.reward, type: "coin" });
      setCoinFish(null);
    }
    if (kind === "gold" && goldFish) {
      play("gold");
      setBonusPoints((c) => c + goldFish.reward);
      setFeedback({ correct: true, bonus: goldFish.reward, type: "gold" });
      setGoldFish(null);
    }
    setTimeout(() => setFeedback(null), 500);
  };

  const expireSpecialFish = useCallback((fish) => {
    if (fish.type === "coin") setCoinFish((current) => current?.id === fish.id ? null : current);
    if (fish.type === "gold") setGoldFish((current) => current?.id === fish.id ? null : current);
  }, []);

  // The catch plays out on a fixed schedule: the boat sails over, casts, hooks,
  // reels the fish up and stows it. Each beat also fires its own side effect.
  useEffect(() => {
    const step = CATCH_STAGES[catchState];
    if (!step || finished.current) return undefined;
    const engine = aquariumRef.current;
    const target = targetRef.current;

    if (catchState === "sailing" || catchState === "sailing-miss") play("cast");
    if (catchState === "reeling") play("reel");
    if (catchState === "hooking" && target) {
      play("hook");
      engine?.attachFishToHook(target.id);
    }
    if (catchState === "miss-feedback" && target) {
      // The hook has finished its drop, so now the fish shakes free and bolts.
      play("wrong");
      engine?.scareFish(target.id);
      setFeedback({ correct: false, bonus: 0, type: "wrong" });
    }
    if (catchState === "delivered" && target) {
      play("stow");
      // Each catch in a run rings a step higher, and the run resets on a miss.
      play("combo", { semitones: Math.min(comboRef.current, 12) });
      setCatches((items) => [
        ...items,
        { id: `stowed-${target.id}`, type: target.type, shape: target.shape, value: target.value },
      ]);
      releaseFish(target.id);
      setFeedback({ correct: true, bonus: pendingRound.current?.bonus ?? 0, type: "catch" });
    }

    const timeout = setTimeout(
      () => {
        if (step.next === "complete") completeRound();
        else setCatchState(step.next);
      },
      reduceMotion ? 40 : step.ms,
    );
    return () => clearTimeout(timeout);
  }, [catchState, completeRound, releaseFish, reduceMotion]);

  const select = (fish) => {
    if (lockInput || feedback || catchState !== "idle" || finished.current) return;
    const spot = aquariumRef.current?.reserveFish(fish.id);
    if (!spot) return;
    play("pick");
    setLockInput(true);

    const correct = fish.value === question.answer;
    const target = { id: fish.id, type: fish.type, shape: fish.shape, value: fish.value, x: spot.x, y: spot.y };
    targetRef.current = target;
    setCatchTarget(target);

    // Turn the boat the way it is about to sail. Besides looking right, it swings
    // the rod to that side, which is what lets it reach a fish against the wall.
    setBoatFacing(
      boatFacingFor(spot.x, water.width, boatFacing, boatXRef.current + rodTipX(boatFacing)),
    );

    if (correct) {
      const nextCombo = combo + 1;
      const reward = rewardForCorrectAnswer({ mode: difficulty, nextCombo });
      pendingRound.current = { correct, bonus: reward.coins };

      setScore((s) => s + reward.points);
      setTime((t) => Math.min(ROUND_SECONDS, +(t + 0.5).toFixed(1)));
      setCombo(nextCombo);
      setBonusPoints((c) => c + reward.coins);
      stats.current.correct += 1;
      stats.current.bestStreak = Math.max(stats.current.bestStreak, nextCombo);
      setCatchState("sailing");
    } else {
      pendingRound.current = { correct, bonus: 0 };
      stats.current.wrong += 1;
      setTime((t) => Math.max(0, +(t - 3).toFixed(1)));
      setCombo(0);
      setCatchState("sailing-miss");
    }
  };

  return (
    <main className="mf-play">
      <header className="mf-hud">
        {onExit && <ExitButton onClick={onExit} label={exitLabel} iconOnly />}
        <Sign />
        <div className="mf-hud-stats">
          <button
            type="button"
            className={`mf-stat mf-sound-toggle ${muted ? "is-muted" : ""}`}
            onClick={toggleMuted}
            aria-label={muted ? copy.soundOn : copy.soundOff}
            aria-pressed={muted}
          >
            {muted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
          </button>
          <div className="mf-stat score" role="status" aria-label={`${copy.scoreLabel}: ${score + bonusPoints}`}>
            <Star size={19} fill="currentColor" aria-hidden="true" />
            <motion.b
              key={score + bonusPoints}
              initial={reduceMotion ? false : { scale: 1.45, y: -3 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 13 }}
            >
              {score + bonusPoints}
            </motion.b>
          </div>
          <div className={`mf-stat streak ${combo >= 3 ? "is-hot" : ""}`} role="status" aria-label={`${copy.streakLabel}: ${combo}`}>
            <motion.span
              className="mf-stat-flame"
              animate={reduceMotion || combo < 3 ? { scale: 1 } : { scale: [1, 1.25, 1] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            >
              <Flame size={19} fill="currentColor" aria-hidden="true" />
            </motion.span>
            <motion.b
              key={combo}
              initial={reduceMotion ? false : { scale: 1.45, y: -3 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 13 }}
            >
              {combo}
            </motion.b>
          </div>
        </div>
      </header>

      <section className="mf-play-layout">
        <div
          className="mf-water"
          ref={waterRef}
          style={{
            "--water-line": `${WATER_LINE_RATIO * 100}%`,
            "--seabed": `${SEABED_RATIO * 100}%`,
          }}
        >
          <div className="mf-sky" aria-hidden="true">
            <span className="mf-sky-sun" />
            <span className="mf-sky-cloud cloud-one" />
            <span className="mf-sky-cloud cloud-two" />
            <span className="mf-sky-cloud cloud-three" />
            <div className="mf-sky-isle left"><Island id="mf-isl-l" /></div>
            <div className="mf-sky-isle right"><Island id="mf-isl-r" small flip /></div>
          </div>

          {/* Everything below the surface lives here, so the ambient water
              effects never bleed up into the sky. */}
          <div className="mf-water-body" aria-hidden="true">
            <div className="water-shine" />
            {Array.from({ length: 13 }).map((_, i) => (
              <motion.span
                className={`ambient-bubble bubble-${i}`}
                key={i}
                animate={reduceMotion ? { opacity: 0.3 } : { y: [0, -45, 0], x: [0, i % 2 ? 8 : -8, 0], opacity: [0.12, 0.58, 0.12] }}
                transition={{ duration: 3.2 + (i % 3), delay: i * 0.12, repeat: Infinity, ease: "easeInOut" }}
              />
            ))}
          </div>

          <SeaFloor />
          {!reduceMotion && <LightRays />}

          <WaveSurface className="mf-surface-wave" />

          <Aquarium
            containerRef={waterRef}
            simulationRef={aquariumRef}
            fish={fishPool}
            onSelect={select}
            selectable={!lockInput && catchState === "idle"}
            coinFish={coinFish}
            goldFish={goldFish}
            onCoinCollect={() => collectBonusFish("coin")}
            onGoldCollect={() => collectBonusFish("gold")}
            onExpired={expireSpecialFish}
            onLeft={releaseFish}
            onResize={handleWaterResize}
            spriteWidth={water.spriteWidth}
            spriteHeight={water.spriteHeight}
            copy={copy}
            reduceMotion={reduceMotion}
          />

          <RobotBoat
            state={catchState}
            target={catchTarget}
            catches={catches}
            waterWidth={water.width}
            waterHeight={water.height}
            facing={boatFacing}
            onMove={handleBoatMove}
            copy={copy}
            reduceMotion={reduceMotion}
          />

          <AnimatePresence>
            {feedback?.type === "wrong" && (
              <motion.div
                className="mf-wrong-overlay"
                initial={{ opacity: 0 }}
                animate={reduceMotion ? { opacity: 1 } : { opacity: 1, x: [0, -10, 10, -7, 0] }}
                transition={{ duration: 0.36, ease: "easeInOut" }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="mf-wrong-x"
                  initial={{ scale: 0.4, rotate: -20 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0.7 }}
                >
                  <X size={72} strokeWidth={3.2} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {feedback?.correct && feedback.type === "catch" && (
              <motion.div
                className="mf-correct-toast"
                initial={reduceMotion ? false : { opacity: 0, y: 14, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ type: "spring", stiffness: 360, damping: 18 }}
              >
                {!reduceMotion && <span className="mf-toast-sparkles" aria-hidden="true">✦ ✦ ✦</span>}
                <Check size={18} /> {copy.greatCatch} {feedback.bonus > 0 && `+${feedback.bonus} ${copy.ballUnit}`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="mf-question-panel">
          {/* The clock lives with the question rather than among the header
              chips: it is the thing the player is racing, so it gets room. */}
          <div className={`mf-timer ${time < 10 ? "is-critical" : time < 20 ? "is-low" : ""}`}>
            <span className="mf-timer-icon"><Hourglass /></span>
            <div className="mf-timer-main">
              <div className="mf-timer-head">
                <span>{copy.timeLeft}</span>
                <strong>{time.toFixed(1)}{copy.seconds}</strong>
              </div>
              <div className="mf-timer-track">
                <i style={{ width: `${Math.max(0, Math.min(100, (time / ROUND_SECONDS) * 100))}%` }} />
              </div>
            </div>
          </div>

          <motion.div
            key={`${progress.attempts}-${question.id}`}
            className="mf-question-card"
            initial={reduceMotion ? false : { opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 21 }}
          >
            <span className="mf-question-kicker">{copy.question}</span>
            <strong>{question.text}{question.text.includes("=") || question.text.endsWith("?") ? "" : " = ?"}</strong>
            <small>{copy.pointsNormal}</small>
            <Sparks className="s-q" />
          </motion.div>

          <div className="mf-panel-hint">
            <Fish size={18} />
            <span>{copy.instruction}</span>
          </div>

          <CatchBasket catches={catches} copy={copy} reduceMotion={reduceMotion} />
        </aside>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Results                                                             */
/* ------------------------------------------------------------------ */

function Results({ result, restart, onExit, copy }) {
  const text = copy.results;
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    play("finish");
  }, []);
  const grade =
    result.score >= 90
      ? text.legendary
      : result.score >= 45
        ? text.fantastic
        : text.nice;
  const stats = [
    { icon: <Star fill="currentColor" className="i-star" aria-hidden="true" />, value: result.score, label: text.points, delay: 0.3 },
    { icon: <Fish className="i-fish" aria-hidden="true" />, value: result.correct, label: text.fish, delay: 0.38 },
    { icon: <Flame fill="currentColor" className="i-flame" aria-hidden="true" />, value: result.bestStreak, label: text.streak, delay: 0.46 },
  ];
  return (
    <main className="mf-intro mf-result">
      <motion.section
        className="mf-intro-modal"
        initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 190, damping: 24 }}
      >
        <Sign />

        <div className="mf-intro-panel">
          <div className="mf-panel-bg" aria-hidden="true">
            <Ambient />
            <Scenery />
            <div className="mf-result-chest"><Chest /></div>
          </div>

          {onExit && (
            <button type="button" className="mf-round-btn is-end mf-result-x" onClick={onExit} aria-label={copy.exit}>
              <X size={24} strokeWidth={3.4} aria-hidden="true" />
            </button>
          )}

          <div className="mf-result-body">
            <div className="mf-result-hero" aria-hidden="true">
              <motion.img
                className="mf-result-mascot"
                src={mascotUrl}
                alt=""
                draggable="false"
                animate={reduceMotion ? undefined : { y: [0, -8, 0], rotate: [0, -2, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="mf-result-trophy">
                <span className="mf-result-rays" />
                <motion.div
                  className="mf-result-cup"
                  initial={reduceMotion ? false : { scale: 0.3, rotate: -10, opacity: 0 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 170, damping: 12, delay: 0.1 }}
                >
                  <Trophy />
                </motion.div>
              </div>
              <Star className="mf-result-star s1" fill="currentColor" />
              <Star className="mf-result-star s2" fill="currentColor" />
              <Star className="mf-result-star s3" fill="currentColor" />
              <Star className="mf-result-star s4" fill="currentColor" />
              <motion.div
                className="mf-result-fish"
                animate={reduceMotion ? undefined : { y: [0, -12, 0], rotate: [-14, -6, -14] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <FishArtwork variant="orange" idPrefix="result-fish" />
              </motion.div>
            </div>

            <p className="mf-result-ribbon"><span>{text.complete}</span></p>
            <h1 className="mf-result-title">{grade}</h1>
            <p className="mf-result-text">{text.summary}</p>

            <div className="mf-result-stats">
              {stats.map((item) => (
                <motion.div
                  key={item.label}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: item.delay, ease: "easeOut" }}
                >
                  {item.icon}
                  <b>{item.value}</b>
                  <span>{item.label}</span>
                </motion.div>
              ))}
            </div>

            <div className="mf-result-note" role="status">
              <Sparkles size={20} aria-hidden="true" />
              <span>{result.bestStreak >= 5 ? text.streakNote : text.retryNote}</span>
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.025, y: -2 }}
              whileTap={{ scale: 0.96, y: 3 }}
              className="mf-btn mf-btn--gold mf-result-again"
              onClick={restart}
            >
              <RotateCcw size={20} strokeWidth={3} aria-hidden="true" /> {text.again}
            </motion.button>
          </div>
        </div>
      </motion.section>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Host adapter                                                        */
/* ------------------------------------------------------------------ */

class GameGuard extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    this.props.onError?.(error);
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mf-load-error" role="alert">
        <h1>{this.props.copy.error.title}</h1>
        <p>{this.props.copy.error.text}</p>
        <button type="button" className="primary-button" onClick={() => this.setState({ failed: false })}>
          {this.props.copy.error.retry}
        </button>
      </main>
    );
  }
}

function Session({ classLevel, copy, host }) {
  const [screen, setScreen] = useState("intro");
  const [result, setResult] = useState(null);
  const sessionId = useRef(null);
  const reported = useRef(null);
  const opened = useRef(false);

  const emit = useCallback((name, extra = {}) => {
    callHost(host.current.config?.onEvent, {
      name,
      gameId: GAME_ID,
      sessionId: sessionId.current,
      timestamp: new Date().toISOString(),
      classLevel,
      ...extra,
    });
  }, [classLevel, host]);

  useEffect(() => {
    if (!opened.current) {
      opened.current = true;
      emit("game_opened");
    }
    return () => disposeAudio();
  }, [emit]);

  const startRound = () => {
    // Browsers only let audio start from a real interaction, and this button is
    // the last one before the game needs it.
    unlockAudio();
    sessionId.current = makeId();
    setScreen("countdown");
    emit("round_started");
  };

  const countdownDone = useCallback(() => setScreen("game"), []);

  const finish = useCallback((values) => {
    const attempts = values.correct + values.wrong;
    const payload = {
      gameId: GAME_ID,
      sessionId: sessionId.current,
      classLevel,
      status: "completed",
      score: values.score,
      basePoints: values.basePoints,
      bonusPoints: values.bonusPoints,
      correctAnswers: values.correct,
      wrongAnswers: values.wrong,
      attempts,
      accuracy: attempts ? Math.round((values.correct / attempts) * 1000) / 1000 : 0,
      bestStreak: values.bestStreak,
      durationSeconds: values.durationSeconds,
      completedAt: new Date().toISOString(),
    };
    setResult(values);
    setScreen("results");
    // One callback per round, even if the effect that calls us runs twice.
    if (reported.current !== sessionId.current) {
      reported.current = sessionId.current;
      callHost(host.current.onFinished, payload);
      emit("round_completed", { score: payload.score, accuracy: payload.accuracy });
    }
  }, [classLevel, emit, host]);

  const exit = host.current.onExit
    ? () => {
        emit("game_exited", { screen });
        callHost(host.current.onExit, {
          sessionId: sessionId.current,
          classLevel,
          screen,
        });
      }
    : undefined;

  if (screen === "countdown") return <Countdown
      done={countdownDone}
      copy={copy.countdown}
      exitLabel={copy.exit}
      onExit={exit}
      chips={[copy.game.pointsNormal, copy.countdown.time]}
    />;
  if (screen === "game") {
    return (
      <Game
        finish={finish}
        copy={copy.game}
        exitLabel={copy.exit}
        onExit={exit}
        difficulty={ROUND_MODE}
        profile={DEFAULT_GAME_PROFILE}
      />
    );
  }
  if (screen === "results") {
    return <Results result={result} restart={startRound} onExit={exit} copy={copy} />;
  }
  return <Instruction onStart={startRound} onExit={exit} copy={copy} />;
}

export default function MathFishing({
  classLevel = 1,
  lang = "uz",
  config,
  onFinished,
  onExit,
  styleNonce,
}) {
  const host = useRef({});
  host.current = { config, onFinished, onExit };

  const copy = mergeCopy(DEFAULT_COPY, config?.translations?.[lang]);

  return (
    <div className="mf-app" lang={lang === "uz" ? "uz" : lang}>
      <style nonce={styleNonce}>{styles}</style>
      <GameGuard
        copy={copy}
        onError={() => callHost(host.current.config?.onEvent, {
          name: "game_error",
          gameId: GAME_ID,
          timestamp: new Date().toISOString(),
          classLevel,
        })}
      >
        <Session classLevel={classLevel} copy={copy} host={host} />
      </GameGuard>
    </div>
  );
}
