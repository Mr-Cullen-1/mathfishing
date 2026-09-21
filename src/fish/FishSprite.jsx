import React from "react";
import { FishArtwork } from "./FishArtwork";
import { fishVariant, isSpecialVariant } from "./fishVariants";
import { FISH_VIEWBOX, fishShape } from "./fishShapes";

/**
 * A fish the player can click, with its number painted straight onto the body.
 *
 * The number is deliberately bare text, not a chip: its colour comes from the
 * variant (dark on the light bodies, white on the deep ones) and it carries only
 * a hairline shadow. Anything with a background of its own would read as a UI
 * label sitting on a fish instead of as the fish's own marking.
 *
 * The number's position and size are expressed as percentages of the sprite, so
 * they hold when the aquarium scales the fish down on a small screen, and the
 * simulation counter-rotates the element so it stays upright as the fish turns.
 */
export function FishSprite({
  fishId,
  variant = "orange",
  shape = "round",
  number,
  setNode,
  onClick,
  disabled = false,
  badge,
  ariaLabel,
}) {
  const colors = fishVariant(variant);
  const [anchorX, anchorY] = fishShape(shape).numberAnchor;

  return (
    <button
      type="button"
      ref={(node) => setNode(fishId, node)}
      className={`mf-fish mf-fish--${variant} ${onClick ? "mf-fish--interactive" : ""}`}
      style={{
        "--fish-number": colors.number,
        "--fish-number-shadow": colors.numberShadow,
        "--fish-number-x": `${(anchorX / FISH_VIEWBOX.width) * 100}%`,
        "--fish-number-y": `${(anchorY / FISH_VIEWBOX.height) * 100}%`,
      }}
      onClick={onClick}
      disabled={disabled || !onClick}
      aria-label={ariaLabel}
      tabIndex={onClick && !disabled ? 0 : -1}
    >
      <FishArtwork variant={variant} shape={shape} idPrefix={fishId} />

      {isSpecialVariant(variant) && <span className="mf-fish-shine">✦</span>}
      {number != null && <span className="mf-fish-label">{number}</span>}
      {badge != null && <span className="mf-fish-badge">{badge}</span>}
    </button>
  );
}
