import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Clock3, Flame, Play, Star, Volume2, VolumeX, X } from "lucide-react";
import mascotUrl from "./assets/mascot-boat.png";
import { Scenery, Sign, Sparks } from "./IntroScenery";
import { FishArtwork } from "./fish/FishArtwork";
import { fishShape, FISH_VIEWBOX } from "./fish/fishShapes";
import { fishVariant } from "./fish/fishVariants";
import { play, unlockAudio, useMuteSetting } from "./audio/useSound";

/**
 * The entry modal: four short, tappable steps that explain the whole game; the
 * last one carries the start button.
 *
 * It is pinned to the viewport (position: fixed), so it can never cause a page
 * scroll, and everything inside is sized from the room it is given: on a wide
 * screen the picture and the text sit side by side, on a tall one they stack.
 */

const STEPS = ["s1", "s2", "s3", "s4"];
const LAST = STEPS.length - 1;

const BUBBLES = [
  { x: 8, size: 9, delay: 0, duration: 6.2 },
  { x: 19, size: 6, delay: 2.1, duration: 5.4 },
  { x: 33, size: 12, delay: 4.2, duration: 7.1 },
  { x: 47, size: 7, delay: 1.2, duration: 5.9 },
  { x: 61, size: 10, delay: 3.3, duration: 6.6 },
  { x: 74, size: 6, delay: 0.7, duration: 5.2 },
  { x: 86, size: 11, delay: 2.8, duration: 7.4 },
  { x: 93, size: 7, delay: 4.9, duration: 6 },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } } };
const item = {
  hidden: { opacity: 0, y: 22, scale: 0.9 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 260, damping: 20 } },
};

/* ------------------------------------------------------------------ */
/* Little building blocks                                              */
/* ------------------------------------------------------------------ */

/** Light and bubbles rising through the panel's water; pure decoration. */
export function Ambient() {
  return (
    <div className="mf-ambient" aria-hidden="true">
      <span className="mf-ambient-ray ray-a" />
      <span className="mf-ambient-ray ray-b" />
      {BUBBLES.map((bubble, index) => (
        <span
          key={index}
          className="mf-ambient-bubble"
          style={{
            left: `${bubble.x}%`,
            width: bubble.size,
            height: bubble.size,
            animationDelay: `${bubble.delay}s`,
            animationDuration: `${bubble.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

/** A stage: content that pops in one piece after another. */
function Stage({ children }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="mf-stage-grid"
      variants={container}
      initial={reduceMotion ? false : "hidden"}
      animate="show"
    >
      {children}
    </motion.div>
  );
}

/** The robot in its boat. It stays put while the steps change around it. */
function Mascot() {
  const reduceMotion = useReducedMotion();
  return (
    <div className="mf-intro-hero" aria-hidden="true">
      <motion.div
        className="mf-hero-mascot"
        animate={reduceMotion ? undefined : { y: [0, -9, 0], rotate: [0, -1.6, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
      >
        <img src={mascotUrl} alt="" draggable="false" />
        <Sparks className="s-hero" />
      </motion.div>
    </div>
  );
}

/** A white glove tapping: "press this one". */
function HandCursor() {
  return (
    <svg className="mf-demo-hand" viewBox="0 0 40 48" aria-hidden="true">
      <path
        d="M14 4 C14 1.4 18.4 1.4 18.4 4 V19 C19.4 17.2 24 17.4 24.2 20.4 C26 18.8 30.6 19.6 30.8 22.8 C33 21.8 37 24 36.2 28 V33 C36.2 40.6 31 45.6 24 45.6 H19.6 C14.6 45.6 11.6 42.6 8.6 37.6 L3.6 29.6 C2.4 26.8 6.4 25.4 8.6 27.6 L14 33 Z"
        fill="#fff"
        stroke="#1d3f8f"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path d="M24.2 21 V30 M30.8 23.4 V30" fill="none" stroke="#1d3f8f" strokeWidth="2" strokeLinecap="round" opacity=".45" />
    </svg>
  );
}

/** A fish with its number painted on the body — the same look as in the game. */
function DemoFish({ value, variant = "blue", id, onClick, status, highlight = false, hint = false, label }) {
  const reduceMotion = useReducedMotion();
  const colors = fishVariant(variant);
  const [ax, ay] = fishShape("classic").numberAnchor;
  const Tag = onClick ? motion.button : motion.div;
  const props = onClick ? { type: "button", onClick, "aria-label": label } : { "aria-hidden": true };
  const seed = value ?? 3;
  const animate =
    status === "bad"
      ? { x: [0, -9, 9, -5, 0], y: 0 }
      : status === "good"
        ? { scale: [1, 1.22, 1], rotate: [0, -8, 0], y: 0 }
        : reduceMotion
          ? { y: 0 }
          : { y: [0, -6, 0], rotate: [0, seed % 2 ? 1.5 : -1.5, 0] };
  const transition =
    status === "bad" || status === "good"
      ? { duration: 0.42 }
      : { duration: 2.8 + (seed % 3) * 0.6, repeat: Infinity, ease: "easeInOut" };
  return (
    <Tag className={`mf-demo-fish ${status ?? ""}`} animate={animate} transition={transition} {...props}>
      {highlight && (
        <motion.span
          className="mf-demo-ring"
          aria-hidden="true"
          animate={reduceMotion ? undefined : { scale: [0.92, 1.12, 0.92], opacity: [0.95, 0.4, 0.95] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      <FishArtwork variant={variant} shape="classic" idPrefix={id} />
      {hint && <HandCursor />}
      {value != null && (
        <span
          className="mf-demo-fish-num"
          style={{
            left: `${(ax / FISH_VIEWBOX.width) * 100}%`,
            top: `${(ay / FISH_VIEWBOX.height) * 100}%`,
            color: colors.number,
            textShadow: `0 1px 0 ${colors.numberShadow}`,
          }}
        >
          {value}
        </span>
      )}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Stages (the picture half of each step)                              */
/* ------------------------------------------------------------------ */

function StageRead({ t }) {
  return (
    <Stage>
      <motion.div variants={item} className="mf-demo-question-wrap">
        <div className="mf-demo-question">
          <span>{t.questionLabel}</span>
          <strong>4 + ? = 8</strong>
        </div>
        <Sparks className="s-card-tr" />
        <Sparks className="s-card-bl" />
      </motion.div>
      <motion.p variants={item} className="mf-demo-caption is-info">{t.s1.caption}</motion.p>
    </Stage>
  );
}

function StagePractice({ t }) {
  const [picked, setPicked] = useState(null);
  const solved = picked === 5;
  const fish = [
    { value: 4, variant: "blue" },
    { value: 5, variant: "orange" },
    { value: 7, variant: "purple" },
  ];
  const choose = (value) => {
    if (solved) return;
    unlockAudio();
    setPicked(value);
    play(value === 5 ? "combo" : "wrong");
  };
  return (
    <Stage>
      <motion.div variants={item} className="mf-demo-question is-small">
        <span>{t.questionLabel}</span>
        <strong>3 + 2 = ?</strong>
      </motion.div>
      <motion.div variants={item} className="mf-demo-school">
        {fish.map((entry) => (
          <DemoFish
            key={entry.value}
            {...entry}
            highlight={picked == null && entry.value === 5}
            hint={picked == null && entry.value === 5}
            id={`i2-${entry.value}`}
            label={t.fishAria.replace("{n}", entry.value)}
            onClick={() => choose(entry.value)}
            status={picked === entry.value ? (solved ? "good" : "bad") : undefined}
          />
        ))}
      </motion.div>
      <motion.p
        variants={item}
        className={`mf-demo-caption ${solved ? "is-good" : picked != null ? "is-bad" : "is-info"}`}
        role="status"
      >
        {solved ? <Check size={18} aria-hidden="true" /> : null}
        {solved ? t.s2.good : picked != null ? t.s2.bad : t.s2.caption}
      </motion.p>
    </Stage>
  );
}

function StageOutcome({ t }) {
  const [outcome, setOutcome] = useState("good");
  const good = outcome === "good";
  return (
    <Stage>
      <motion.div variants={item} className="mf-pick" role="group" aria-label={t.s3.choose}>
        {["good", "bad"].map((key) => (
          <button
            key={key}
            type="button"
            className={`mf-pick-btn ${key}`}
            aria-pressed={outcome === key}
            onClick={() => {
              unlockAudio();
              setOutcome(key);
              play(key === "good" ? "combo" : "wrong");
            }}
          >
            {key === "good" ? <Check size={26} strokeWidth={4} aria-hidden="true" /> : <X size={26} strokeWidth={4} aria-hidden="true" />}
            {t.s3[key]}
          </button>
        ))}
      </motion.div>
      <motion.div variants={item} className="mf-demo-result-wrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={outcome}
            className="mf-demo-result"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            role="status"
          >
            <div className="mf-demo-chips">
              <span className={`mf-chip ${good ? "ok" : "muted"}`}>
                <Star size={20} fill="currentColor" className="i-star" aria-hidden="true" />
                {good ? t.s3.goodScore : t.s3.badScore}
              </span>
              <span className={`mf-chip ${good ? "ok" : "bad"}`}>
                <Clock3 size={20} aria-hidden="true" />
                {good ? t.s3.goodTime : t.s3.badTime}
              </span>
              <span className={`mf-chip ${good ? "streak" : "bad"}`}>
                <Flame size={20} fill="currentColor" className="i-flame" aria-hidden="true" />
                {good ? t.s3.goodStreak : t.s3.badStreak}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </Stage>
  );
}

function StageBonus({ t }) {
  const [pop, setPop] = useState(null);
  const tap = (kind, text) => {
    unlockAudio();
    play(kind === "gold" ? "gold" : "coin");
    setPop({ id: Date.now(), kind, text });
  };
  useEffect(() => {
    if (!pop) return undefined;
    const timer = setTimeout(() => setPop(null), 1100);
    return () => clearTimeout(timer);
  }, [pop]);
  return (
    <Stage>
      <motion.ul variants={item} className="mf-ladder" aria-label={t.s4.streakTitle}>
        {[
          ["3", "+1"],
          ["5", "+3"],
          ["10", "+5"],
        ].map(([count, bonus], index) => (
          <li className="mf-chip streak mf-rung" key={count}>
            <Flame size={16 + index * 3} fill="currentColor" className="i-flame" aria-hidden="true" />
            <b>{count} {t.s4.inRow}</b>
            <span>{bonus} {t.ballUnit}</span>
          </li>
        ))}
      </motion.ul>
      <motion.div variants={item} className="mf-bonus-row">
        <div className="mf-bonus">
          <DemoFish variant="coin" id="i4-coin" onClick={() => tap("coin", t.s4.coinPop)} label={t.s4.coin} />
          <b className="mf-bonus-tag coin">{t.s4.coin}</b>
          <span>{t.s4.coinRule}</span>
        </div>
        <div className="mf-bonus">
          <DemoFish variant="gold" id="i4-gold" onClick={() => tap("gold", t.s4.goldPop)} label={t.s4.gold} />
          <b className="mf-bonus-tag gold">{t.s4.gold}</b>
          <span>{t.s4.goldRule}</span>
        </div>
      </motion.div>
      <AnimatePresence>
        {pop && (
          <motion.span
            key={pop.id}
            className={`mf-demo-pop ${pop.kind}`}
            initial={{ opacity: 0, y: 14, scale: 0.8 }}
            animate={{ opacity: 1, y: -6, scale: 1 }}
            exit={{ opacity: 0, y: -22 }}
            transition={{ type: "spring", stiffness: 300, damping: 18 }}
          >
            {pop.text}
          </motion.span>
        )}
      </AnimatePresence>
    </Stage>
  );
}

/* ------------------------------------------------------------------ */
/* The modal                                                           */
/* ------------------------------------------------------------------ */

export function Instruction({ onStart, onExit, copy }) {
  const t = copy.intro;
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [muted, toggleMuted] = useMuteSetting();
  const stepRef = useRef(0);
  stepRef.current = step;

  const stepLabel = (n) => t.stepOf.replace("{n}", n).replace("{total}", STEPS.length);

  const go = (next) => {
    const target = Math.max(0, Math.min(LAST, next));
    if (target === stepRef.current) return;
    setDirection(target > stepRef.current ? 1 : -1);
    setStep(target);
  };

  // Arrow keys page through the steps; radio groups keep their own arrows.
  useEffect(() => {
    const onKey = (event) => {
      if (event.target?.tagName === "INPUT" || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight") go(stepRef.current + 1);
      if (event.key === "ArrowLeft") go(stepRef.current - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const key = STEPS[step];
  const info = t[key];
  const isLast = step === LAST;
  const stage =
    step === 0 ? <StageRead t={t} /> :
    step === 1 ? <StagePractice t={t} /> :
    step === 2 ? <StageOutcome t={t} /> :
    <StageBonus t={t} />;

  const slide = reduceMotion ? 0 : 48 * direction;

  return (
    <main className="mf-intro">
      <motion.section
        className="mf-intro-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mf-intro-title"
        initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 190, damping: 24 }}
      >
        <Sign />

        <div className="mf-intro-panel">
          <div className="mf-panel-bg" aria-hidden="true">
            <Ambient />
            <Scenery />
          </div>

          <header className="mf-intro-head">
            <button
              type="button"
              className="mf-round-btn is-start"
              onClick={toggleMuted}
              aria-pressed={muted}
              aria-label={muted ? copy.game.soundOn : copy.game.soundOff}
            >
              {muted ? <VolumeX size={22} aria-hidden="true" /> : <Volume2 size={22} aria-hidden="true" />}
            </button>
            <div
              className="mf-steps"
              role="progressbar"
              aria-label={stepLabel(step + 1)}
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              aria-valuenow={step + 1}
            >
              {STEPS.map((id, index) => {
                const state = index < step ? "is-done" : index === step ? "is-current" : "is-todo";
                return (
                  <React.Fragment key={id}>
                    <span className={`mf-step ${state}`}>
                      {index < step ? <Check size={20} strokeWidth={4} aria-hidden="true" /> : index + 1}
                    </span>
                    {index < LAST && <i className={`mf-step-line ${index < step ? "is-done" : ""}`} />}
                  </React.Fragment>
                );
              })}
            </div>
            {onExit && (
              <button type="button" className="mf-round-btn is-end mf-exit--icon" onClick={onExit} aria-label={copy.exit}>
                <X size={24} strokeWidth={3.4} aria-hidden="true" />
              </button>
            )}
          </header>

          <div className="mf-intro-body">
            <Mascot />
            <AnimatePresence mode="wait" initial={false} custom={slide}>
              <motion.div
                key={key}
                className="mf-intro-main"
                initial={{ opacity: 0, x: slide }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -slide }}
                transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
              >
                <h1 className="mf-intro-title" id="mf-intro-title">{info.title}</h1>
                <p className="mf-intro-text">{info.text}</p>
                <div className="mf-intro-stage">{stage}</div>
              </motion.div>
            </AnimatePresence>
          </div>

          <footer className="mf-intro-foot">
            <div className="mf-foot-side">
              {step > 0 ? (
                <button type="button" className="mf-btn mf-btn--ghost" onClick={() => go(step - 1)}>
                  <ChevronLeft size={20} strokeWidth={3} aria-hidden="true" /> {t.back}
                </button>
              ) : (
                <button type="button" className="mf-btn mf-btn--ghost" onClick={() => go(LAST)}>{t.skip}</button>
              )}
            </div>
            <span className="mf-foot-step" aria-hidden="true">{stepLabel(step + 1)}</span>
            <div className="mf-foot-side is-end">
              {isLast ? (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.025, y: -2 }}
                  whileTap={{ scale: 0.97, y: 3 }}
                  animate={reduceMotion ? undefined : { scale: [1, 1.03, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  className="mf-btn mf-btn--gold"
                  onClick={onStart}
                  autoFocus
                >
                  <Play size={18} fill="currentColor" aria-hidden="true" /> {t.start}
                </motion.button>
              ) : (
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.025, y: -2 }}
                  whileTap={{ scale: 0.97, y: 3 }}
                  className="mf-btn mf-btn--gold"
                  onClick={() => go(step + 1)}
                >
                  {t.next}
                  <motion.span
                    className="mf-nudge"
                    aria-hidden="true"
                    animate={reduceMotion ? undefined : { x: [0, 5, 0] }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <ChevronRight size={22} strokeWidth={3} />
                  </motion.span>
                </motion.button>
              )}
            </div>
          </footer>
        </div>
      </motion.section>
    </main>
  );
}
