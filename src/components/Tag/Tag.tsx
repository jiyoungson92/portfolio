import type { HTMLAttributes, Ref } from "react";
import { cx } from "../cx";
import { Shape, type ShapeName } from "../Shape";

export type TagElement = "span" | "li";

export type TagProps = HTMLAttributes<HTMLElement> & {
  /** Optional decorative shape before the label (hidden from assistive technology). Use the small, round shapes: pebble, leaf, sun, moon, drop. */
  shape?: ShapeName;
  /** Rendered element: "li" inside a `<ul>`, otherwise "span". Default: "span". */
  as?: TagElement;
  ref?: Ref<HTMLSpanElement & HTMLLIElement>;
};

// Tailwind classes from tokens/component/tag.json (docs/tokens.md → Tailwind).
const TAG =
  "m-[0] inline-flex items-center gap-tag-gap px-tag-padding-x py-tag-padding-y " +
  "border-solid border-(length:--tag-border-width) border-tag-border-color rounded-tag-radius bg-transparent " +
  "font-tag-font-family font-tag-font-weight text-tag-font-size leading-tag-line-height text-tag-text-color";
// The icon size comes from the semantic size.icon.sm, like the shared icons (src/components/icons.tsx).
const ICON = "size-size-icon-sm";

/**
 * A quiet label: text in a thin subtle border with no fill, with an optional shape icon before it.
 * Not interactive: no hover, focus or disabled state.
 *
 * **Use when** listing short labels such as skills or topics, e.g. the skills in the home "How I work".
 * Put several in a `<ul>` with `as="li"`.
 *
 * **Don't use when** the label does something on click, such as a filter or a link (use `Button` or a link),
 * or shows a status the reader must notice (put the status in text next to the content).
 *
 * @import import { Tag } from "@/components/Tag";
 */
export function Tag({ shape, as: Element = "span", className, children, ...rest }: TagProps) {
  return (
    <Element className={cx(TAG, className)} {...rest}>
      {shape ? <Shape name={shape} className={ICON} /> : null}
      {children}
    </Element>
  );
}
