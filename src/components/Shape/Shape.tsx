import type { SVGAttributes } from "react";
import { cx } from "../cx";
import { shapeColorVar, type ShapeColor } from "./colors";
import { SHAPES, type ShapeName } from "./shapes";
import styles from "./Shape.module.css";

export type ShapeProps = Omit<SVGAttributes<SVGSVGElement>, "color" | "children"> & {
  /** Which shape to draw. */
  name: ShapeName;
  /** Fill color; only color.shape.* tokens. Default: "color.shape.1". */
  color?: ShapeColor;
  /** Size in px of the square the shape fits into (aspect ratio is kept). Default: 24. */
  size?: number;
  /** Small surprise: a paper-like wiggle on hover. Off under prefers-reduced-motion. Default: false. */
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
 * Shapes are decorative; put the meaning in text.
 *
 * @import import { Shape } from "@/components/Shape";
 */
export function Shape({ name, color = "color.shape.1", size = 24, playful = false, className, style, ...rest }: ShapeProps) {
  const shape = SHAPES[name];
  return (
    <svg
      viewBox={shape.viewBox}
      width={size}
      height={size}
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cx(styles.shape, playful && styles.playful, className)}
      style={{ color: shapeColorVar(color), ...style }}
      {...rest}
    >
      {shape.d.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </svg>
  );
}
