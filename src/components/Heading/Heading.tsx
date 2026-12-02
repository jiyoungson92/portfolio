import type { ComponentPropsWithRef } from "react";
import { cx } from "../cx";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "hero" | "page" | "section" | "item" | "small";

export type HeadingProps = ComponentPropsWithRef<"h1"> & {
  /** Heading level in the document outline. Renders <h1>–<h6>. Required. */
  level: HeadingLevel;
  /**
   * Visual size. Default: based on level (1 → page, 2 → section, 3 → item, 4–6 → small).
   * "hero": the one hero sentence (display font, fluid 40 → 80px). "page": page titles such as the case
   * title (fluid 30 → 48px). "section": page section headings (fluid 30 → 48px). "item": titles of cards,
   * list items and dialogs (20px). "small": small block titles (18px).
   */
  size?: HeadingSize;
};

const DEFAULT_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: "page",
  2: "section",
  3: "item",
  4: "small",
  5: "small",
  6: "small",
};

// Tailwind classes from tokens/component/heading.json (docs/tokens.md → Tailwind).
const SIZE: Record<HeadingSize, string> = {
  hero: "font-heading-font-family-hero font-heading-font-weight-hero tracking-heading-letter-spacing-hero text-heading-size-hero leading-heading-line-height-display",
  page: "font-heading-font-family-page font-heading-font-weight-page tracking-heading-letter-spacing-page text-heading-size-page leading-heading-line-height-display",
  section: "font-heading-font-family-section font-heading-font-weight-section tracking-heading-letter-spacing-section text-heading-size-section leading-heading-line-height-display",
  item: "font-heading-font-family-item font-heading-font-weight-item tracking-heading-letter-spacing-item text-heading-size-item leading-heading-line-height-title",
  small: "font-heading-font-family-small font-heading-font-weight-small tracking-heading-letter-spacing-small text-heading-size-small leading-heading-line-height-title",
};

/**
 * A section heading (`<h1>`–`<h6>`). `level` sets the document structure and `size` sets how big it looks.
 * They are separate on purpose.
 *
 * **Use when** a title starts a page or section. Pick `level` from the outline
 * (one `h1` per page, no skipped levels), then set `size` only if the look must differ.
 * Use `size="hero"` for the hero sentence, `"page"` for a page title, `"section"` for page section
 * headings (these three are fluid and scale with the screen width), `"item"` for card, list-item and dialog
 * titles, and `"small"` for small block titles.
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
