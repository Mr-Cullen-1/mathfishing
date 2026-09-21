import React from "react";
import { fishVariant, isSpecialVariant } from "./fishVariants";
import { FISH_VIEWBOX, fishShape } from "./fishShapes";

/**
 * One fish drawing — the project's original artwork: a smooth body under a
 * head-to-tail gradient, an angular two-part tail that the simulation wags, a
 * belly fin and a plain eye.
 *
 * It takes nothing but a colour variant and a silhouette, so the same component
 * serves the aquarium, the hook and the basket.
 *
 * `idPrefix` only has to be unique per instance — SVG gradient ids are
 * document-global, so two fish sharing one would quietly share a fill.
 */
export function FishArtwork({ variant = "blue", shape = "classic", idPrefix = "fish" }) {
  const c = fishVariant(variant);
  const s = fishShape(shape);
  const gradientId = `fish-${idPrefix}`;
  const [ex, ey] = s.eye;

  return (
    <svg viewBox={`0 0 ${FISH_VIEWBOX.width} ${FISH_VIEWBOX.height}`} role="img" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset=".48" stopColor={c.body} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
      </defs>

      <g className="aquarium-fish-body">
        <path d={s.body} fill={`url(#${gradientId})`} />
        <path className="aquarium-tail-base" d={s.tailBase} fill={c.dark} />
        <path className="aquarium-tail-tip" d={s.tailTip} fill={c.dark} opacity=".92" />
        <path d={s.sheen} fill="rgba(255,255,255,.25)" />
        <g className="aquarium-fish-eye">
          <circle cx={ex} cy={ey} r="6.5" fill="#fff" />
          <circle className="aquarium-eye-pupil" cx={ex + 2} cy={ey} r="3.5" fill="#17283b" />
        </g>
        <path d={s.belly} fill="none" stroke="rgba(255,255,255,.42)" strokeWidth="3" strokeLinecap="round" />
        <path className="aquarium-fish-fin" d={s.fin} fill={c.dark} opacity=".85" />
      </g>

      {isSpecialVariant(variant) && (
        <g className="aquarium-fish-sparks" fill="#fff4a6">
          <path d="M150 14 l2.4 4.8 4.8 2.4 -4.8 2.4 -2.4 4.8 -2.4 -4.8 -4.8 -2.4 4.8 -2.4 Z" />
        </g>
      )}
    </svg>
  );
}
