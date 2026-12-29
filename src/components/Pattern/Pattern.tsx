import type { SVGAttributes } from "react";
import { cx } from "../cx";
import type { PatternColor } from "../Shape/colors";
import { SHAPES } from "../Shape/shapes";
import { PATTERN_FILL_CLASS, PLAYFUL_CLASS } from "../Shape/styles";
import { PATTERN_VIEWBOX, RIBBON_LINE_VIEWBOX, pebbleCheck, ribbonLine, ribbonStripes } from "./generate";

export type PatternMotif = "ribbon" | "pebble" | "ribbon-line";

/** What a pattern sits on: a pattern color, or "none" (no background; the motif sits on whatever is behind it). */
export type PatternBackground = PatternColor | "none";

export type PatternProps = Omit<SVGAttributes<SVGSVGElement>, "color" | "children"> & {
  /** The one motif: ribbon (wavy stripes), pebble (loose check) or ribbon-line (one wavy stripe, for a thin band). Never mixed. */
  motif: PatternMotif;
  /** Motif color. Default: "color.shape.1". */
  foreground?: PatternColor;
  /**
   * Background color, or "none" for no background: only the motif is drawn and whatever is behind the pattern shows
   * through, e.g. a ribbon line under a headline word that sits over the hero shapes. Default: "color.background.page" (paper).
   */
  background?: PatternBackground;
  /** Same seed → same pattern on every render. Default: 1. */
  seed?: number;
  /** Small surprise: each pebble wiggles on hover. Off under prefers-reduced-motion. Default: false. */
  playful?: boolean;
};

/**
 * A decorative, seeded surface pattern from the shape language (`docs/shapes.md`): wavy ribbon
 * stripes or a loose pebble check. One motif per pattern, colors from tokens, the same shape on
 * every render for the same `seed`. It fills its container and is hidden from assistive technology.
 * `ribbon-line` is one continuous wavy stripe for a thin band of a fixed height: a wider container shows more of the
 * wave (it is cropped from a long strip, never stretched), e.g. the end of a case story.
 *
 * **Use when** a surface needs texture: a section background, a card media placeholder, a band
 * between sections. Variants: shape color on paper, paper on a shape color, or tone-on-tone.
 * `background="none"` draws only the motif, for a ribbon line that sits over another surface (e.g. under a hero word).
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
  const line = motif === "ribbon-line";
  const { width, height } = line ? RIBBON_LINE_VIEWBOX : PATTERN_VIEWBOX;
  const pebbleHalf = Number(SHAPES.pebble.viewBox.split(" ")[2]) / 2; // center each pebble on its point
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio={line ? "xMinYMid slice" : "xMidYMid slice"}
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      className={cx("block w-full h-full", className)}
      style={style}
      {...rest}
    >
      {background === "none" ? null : <rect className={PATTERN_FILL_CLASS[background]} width={width} height={height} />}
      <g className={PATTERN_FILL_CLASS[foreground]}>
        {line ? (
          <path d={ribbonLine(seed)} />
        ) : motif === "ribbon"
          ? ribbonStripes(seed).map((d, i) => <path key={i} d={d} />)
          : pebbleCheck(seed).map((p, i) => (
              <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rotate}) scale(${p.scale})`}>
                <g transform={`translate(${-pebbleHalf} ${-pebbleHalf})`}>
                  {SHAPES.pebble.d.map((d, j) => (
                    <path key={j} d={d} className={cx(playful && PLAYFUL_CLASS)} />
                  ))}
                </g>
              </g>
            ))}
      </g>
    </svg>
  );
}
