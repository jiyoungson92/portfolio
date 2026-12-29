import type { HTMLAttributes, Ref } from "react";
import { cx } from "../cx";
import { Shape, type ShapeColor, type ShapeName } from "../Shape";

export type TagElement = "span" | "li";
export type TagVariant = "quiet" | "inverse";

export type TagProps = HTMLAttributes<HTMLElement> & {
  /** Look. quiet: thin subtle border, no fill (quiet). inverse: dark warm brown fill with light text and a lemon icon (stronger, e.g. facts above a list). Default: "quiet". */
  variant?: TagVariant;
  /** Optional decorative shape before the label (hidden from assistive technology). Use the small, round shapes: pebble, leaf, sun, moon, drop. */
  shape?: ShapeName;
  /** Rendered element: "li" inside a `<ul>`, otherwise "span". Default: "span". */
  as?: TagElement;
  ref?: Ref<HTMLSpanElement & HTMLLIElement>;
};

// Tailwind classes from tokens/component/tag.json (docs/tokens.md → Tailwind).
const TAG =
  "m-[0] inline-flex items-center gap-tag-gap px-tag-padding-x py-tag-padding-y " +
  "border-solid border-(length:--tag-border-width) rounded-tag-radius " +
  "font-tag-font-family font-tag-font-weight text-tag-font-size leading-tag-line-height";
const VARIANT: Record<TagVariant, string> = {
  quiet: "border-tag-border-color bg-transparent text-tag-text-color",
  // The border takes the fill color, so both variants are the same size.
  inverse: "border-tag-inverse-border bg-tag-inverse-background text-tag-inverse-text",
};
// The icon is a Shape (decorative): ultramarine on the quiet tag, lemon on the dark inverse tag (owner).
const ICON_COLOR: Record<TagVariant, ShapeColor> = { quiet: "color.shape.1", inverse: "color.shape.3" };
// The icon size comes from the semantic size.icon.sm, like the shared icons (src/components/icons.tsx).
const ICON = "size-size-icon-sm";

/**
 * A label with an optional shape icon before it. Variant quiet (default): text in a thin subtle border with
 * no fill. Variant inverse is the negative of it: light text on a dark warm brown fill, with a lemon icon.
 * Not interactive: no hover, focus or disabled state.
 *
 * **Use when** listing short labels such as skills or topics, e.g. the skills in the home "How I work".
 * Put several in a `<ul>` with `as="li"`. Use **inverse** where the labels must hold their own next to a large
 * heading, e.g. the facts under the home Work title.
 *
 * **Don't use when** the label does something on click, such as a filter or a link (use `Button` or a link),
 * or shows a status the reader must notice (put the status in text next to the content).
 *
 * @import import { Tag } from "@/components/Tag";
 */
export function Tag({ variant = "quiet", shape, as: Element = "span", className, children, ...rest }: TagProps) {
  return (
    <Element className={cx(TAG, VARIANT[variant], className)} {...rest}>
      {shape ? <Shape name={shape} color={ICON_COLOR[variant]} className={ICON} /> : null}
      {children}
    </Element>
  );
}
