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
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import "./styles.css";
import { AquariumSimulation, SEABED_RATIO, WATER_LINE_RATIO } from "./aquariumSimulation";
import { FishArtwork } from "./fish/FishArtwork";
import { FishSprite } from "./fish/FishSprite";
import { play, unlockAudio, useMuteSetting } from "./audio/useSound";
import { createFishPool, syncFishPool } from "./game/fishPool";
import { createProgress } from "./game/progressEngine";
import { advanceQuestionQueue, createQuestionQueue, queuedAnswers } from "./game/questionQueue";
import { rewardForCorrectAnswer, specialFishReward } from "./game/rewardEngine";

// Platform artwork is imported rather than served from public/, so the bundler
// owns every address: hashed and base-aware for a normal build, and folded into
// the page as a data URI for the single-file build. A literal "/junior/..." was
// only ever right when the game happened to sit at the root of its domain.
import checkpointCompletedUrl from "./assets/junior/checkpoint-completed.BpcKiCs4.png";
import cloudUrl from "./assets/junior/cloud.Dx-3Db4E.webp";
import coinsEmblemUrl from "./assets/junior/coins-emblem.png";
import cubeUrl from "./assets/junior/cube.DFl5ahTZ.webp";
import juniorLogoUrl from "./assets/junior/juniorlogo.7rOJ0ift.png";
import pointsEmblemUrl from "./assets/junior/points-emblem.png";
import portalUrl from "./assets/junior/portal.B-yBHtsr.webp";
import rulecardRoboUrl from "./assets/junior/rulecardrobo.DbxNuw9p.png";
import treeUrl from "./assets/junior/tree.B1miX5eP.webp";
import courseBannerUrl from "./assets/junior/73a863f2ad41c7702ef74788571bf68a.png";

const JUNIOR_ASSETS = {
  "73a863f2ad41c7702ef74788571bf68a.png": courseBannerUrl,
  "checkpoint-completed.BpcKiCs4.png": checkpointCompletedUrl,
  "cloud.Dx-3Db4E.webp": cloudUrl,
  "coins-emblem.png": coinsEmblemUrl,
  "cube.DFl5ahTZ.webp": cubeUrl,
  "juniorlogo.7rOJ0ift.png": juniorLogoUrl,
  "points-emblem.png": pointsEmblemUrl,
  "portal.B-yBHtsr.webp": portalUrl,
  "rulecardrobo.DbxNuw9p.png": rulecardRoboUrl,
  "tree.B1miX5eP.webp": treeUrl,
};

const juniorAsset = (name) => JUNIOR_ASSETS[name];

// One roadmap rule paints a platform asset as a background, and CSS cannot read
// an import, so the address is handed to the stylesheet as a custom property.
document.documentElement.style.setProperty(
  "--junior-checkpoint",
  `url("${checkpointCompletedUrl}")`,
);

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
    game: { hard: "QIYIN TUTISH · IKKI BARAVAR POINT", hardModeTitle: "HARD · 2X POINT · 2X COIN", regular: "JAVOBI YOZILGAN BALIQNI TUTING", combo: "combo", comboStart: "combo boshlash uchun 2 ta to‘g‘ri javob", almostCoin: "coin olishga oz qoldi!", keepSwimming: "davom eting!", greatCatch: "Ajoyib tutish!", bonusCoin: "bonus coin", gold: "OLTIN", tryAgain: "Eh, keyingisini sinab ko‘ring!", question: "MISOL", basket: "Savat", instruction: "Javobi yozilgan baliqni bosing — robot-baliqchi qayig‘ida suzib borib uni tutadi.", fishAria: "{n} raqamli baliqni tanlash", pointsNormal: "+5 point", pointsHard: "+10 point", seconds: "s", swimmingFish: "Suzayotgan baliqlar", caughtFishBasket: "Robotning tutilgan baliqlar savati", boat: "Robot-baliqchi", soundOff: "Ovozni o‘chirish", soundOn: "Ovozni yoqish", timeLeft: "QOLGAN VAQT", caughtTitle: "TUTILGAN BALIQLAR" },
    results: { roadmap: "Roadmap", complete: "SESSIYA YAKUNLANDI", legendary: "Afsonaviy!", fantastic: "Ajoyib!", nice: "Yaxshi ov!", summary: "Bugun matematikada ajoyib natija ko‘rsatdingiz.", points: "point", coins: "topilgan coinlar", fish: "tutilgan baliqlar", treasure: "Bu combo haqiqiy xazina bo‘ldi!", return: "Ertaga qaytib, comboingizni oshiring!", back: "Roadmapga qaytish", again: "Yana o‘ynash" },
    aria: { shop: "Do‘kon", notifications: "Bildirishnomalar", history: "Tarix", profile: "Profil", game: "Math Fishing o‘yinini boshlash" },
  },
  ru: {
    nav: { courses: "Курсы", certificates: "Сертификаты" },
    roadmap: { subject: "Математика", grade1: "1 класс", grade2: "2 класс", grade5: "5 класс", level: "УРОВЕНЬ", progress: "Ваш прогресс", completed: "пройдено", lesson: "Урок 39", continue: "Продолжить", nextGrades: "Следующие классы", nextGradesText: "Новые классы и уроки будут открываться на этом пути.", checkpoint: "Урок 2 класса выполняется" },
    intro: { back: "Назад к roadmap", eyebrow: "GAME CENTER · MATH FISHING", titleStart: "Готовы к", titleEm: "большому заплыву?", description: "Поймайте рыбку правильным ответом. Каждая правильная поимка приближает вас к сокровищу.", difficulty: "Сложность", normal: "Обычный", hard: "Hard", normalHint: "+5 point", hardHint: "+10 point", points: "+5 point", eachCatch: "за каждую поимку", combo: "Combo coinы", streak: "собирайте серию", start: "Начать рыбалку", tip: "Совет: сложные рыбки дают вдвое больше point!" },
    countdown: { ready: "Приготовьте сети!", go: "На рыбалку!" },
    game: { hard: "СЛОЖНАЯ РЫБКА · ДВОЙНЫЕ POINT", hardModeTitle: "HARD · 2X POINT · 2X COIN", regular: "ПОЙМАЙТЕ РЫБКУ С ОТВЕТОМ", combo: "combo", comboStart: "ещё 2 правильных ответа для combo", almostCoin: "coin уже близко!", keepSwimming: "продолжайте заплыв!", greatCatch: "Отличная поимка!", bonusCoin: "бонусный coin", gold: "ЗОЛОТО", tryAgain: "Упс, попробуйте следующую!", question: "ПРИМЕР", basket: "Корзина", instruction: "Нажмите на рыбку с ответом — робот-рыбак подплывёт на лодке и поймает её.", fishAria: "Выбрать рыбку с числом {n}", pointsNormal: "+5 point", pointsHard: "+10 point", seconds: "с", swimmingFish: "Плывущие рыбки", caughtFishBasket: "Корзина робота с пойманными рыбками", boat: "Робот-рыбак", soundOff: "Выключить звук", soundOn: "Включить звук", timeLeft: "ОСТАЛОСЬ ВРЕМЕНИ", caughtTitle: "ПОЙМАНО РЫБОК" },
    results: { roadmap: "Roadmap", complete: "СЕССИЯ ЗАВЕРШЕНА", legendary: "Легендарно!", fantastic: "Потрясающе!", nice: "Хорошая рыбалка!", summary: "Сегодня вы отлично справились с математикой.", points: "point", coins: "заработано coinов", fish: "поймано рыбок", treasure: "Этот combo стал настоящим сокровищем!", return: "Возвращайтесь завтра, чтобы продолжить combo!", back: "Назад к roadmap", again: "Играть ещё" },
    aria: { shop: "Магазин", notifications: "Уведомления", history: "История", profile: "Профиль", game: "Начать игру Math Fishing" },
  },
};


const mathFishingStyles = `
  .mf-game-page{min-height:100vh;background:#f7f8fa}
  .mf-game-head{position:relative;z-index:20}
  .mf-game-layout{display:grid;grid-template-columns:minmax(0,2.55fr) minmax(300px,1fr);gap:18px;min-height:calc(100vh - 76px);padding:18px;background:#f7f8fa}
  .mf-water{--water-line:31%;position:relative;min-height:calc(100vh - 112px);overflow:hidden;border-radius:28px;box-shadow:0 16px 50px rgba(20,108,132,.16);background:linear-gradient(180deg,#7ecff2 0%,#a9e2f9 calc(var(--water-line) - 13%),#dcf4fe calc(var(--water-line) - 0.6%),#5fd0e9 var(--water-line),#33b4d7 calc(var(--water-line) + 14%),#1291ba 58%,#0a6c92 82%,#04506f 100%)}
  .mf-sky{position:absolute;left:0;right:0;top:0;height:var(--water-line);z-index:1;overflow:hidden;pointer-events:none}
  .mf-sky-sun{position:absolute;right:9%;top:13%;width:62px;height:62px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#fffbd8,#ffdc63 56%,#ffc22c);box-shadow:0 0 38px rgba(255,208,70,.62)}
  .mf-sky-cloud{position:absolute;width:74px;height:21px;border-radius:999px;background:rgba(255,255,255,.88)}
  .mf-sky-cloud:before,.mf-sky-cloud:after{content:"";position:absolute;border-radius:50%;background:inherit}
  .mf-sky-cloud:before{width:33px;height:33px;left:13px;top:-15px}
  .mf-sky-cloud:after{width:24px;height:24px;right:14px;top:-10px}
  .mf-sky-cloud.cloud-one{left:8%;top:22%;animation:mf-cloud-drift 34s linear infinite}
  .mf-sky-cloud.cloud-two{left:44%;top:46%;transform:scale(.72);opacity:.82;animation:mf-cloud-drift 52s linear infinite reverse}
  .mf-water-body{position:absolute;left:0;right:0;top:var(--water-line);bottom:0;z-index:1;overflow:hidden}
  .mf-seabed{position:absolute;left:0;right:0;bottom:0;height:var(--seabed);z-index:2;pointer-events:none}
  .mf-sand{position:absolute;inset:0;z-index:2}
  .mf-sand svg{display:block;width:100%;height:100%}
  .mf-weeds{position:absolute;inset:0;z-index:1}
  .mf-weed{position:absolute;bottom:0;height:var(--weed-height);aspect-ratio:1/3.4;transform-origin:50% 100%;animation:mf-weed-sway var(--weed-sway) ease-in-out infinite;animation-delay:var(--weed-delay);opacity:.86}
  .mf-weed svg{display:block;width:100%;height:100%}
  .mf-stone{position:absolute;bottom:52%;z-index:3;filter:drop-shadow(0 4px 5px rgba(3,52,72,.34))}
  .mf-stone svg{display:block;width:100%;height:auto}
  .mf-decor{position:absolute;z-index:3;filter:drop-shadow(0 2px 3px rgba(3,52,72,.3))}
  .mf-decor svg{display:block;width:100%;height:auto}
  .mf-seabed-haze{position:absolute;left:0;right:0;top:-115%;bottom:0;z-index:4;pointer-events:none;background:linear-gradient(180deg,rgba(6,104,140,0) 0%,rgba(6,104,140,.24) 26%,rgba(6,100,136,.46) 50%,rgba(6,92,128,.34) 72%,rgba(5,80,112,.1) 100%)}
  @keyframes mf-weed-sway{0%,100%{transform:rotate(-5deg) skewX(3deg)}50%{transform:rotate(6deg) skewX(-3deg)}}
  .mf-rays{position:absolute;left:-6%;right:-6%;top:var(--water-line);bottom:0;z-index:3;overflow:hidden;pointer-events:none}
  .mf-ray{position:absolute;top:-6%;height:88%;transform-origin:top center;filter:blur(13px);background:linear-gradient(180deg,rgba(255,255,255,.24) 0%,rgba(255,255,255,.1) 46%,rgba(255,255,255,0) 86%);animation:mf-ray-breathe var(--ray-speed) ease-in-out infinite;animation-delay:var(--ray-delay)}
  @keyframes mf-ray-breathe{0%,100%{opacity:.45;transform:rotate(var(--ray-angle)) scaleX(.92)}50%{opacity:.82;transform:rotate(calc(var(--ray-angle) + 1.6deg)) scaleX(1.14)}}
  .mf-water .water-shine{top:-6%;left:-10%;width:64%;height:44%;border-width:44px;opacity:.55}
  .mf-water-surface{position:absolute;left:0;right:0;top:var(--water-line);z-index:12;height:16px;margin-top:-8px;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,0) 0%,rgba(255,255,255,.82) 44%,rgba(255,255,255,.3) 64%,rgba(255,255,255,0) 100%)}
  .mf-water-surface:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0,rgba(255,255,255,.55) 15px,rgba(255,255,255,0) 32px,rgba(255,255,255,0) 66px);opacity:.34;animation:mf-surface-drift 9s linear infinite}
  @keyframes mf-surface-drift{to{transform:translateX(66px)}}
  @keyframes mf-cloud-drift{0%{margin-left:0}50%{margin-left:76px}100%{margin-left:0}}
  .mf-fish-school{position:absolute;inset:0;z-index:4}
  .mf-fish-school:before,
  .mf-fish-school:after{content:"";position:absolute;left:-15%;width:130%;height:110px;border:2px solid rgba(255,255,255,.10);border-left:0;border-right:0;border-radius:50%;pointer-events:none}
  .mf-fish-school:before{top:34%;transform:rotate(-7deg)}
  .mf-fish-school:after{top:61%;transform:rotate(5deg);opacity:.7}
  .mf-fish{position:absolute;width:var(--fish-size,120px);height:var(--fish-height,67px);padding:0;border:0;background:transparent;cursor:pointer;filter:drop-shadow(0 9px 8px rgba(0,67,90,.18))}
  .mf-fish svg{width:100%;height:100%;display:block}
  .mf-fish-shine{position:absolute;right:7px;top:0;color:#fff4a6;font-size:22px;text-shadow:0 2px 6px rgba(255,160,0,.4)}
  .mf-boat{position:absolute;left:0;z-index:14;width:157px;height:87px;pointer-events:none;will-change:transform}
  .mf-boat-hull{position:absolute;z-index:4;left:0;bottom:0;width:119px;height:42.5px;filter:drop-shadow(0 5px 6px rgba(9,60,80,.26))}
  .mf-boat-hull svg{display:block;width:100%;height:100%}
  .mf-boat-robot{position:absolute;z-index:3;left:26px;bottom:25px;width:65px;height:65px;object-fit:contain;filter:drop-shadow(0 5px 5px rgba(9,60,80,.22))}
  .mf-boat-rod{position:absolute;z-index:6;inset:0}
  .mf-boat-rod svg{display:block;width:100%;height:100%;overflow:visible}
  .mf-boat-basket{position:absolute;z-index:5;left:10px;bottom:19px;width:49px;height:41px}
  .mf-boat-basket-body{position:absolute;inset:auto 0 0;height:27px;border-radius:7px 7px 14px 14px;background:linear-gradient(#c77a2e,#8f4e19);border:2px solid #6f3c18}
  .mf-boat-basket-rim{position:absolute;z-index:3;left:-2px;bottom:22px;width:53px;height:11px;border-radius:50%;background:#e7a64e;border:2px solid #6f3c18}
  .mf-boat-count{position:absolute;z-index:7;left:36px;bottom:-16px;padding:3px 9px;border-radius:999px;background:rgba(19,71,88,.6);color:#fff;font-size:11px;font-weight:800;white-space:nowrap}
  .mf-boat-line{position:absolute;z-index:2;left:123px;top:3px;width:3px;height:0;background:rgba(255,255,255,.82);box-shadow:0 0 4px rgba(0,40,60,.2)}
  .mf-boat-hook{position:absolute;left:-9.5px;top:100%;margin-top:-2px;width:22px;height:26px;filter:drop-shadow(0 1px 2px rgba(0,40,60,.35))}
  .mf-boat-hook svg{display:block;width:100%;height:100%}
  .mf-boat-catch{position:absolute;left:-55px;top:100%;margin-top:-4px;width:112px;height:62px;filter:drop-shadow(0 7px 6px rgba(0,67,90,.3))}
  .mf-boat-catch svg{display:block;width:100%;height:100%}
  .mf-question-panel{display:flex;flex-direction:column;justify-content:flex-start;gap:18px;padding:30px;background:#fff;border-radius:28px;box-shadow:0 16px 50px rgba(20,30,50,.08)}
  /* Timer, question and hint stack from the top of the panel: the question is
     what the player reads every few seconds, so it sits as high as it can. */
  .mf-timer{padding:18px 22px;border:1px solid #edf0f3;border-radius:22px;background:#fbfdfe;box-shadow:0 6px 18px rgba(20,30,50,.05)}
  .mf-timer-head{display:flex;align-items:center;gap:9px;color:#6a8695}
  .mf-timer-head svg{flex:0 0 auto;width:19px;height:19px;color:#41b7d4}
  .mf-timer-head span{font-size:11px;font-weight:900;letter-spacing:.12em}
  .mf-timer-head strong{margin-left:auto;color:#173b4e;font-size:27px;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
  .mf-timer-track{margin-top:13px;height:10px;border-radius:999px;background:#eef2f5;overflow:hidden}
  .mf-timer-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#57d2e8,#1c9fc4);transition:width .12s linear}
  .mf-timer.is-low .mf-timer-head svg{color:#e79420}
  .mf-timer.is-low .mf-timer-head strong{color:#b9701a}
  .mf-timer.is-low .mf-timer-track i{background:linear-gradient(90deg,#ffc74f,#ff8f2e)}
  .mf-timer.is-critical{border-color:#ffd9d4;background:#fff7f6;animation:pulse 1s infinite}
  .mf-timer.is-critical .mf-timer-head svg,.mf-timer.is-critical .mf-timer-head strong{color:#d8352a}
  .mf-timer.is-critical .mf-timer-track i{background:linear-gradient(90deg,#ff8b7c,#ee3b2e)}
  .mf-question-card{padding:32px 24px 26px;border:1px solid #edf0f3;border-radius:22px;background:#fff8e5;box-shadow:0 8px 24px rgba(255,168,32,.10);text-align:center}
  .mf-question-kicker{display:block;margin-bottom:9px;color:#ff5a1f;font-size:11px;font-weight:900;letter-spacing:.12em}
  .mf-question-card strong{display:block;color:#173b4e;font-size:56px;line-height:1.06;letter-spacing:-.03em}
  .mf-question-card small{display:inline-block;margin-top:14px;padding:6px 10px;border-radius:999px;background:#fff;color:#ff5a1f;font-weight:900}
  .mf-dive{background:#06547a}
  .mf-dive-scene{position:absolute;left:0;right:0;top:0;height:260vh;z-index:1;will-change:transform}
  .mf-dive-sky{position:absolute;left:0;right:0;top:0;height:95vh;background:linear-gradient(180deg,#65c5f0 0%,#a3dff9 56%,#dcf4fe 100%)}
  .mf-dive-sun{position:absolute;right:13%;top:15vh;width:98px;height:98px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#fffbd8,#ffdc63 56%,#ffc22c);box-shadow:0 0 62px rgba(255,208,70,.6)}
  .mf-dive-cloud{position:absolute;width:112px;height:30px;border-radius:999px;background:rgba(255,255,255,.9)}
  .mf-dive-cloud:before,.mf-dive-cloud:after{content:"";position:absolute;border-radius:50%;background:inherit}
  .mf-dive-cloud:before{width:50px;height:50px;left:19px;top:-23px}
  .mf-dive-cloud:after{width:35px;height:35px;right:20px;top:-15px}
  .mf-dive-cloud.one{left:8%;top:27vh}
  .mf-dive-cloud.two{left:56%;top:11vh;transform:scale(.76);opacity:.85}
  .mf-dive-water{position:absolute;left:0;right:0;top:95vh;bottom:0;overflow:hidden;background:linear-gradient(180deg,#5fd0e9 0%,#2aa9cd 20%,#0f87b0 48%,#0a628a 74%,#04496a 100%)}
  .mf-dive-surface{position:absolute;left:0;right:0;top:95vh;height:26px;margin-top:-13px;z-index:4;background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,255,255,.92) 46%,rgba(255,255,255,.32) 66%,rgba(255,255,255,0))}
  .mf-dive-ray{position:absolute;top:-4%;height:64%;transform-origin:top center;filter:blur(16px);background:linear-gradient(180deg,rgba(255,255,255,.26),rgba(255,255,255,0) 86%);animation:mf-ray-breathe 13s ease-in-out infinite}
  .mf-dive-bubble{position:absolute;border:2px solid rgba(232,255,255,.85);border-radius:50%;background:rgba(255,255,255,.1);animation:mf-dive-rise linear infinite}
  @keyframes mf-dive-rise{0%{transform:translate3d(0,0,0);opacity:0}16%{opacity:.85}88%{opacity:.6}100%{transform:translate3d(20px,-72vh,0);opacity:0}}
  .mf-dive-fish{position:absolute;width:168px;height:93px;filter:drop-shadow(0 10px 10px rgba(0,60,86,.22))}
  .mf-dive-fish svg{display:block;width:100%;height:100%}
  .mf-dive-floor{position:absolute;left:0;right:0;bottom:0;height:34vh;--seabed:100%}
  .mf-dive-hud{position:relative;z-index:8;display:flex;flex-direction:column;align-items:center;gap:20px}
  .mf-dive-orb{position:relative;display:grid;place-items:center}
  .mf-dive-ripple{position:absolute;width:190px;height:190px;border:3px solid rgba(255,255,255,.7);border-radius:50%;pointer-events:none}
  /* The dive starts against a pale sky and ends in deep water, so the count
     carries its own contrast rather than relying on the background. */
  .mf-dive .count-number{border-color:rgba(255,255,255,.62);background:rgba(8,68,98,.32);text-shadow:0 3px 14px rgba(3,46,68,.6);box-shadow:inset 0 0 34px rgba(255,255,255,.24),0 0 0 20px rgba(8,68,98,.14)}
  .mf-dive h2{text-shadow:0 2px 12px rgba(3,46,68,.6)}
  .mf-sound-toggle{cursor:pointer;color:#41738c;background:#eef4f7}
  .mf-sound-toggle.is-muted{color:#9aa8b2;background:#f2f3f5}
  .mf-sound-toggle:hover{color:#1d5a78}
  .mf-panel-hint{display:flex;align-items:center;gap:9px;color:#7c8c99;font-size:12.5px;line-height:1.4;padding:3px 4px}
  .mf-catch-card{margin-top:14px;padding:18px 22px 0;border:1px solid #edf0f3;border-radius:22px;background:#fbfdfe;box-shadow:0 6px 18px rgba(20,30,50,.05);overflow:hidden}
  .mf-catch-head{display:flex;align-items:center;gap:9px;color:#6a8695}
  .mf-catch-head svg{flex:0 0 auto;width:19px;height:19px;color:#41b7d4}
  .mf-catch-head span{font-size:11px;font-weight:900;letter-spacing:.12em}
  .mf-catch-head strong{margin-left:auto;color:#173b4e;font-size:27px;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
  .mf-catch-stage{position:relative;height:136px;margin-top:8px}
  /* The fish stand nose-down behind the basket, so the front wall hides their
     heads and only the tail end clears the rim. Rotation does not change the
     layout box, so the negative margin brings the spacing back to the width the
     fish actually occupy once turned. */
  .mf-catch-pile{position:absolute;left:0;right:0;bottom:60px;z-index:1;display:flex;justify-content:center;align-items:flex-end}
  .mf-catch-fish{display:block;flex:0 0 auto;width:70px;height:39px;filter:drop-shadow(0 3px 3px rgba(8,50,70,.2))}
  .mf-catch-fish svg{display:block;width:100%;height:100%}
  .mf-catch-shell{position:absolute;left:50%;bottom:0;z-index:2;width:224px;height:112px;transform:translateX(-50%);filter:drop-shadow(0 6px 8px rgba(8,50,70,.16))}
  .mf-catch-shell svg{display:block;width:100%;height:100%}
  .mf-panel-hint svg{flex:0 0 auto;color:#41b7d4}
  .mf-correct-toast{position:absolute;z-index:30;left:50%;top:47%;transform:translate(-50%,-50%);padding:13px 18px;border-radius:999px;background:#fff;color:#1b9b51;font-weight:900;box-shadow:0 14px 34px rgba(0,0,0,.14)}
  .mf-wrong-overlay{position:absolute;inset:0;z-index:25;background:rgba(255,55,55,.18);display:grid;place-items:center;pointer-events:none}
  .mf-wrong-x{width:108px;height:108px;border-radius:50%;display:grid;place-items:center;color:#fff;background:rgba(224,44,55,.76);box-shadow:0 12px 34px rgba(180,20,30,.25)}
  @media (max-width:1100px){.mf-game-layout{grid-template-columns:minmax(0,1.9fr) minmax(270px,1fr)}.mf-question-card strong{font-size:44px}}
  @media (max-width:820px){.mf-game-layout{grid-template-columns:1fr;min-height:auto}.mf-water{min-height:58vh}.mf-question-panel{padding:20px}.mf-question-card strong{font-size:40px}}
  @media (max-width:560px){.mf-game-layout{padding:10px;gap:10px}.mf-water{min-height:52vh;border-radius:22px}.mf-question-panel{border-radius:22px;padding:16px}.mf-game-head{padding-inline:10px}.mf-game-head .game-stats{gap:5px}.mf-game-head .stat{padding:7px 9px;font-size:12px}.mf-question-card{padding:20px}.mf-question-card strong{font-size:34px}}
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

const createRound = (profile, mode) =>
  createQuestionQueue(createProgress({ ...profile, mode }));

const clampNumber = (value, min, max) => Math.max(min, Math.min(max, value));

/** How long one fishing round lasts. The timer bar reads as a share of this. */
const ROUND_SECONDS = 60;

function Brand({ compact = false }) {
  return (
    <div className={`brand ${compact ? "brand-compact" : ""}`}>
      <img
        className="brand-robot"
        src={juniorAsset("juniorlogo.7rOJ0ift.png")}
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
    <span className="block-card__image"><span className="block-card__fallback"><img src={juniorAsset("rulecardrobo.DbxNuw9p.png")} alt="" /><span className="block-card__fallback-copy"><small>{label}</small><strong>{level}</strong></span></span></span>
    <span className="block-card__title">{grade}</span>
  </button>
}

function CourseMapClone({ copy }) {
  return <section className="course-map-section clone-map" aria-label="Matematika roadmap"><div className="course-map-stage-wrap" style={{ height: 684 }}><div className="course-map-stage is-ready" style={{ width: 1320, height: 684 }}>
    <svg viewBox="0 0 1320 684" width="1320" height="684" className="course-map__road" aria-hidden="true"><defs><linearGradient id="clone-locked" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f5f6"/><stop offset=".68" stopColor="#e5e6e9"/><stop offset="1" stopColor="#dfe1e5"/></linearGradient><linearGradient id="clone-active" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd75b"/><stop offset=".58" stopColor="#ffca45"/><stop offset="1" stopColor="#ffc13a"/></linearGradient></defs><path d={roadmapPath} fill="none" stroke="#bfc2c8" strokeWidth="70" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 8)" opacity=".9"/><path d={roadmapPath} fill="none" stroke="url(#clone-locked)" strokeWidth="58" strokeLinecap="round" strokeLinejoin="round"/><path d={roadmapPath} fill="none" stroke="#ffffff" strokeOpacity=".2" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -4)"/><path d={roadmapPath} fill="none" stroke="#eaa054" strokeWidth="70" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 8)" pathLength="1" strokeDasharray=".238 1"/><path d={roadmapPath} fill="none" stroke="url(#clone-active)" strokeWidth="58" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray=".238 1"/><path d={roadmapPath} fill="none" stroke="#fff3ad" strokeOpacity=".3" strokeWidth="31" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 -4)" pathLength="1" strokeDasharray=".238 1"/><path d={roadmapPath} fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14 19"/></svg>
    <div className="map-decorations is-desktop"><img className="tree" src={juniorAsset("tree.B1miX5eP.webp")} alt="" style={{ left: 104, top: 238 }} /><img className="cube" src={juniorAsset("cube.DFl5ahTZ.webp")} alt="" style={{ left: 1066, top: 25 }} /><img className="cloud" src={juniorAsset("cloud.Dx-3Db4E.webp")} alt="" style={{ left: 91, top: 604 }} /><img className="portal" src={juniorAsset("portal.B-yBHtsr.webp")} alt="" style={{ left: 1100, top: 365 }} /><img className="tree end" src={juniorAsset("tree.B1miX5eP.webp")} alt="" style={{ left: 1188, top: 566 }} /></div>
    <MapCard grade={copy.grade1} level="01" label={copy.level} side="is-left" left={254.34} top={24} />
    <div className="course-node-position" style={{ left: 554, top: 82, width: 103, height: 82 }}><div className="course-node is-completed" style={{ width: 103, height: 82 }}><span className="checkpoint-platform__asset is-completed"><img src={juniorAsset("checkpoint-completed.BpcKiCs4.png")} alt="" /></span></div></div>
    <MapCard grade={copy.grade2} level="02" label={copy.level} side="is-right" left={812.66} top={84} />
    <div className="course-node-position" style={{ left: 733, top: 162, width: 103, height: 82 }}><button type="button" className="course-node is-completed checkpoint-refined" aria-label={copy.checkpoint} style={{ width: 103, height: 82 }}><span className="checkpoint-platform__asset is-completed"><img src={juniorAsset("checkpoint-completed.BpcKiCs4.png")} alt="" /></span><span className="checkpoint-platform__button" aria-hidden="true"><span className="checkpoint-platform__loader is-refreshing">{Array.from({ length: 10 }, (_, index) => <i key={index} style={{ "--loader-index": index }} />)}</span></span></button></div>
    <MapCard grade={copy.grade5} level="03" label={copy.level} side="is-left is-locked" left={353.34} top={328} />
    <div className="course-node-position" style={{ left: 653, top: 406, width: 103, height: 82 }}><div className="course-node is-locked" style={{ width: 103, height: 82 }}><span className="checkpoint-platform__asset is-locked"><img src={juniorAsset("checkpoint-completed.BpcKiCs4.png")} alt="" /></span><svg className="checkpoint-platform__progress" width="103" height="82" viewBox="0 0 100 82"><ellipse className="checkpoint-platform__track" cx="50" cy="36" rx="29" ry="23"/></svg><span className="checkpoint-platform__button is-locked"><LockKeyhole /></span></div></div>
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
            <img src={juniorAsset("points-emblem.png")} alt="" />
            <strong>22 936</strong>
          </div>
          <div
            className="header-balance coins-balance"
            aria-label="22 436 coins"
          >
            <img src={juniorAsset("coins-emblem.png")} alt="" />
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
                src={juniorAsset("73a863f2ad41c7702ef74788571bf68a.png")}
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
            src={juniorAsset("tree.B1miX5eP.webp")}
            alt=""
          />
          <img
            className="map-tree tree-b"
            src={juniorAsset("tree.B1miX5eP.webp")}
            alt=""
          />
          <img className="map-cloud" src={juniorAsset("cloud.Dx-3Db4E.webp")} alt="" />
          <img className="map-gem" src={juniorAsset("cube.DFl5ahTZ.webp")} alt="" />
          <div className="grade-card grade-one is-left">
            <div className="grade-illustration">
              <img src={juniorAsset("rulecardrobo.DbxNuw9p.png")} alt="" />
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
              src={juniorAsset("checkpoint-completed.BpcKiCs4.png")}
              alt="Bajarilgan"
            />
          </div>
          <div className="checkpoint current">
            <Sparkles size={27} />
          </div>
          <div className="grade-card grade-two is-right">
            <div className="grade-illustration">
              <img src={juniorAsset("rulecardrobo.DbxNuw9p.png")} alt="" />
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
              <img src={juniorAsset("rulecardrobo.DbxNuw9p.png")} alt="" />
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
            src={juniorAsset("portal.B-yBHtsr.webp")}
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

// Where the camera sits at each count. The scene is 260vh tall with the water
// starting at 95vh, so the dive carries the player from open sky, through the
// surface, down to the weeds — one plunge per tick.
const DIVE_STOPS = [-10, -52, -100, -160];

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

function Countdown({ done, language, setLanguage }) {
  const copy = translations[language].countdown;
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

        <div className="mf-dive-surface" />
      </motion.div>

      <Brand />
      <LanguageSwitch language={language} setLanguage={setLanguage} />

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

// Muted on purpose: the weeds are a backdrop, so they must never compete with
// the numbers the player has to read.
const WEED_TONES = {
  kelp: { light: "#2d8a72", dark: "#0d5048" },
  moss: { light: "#3b9c7d", dark: "#125e52" },
  algae: { light: "#8a5a4d", dark: "#502e32" },
};

const STONES = [
  { x: 14, w: 86, tint: 0 },
  { x: 33, w: 50, tint: 1 },
  { x: 55, w: 68, tint: 1 },
  { x: 77, w: 44, tint: 0 },
];

// Small warm finds scattered on the sand. They are the only warm colour down
// there, which is what makes the floor worth a second look — and they are kept
// small so they read as detail rather than as things the player could click.
const DECOR_TONES = {
  coral: { fill: "#ff8a5c", line: "#c14f30" },
  pink: { fill: "#ff92b8", line: "#c8527c" },
  cream: { fill: "#ffe7d5", line: "#c2926f" },
  rose: { fill: "#ffc2cf", line: "#c27186" },
};

// Spread along the floor and kept clear of the stones.
const SEA_DECOR = [
  { kind: "shell", x: 6, size: 16, bottom: 42, tilt: -7, tone: "rose" },
  { kind: "star", x: 19, size: 21, bottom: 36, tilt: 17, tone: "pink" },
  { kind: "star", x: 29, size: 24, bottom: 40, tilt: -14, tone: "coral" },
  { kind: "shell", x: 41, size: 17, bottom: 34, tilt: 9, tone: "cream" },
  { kind: "star", x: 51, size: 19, bottom: 46, tilt: 22, tone: "pink" },
  { kind: "shell", x: 62, size: 14, bottom: 36, tilt: -12, tone: "cream" },
  { kind: "shell", x: 72, size: 19, bottom: 43, tilt: 16, tone: "rose" },
  { kind: "star", x: 85, size: 22, bottom: 38, tilt: -8, tone: "coral" },
  { kind: "shell", x: 94, size: 15, bottom: 45, tilt: 5, tone: "cream" },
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
              "--weed-height": `${weed.h}%`,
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
                <stop offset="0" stopColor={stone.tint ? "#9db0ac" : "#87a0a2"} />
                <stop offset="1" stopColor={stone.tint ? "#4e6a6d" : "#3f5a61"} />
              </linearGradient>
            </defs>
            <path
              d={stone.tint
                ? "M2 46 C3 27 17 9 38 9 C60 9 75 25 78 46 Z"
                : "M5 46 C2 30 14 12 34 10 C58 8 74 24 76 46 Z"}
              fill={`url(#stone-${index})`}
            />
            <path d="M16 24 C22 15 30 11 39 11 C33 16 26 21 21 29 Z" fill="rgba(255,255,255,.3)" />
          </svg>
        </span>
      ))}

      <div className="mf-sand">
        <svg viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="mf-sand-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a89a72" />
              <stop offset=".4" stopColor="#7a7659" />
              <stop offset="1" stopColor="#425553" />
            </linearGradient>
            <pattern id="mf-sand-grain" width="19" height="19" patternUnits="userSpaceOnUse">
              <circle cx="4" cy="5" r="1.6" fill="rgba(255,255,255,.26)" />
              <circle cx="13" cy="13" r="1.3" fill="rgba(38,58,52,.2)" />
              <circle cx="15" cy="3" r="1" fill="rgba(255,255,255,.16)" />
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
            stroke="rgba(226,232,196,.42)"
            strokeWidth="4"
          />
        </svg>
      </div>

      {SEA_DECOR.map((item) => (
        <span
          key={`${item.kind}-${item.x}`}
          className="mf-decor"
          style={{ left: `${item.x}%`, bottom: `${item.bottom}%`, width: item.size, transform: `rotate(${item.tilt}deg)` }}
        >
          {item.kind === "star" ? <Starfish tone={item.tone} /> : <Shell tone={item.tone} />}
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
          ariaLabel={copy.bonusCoin}
          badge={`+${coinFish.reward} 🪙`}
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
          badge={`${copy.gold} · +${goldFish.reward} 🪙`}
        />
      )}
    </div>
  );
}

const BOAT_WIDTH = 157;
const BOAT_HEIGHT = 87;
const ROD_TIP_X = 123;
const ROD_TIP_Y = 3;
const LINE_REST = 14;
/** How deep the hull sits in the water, measured from the surface line. */
const HULL_DIP = 10;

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
      {/* The robot's basket is scenery: the catch is counted and shown in the
          panel's basket, so nothing piles up in this one. */}
      <div className="mf-boat-basket">
        <span className="mf-boat-basket-rim" />
        <span className="mf-boat-basket-body" />
      </div>

      <img className="mf-boat-robot" src={juniorAsset("rulecardrobo.DbxNuw9p.png")} alt="" />

      <div className="mf-boat-hull">
        <svg viewBox="0 0 112 40" aria-hidden="true">
          <defs>
            <linearGradient id="mf-boat-paint" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ff8a5c" />
              <stop offset=".55" stopColor="#f4622f" />
              <stop offset="1" stopColor="#d1461c" />
            </linearGradient>
          </defs>
          <path d="M2 7 C2 7 26 3 56 3 C86 3 110 7 110 7 L98 30 C94 36 88 38 82 38 L30 38 C24 38 18 36 14 30 Z" fill="url(#mf-boat-paint)" />
          <path d="M2 7 C2 7 26 3 56 3 C86 3 110 7 110 7 L107 13 C107 13 84 9 56 9 C28 9 5 13 5 13 Z" fill="#fff3ea" opacity=".92" />
          <path d="M18 22 H94" stroke="rgba(255,255,255,.34)" strokeWidth="3" strokeLinecap="round" />
        </svg>
      </div>

      <div className="mf-boat-rod">
        <svg viewBox="0 0 157 87" aria-hidden="true">
          <path d="M62 56 C88 48 110 27 123 3" fill="none" stroke="#8a5a2b" strokeWidth="4" strokeLinecap="round" />
          <path d="M62 56 C88 48 110 27 123 3" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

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
        {copy.basket} · {catches.length}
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
                <stop offset="0" stopColor="#d08a3b" />
                <stop offset="1" stopColor="#8a4a18" />
              </linearGradient>
            </defs>
            <path
              d="M22 26 H138 L129 72 C128 77 124 79 119 79 H41 C36 79 32 77 31 72 Z"
              fill="url(#mf-catch-wood)"
              stroke="#6f3c18"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M37 45 H123 M40 59 H120" stroke="rgba(92,46,10,.34)" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M58 30 L54 76 M80 29 L80 77 M102 30 L106 76" stroke="rgba(92,46,10,.2)" strokeWidth="2.4" strokeLinecap="round" />
            <rect x="10" y="17" width="140" height="17" rx="8.5" fill="#e7a64e" stroke="#6f3c18" strokeWidth="3" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Game({ finish, language, setLanguage, difficulty, profile = DEFAULT_GAME_PROFILE }) {
  const copy = translations[language].game;
  const reduceMotion = useReducedMotion();
  const [round, setRound] = useState(() => createRound(profile, difficulty));
  const [time, setTime] = useState(ROUND_SECONDS);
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
      setCoins((c) => c + coinFish.reward);
      setFeedback({ correct: true, bonus: coinFish.reward, type: "coin" });
      setCoinFish(null);
    }
    if (kind === "gold" && goldFish) {
      play("gold");
      setCoins((c) => c + goldFish.reward);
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
      setCoins((c) => c + reward.coins);
      setCatchState("sailing");
    } else {
      pendingRound.current = { correct, bonus: 0 };
      setTime((t) => Math.max(0, +(t - 3).toFixed(1)));
      setCombo(0);
      setCatchState("sailing-miss");
    }
  };

  return (
    <main className="game-page mf-game-page">
      <header className="game-head mf-game-head">
        <Brand compact />
        <LanguageSwitch language={language} setLanguage={setLanguage} />
        <div className="game-stats">
          <button
            type="button"
            className={`stat mf-sound-toggle ${muted ? "is-muted" : ""}`}
            onClick={toggleMuted}
            aria-label={muted ? copy.soundOn : copy.soundOff}
            aria-pressed={muted}
          >
            {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>
          <div className="stat score-stat"><Star size={17} fill="currentColor" />{score}</div>
          <div className="stat coin-stat"><Coins size={18} />{coins}</div>
          <div className="stat combo-stat"><Flame size={17} fill="currentColor" />{combo}</div>
        </div>
      </header>

      <section className="mf-game-layout">
        <div
          className="game-water mf-water"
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
          </div>

          {/* Everything below the surface lives here, so the ambient water
              effects never bleed up into the sky. */}
          <div className="mf-water-body" aria-hidden="true">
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
          </div>

          <SeaFloor />
          {!reduceMotion && <LightRays />}

          <div className="mf-water-surface" aria-hidden="true" />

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
                <Check size={18} /> {copy.greatCatch} {feedback.bonus > 0 && `+${feedback.bonus} 🪙`}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="mf-question-panel">
          {/* The clock lives with the question rather than among the header
              chips: it is the thing the player is racing, so it gets room. */}
          <div className={`mf-timer ${time < 10 ? "is-critical" : time < 20 ? "is-low" : ""}`}>
            <div className="mf-timer-head">
              <Clock3 />
              <span>{copy.timeLeft}</span>
              <strong>{time.toFixed(1)}{copy.seconds}</strong>
            </div>
            <div className="mf-timer-track">
              <i style={{ width: `${Math.max(0, Math.min(100, (time / ROUND_SECONDS) * 100))}%` }} />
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
            <small>{question.difficulty === "hard" ? copy.pointsHard : copy.pointsNormal}</small>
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

function Results({ result, restart, roadmap, language, setLanguage }) {
  const copy = translations[language].results;
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    play("finish");
  }, []);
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
  const startRound = (selectedDifficulty = difficulty) => {
    // Browsers only let audio start from a real interaction, and this button is
    // the last one before the game needs it.
    unlockAudio();
    setDifficulty(selectedDifficulty);
    setScreen("countdown");
  };
  const finish = useCallback((values) => {
    setResult(values);
    setScreen("results");
  }, []);
  if (screen === "intro")
    return <Instruction onBack={() => setScreen("roadmap")} onStart={startRound} language={language} setLanguage={setLanguage} />;
  if (screen === "countdown")
    return <Countdown done={() => setScreen("game")} language={language} setLanguage={setLanguage} />;
  if (screen === "game") return <Game finish={finish} language={language} setLanguage={setLanguage} difficulty={difficulty} profile={DEFAULT_GAME_PROFILE} />;
  if (screen === "results")
    return (
      <Results
        result={result}
        restart={startRound}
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
