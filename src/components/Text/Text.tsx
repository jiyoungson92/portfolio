import type { HTMLAttributes, Ref } from "react";
import { cx } from "../cx";
import styles from "./Text.module.css";

export type TextSize = "lg" | "md" | "sm";
export type TextTone = "primary" | "secondary";
export type TextElement = "p" | "span";

export type TextProps = HTMLAttributes<HTMLElement> & {
  /** 18px / 16px / 14px. Default: "md". */
  size?: TextSize;
  /** Color role. Default: "primary". */
  tone?: TextTone;
  /** Rendered element. Default: "p". */
  as?: TextElement;
  ref?: Ref<HTMLParagraphElement & HTMLSpanElement>;
};

/**
 * Body text as a paragraph (`<p>`) or inline run (`<span>`), in three sizes and two tones.
 *
 * **Use when** showing running text, descriptions, captions or labels next to other content.
 * `tone="secondary"` is for supporting information, not for the main message.
 *
 * **Don't use when** the text starts a section (use `Heading`), is a link (use `<a>` / `next/link`),
 * or is a button label (put it inside `Button`).
 *
 * @import import { Text } from "@/components/Text";
 */
export function Text({ size = "md", tone = "primary", as: Tag = "p", className, ...rest }: TextProps) {
  return <Tag className={cx(styles.text, styles[size], styles[tone], className)} {...rest} />;
}
