import type { CSSProperties, SVGAttributes } from "react";
import { cx } from "../cx";
import { shapeColorVar, type PatternColor } from "../Shape/colors";
import { SHAPES } from "../Shape/shapes";
import shapeStyles from "../Shape/Shape.module.css";
import { PATTERN_VIEWBOX, pebbleCheck, ribbonStripes } from "./generate";
import styles from "./Pattern.module.css";

export type PatternMotif = "ribbon" | "pebble";

export type PatternProps = Omit<SVGAttributes<SVGSVGElement>, "color" | "children"> & {
  /** The one motif: ribbon (wavy stripes) or pebble (loose check). Never mixed. */
  motif: PatternMotif;
  /** Motif color. Default: "color.shape.1". */
  foreground?: PatternColor;
  /** Background color. Default: "color.background.page" (paper). */
  background?: PatternColor;
  /** Same seed → same pattern on every render. Default: 1. */
  seed?: number;
  /** Small surprise: each pebble wiggles on hover. Off under prefers-reduced-motion. Default: false. */
  playful?: boolean;
};

/**
 * A decorative, seeded surface pattern from the shape language (`docs/shapes.md`): wavy ribbon
 * stripes or a loose pebble check. One motif per pattern, colors from tokens, the same shape on
 * every render for the same `seed`. It fills its container and is hidden from assistive technology.
 *
 * **Use when** a surface needs texture: a section background, a card media placeholder, a band
 * between sections. Variants: shape color on paper, paper on a shape color, or tone-on-tone.
 *
 * **Don't use when** text sits directly on it (it hurts legibility), or you need more than one motif.
 * Use a plain token background instead.
 *
 * @import import { Pattern } from "@/components/Pattern";
 */
export function Pattern({
  motif,
  foreground = "color.shape.1",
  background = "color.background.page",
  seed = 1,
  playful = false,
  className,
  style,
  ...rest
}: PatternProps) {
  const { width, height } = PATTERN_VIEWBOX;
  const pebbleHalf = Number(SHAPES.pebble.viewBox.split(" ")[2]) / 2; // center each pebble on its point
  const vars = { "--pattern-fg": shapeColorVar(foreground), "--pattern-bg": shapeColorVar(background) } as CSSProperties;
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      className={cx(styles.pattern, className)}
      style={{ ...vars, ...style }}
      {...rest}
    >
      <rect className={styles.background} width={width} height={height} />
      <g className={styles.motif}>
        {motif === "ribbon"
          ? ribbonStripes(seed).map((d, i) => <path key={i} d={d} />)
          : pebbleCheck(seed).map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rotate}) scale(${p.scale})`}>
                <g transform={`translate(${-pebbleHalf} ${-pebbleHalf})`}>
                  {SHAPES.pebble.d.map((d, j) => (
                    <path key={j} d={d} className={cx(playful && shapeStyles.playful)} />
                  ))}
                </g>
              </g>
            ))}
      </g>
    </svg>
  );
}
