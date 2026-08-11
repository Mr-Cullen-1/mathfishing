import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Lottie from "lottie-react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  ChevronRight,
  Clock3,
  Coins,
  Fish,
  Flame,
  Gamepad2,
  History,
  Home,
  LockKeyhole,
  Play,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Star,
  UserRound,
  X,
} from "lucide-react";
import "./styles.css";
import { AquariumSimulation } from "./aquariumSimulation";
import { generateAnswerOptions } from "./game/answerGenerator";
import { createNextQuestion, createProgress, recordAnswer } from "./game/progressEngine";
import { rewardForCorrectAnswer, specialFishReward } from "./game/rewardEngine";

const splashAnimation = {
  v: "5.7.4",
  fr: 30,
  ip: 0,
  op: 54,
  w: 240,
  h: 240,
  nm: "Junior IT celebration",
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: "Spark",
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: {
          a: 1,
          k: [
            { t: 0, s: [0] },
            { t: 54, s: [180] },
          ],
        },
        p: { a: 0, k: [120, 120, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [10, 10, 100] },
            { t: 16, s: [115, 115, 100] },
            { t: 54, s: [10, 10, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: "gr",
          it: [
            {
              ty: "sr",
              sy: 5,
              pt: 0,
              p: { a: 0, k: [0, 0] },
              r: { a: 0, k: 0 },
              ir: { a: 0, k: 13 },
              is: { a: 0, k: 0 },
              or: { a: 0, k: 56 },
              os: { a: 0, k: 0 },
              nm: "Star",
            },
            {
              ty: "fl",
              c: { a: 0, k: [1, 0.7686, 0.302, 1] },
              o: { a: 0, k: 100 },
              r: 1,
              nm: "Gold",
            },
            {
              ty: "tr",
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
              sk: { a: 0, k: 0 },
              sa: { a: 0, k: 0 },
              nm: "Transform",
            },
          ],
          nm: "Star group",
        },
      ],
      ip: 0,
      op: 54,
      st: 0,
      bm: 0,
    },
  ],
};

const levels = [
  { id: 1, title: "Lesson 1", label: "Numbers & patterns", state: "done" },
  { id: 2, title: "Lesson 2", label: "Addition", state: "done" },
  { id: 3, title: "Lesson 3", label: "Subtraction", state: "active" },
  { id: 4, title: "Lesson 4", label: "Multiplication", state: "locked" },
];

const translations = {
  uz: {
    nav: { courses: "Kurslar", certificates: "Sertifikatlar" },
    roadmap: { subject: "Matematika", grade1: "1 sinf", grade2: "2 sinf", grade5: "5 sinf", level: "DARAJA", progress: "Sizning taraqqiyotingiz", completed: "o‘tildi", lesson: "39. Dars", continue: "Davom ettirish", nextGrades: "Keyingi sinflar", nextGradesText: "Yangi sinflar va darslar shu yo‘lda ochilib boradi.", checkpoint: "2-sinf darsi bajarilmoqda" },
    intro: { back: "Roadmapga qaytish", eyebrow: "GAME CENTER · MATH FISHING", titleStart: "Katta", titleEm: "to‘lqinga tayyormisiz?", description: "To‘g‘ri javob bilan baliqni tuting. Har bir to‘g‘ri tutish sizni xazinaga yaqinlashtiradi.", difficulty: "Qiyinlik", normal: "Oddiy", hard: "Hard", normalHint: "+5 point", hardHint: "+10 point", points: "+5 point", eachCatch: "har bir tutish uchun", combo: "Combo coinlar", streak: "seriyani davom ettiring", start: "Baliq ovini boshlash", tip: "Maslahat: Qiyin baliqlar ikki baravar point beradi!" },
    countdown: { ready: "To‘rlaringizni tayyorlang!", go: "Baliq oviga!" },
    game: { hard: "QIYIN TUTISH · IKKI BARAVAR POINT", hardModeTitle: "HARD · 2X POINT · 2X COIN", regular: "TO‘G‘RI JAVOBNI TUTING", combo: "combo", comboStart: "combo boshlash uchun 2 ta to‘g‘ri javob", almostCoin: "coin olishga oz qoldi!", keepSwimming: "davom eting!", greatCatch: "Ajoyib tutish!", bonusCoin: "bonus coin", gold: "OLTIN", tryAgain: "Eh, keyingisini sinab ko‘ring!", question: "MISOL", basket: "Savat", instruction: "To‘g‘ri javobni tanlang — qarmoq baliqni savatga olib keladi.", pointsNormal: "+5 point", pointsHard: "+10 point", seconds: "s", swimmingFish: "Suzayotgan baliqlar", caughtFishBasket: "Tutilgan baliqlar savati" },
    results: { roadmap: "Roadmap", complete: "SESSIYA YAKUNLANDI", legendary: "Afsonaviy!", fantastic: "Ajoyib!", nice: "Yaxshi ov!", summary: "Bugun matematikada ajoyib natija ko‘rsatdingiz.", points: "point", coins: "topilgan coinlar", fish: "tutilgan baliqlar", treasure: "Bu combo haqiqiy xazina bo‘ldi!", return: "Ertaga qaytib, comboingizni oshiring!", back: "Roadmapga qaytish", again: "Yana o‘ynash" },
    aria: { shop: "Do‘kon", notifications: "Bildirishnomalar", history: "Tarix", profile: "Profil", game: "Math Fishing o‘yinini boshlash" },
  },
  ru: {
    nav: { courses: "Курсы", certificates: "Сертификаты" },
    roadmap: { subject: "Математика", grade1: "1 класс", grade2: "2 класс", grade5: "5 класс", level: "УРОВЕНЬ", progress: "Ваш прогресс", completed: "пройдено", lesson: "Урок 39", continue: "Продолжить", nextGrades: "Следующие классы", nextGradesText: "Новые классы и уроки будут открываться на этом пути.", checkpoint: "Урок 2 класса выполняется" },
    intro: { back: "Назад к roadmap", eyebrow: "GAME CENTER · MATH FISHING", titleStart: "Готовы к", titleEm: "большому заплыву?", description: "Поймайте рыбку правильным ответом. Каждая правильная поимка приближает вас к сокровищу.", difficulty: "Сложность", normal: "Обычный", hard: "Hard", normalHint: "+5 point", hardHint: "+10 point", points: "+5 point", eachCatch: "за каждую поимку", combo: "Combo coinы", streak: "собирайте серию", start: "Начать рыбалку", tip: "Совет: сложные рыбки дают вдвое больше point!" },
    countdown: { ready: "Приготовьте сети!", go: "На рыбалку!" },
    game: { hard: "СЛОЖНАЯ РЫБКА · ДВОЙНЫЕ POINT", hardModeTitle: "HARD · 2X POINT · 2X COIN", regular: "ПОЙМАЙТЕ ПРАВИЛЬНЫЙ ОТВЕТ", combo: "combo", comboStart: "ещё 2 правильных ответа для combo", almostCoin: "coin уже близко!", keepSwimming: "продолжайте заплыв!", greatCatch: "Отличная поимка!", bonusCoin: "бонусный coin", gold: "ЗОЛОТО", tryAgain: "Упс, попробуйте следующую!", question: "ПРИМЕР", basket: "Корзина", instruction: "Выберите правильный ответ — крючок принесёт рыбку в корзину.", pointsNormal: "+5 point", pointsHard: "+10 point", seconds: "с", swimmingFish: "Плывущие рыбки", caughtFishBasket: "Корзина с пойманными рыбками" },
    results: { roadmap: "Roadmap", complete: "СЕССИЯ ЗАВЕРШЕНА", legendary: "Легендарно!", fantastic: "Потрясающе!", nice: "Хорошая рыбалка!", summary: "Сегодня вы отлично справились с математикой.", points: "point", coins: "заработано coinов", fish: "поймано рыбок", treasure: "Этот combo стал настоящим сокровищем!", return: "Возвращайтесь завтра, чтобы продолжить combo!", back: "Назад к roadmap", again: "Играть ещё" },
    aria: { shop: "Магазин", notifications: "Уведомления", history: "История", profile: "Профиль", game: "Начать игру Math Fishing" },
  },
};


const mathFishingStyles = `
  .mf-game-page{min-height:100vh;background:#f7f8fa}
  .mf-game-head{position:relative;z-index:20}
  .mf-game-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(340px,1fr);gap:18px;min-height:calc(100vh - 76px);padding:18px;background:#f7f8fa}
  .mf-water{position:relative;min-height:calc(100vh - 112px);overflow:hidden;border-radius:28px;background:linear-gradient(180deg,#45c6df 0%,#17a9ca 55%,#1199bd 100%);box-shadow:0 16px 50px rgba(20,108,132,.16)}
  .mf-water-title{position:absolute;left:28px;top:22px;z-index:9;display:flex;flex-direction:column;gap:5px;color:#fff}
  .mf-water-title b{font-size:13px;letter-spacing:.04em}
  .mf-water-title span{font-size:12px;opacity:.82}
  .mf-fish-school{position:absolute;inset:0;z-index:4}
  .mf-fish-school:before,
  .mf-fish-school:after{content:"";position:absolute;left:-15%;width:130%;height:110px;border:2px solid rgba(255,255,255,.10);border-left:0;border-right:0;border-radius:50%;pointer-events:none}
  .mf-fish-school:before{top:34%;transform:rotate(-7deg)}
  .mf-fish-school:after{top:61%;transform:rotate(5deg);opacity:.7}
  .mf-fish{position:absolute;width:120px;height:70px;padding:0;border:0;background:transparent;cursor:pointer;filter:drop-shadow(0 9px 8px rgba(0,67,90,.18))}
  .mf-fish svg{width:100%;height:100%;display:block}
  .mf-fish-shine{position:absolute;right:7px;top:0;color:#fff4a6;font-size:22px;text-shadow:0 2px 6px rgba(255,160,0,.4)}
  .mf-hook{position:absolute;left:0;top:0;z-index:20;width:70px;height:190px;pointer-events:none;will-change:transform}
  .mf-hook-line{position:absolute;left:34px;top:0;width:3px;height:160px;background:rgba(255,255,255,.75);box-shadow:0 0 4px rgba(0,0,0,.15)}
  .mf-hook-metal{position:absolute;left:20px;top:146px;color:#dce7ed;font-size:54px;font-family:Georgia,serif;transform:rotate(90deg)}
  .mf-hook-catch-fish{position:absolute;left:-25px;top:150px;width:120px;height:67px;filter:drop-shadow(0 8px 6px rgba(0,67,90,.28));transform-origin:50% 18%}
  .mf-hook-catch-fish svg{display:block;width:100%;height:100%}
  .mf-basket-wrap{position:absolute;z-index:11;left:26px;bottom:22px;width:160px;text-align:center}
  .mf-basket{position:relative;height:92px}
  .mf-basket-body{position:absolute;z-index:2;left:18px;bottom:2px;width:124px;height:58px;border-radius:16px 16px 34px 34px;background:linear-gradient(#c77a2e,#8f4e19);border:4px solid #6f3c18;box-shadow:0 9px 0 rgba(68,45,24,.22)}
  .mf-basket-rim{position:absolute;z-index:4;left:9px;bottom:46px;width:142px;height:28px;border-radius:50%;background:#e7a64e;border:4px solid #6f3c18}
  .mf-basket-handle{position:absolute;z-index:5;left:37px;bottom:48px;width:88px;height:52px;border:6px solid #70411e;border-bottom:0;border-radius:60px 60px 0 0;opacity:.9}
  .mf-basket-fish-stack{position:absolute;z-index:3;left:28px;bottom:28px;display:flex;align-items:flex-end;gap:-7px;max-width:104px;overflow:hidden}
  .mf-basket-mini-fish{display:inline-block;width:36px;height:24px;font-size:0;filter:drop-shadow(0 3px 3px rgba(0,0,0,.2))}
  .mf-basket-mini-fish svg{display:block;width:100%;height:100%}
  .mf-basket-label{display:block;margin-top:3px;color:#fff;font-size:11px;font-weight:800;background:rgba(19,71,88,.48);padding:5px 9px;border-radius:999px}
  .mf-question-panel{display:flex;flex-direction:column;justify-content:center;gap:16px;padding:28px;background:#fff;border-radius:28px;box-shadow:0 16px 50px rgba(20,30,50,.08)}
  .mf-question-card{padding:25px 24px 22px;border:1px solid #edf0f3;border-radius:22px;background:#fff8e5;box-shadow:0 8px 24px rgba(255,168,32,.10);text-align:center}
  .mf-question-kicker{display:block;margin-bottom:7px;color:#ff5a1f;font-size:11px;font-weight:900;letter-spacing:.12em}
  .mf-question-card strong{display:block;color:#173b4e;font-size:42px;line-height:1.08;letter-spacing:-.03em}
  .mf-question-card small{display:inline-block;margin-top:12px;padding:6px 10px;border-radius:999px;background:#fff;color:#ff5a1f;font-weight:900}
  .answer-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
  .answer-card{position:relative;min-height:108px;border:1px solid #edf0f3;border-radius:20px;background:#fff;box-shadow:0 8px 0 #dcecf1;color:#205b75;font-size:32px;font-weight:900;cursor:pointer;overflow:hidden}
  .answer-card:before{content:"";position:absolute;left:-12px;bottom:-18px;width:84px;height:46px;border-radius:50%;background:#e7f8fc}
  .answer-card i{position:absolute;right:14px;top:12px;color:#8edce9;font-style:normal;font-size:22px}
  .answer-card:disabled{cursor:default;opacity:.9}
  .mf-panel-hint{display:flex;align-items:center;gap:8px;color:#7c8c99;font-size:12px;line-height:1.35;padding:3px 4px}
  .mf-correct-toast{position:absolute;z-index:30;left:50%;top:47%;transform:translate(-50%,-50%);padding:13px 18px;border-radius:999px;background:#fff;color:#1b9b51;font-weight:900;box-shadow:0 14px 34px rgba(0,0,0,.14)}
  .mf-wrong-overlay{position:absolute;inset:0;z-index:25;background:rgba(255,55,55,.18);display:grid;place-items:center;pointer-events:none}
  .mf-wrong-x{width:108px;height:108px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(224,44,55,.76);box-shadow:0 12px 34px rgba(180,20,30,.25)}
  @media (max-width:1100px){.mf-game-layout{grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr)}.mf-question-card strong{font-size:36px}.answer-card{min-height:92px;font-size:28px}}
  @media (max-width:820px){.mf-game-layout{grid-template-columns:1fr;min-height:auto}.mf-water{min-height:56vh}.mf-question-panel{padding:18px}.mf-basket-wrap{transform:scale(.85);transform-origin:left bottom}.mf-question-card strong{font-size:34px}.answer-card{min-height:82px;font-size:27px}}
  @media (max-width:560px){.mf-game-layout{padding:10px;gap:10px}.mf-water{min-height:48vh;border-radius:22px}.mf-question-panel{border-radius:22px;padding:14px}.mf-game-head{padding-inline:10px}.mf-game-head .game-stats{gap:5px}.mf-game-head .stat{padding:7px 9px;font-size:12px}.mf-water-title{left:16px;top:15px}.mf-fish{width:92px;height:54px}.mf-question-card{padding:18px}.mf-question-card strong{font-size:30px}.answer-grid{gap:10px}.answer-card{min-height:72px;border-radius:16px;font-size:25px;box-shadow:0 6px 0 #dcecf1}.mf-basket-wrap{left:12px;bottom:12px;transform:scale(.7);transform-origin:left bottom}.mf-hook{transform:scale(.78);transform-origin:top left}}
`;

function MathFishingStyleInjector() {
  useEffect(() => {
    const id = "math-fishing-v2-styles";
    let style = document.getElementById(id);
    if (!style) {
      style = document.createElement("style");
      style.id = id;
      document.head.appendChild(style);
    }
    style.textContent = mathFishingStyles;
    return () => style?.remove();
  }, []);
  return null;
}

function LanguageSwitch({ language, setLanguage }) {
  return <div className="language-switch" aria-label="Tilni tanlash"><button type="button" className={language === "ru" ? "active" : ""} onClick={() => setLanguage("ru")}>RU</button><span>|</span><button type="button" className={language === "uz" ? "active" : ""} onClick={() => setLanguage("uz")}>UZ</button></div>;
}

const DEFAULT_GAME_PROFILE = {
  grade: 1,
  topicIds: ["addition_subtraction_10"],
};

const createRound = (profile, mode) => {
  const progress = createProgress({ ...profile, mode });
  const question = createNextQuestion(progress);
  return { progress, question, answers: generateAnswerOptions(question) };
};

const createNextRound = (progress) => {
  const question = createNextQuestion(progress);
  return { progress, question, answers: generateAnswerOptions(question) };
};

function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <img
        className="brand-robot"
        src="/junior/juniorlogo.7rOJ0ift.png"
        alt="Junior IT"
      />
    </div>
  );
}

class AnimationGuard extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <span className="lottie-fallback">✦</span>
    ) : (
      this.props.children
    );
  }
}

class AppGuard extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="load-error">
        <Brand />
        <h1>Math Fishing couldn’t load.</h1>
        <p>
          Please refresh this page. If it continues, restart the local server
          with <code>npm run dev</code>.
        </p>
      </main>
    ) : (
      this.props.children
    );
  }
}

function MotionLottie({ className = "" }) {
  return (
    <AnimationGuard>
      <Lottie
        animationData={splashAnimation}
        loop
        className={`lottie ${className}`}
        aria-hidden="true"
      />
    </AnimationGuard>
  );
}

const roadmapPath = "M 554 82 C 650.66 82 730.2 119.6 733 162 C 735.8 204.4 584 245.2 568 294 C 552 342.8 642.6 363.4 653 406 C 663.4 448.6 610.6 468.2 620 507 C 629.4 545.8 700 560.94 700 600";

function MapCard({ grade, level, label, side, left, top }) {
  return <button type="button" className={`block-card ${side}`} style={{ left, top, width: 220, height: 156 }}>
    <span className="block-card__pointer" aria-hidden="true" />
    <span className="block-card__image"><span className="block-card__fallback"><img src="/junior/rulecardrobo.DbxNuw9p.png" alt="" /><span className="block-card__fallback-copy"><small>{label}</small><strong>{level}</strong></span></span></span>
    <span className="block-card__title">{grade}</span>
  </button>
}

function CourseMapClone({ copy }) {
  return <section className="course-map-section clone-map" aria-label="Matematika roadmap"><div className="course-map-stage-wrap" style={{ height: 684 }}><div className="course-map-stage is-ready" style={{ width: 1320, height: 684 }}>
    <svg viewBox="0 0 1320 684" width="1320" height="684" className="course-map__road" aria-hidden="true"><defs><linearGradient id="clone-locked" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f5f6"/><stop offset=".68" stopColor="#e5e6e9"/><stop offset="1" stopColor="#dfe1e5"/></linearGradient><linearGradient id="clone-active" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd75b"/><stop offset=".58" stopColor="#ffca45"/><stop offset="1" stopColor="#ffc13a"/></linearGradient></defs><path d={roadmapPath} fill="none" stroke="#bfc2c8" strokeWidth="70" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 8)" opacity=".9"/><path d={roadmapPath} fill="none" stroke="url(#clone-locked)" strokeWidth="58" strokeLinecap="round" strokeLinejoin="round"/><path d={roadmapPath} fill="none" stroke="#ffffff" strokeOpacity=".2" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -4)"/><path d={roadmapPath} fill="none" stroke="#eaa054" strokeWidth="70" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 8)" pathLength="1" strokeDasharray=".238 1"/><path d={roadmapPath} fill="none" stroke="url(#clone-active)" strokeWidth="58" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray=".238 1"/><path d={roadmapPath} fill="none" stroke="#fff3ad" strokeOpacity=".3" strokeWidth="31" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -4)" pathLength="1" strokeDasharray=".238 1"/><path d={roadmapPath} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14 19"/></svg>
    <div className="map-decorations is-desktop"><img className="tree" src="/junior/tree.B1miX5eP.webp" alt="" style={{ left: 104, top: 238 }} /><img className="cube" src="/junior/cube.DFl5ahTZ.webp" alt="" style={{ left: 1066, top: 25 }} /><img className="cloud" src="/junior/cloud.Dx-3Db4E.webp" alt="" style={{ left: 91, top: 604 }} /><img className="portal" src="/junior/portal.B-yBHtsr.webp" alt="" style={{ left: 1100, top: 365 }} /><img className="tree end" src="/junior/tree.B1miX5eP.webp" alt="" style={{ left: 1188, top: 566 }} /></div>
    <MapCard grade={copy.grade1} level="01" label={copy.level} side="is-left" left={254.34} top={24} />
    <div className="course-node-position" style={{ left: 554, top: 82, width: 103, height: 82 }}><div className="course-node is-completed" style={{ width: 103, height: 82 }}><span className="checkpoint-platform__asset is-completed"><img src="/junior/checkpoint-completed.BpcKiCs4.png" alt="" /></span></div></div>
    <MapCard grade={copy.grade2} level="02" label={copy.level} side="is-right" left={812.66} top={84} />
    <div className="course-node-position" style={{ left: 733, top: 162, width: 103, height: 82 }}><button type="button" className="course-node is-completed checkpoint-refined" aria-label={copy.checkpoint} style={{ width: 103, height: 82 }}><span className="checkpoint-platform__asset is-completed"><img src="/junior/checkpoint-completed.BpcKiCs4.png" alt="" /></span><span className="checkpoint-platform__button" aria-hidden="true"><span className="checkpoint-platform__loader is-refreshing">{Array.from({ length: 10 }, (_, index) => <i key={index} style={{ "--loader-index": index }} />)}</span></span></button></div>
    <MapCard grade={copy.grade5} level="03" label={copy.level} side="is-left is-locked" left={353.34} top={328} />
    <div className="course-node-position" style={{ left: 653, top: 406, width: 103, height: 82 }}><div className="course-node is-locked" style={{ width: 103, height: 82 }}><span className="checkpoint-platform__asset is-locked"><img src="/junior/checkpoint-completed.BpcKiCs4.png" alt="" /></span><svg className="checkpoint-platform__progress" width="103" height="82" viewBox="0 0 100 82"><ellipse className="checkpoint-platform__track" cx="50" cy="36" rx="29" ry="23"/></svg><span className="checkpoint-platform__button is-locked"><LockKeyhole /></span></div></div>
  </div></div></section>
}

function Roadmap({ start, language, setLanguage }) {
  const copy = translations[language];
  return (
    <main className="junior-roadmap-page">
      <header className="junior-header">
        <Brand />
        <nav>
          <button className="active">{copy.nav.courses}</button>
          <button>CoinShop</button>
          <button>{copy.nav.certificates}</button>
        </nav>
        <div className="junior-header-actions">
          <LanguageSwitch language={language} setLanguage={setLanguage} />
          <div className="header-balance points" aria-label="22 936 points">
            <img src="/junior/points-emblem.png" alt="" />
            <strong>22 936</strong>
          </div>
          <div
            className="header-balance coins-balance"
            aria-label="22 436 coins"
          >
            <img src="/junior/coins-emblem.png" alt="" />
            <strong>22 436</strong>
          </div>
          <button aria-label={copy.aria.shop}>
            <ShoppingCart />
          </button>
          <button className="notice" aria-label={copy.aria.notifications}>
            <Bell />
          </button>
          <button aria-label={copy.aria.history}>
            <History />
          </button>
          <button aria-label={copy.aria.profile}>
            <UserRound />
          </button>
        </div>
      </header>
      <section className="roadmap-wrap">
        <div className="roadmap-summary">
          <article className="subject-card">
            <div className="subject-visual">
              <img
                src="/junior/73a863f2ad41c7702ef74788571bf68a.png"
                alt={copy.roadmap.subject}
              />
            </div>
            <div>
              <h1>{copy.roadmap.subject}</h1>
              <span>{copy.roadmap.grade2}</span>
            </div>
          </article>
          <article className="learning-progress">
            <p>{copy.roadmap.progress}</p>
            <strong>
              66% <em>{copy.roadmap.completed}</em>
            </strong>
            <div>
              <i />
            </div>
          </article>
          <article className="continue-card">
            <small>{copy.roadmap.lesson}</small>
            <h2>{copy.roadmap.grade2}</h2>
            <button>{copy.roadmap.continue}</button>
          </article>
        </div>
        <section className="grade-map" aria-label="Matematika roadmap" aria-hidden="true" style={{ display: 'none' }}>
          <svg
            className="roadmap-svg"
            viewBox="0 0 1320 684"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="roadLocked" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f4f5f6" />
                <stop offset=".68" stopColor="#e5e6e9" />
                <stop offset="1" stopColor="#dfe1e5" />
              </linearGradient>
              <linearGradient id="roadActive" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#ffd75b" />
                <stop offset=".58" stopColor="#ffca45" />
                <stop offset="1" stopColor="#ffc13a" />
              </linearGradient>
            </defs>
            <path
              className="road-shadow"
              d="M554 82 C650.66 82 730.2 119.6 733 162 C735.8 204.4 584 245.2 568 294 C552 342.8 642.6 363.4 653 406 C663.4 448.6 610.6 468.2 620 507 C629.4 545.8 700 560.94 700 600"
            />
            <path
              className="road-locked"
              d="M554 82 C650.66 82 730.2 119.6 733 162 C735.8 204.4 584 245.2 568 294 C552 342.8 642.6 363.4 653 406 C663.4 448.6 610.6 468.2 620 507 C629.4 545.8 700 560.94 700 600"
            />
            <path
              className="road-gloss"
              d="M554 82 C650.66 82 730.2 119.6 733 162 C735.8 204.4 584 245.2 568 294 C552 342.8 642.6 363.4 653 406 C663.4 448.6 610.6 468.2 620 507 C629.4 545.8 700 560.94 700 600"
            />
            <path
              className="road-active-shadow"
              d="M554 82 C650.66 82 730.2 119.6 733 162 C735.8 204.4 584 245.2 568 294 C552 342.8 642.6 363.4 653 406 C663.4 448.6 610.6 468.2 620 507 C629.4 545.8 700 560.94 700 600"
            />
            <path
              className="road-active"
              d="M554 82 C650.66 82 730.2 119.6 733 162 C735.8 204.4 584 245.2 568 294 C552 342.8 642.6 363.4 653 406 C663.4 448.6 610.6 468.2 620 507 C629.4 545.8 700 560.94 700 600"
            />
            <path
              className="road-dashes"
              d="M554 82 C650.66 82 730.2 119.6 733 162 C735.8 204.4 584 245.2 568 294 C552 342.8 642.6 363.4 653 406 C663.4 448.6 610.6 468.2 620 507 C629.4 545.8 700 560.94 700 600"
            />
          </svg>
          <img
            className="map-tree tree-a"
            src="/junior/tree.B1miX5eP.webp"
            alt=""
          />
          <img
            className="map-tree tree-b"
            src="/junior/tree.B1miX5eP.webp"
            alt=""
          />
          <img className="map-cloud" src="/junior/cloud.Dx-3Db4E.webp" alt="" />
          <img className="map-gem" src="/junior/cube.DFl5ahTZ.webp" alt="" />
          <div className="grade-card grade-one is-left">
            <div className="grade-illustration">
              <img src="/junior/rulecardrobo.DbxNuw9p.png" alt="" />
              <b>
                LEVEL
                <br />
                <strong>01</strong>
              </b>
            </div>
            <h3>1 sinf</h3>
          </div>
          <div className="checkpoint passed">
            <img
              src="/junior/checkpoint-completed.BpcKiCs4.png"
              alt="Bajarilgan"
            />
          </div>
          <div className="checkpoint current">
            <Sparkles size={27} />
          </div>
          <div className="grade-card grade-two is-right">
            <div className="grade-illustration">
              <img src="/junior/rulecardrobo.DbxNuw9p.png" alt="" />
              <b>
                LEVEL
                <br />
                <strong>02</strong>
              </b>
            </div>
            <h3>2 sinf</h3>
          </div>
          <div className="grade-card grade-five is-left">
            <div className="grade-illustration">
              <img src="/junior/rulecardrobo.DbxNuw9p.png" alt="" />
              <b>
                LEVEL
                <br />
                <strong>03</strong>
              </b>
            </div>
            <h3>5 sinf</h3>
          </div>
          <div className="checkpoint locked">
            <LockKeyhole size={19} />
          </div>
          <img
            className="map-portal"
            src="/junior/portal.B-yBHtsr.webp"
            alt=""
          />
          <div className="map-flag">⚑</div>
        </section>
        <CourseMapClone copy={copy.roadmap} />
        <section className="roadmap-more">
          <h2>{copy.roadmap.nextGrades}</h2>
          <p>{copy.roadmap.nextGradesText}</p>
        </section>
      </section>
      <motion.button
        className="fishing-fab"
        onClick={start}
        aria-label={copy.aria.game}
        title="Math Fishing"
        animate={{ y: [0, -4, 0], rotate: [0, -1, 0] }}
        whileHover={{ scale: 1.045, y: -5 }}
        whileTap={{ scale: 0.98, y: 3 }}
        transition={{
          y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
          rotate: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
          scale: { duration: 0.16 },
          default: { type: "spring", stiffness: 330, damping: 18 },
        }}
      >
        <span className="fishing-fab__water" aria-hidden="true">
          <span className="fishing-fab__ripple ripple-one" />
          <span className="fishing-fab__ripple ripple-two" />
        </span>
        <motion.span
          className="fishing-fab__fish"
          aria-hidden="true"
          animate={{
            x: [-7, 6, -2, -7],
            y: [1, -4, 2, 1],
            rotate: [-4, 3, -2, -4],
          }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        >
          🐠
        </motion.span>
        <i className="fishing-fab__badge" aria-hidden="true">
          <Gamepad2 size={15} />
        </i>
        <b>
          Math
          <br />
          Fishing
        </b>
      </motion.button>
    </main>
  );
}

function Instruction({ onBack, onStart, language, setLanguage }) {
  const copy = translations[language].intro;
  const [difficulty, setDifficulty] = useState("normal");
  const reduceMotion = useReducedMotion();
  const points = difficulty === "hard" ? "+10 point" : "+5 point";
  return (
    <main className="app-shell intro-page">
      <header className="topbar">
        <button onClick={onBack} className="back-link">
          <ArrowLeft size={19} /> {copy.back}
        </button>
        <div className="topbar-tools">
          <LanguageSwitch language={language} setLanguage={setLanguage} />
          <Brand compact />
        </div>
      </header>
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 26, scale: 0.985 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 190, damping: 24 }}
        className="instruction-card"
      >
        <div className="intro-art">
          <span className="intro-water-light" aria-hidden="true" />
          <span className="intro-water-current current-one" aria-hidden="true" />
          <span className="intro-water-current current-two" aria-hidden="true" />
          <span className="intro-bubble bubble-one" aria-hidden="true" />
          <span className="intro-bubble bubble-two" aria-hidden="true" />
          <span className="intro-bubble bubble-three" aria-hidden="true" />
          <motion.div
            className="big-fish"
            aria-hidden="true"
            animate={{
              x: [-16, 16, 7, -16],
              y: [1, -9, 3, 1],
              rotate: [-4, 3, -2, -4],
            }}
            transition={{ duration: 4.8, ease: "easeInOut", repeat: Infinity }}
          >
            🐟
          </motion.div>
          <span className="reef-fish reef-fish-one" aria-hidden="true">🐠</span>
          <span className="reef-fish reef-fish-two" aria-hidden="true">🐟</span>
          <span className="reef-fish reef-fish-three" aria-hidden="true">🐡</span>
          <div className="coin coin-one">✦</div>
          <div className="coin coin-two">✦</div>
        </div>
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1>
          {copy.titleStart} <em>{copy.titleEm}</em>
        </h1>
        <p className="intro-text">{copy.description}</p>
        <div className="rule-grid">
          <motion.fieldset
            className="difficulty-card"
            aria-label={copy.difficulty}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08, ease: "easeOut" }}
          >
            <div className="difficulty-heading"><Clock3 /> <span>{copy.difficulty}</span></div>
            <div className="difficulty-options">
              <label className={difficulty === "normal" ? "selected" : ""}>
                <input type="radio" name="difficulty" value="normal" checked={difficulty === "normal"} onChange={() => setDifficulty("normal")} />
                <span className="radio-mark" aria-hidden="true" />
                <b>{copy.normal}</b>
                <small>{copy.normalHint}</small>
              </label>
              <label className={difficulty === "hard" ? "selected" : ""}>
                <input type="radio" name="difficulty" value="hard" checked={difficulty === "hard"} onChange={() => setDifficulty("hard")} />
                <span className="radio-mark" aria-hidden="true" />
                <b>{copy.hard}</b>
                <small>{copy.hardHint}</small>
              </label>
            </div>
          </motion.fieldset>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.15, ease: "easeOut" }}
          >
            <Star />
            <b>{points}</b>
            <span>{copy.eachCatch}</span>
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.22, ease: "easeOut" }}
          >
            <Coins />
            <b>{copy.combo}</b>
            <span>{copy.streak}</span>
          </motion.div>
        </div>
        <motion.button
          whileHover={{ scale: 1.025, y: -2 }}
          whileTap={{ scale: 0.97, y: 3 }}
          className="primary-button"
          onClick={() => onStart(difficulty)}
        >
          {copy.start} <Play size={18} fill="currentColor" />
        </motion.button>
        <p className="tip">{copy.tip}</p>
      </motion.section>
    </main>
  );
}

function Countdown({ done, language, setLanguage }) {
  const copy = translations[language].countdown;
  const [number, setNumber] = useState(3);
  useEffect(() => {
    if (!number) {
      const timeout = setTimeout(done, 350);
      return () => clearTimeout(timeout);
    }
    const timeout = setTimeout(() => setNumber((v) => v - 1), 800);
    return () => clearTimeout(timeout);
  }, [number, done]);
  return (
    <main className="countdown">
      <div className="water-orb one" />
      <div className="water-orb two" />
      <Brand />
      <LanguageSwitch language={language} setLanguage={setLanguage} />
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
      <h2>{number ? copy.ready : copy.go}</h2>
    </main>
  );
}

const NORMAL_FISH = [
  { id: "normal-blue-1", type: "blue" },
  { id: "normal-blue-2", type: "blue" },
  { id: "normal-orange-1", type: "orange" },
  { id: "normal-orange-2", type: "orange" },
  { id: "normal-purple-1", type: "purple" },
  { id: "normal-purple-2", type: "purple" },
];

function FishArtwork({ type = "blue", idPrefix = "fish" }) {
  const palette = {
    blue: { body: "#4d9eea", light: "#bfe9ff", dark: "#2366a5" },
    orange: { body: "#ff9d42", light: "#ffd28d", dark: "#d96b18" },
    purple: { body: "#a779e8", light: "#e0c7ff", dark: "#6840a4" },
    coin: { body: "#ffd04a", light: "#fff1a8", dark: "#e39b13" },
    gold: { body: "#ffb928", light: "#fff3a3", dark: "#d98400" },
  };
  const c = palette[type] || palette.blue;
  const gradientId = `fish-${idPrefix}`;

  return (
    <svg viewBox="0 0 180 100" role="img" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset=".48" stopColor={c.body} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
      </defs>

      <g className="aquarium-fish-body">
        <path
          d="M42 50 C60 16 113 13 145 40 C158 51 158 61 145 69 C113 88 60 84 42 50Z"
          fill={`url(#${gradientId})`}
        />
        <path className="aquarium-tail-base" d="M42 50 L8 22 L17 50 L8 78 Z" fill={c.dark} />
        <path className="aquarium-tail-tip" d="M17 50 L-1 31 L3 50 L-1 69 Z" fill={c.dark} opacity=".92" />
        <path d="M78 23 C92 28 103 35 110 48 C101 43 90 40 79 40 Z" fill="rgba(255,255,255,.25)" />
        <circle cx="126" cy="42" r="6.5" fill="#fff" />
        <circle cx="128" cy="42" r="3.5" fill="#17283b" />
        <path d="M106 69 C118 73 130 73 139 67" fill="none" stroke="rgba(255,255,255,.42)" strokeWidth="3" strokeLinecap="round" />
        <path className="aquarium-fish-fin" d="M91 78 L82 93 L108 81 Z" fill={c.dark} opacity=".85" />
      </g>
    </svg>
  );
}

function FishSprite({ type = "blue", fishId, setNode, onClick, label, ariaLabel }) {
  return (
    <button
      type="button"
      ref={(node) => setNode(fishId, node)}
      className={`mf-fish mf-fish--${type} ${onClick ? "mf-fish--interactive" : ""}`}
      onClick={onClick}
      aria-label={ariaLabel}
      tabIndex={onClick ? 0 : -1}
    >
      <FishArtwork type={type} idPrefix={fishId} />

      {(type === "coin" || type === "gold") && (
        <span className="mf-fish-shine">✦</span>
      )}
      {label && <span className="mf-fish-label">{label}</span>}
    </button>
  );
}

function Aquarium({ containerRef, simulationRef, coinFish, goldFish, onCoinCollect, onGoldCollect, onDelivered, onExpired, copy, reduceMotion }) {
  const engineRef = useRef(null);
  const nodesRef = useRef(new Map());
  const callbacksRef = useRef({ onDelivered, onExpired });
  callbacksRef.current = { onDelivered, onExpired };

  const setNode = useCallback((id, node) => {
    if (node) nodesRef.current.set(id, node);
    else nodesRef.current.delete(id);
    if (node) engineRef.current?.attachNode(id, node);
    else engineRef.current?.detachNode(id);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const engine = new AquariumSimulation({
      container: containerRef.current,
      onDeliver: (fish) => callbacksRef.current.onDelivered(fish),
      onExpire: (fish) => callbacksRef.current.onExpired(fish),
    });
    engineRef.current = engine;
    simulationRef.current = engine;
    NORMAL_FISH.forEach((fish) => engine.addFish(fish));
    nodesRef.current.forEach((node, id) => engine.attachNode(id, node));
    if (!reduceMotion) engine.start();
    return () => {
      engine.destroy();
      engineRef.current = null;
      simulationRef.current = null;
    };
  }, [containerRef, simulationRef, reduceMotion]);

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
    <div className="mf-fish-school" aria-label={copy.swimmingFish}>
      {NORMAL_FISH.map((fish) => (
        <FishSprite key={fish.id} fishId={fish.id} type={fish.type} setNode={setNode} ariaLabel={copy.swimmingFish} />
      ))}
      {coinFish && (
        <FishSprite
          fishId={coinFish.id}
          type="coin"
          setNode={setNode}
          onClick={onCoinCollect}
          ariaLabel={copy.bonusCoin}
          label={`+${coinFish.reward} 🪙`}
        />
      )}
      {goldFish && (
        <FishSprite
          fishId={goldFish.id}
          type="gold"
          setNode={setNode}
          onClick={onGoldCollect}
          ariaLabel={copy.gold}
          label={`${copy.gold} · +${goldFish.reward} 🪙`}
        />
      )}
    </div>
  );
}

function FishingHook({ catchState, target, onStageComplete, reduceMotion = false }) {
  const visible = target && !["idle", "delivered", "miss-feedback"].includes(catchState);
  const targetPosition = target && { x: target.x - 34, y: target.y - 158 };
  const liftPosition = target && { x: target.x - 34, y: Math.max(-98, target.y - 338) };
  const basketPosition = target && { x: target.basket.x - 34, y: target.basket.y - 172 };
  const hasFish = ["hooking", "caught", "lifting", "delivering", "dropping"].includes(catchState);
  const moves = ["targeting", "lifting", "delivering", "miss"].includes(catchState);
  const initial = catchState === "targeting" || catchState === "miss"
    ? { x: targetPosition.x, y: -190, opacity: 0, scale: 0.92 }
    : false;
  const animate = catchState === "targeting"
    ? { ...targetPosition, opacity: 1, scale: 1 }
    : catchState === "lifting"
      ? liftPosition
      : catchState === "delivering" || catchState === "dropping"
        ? basketPosition
        : catchState === "miss"
          ? { x: [targetPosition.x, targetPosition.x + 10, targetPosition.x], y: [-190, targetPosition.y, -190], opacity: [0, 1, 0.96], scale: 1 }
          : targetPosition;
  const duration = catchState === "targeting" ? 0.44 : catchState === "lifting" ? 0.34 : catchState === "delivering" ? 0.5 : 0.62;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="mf-hook"
          initial={reduceMotion ? false : initial}
          animate={animate}
          transition={{ duration: reduceMotion ? 0.01 : duration, ease: catchState === "miss" ? "easeInOut" : "easeOut" }}
          key={target.id}
          onAnimationComplete={moves ? () => onStageComplete(catchState) : undefined}
        >
          <span className="mf-hook-line" />
          <span className="mf-hook-metal">J</span>
          {hasFish && (
            <motion.div
              key={`${target.id}-${catchState}`}
              className="mf-hook-catch-fish"
              initial={catchState === "hooking" ? { opacity: 0, scale: 0.64, rotate: -18 } : false}
              animate={catchState === "dropping" ? { y: 31, opacity: 0, scale: 0.82, rotate: 8 } : catchState === "caught" ? { y: [0, -4, 0], rotate: [0, 4, 0] } : { opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: reduceMotion ? 0.01 : catchState === "dropping" ? 0.2 : 0.14, ease: "easeOut" }}
              onAnimationComplete={catchState === "hooking" || catchState === "caught" || catchState === "dropping" ? () => onStageComplete(catchState) : undefined}
            >
              <FishArtwork type={target.type} idPrefix={`caught-${target.id}`} />
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function FishingBasket({ catches, label, ariaLabel, onDeliveryComplete, reduceMotion = false }) {
  const visibleFish = catches.slice(-8);
  return (
    <motion.div
      key={catches.length}
      className="mf-basket-wrap"
      aria-label={ariaLabel}
      initial={false}
      animate={reduceMotion ? { y: 0, scale: 1 } : { y: [0, -7, 0], scale: [1, 1.035, 1] }}
      transition={{ duration: reduceMotion ? 0.01 : 0.34, times: [0, 0.55, 1], ease: "easeOut" }}
      onAnimationComplete={onDeliveryComplete}
    >
      <div className="mf-basket">
        <div className="mf-basket-fish-stack">
          {visibleFish.map((fish, i) => (
            <motion.span
              key={`${fish.id}-${i}`}
              initial={{ y: -36, scale: 0.3, opacity: 0, rotate: -12 }}
              animate={{ y: 0, scale: 1, opacity: 1, rotate: (i % 3 - 1) * 5 }}
              transition={reduceMotion ? { duration: 0.01 } : { type: "spring", stiffness: 360, damping: 18 }}
              onAnimationComplete={i === visibleFish.length - 1 ? onDeliveryComplete : undefined}
              className={`mf-basket-mini-fish mf-mini-${fish.type}`}
            >
              <FishArtwork type={fish.type} idPrefix={`basket-${fish.id}`} />
              🐟
            </motion.span>
          ))}
        </div>
        <div className="mf-basket-rim" />
        <div className="mf-basket-body" />
        <div className="mf-basket-handle" />
      </div>
      <span className="mf-basket-label">{label} · {catches.length}</span>
    </motion.div>
  );
}

function Game({ finish, language, setLanguage, difficulty, profile = DEFAULT_GAME_PROFILE }) {
  const copy = translations[language].game;
  const reduceMotion = useReducedMotion();
  const [round, setRound] = useState(() => createRound(profile, difficulty));
  const [time, setTime] = useState(60);
  const [score, setScore] = useState(0);
  const [coins, setCoins] = useState(0);
  const [combo, setCombo] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [catches, setCatches] = useState([]);
  const [coinFish, setCoinFish] = useState(null);
  const [goldFish, setGoldFish] = useState(null);
  const [catchState, setCatchState] = useState("idle");
  const [catchTarget, setCatchTarget] = useState(null);
  const [lockInput, setLockInput] = useState(false);
  const [startTime] = useState(() => Date.now());
  const timer = useRef(null);
  const aquariumRef = useRef(null);
  const waterRef = useRef(null);
  const pendingRound = useRef(null);
  const finished = useRef(false);
  const { progress, question, answers } = round;

  useEffect(() => {
    timer.current = setInterval(() => {
      setTime((t) => Math.max(0, +(t - 0.1).toFixed(1)));
    }, 100);
    return () => clearInterval(timer.current);
  }, []);

  useEffect(() => {
    if (time <= 0) {
      if (finished.current) return;
      finished.current = true;
      clearInterval(timer.current);
      if (catchTarget?.id) aquariumRef.current?.releaseCatch(catchTarget.id);
      finish({
        score,
        coins,
        combo,
        catches: catches.length,
        fishCollection: catches.reduce((acc, fish) => {
          acc[fish.type] = (acc[fish.type] || 0) + 1;
          return acc;
        }, {}),
        duration: Math.round((Date.now() - startTime) / 1000),
      });
    }
  }, [time, score, coins, combo, catches, finish, startTime, catchTarget]);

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

  const completeRound = useCallback(() => {
    const pending = pendingRound.current;
    if (!pending || finished.current) return;
    pendingRound.current = null;
    setFeedback(null);
    setRound(createNextRound(pending.nextProgress));
    setCatchTarget(null);
    setCatchState("idle");
    setLockInput(false);
  }, []);

  const startCatch = useCallback(() => {
    const engine = aquariumRef.current;
    const fish = engine?.getCatchTarget();
    if (!fish) return false;
    setCatchTarget({ ...fish, basket: engine.getBasketTarget() });
    setCatchState("targeting");
    return true;
  }, []);

  const startMiss = useCallback(() => {
    const engine = aquariumRef.current;
    const basket = engine?.getBasketTarget();
    if (!basket) return false;
    setCatchTarget({
      id: `miss-${Date.now()}`,
      type: "blue",
      x: Math.max(150, basket.x + 170),
      y: Math.max(150, basket.y - 175),
      basket,
    });
    setCatchState("miss");
    return true;
  }, []);

  const collectBonusFish = (kind) => {
    if (kind === "coin" && coinFish) {
      setCoins((c) => c + coinFish.reward);
      setFeedback({ correct: true, bonus: coinFish.reward, type: "coin" });
      setCoinFish(null);
    }
    if (kind === "gold" && goldFish) {
      setCoins((c) => c + goldFish.reward);
      setFeedback({ correct: true, bonus: goldFish.reward, type: "gold" });
      setGoldFish(null);
    }
    setTimeout(() => setFeedback(null), 500);
  };

  const receiveCatch = useCallback((fish) => {
    setCatches((items) => [...items, { id: `${fish.type}-${Date.now()}`, type: fish.type }]);
    setCatchState("delivered");
    setFeedback({ correct: true, bonus: pendingRound.current?.bonus ?? 0, type: "catch" });
  }, []);

  const expireSpecialFish = useCallback((fish) => {
    if (fish.type === "coin") setCoinFish((current) => current?.id === fish.id ? null : current);
    if (fish.type === "gold") setGoldFish((current) => current?.id === fish.id ? null : current);
  }, []);

  const handleCatchStageComplete = useCallback((stage) => {
    if (!catchTarget || finished.current) return;
    if (stage === "targeting") {
      if (aquariumRef.current?.attachFishToHook(catchTarget.id)) setCatchState("hooking");
      return;
    }
    if (stage === "hooking") {
      setCatchState("caught");
      return;
    }
    if (stage === "caught") {
      setCatchState("lifting");
      return;
    }
    if (stage === "lifting") {
      setCatchState("delivering");
      return;
    }
    if (stage === "delivering") {
      setCatchState("dropping");
      return;
    }
    if (stage === "dropping") {
      aquariumRef.current?.deliverFish(catchTarget.id);
      return;
    }
    if (stage === "miss") {
      setCatchState("miss-feedback");
      setFeedback({ correct: false, bonus: 0, type: "wrong" });
    }
  }, [catchTarget]);

  const finishMiss = useCallback(() => {
    if (catchState === "miss-feedback") completeRound();
  }, [catchState, completeRound]);

  const finishDelivery = useCallback(() => {
    if (catchState === "delivered") completeRound();
  }, [catchState, completeRound]);

  const select = (value) => {
    if (lockInput || feedback || catchState !== "idle" || finished.current) return;
    setLockInput(true);

    const correct = value === question.answer;
    const nextProgress = recordAnswer(progress, question, correct);
    if (correct) {
      if (!startCatch()) {
        setLockInput(false);
        return;
      }
      const nextCombo = combo + 1;
      const reward = rewardForCorrectAnswer({ mode: difficulty, nextCombo });
      pendingRound.current = { nextProgress, bonus: reward.coins };

      setScore((s) => s + reward.points);
      setTime((t) => Math.min(60, +(t + 0.5).toFixed(1)));
      setCombo(nextCombo);
      setCoins((c) => c + reward.coins);
    } else {
      pendingRound.current = { nextProgress, bonus: 0 };
      setTime((t) => Math.max(0, +(t - 3).toFixed(1)));
      setCombo(0);
      if (!startMiss()) {
        setFeedback({ correct: false, bonus: 0, type: "wrong" });
        setCatchState("miss-feedback");
      }
    }
  };

  return (
    <main className="game-page mf-game-page">
      <header className="game-head mf-game-head">
        <Brand compact />
        <LanguageSwitch language={language} setLanguage={setLanguage} />
        <div className="game-stats">
          <div className="stat score-stat"><Star size={17} fill="currentColor" />{score}</div>
          <div className="stat coin-stat"><Coins size={18} />{coins}</div>
          <div className={`stat timer ${time < 15 ? "urgent" : ""}`}><Clock3 size={17} />{time.toFixed(1)}{copy.seconds}</div>
          <div className="stat combo-stat"><Flame size={17} fill="currentColor" />{combo}</div>
        </div>
      </header>

      <section className="mf-game-layout">
        <div className="game-water mf-water" ref={waterRef}>
          <div className="water-shine" />
          <div className="water-dots" />

          {Array.from({ length: 13 }).map((_, i) => (
            <motion.span
              className={`ambient-bubble bubble-${i}`}
              key={i}
              animate={reduceMotion ? { opacity: 0.3 } : { y: [0, -45, 0], x: [0, i % 2 ? 8 : -8, 0], opacity: [0.12, 0.58, 0.12] }}
              transition={{ duration: 3.2 + (i % 3), delay: i * 0.12, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}

          <div className="mf-water-title">
            <b>{question.difficulty === "hard" ? copy.hardModeTitle : copy.regular}</b>
            <span>{combo < 2 ? copy.comboStart : `${combo} ${copy.combo} · ${copy.keepSwimming}`}</span>
          </div>

          <Aquarium
            containerRef={waterRef}
            simulationRef={aquariumRef}
            coinFish={coinFish}
            goldFish={goldFish}
            onCoinCollect={() => collectBonusFish("coin")}
            onGoldCollect={() => collectBonusFish("gold")}
            onDelivered={receiveCatch}
            onExpired={expireSpecialFish}
            copy={copy}
            reduceMotion={reduceMotion}
          />

          <FishingHook
            catchState={catchState}
            target={catchTarget}
            onStageComplete={handleCatchStageComplete}
            reduceMotion={reduceMotion}
          />

          <FishingBasket
            catches={catches}
            label={copy.basket}
            ariaLabel={copy.caughtFishBasket}
            onDeliveryComplete={finishDelivery}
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
                onAnimationComplete={finishMiss}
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
                <Check size={18} /> {copy.greatCatch} {feedback.bonus > 0 && `+${feedback.bonus} 🪙`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="mf-question-panel">
          <motion.div
            key={`${progress.attempts}-${question.id}`}
            className="mf-question-card"
            initial={reduceMotion ? false : { opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 21 }}
          >
            <span className="mf-question-kicker">{copy.question}</span>
            <strong>{question.text}{question.text.includes("=") || question.text.endsWith("?") ? "" : " = ?"}</strong>
            <small>{question.difficulty === "hard" ? copy.pointsHard : copy.pointsNormal}</small>
          </motion.div>

          <div className="answer-grid">
            {answers.map((answer, position) => (
              <motion.button
                type="button"
                key={`${progress.attempts}-${answer}`}
                className="answer-card"
                disabled={lockInput}
                onClick={() => select(answer)}
                initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                whileHover={{ y: -6, scale: 1.025 }}
                whileTap={{ scale: 0.94, y: 5 }}
                transition={{ type: "spring", stiffness: 380, damping: 20, delay: position * 0.055 }}
                style={{ "--delay": `${position * 0.08}s` }}
              >
                <span>{answer}</span>
                <i>◜</i>
              </motion.button>
            ))}
          </div>

          <div className="mf-panel-hint">
            <Fish size={18} />
            <span>{copy.instruction}</span>
          </div>
        </aside>
      </section>
    </main>
  );
}

function Results({ result, restart, roadmap, language, setLanguage }) {
  const copy = translations[language].results;
  const reduceMotion = useReducedMotion();
  const grade =
    result.score >= 90
      ? copy.legendary
      : result.score >= 45
        ? copy.fantastic
        : copy.nice;
  return (
    <main className="result-page">
      <header className="result-nav">
        <Brand />
        <LanguageSwitch language={language} setLanguage={setLanguage} />
        <button className="back-link" onClick={roadmap}>
          <Home size={18} /> {copy.roadmap}
        </button>
      </header>
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 20 }}
        className="result-card"
      >
        <div className="trophy-wrap">
          <MotionLottie />
          <span>🏆</span>
        </div>
        <p className="eyebrow">{copy.complete}</p>
        <h1>{grade}</h1>
        <p>{copy.summary}</p>
        <div className="result-stats">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.14, ease: "easeOut" }}
          >
            <Star fill="currentColor" />
            <b>{result.score}</b>
            <span>{copy.points}</span>
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.21, ease: "easeOut" }}
          >
            <Coins />
            <b>{result.coins}</b>
            <span>{copy.coins}</span>
          </motion.div>
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.28, ease: "easeOut" }}
          >
            <Fish />
            <b>{result.catches}</b>
            <span>{copy.fish}</span>
          </motion.div>
        </div>
        <div className="result-message">
          <Sparkles size={19} />
          <span>
            {result.combo >= 5
              ? copy.treasure
              : copy.return}
          </span>
        </div>
        <div className="result-actions">
          <motion.button
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96, y: 2 }}
            className="secondary-button"
            onClick={roadmap}
          >
            {copy.back}
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.025, y: -2 }}
            whileTap={{ scale: 0.96, y: 3 }}
            className="primary-button"
            onClick={restart}
          >
            <RotateCcw size={18} /> {copy.again}
          </motion.button>
        </div>
      </motion.section>
    </main>
  );
}

function App() {
  return <AppContent />;
}

function AppContent() {
  return (
    <>
      <MathFishingStyleInjector />
      <AppRouter />
    </>
  );
}

function AppRouter() {
  const [screen, setScreen] = useState("roadmap");
  const [result, setResult] = useState(null);
  const [language, setLanguage] = useState("uz");
  const [difficulty, setDifficulty] = useState("normal");
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const start = () => setScreen("intro");
  const play = (selectedDifficulty = difficulty) => {
    setDifficulty(selectedDifficulty);
    setScreen("countdown");
  };
  const finish = useCallback((values) => {
    setResult(values);
    setScreen("results");
  }, []);
  if (screen === "intro")
    return <Instruction onBack={() => setScreen("roadmap")} onStart={play} language={language} setLanguage={setLanguage} />;
  if (screen === "countdown")
    return <Countdown done={() => setScreen("game")} language={language} setLanguage={setLanguage} />;
  if (screen === "game") return <Game finish={finish} language={language} setLanguage={setLanguage} difficulty={difficulty} profile={DEFAULT_GAME_PROFILE} />;
  if (screen === "results")
    return (
      <Results
        result={result}
        restart={play}
        roadmap={() => setScreen("roadmap")}
        language={language}
        setLanguage={setLanguage}
      />
    );
  return <Roadmap start={start} language={language} setLanguage={setLanguage} />;
}

createRoot(document.getElementById("root")).render(
  <AppGuard>
    <App />
  </AppGuard>,
);
