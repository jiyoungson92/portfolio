import type { ComponentPropsWithRef } from "react";
import { cx } from "../cx";
import styles from "./Heading.module.css";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize =
  | "display-lg"
  | "display-md"
  | "display-sm"
  | "title-lg"
  | "title-md"
  | "title-sm";

export type HeadingProps = ComponentPropsWithRef<"h1"> & {
  /** Heading level in the document outline. Renders <h1>–<h6>. Required. */
  level: HeadingLevel;
  /** Visual size. Default: based on level (1 → display-lg … 6 → title-sm). */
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

/**
 * A section heading (`<h1>`–`<h6>`). `level` sets the document structure and `size` sets how big it looks.
 * They are separate on purpose.
 *
 * **Use when** a title starts a page or section. Pick `level` from the outline
 * (one `h1` per page, no skipped levels), then set `size` only if the look must differ.
 *
 * **Don't use when** you only want big or bold text that doesn't start a section.
 * Use `Text` instead, so screen-reader heading navigation stays meaningful.
 *
 * @import import { Heading } from "@/components/Heading";
 */
export function Heading({ level, size, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag className={cx(styles.heading, styles[size ?? DEFAULT_SIZE[level]], className)} {...rest} />;
}
