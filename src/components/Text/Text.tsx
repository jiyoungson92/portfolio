import type { HTMLAttributes, Ref } from "react";
import { cx } from "../cx";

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

// Tailwind classes from tokens/component/text.json (docs/tokens.md → Tailwind).
const BASE = "m-[0] font-text-font-family font-text-font-weight leading-text-line-height";
const SIZE: Record<TextSize, string> = { lg: "text-text-size-lg", md: "text-text-size-md", sm: "text-text-size-sm" };
const TONE: Record<TextTone, string> = { primary: "text-text-color-primary", secondary: "text-text-color-secondary" };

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
  return <Tag className={cx(BASE, SIZE[size], TONE[tone], className)} {...rest} />;
}
