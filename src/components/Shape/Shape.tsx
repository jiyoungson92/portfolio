"use client";

import { useEffect, useRef, useState, type MouseEvent, type SVGAttributes } from "react";
import { cx } from "../cx";
import { SHAPE_COLORS, type ShapeColor } from "./colors";
import { SHAPES, type ShapeName } from "./shapes";
import { PLAYFUL_CLASS, SHAPE_TEXT_CLASS } from "./styles";

export type ShapeProps = Omit<SVGAttributes<SVGSVGElement>, "color" | "children"> & {
  /** Which shape to draw. */
  name: ShapeName;
  /** Fill color; only color.shape.* tokens. Default: "color.shape.1". */
  color?: ShapeColor;
  /** Size in px of the square the shape fits into (aspect ratio is kept). Default: 24. */
  size?: number;
  /**
   * Small surprises, mouse and touch only (no information or function): a paper-like wiggle on hover;
   * a click spins the sun once and cycles a pebble through the shape colors.
   * Movement is off under prefers-reduced-motion; color changes stay. Default: false.
   */
  playful?: boolean;
};

/**
 * A decorative cut-paper shape from the shape language (`docs/shapes.md`): leaf, lake, pebble, sun,
 * moon, drop, ribbon and fragment-1 to fragment-4. Flat color only, from the color.shape.* tokens.
 * Always hidden from assistive technology.
 *
 * **Use when** adding visual rhythm or emphasis next to content: list markers (leaf), a hero
 * background form (lake), section dividers (ribbon). Use at most 2–3 shapes per composition.
 *
 * **Don't use when** the shape would carry meaning on its own (status, labels, icons in buttons).
 * Shapes are decorative; put the meaning in text. If a click must do something, use a `Button`.
 *
 * @import import { Shape } from "@/components/Shape";
 */
export function Shape({ name, color = "color.shape.1", size = 24, playful = false, className, style, onClick, onAnimationEnd, ...rest }: ShapeProps) {
  const shape = SHAPES[name];
  const [clicks, setClicks] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  // End the spin when the animation ends, or after its own duration if the browser skips the event
  // (e.g. a background tab). Durations come from the token via computed style, not from code.
  useEffect(() => {
    if (!spinning || !svgRef.current) return;
    const ms = parseFloat(getComputedStyle(svgRef.current).animationDuration) * 1000;
    const timer = setTimeout(() => setSpinning(false), (Number.isFinite(ms) ? ms : 0) + 100);
    return () => clearTimeout(timer);
  }, [spinning]);

  // Mouse/touch-only delight (docs/accessibility.md): decorative, so no button, no focus stop.
  const clickable = playful && (name === "sun" || name === "pebble");
  const shownColor = name === "pebble" && playful ? SHAPE_COLORS[(SHAPE_COLORS.indexOf(color) + clicks) % SHAPE_COLORS.length] : color;

  function handleClick(event: MouseEvent<SVGSVGElement>) {
    // No movement under prefers-reduced-motion (docs/accessibility.md); the color change below stays.
    if (name === "sun" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setSpinning(true);
    if (name === "pebble") setClicks((n) => n + 1);
    onClick?.(event);
  }

  return (
    <svg
      viewBox={shape.viewBox}
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      ref={svgRef}
      data-shape={name}
      className={cx(
        "inline-block flex-none",
        SHAPE_TEXT_CLASS[shownColor],
        // The spin wins over the hover wiggle while it runs.
        playful && (spinning ? "transform-fill origin-center motion-safe:animate-shape-spin" : PLAYFUL_CLASS),
        clickable && "cursor-pointer transition-colors duration-(--shape-wiggle-duration) ease-shape-wiggle-easing",
        className,
      )}
      style={style}
      onClick={clickable ? handleClick : onClick}
      onAnimationEnd={(event) => {
        if (event.animationName.includes("spin")) setSpinning(false);
        onAnimationEnd?.(event);
      }}
      {...rest}
    >
      {shape.d.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
