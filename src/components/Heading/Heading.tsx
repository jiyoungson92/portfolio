import type { ComponentPropsWithRef } from "react";
import { cx } from "../cx";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize =
  | "display-lg"
  | "display-md"
  | "display-sm"
  | "title-lg"
  | "title-md"
  | "title-sm"
  | "hero"
  | "section";

export type HeadingProps = ComponentPropsWithRef<"h1"> & {
  /** Heading level in the document outline. Renders <h1>–<h6>. Required. */
  level: HeadingLevel;
  /**
   * Visual size. Default: based on level (1 → display-lg … 6 → title-sm).
   * Fluid sizes grow with the viewport: "hero" (display font, 40 → 80px) for the one-sentence hero,
   * "section" (heading font, 30 → 48px) for page section headings.
   */
  size?: HeadingSize;
};

const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: "display-lg",
  2: "display-md",
  3: "display-sm",
  4: "title-lg",
  5: "title-md",
  6: "title-sm",
};

// Tailwind classes from tokens/component/heading.json (docs/tokens.md → Tailwind).
const SIZE: Record<HeadingSize, string> = {
  "display-lg":
    "font-heading-font-family-display-lg font-heading-font-weight-display-lg tracking-heading-letter-spacing-display-lg text-heading-size-display-lg leading-heading-line-height-display",
  "display-md":
    "font-heading-font-family-display-md font-heading-font-weight-display-md tracking-heading-letter-spacing-display-md text-heading-size-display-md leading-heading-line-height-display",
  "display-sm":
    "font-heading-font-family-display-sm font-heading-font-weight-display-sm tracking-heading-letter-spacing-display-sm text-heading-size-display-sm leading-heading-line-height-display",
  "title-lg":
    "font-heading-font-family-title-lg font-heading-font-weight-title-lg tracking-heading-letter-spacing-title-lg text-heading-size-title-lg leading-heading-line-height-title",
  "title-md":
    "font-heading-font-family-title-md font-heading-font-weight-title-md tracking-heading-letter-spacing-title-md text-heading-size-title-md leading-heading-line-height-title",
  "title-sm":
    "font-heading-font-family-title-sm font-heading-font-weight-title-sm tracking-heading-letter-spacing-title-sm text-heading-size-title-sm leading-heading-line-height-title",
  hero: "font-heading-font-family-hero font-heading-font-weight-hero tracking-heading-letter-spacing-hero text-heading-size-hero leading-heading-line-height-display",
  section:
    "font-heading-font-family-section font-heading-font-weight-section tracking-heading-letter-spacing-section text-heading-size-section leading-heading-line-height-display",
};

/**
 * A section heading (`<h1>`–`<h6>`). `level` sets the document structure and `size` sets how big it looks.
 * They are separate on purpose.
 *
 * **Use when** a title starts a page or section. Pick `level` from the outline
 * (one `h1` per page, no skipped levels), then set `size` only if the look must differ.
 * Use `size="hero"` for the hero sentence and `size="section"` for page section headings: both are
 * fluid and scale smoothly with the screen width.
 *
 * **Don't use when** you only want big or bold text that doesn't start a section.
 * Use `Text` instead, so screen-reader heading navigation stays meaningful.
 *
 * @import import { Heading } from "@/components/Heading";
 */
export function Heading({ level, size, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cx("m-[0] text-heading-color", SIZE[size ?? DEFAULT_SIZE[level]], className)} {...rest} />;
}
