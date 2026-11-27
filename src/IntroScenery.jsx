import React from "react";

/**
 * Painted scenery for the entry modal: the sea floor, the plants and rocks on
 * either side, splashes round the wooden sign and the little "pay attention"
 * sparks. All of it is plain SVG, so it ships inside the single JSX file and
 * scales with the panel it sits in.
 *
 * Gradient ids are document-global, so every one carries the `mf-sc-` prefix.
 */

function Blade({ d, from, to, id }) {
  return (
    <>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
    </>
  );
}

function LeftCluster() {
  return (
    <svg viewBox="0 0 240 210" aria-hidden="true" preserveAspectRatio="xMinYMax meet">
      <Blade id="mf-sc-l1" from="#1c8f4a" to="#5fd36b" d="M92 210 C70 170 96 140 84 104 C78 82 88 62 100 46 C102 78 118 98 116 130 C114 160 126 186 120 210 Z" />
      <Blade id="mf-sc-l2" from="#17803f" to="#49c25c" d="M118 210 C104 176 130 154 122 122 C118 104 126 90 138 80 C136 110 150 128 146 160 C144 182 150 198 144 210 Z" />
      <defs>
        <linearGradient id="mf-sc-lrock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d74ee" />
          <stop offset="1" stopColor="#4a36a6" />
        </linearGradient>
      </defs>
      <path d="M0 210 C2 172 34 146 84 148 C134 150 170 172 184 210 Z" fill="url(#mf-sc-lrock)" />
      <path d="M26 176 C36 160 56 152 78 152 C62 160 46 170 38 186 Z" fill="rgba(255,255,255,.28)" />
      {/* the starfish sits on the rock */}
      <g transform="translate(34 124) rotate(-12)">
        <path d="M20 2 L24.7 13.5 L37.1 14.4 L27.6 22.5 L30.6 34.6 L20 28 L9.4 34.6 L12.4 22.5 L2.9 14.4 L15.3 13.5 Z" fill="#ff8fb7" stroke="#ff8fb7" strokeWidth="6" strokeLinejoin="round" />
        <path d="M20 2 L24.7 13.5 L37.1 14.4 L27.6 22.5 L30.6 34.6 L20 28 L9.4 34.6 L12.4 22.5 L2.9 14.4 L15.3 13.5 Z" fill="none" stroke="#e0578a" strokeWidth="2" strokeLinejoin="round" strokeOpacity=".55" />
        <circle cx="20" cy="18" r="1.8" fill="#e0578a" opacity=".5" />
        <circle cx="15" cy="13" r="1.3" fill="#e0578a" opacity=".4" />
        <circle cx="25" cy="14" r="1.3" fill="#e0578a" opacity=".4" />
      </g>
    </svg>
  );
}

function RightCluster() {
  return (
    <svg viewBox="0 0 270 220" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
      <Blade id="mf-sc-r1" from="#18843f" to="#58cc66" d="M226 220 C206 184 232 156 220 120 C214 98 224 76 238 58 C238 90 254 110 252 142 C250 172 262 198 256 220 Z" />
      <Blade id="mf-sc-r2" from="#1c8f4a" to="#6bda75" d="M196 220 C184 192 204 170 198 144 C194 128 202 114 212 106 C210 132 222 148 218 176 C216 196 220 208 216 220 Z" />
      {/* coral */}
      <g fill="none" stroke="#9a52ea" strokeWidth="15" strokeLinecap="round">
        <path d="M96 214 C96 176 90 158 76 136" />
        <path d="M96 196 C100 164 112 150 126 134" />
        <path d="M96 214 C98 188 104 170 104 140 C104 118 100 104 100 88" />
        <path d="M118 214 C120 194 132 178 148 168" />
      </g>
      <g fill="none" stroke="#c88cff" strokeWidth="5" strokeLinecap="round" opacity=".7">
        <path d="M92 208 C92 180 86 164 75 144" />
        <path d="M101 200 C102 170 100 150 98 96" />
      </g>
      <defs>
        <linearGradient id="mf-sc-rrock" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d74ee" />
          <stop offset="1" stopColor="#4a36a6" />
        </linearGradient>
      </defs>
      <path d="M92 220 C98 196 130 182 168 184 C214 186 250 198 270 220 Z" fill="url(#mf-sc-rrock)" />
      <path d="M150 192 C170 186 196 188 214 196 C190 194 168 196 150 204 Z" fill="rgba(255,255,255,.26)" />
    </svg>
  );
}

function Sand() {
  return (
    <svg viewBox="0 0 1200 140" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="mf-sc-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6e3b0" />
          <stop offset=".5" stopColor="#e9cc92" />
          <stop offset="1" stopColor="#cfae6c" />
        </linearGradient>
      </defs>
      <path
        d="M0 52 C120 22 230 62 360 40 C480 20 590 58 720 36 C850 14 960 56 1080 34 C1140 24 1176 30 1200 26 L1200 140 L0 140 Z"
        fill="url(#mf-sc-sand)"
      />
      <path
        d="M0 52 C120 22 230 62 360 40 C480 20 590 58 720 36 C850 14 960 56 1080 34 C1140 24 1176 30 1200 26"
        fill="none"
        stroke="rgba(255,250,226,.75)"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M180 98 C260 86 330 104 420 94 M640 108 C730 94 800 112 900 100" fill="none" stroke="rgba(150,112,48,.22)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** Sea floor along the bottom edge of the panel. */
export function Scenery() {
  return (
    <div className="mf-scenery" aria-hidden="true">
      <div className="mf-sc-sand"><Sand /></div>
      <div className="mf-sc-left"><LeftCluster /></div>
      <div className="mf-sc-right"><RightCluster /></div>
    </div>
  );
}

/** A water droplet; positioned and sized from CSS. */
export function Drop({ className }) {
  return (
    <svg className={`mf-drop ${className}`} viewBox="0 0 24 32" aria-hidden="true">
      <path d="M12 1 C12 1 2 14 2 21 A10 10 0 0 0 22 21 C22 14 12 1 12 1 Z" fill="#5cc0ff" stroke="#bfe8ff" strokeWidth="1.6" />
      <ellipse cx="8.4" cy="20" rx="2.2" ry="4" fill="#fff" opacity=".7" transform="rotate(14 8.4 20)" />
    </svg>
  );
}

/** Three yellow strokes fanning out: "look here". */
export function Sparks({ className = "" }) {
  return (
    <svg className={`mf-sparks ${className}`} viewBox="0 0 56 44" aria-hidden="true">
      <g fill="none" stroke="#ffd23f" strokeWidth="7" strokeLinecap="round">
        <path d="M6 32 L13 20" />
        <path d="M22 22 L26 8" />
        <path d="M37 24 L48 15" />
      </g>
    </svg>
  );
}

/** The brand on a wooden sign. Intro, countdown and the play header all use it. */
export function Sign() {
  return (
    <div className="mf-sign-wrap">
      <Drop className="d1" />
      <Drop className="d2" />
      <Drop className="d3" />
      <Drop className="d4" />
      <Drop className="d5" />
      <Drop className="d6" />
      <div className="mf-sign">
        <b className="mf-sign-text">
          <span>Math</span>
          <span className="is-gold">Fishing</span>
        </b>
      </div>
    </div>
  );
}

function Palm({ x, y, scale = 1, tilt = 0, id }) {
  const leaf = (angle, length) => (
    <path
      key={angle}
      d={`M0 0 C${length * 0.3} ${-length * 0.34} ${length * 0.72} ${-length * 0.3} ${length} ${length * 0.12} C${length * 0.7} ${-length * 0.08} ${length * 0.3} ${-length * 0.06} 0 0 Z`}
      transform={`rotate(${angle})`}
      fill={`url(#${id})`}
    />
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${scale}) rotate(${tilt})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1f9a4a" />
          <stop offset="1" stopColor="#58cf5f" />
        </linearGradient>
      </defs>
      <path d="M0 0 C-5 -22 -2 -44 6 -64" fill="none" stroke="#9a6a34" strokeWidth="7" strokeLinecap="round" />
      <path d="M0 0 C-5 -22 -2 -44 6 -64" fill="none" stroke="#c89658" strokeWidth="2.4" strokeLinecap="round" opacity=".7" />
      <g transform="translate(6 -64)">
        {leaf(-168, 40)}
        {leaf(-128, 44)}
        {leaf(-84, 38)}
        {leaf(-40, 44)}
        {leaf(-6, 40)}
        <circle cx="0" cy="3" r="4.5" fill="#7a4a22" />
      </g>
    </g>
  );
}

/** A small island on the horizon: sand, rocks and palms. */
export function Island({ flip = false, small = false, id = "mf-isl" }) {
  return (
    <svg
      className={`mf-island ${small ? "is-small" : ""}`}
      viewBox="0 0 300 150"
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      <defs>
        <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f4e2ad" />
          <stop offset="1" stopColor="#d6b873" />
        </linearGradient>
        <linearGradient id={`${id}-rock`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8d7ae6" />
          <stop offset="1" stopColor="#4c3fa6" />
        </linearGradient>
      </defs>
      <path d="M0 150 C6 118 40 96 92 94 C140 92 176 108 214 106 C250 104 280 120 300 150 Z" fill={`url(#${id}-sand)`} />
      <path d="M0 150 C10 130 30 120 56 118 C42 126 34 138 34 150 Z" fill="#5a4fb8" opacity=".5" />
      <path d="M160 150 C168 128 196 116 224 120 C250 124 266 136 270 150 Z" fill={`url(#${id}-rock)`} />
      <path d="M176 134 C188 124 206 120 220 122 C204 128 190 136 184 148 Z" fill="rgba(255,255,255,.28)" />
      <path d="M20 150 C26 126 50 112 80 114 C104 116 120 130 124 150 Z" fill={`url(#${id}-rock)`} />
      <path d="M36 132 C46 122 62 116 78 116 C64 124 52 134 46 146 Z" fill="rgba(255,255,255,.26)" />
      <Palm x={104} y={100} scale={1} tilt={-4} id={`${id}-p1`} />
      <Palm x={148} y={104} scale={0.72} tilt={8} id={`${id}-p2`} />
      <ellipse cx="68" cy="102" rx="16" ry="8" fill="#2f9a52" />
      <ellipse cx="80" cy="99" rx="12" ry="7" fill="#46b862" />
    </svg>
  );
}

/**
 * Two layers of water rolling along the surface line: a soft body behind and a
 * bright foam crest in front. The strip is twice as wide as the tank and slides
 * by exactly one half, so the loop never shows a seam.
 */
const wavePath = (y, amp, period, periods, closeTo) => {
  const half = period / 2;
  let d = `M0 ${y} Q${period / 4} ${y - amp * 2} ${half} ${y}`;
  for (let i = 2; i <= periods * 2; i += 1) d += ` T${half * i} ${y}`;
  if (closeTo != null) d += ` L${half * periods * 2} ${closeTo} L0 ${closeTo} Z`;
  return d;
};

export function WaveSurface({ className = "" }) {
  const W = 2400;
  return (
    <div className={`mf-wave ${className}`} aria-hidden="true">
      <svg className="mf-wave-back" viewBox={`0 0 ${W} 60`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="mf-wv-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9ceaff" stopOpacity=".95" />
            <stop offset="1" stopColor="#3fc8ee" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={wavePath(26, 9, 400, 6, 60)} fill="url(#mf-wv-back)" />
      </svg>
      <svg className="mf-wave-front" viewBox={`0 0 ${W} 60`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="mf-wv-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={wavePath(30, 7, 300, 8, 60)} fill="url(#mf-wv-front)" />
        <path d={wavePath(30, 7, 300, 8)} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** The timer's hourglass: gold frame, glass and a heap of sand. */
export function Hourglass() {
  return (
    <svg viewBox="0 0 48 60" aria-hidden="true">
      <defs>
        <linearGradient id="mf-hg-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd45e" />
          <stop offset="1" stopColor="#e69a14" />
        </linearGradient>
        <linearGradient id="mf-hg-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e6f4ff" />
          <stop offset="1" stopColor="#a9d2f5" />
        </linearGradient>
      </defs>
      <path d="M10 8 H38 C38 22 30 26 27 30 C30 34 38 38 38 52 H10 C10 38 18 34 21 30 C18 26 10 22 10 8 Z" fill="url(#mf-hg-glass)" stroke="#6aa6dd" strokeWidth="2" strokeLinejoin="round" />
      <path d="M15 12 H33 C32 19 28 22 24 25 C20 22 16 19 15 12 Z" fill="#ffb12e" />
      <path d="M24 29 L24 38" stroke="#ffb12e" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 50 C16 42 20 40 24 38 C28 40 32 42 34 50 Z" fill="#ffb12e" />
      <rect x="6" y="3" width="36" height="7" rx="3.5" fill="url(#mf-hg-gold)" stroke="#b9770a" strokeWidth="1.6" />
      <rect x="6" y="50" width="36" height="7" rx="3.5" fill="url(#mf-hg-gold)" stroke="#b9770a" strokeWidth="1.6" />
    </svg>
  );
}

/** The trophy for the result screen: a gold cup on a purple plinth. */
export function Trophy() {
  return (
    <svg viewBox="0 0 120 132" aria-hidden="true">
      <defs>
        <linearGradient id="mf-tr-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe488" />
          <stop offset=".5" stopColor="#ffbf24" />
          <stop offset="1" stopColor="#e08a08" />
        </linearGradient>
        <linearGradient id="mf-tr-base" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a55d6" />
          <stop offset="1" stopColor="#4d2a96" />
        </linearGradient>
      </defs>
      <path d="M27 26 C6 24 4 50 30 58" fill="none" stroke="#c97a05" strokeWidth="9" strokeLinecap="round" />
      <path d="M93 26 C114 24 116 50 90 58" fill="none" stroke="#c97a05" strokeWidth="9" strokeLinecap="round" />
      <path d="M27 26 C8 25 7 48 30 56" fill="none" stroke="url(#mf-tr-gold)" strokeWidth="5" strokeLinecap="round" />
      <path d="M93 26 C112 25 113 48 90 56" fill="none" stroke="url(#mf-tr-gold)" strokeWidth="5" strokeLinecap="round" />
      <rect x="52" y="88" width="16" height="20" fill="url(#mf-tr-gold)" stroke="#c97a05" strokeWidth="2" />
      <path d="M24 10 H96 C96 52 82 80 60 92 C38 80 24 52 24 10 Z" fill="url(#mf-tr-gold)" stroke="#c97a05" strokeWidth="3" strokeLinejoin="round" />
      <path d="M34 16 C36 46 44 66 56 78 C44 64 38 44 38 16 Z" fill="#fff" opacity=".5" />
      <path d="M60 24 L66 37 L80 38.5 L69.5 48 L72.5 62 L60 55 L47.5 62 L50.5 48 L40 38.5 L54 37 Z" fill="#fff0a0" stroke="#d98a00" strokeWidth="2.4" strokeLinejoin="round" />
      <rect x="34" y="106" width="52" height="10" rx="3" fill="url(#mf-tr-gold)" stroke="#c97a05" strokeWidth="2" />
      <rect x="28" y="114" width="64" height="16" rx="5" fill="url(#mf-tr-base)" stroke="#3d2080" strokeWidth="2" />
      <rect x="46" y="119" width="28" height="6" rx="2" fill="#ffd45e" />
    </svg>
  );
}

/** A treasure chest, open and full of stars. */
export function Chest() {
  return (
    <svg viewBox="0 0 120 92" aria-hidden="true">
      <defs>
        <linearGradient id="mf-ch-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9843a" />
          <stop offset="1" stopColor="#8f4f1c" />
        </linearGradient>
      </defs>
      <path d="M14 46 L24 8 H96 L106 46 Z" fill="#7a3f14" stroke="#5a2c0c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M24 8 H96" stroke="#ffcf4a" strokeWidth="5" strokeLinecap="round" />
      <path d="M16 50 C28 22 48 18 60 20 C74 18 94 26 104 50 Z" fill="#ffd34d" />
      {[[40, 34], [62, 26], [84, 36]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y - 2} L${x + 4.5} ${y + 2.5} L${x + 6} ${y + 9} L${x} ${y + 5.5} L${x - 6} ${y + 9} L${x - 4.5} ${y + 2.5} L${x - 9} ${y - 2} L${x - 3} ${y - 3} Z`} fill="#fff1a0" stroke="#d98a00" strokeWidth="1.6" strokeLinejoin="round" />
      ))}
      <rect x="8" y="46" width="104" height="42" rx="7" fill="url(#mf-ch-wood)" stroke="#5a2c0c" strokeWidth="3" />
      <rect x="8" y="46" width="104" height="9" rx="4" fill="#ffcf4a" stroke="#b9770a" strokeWidth="2" />
      <rect x="22" y="46" width="9" height="42" fill="#ffcf4a" opacity=".9" />
      <rect x="89" y="46" width="9" height="42" fill="#ffcf4a" opacity=".9" />
      <rect x="51" y="54" width="18" height="20" rx="4" fill="#ffd34d" stroke="#b9770a" strokeWidth="2" />
      <circle cx="60" cy="62" r="3" fill="#5a2c0c" />
      <rect x="58.6" y="62" width="2.8" height="8" rx="1" fill="#5a2c0c" />
    </svg>
  );
}
