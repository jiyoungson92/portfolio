import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../cx";

export type CardElement = "div" | "article" | "section" | "li";
export type CardVariant = "stacked" | "horizontal";

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** Optional image area: at the top (stacked), or on the left from breakpoint.wide (horizontal), e.g. an `<img>` or `next/image`. */
  media?: ReactNode;
  /**
   * Layout. stacked: media on top, with a border. horizontal: media left (40%) and body right from breakpoint.wide,
   * media on top at 16:9 below it; a 1px hairline border. Default: "stacked".
   */
  variant?: CardVariant;
  /** Rendered element. Default: "div". */
  as?: CardElement;
  ref?: Ref<HTMLElement & HTMLDivElement & HTMLLIElement>;
};

// Tailwind classes from tokens/component/card.json (docs/tokens.md → Tailwind).
const CARD = "m-[0] flex flex-col overflow-hidden bg-card-background border-solid border-(length:--card-border-width) rounded-card-radius";
// Horizontal: the header pill's hairline (owner, work polish: a transparent border let the white card show around the media),
// over the page, not the card (background clipped to the padding box).
const VARIANT: Record<CardVariant, string> = {
  stacked: "border-card-border-color",
  horizontal: "border-card-horizontal-border-color bg-clip-padding breakpoint-wide:flex-row",
};
const MEDIA_BASE = "bg-card-media-background [&>:is(img,svg,video)]:block [&>:is(img,svg,video)]:w-full";
// Stacked: the media keeps its own height. Horizontal: a 16:9 box on top (the covers' ratio), then a 40% column the full height of the
// card; whatever is inside fills it (images are cropped to cover).
const MEDIA: Record<CardVariant, string> = {
  stacked: "[&>:is(img,svg,video)]:h-auto",
  horizontal:
    "flex-none overflow-hidden aspect-card-horizontal-media-aspect breakpoint-wide:aspect-auto breakpoint-wide:w-card-horizontal-media-width " +
    "[&>*]:w-full [&>*]:h-full [&>img]:object-cover",
};
const BODY = "flex flex-col gap-card-gap p-card-padding";
const BODY_VARIANT: Record<CardVariant, string> = { stacked: "", horizontal: "flex-1 min-w-[0]" };

/**
 * A static container with a surface background, border, rounded corners and inner padding.
 * An optional `media` area sits edge to edge at the top.
 * Variant **horizontal**: media on the left (40%) and the body on the right from `breakpoint.wide`, stacked below it
 * (media 16:9 on top; owner, work polish: on tablet and small laptop widths the 40% column made the image small);
 * a 1px hairline border, like the header pill.
 *
 * **Use when** grouping related content into one visual unit, e.g. a project preview.
 * Use `as` to pick the right element (`article` for standalone content, `li` inside a list).
 * Use **horizontal** for a featured item in a single-column list, e.g. a Selected case on the Work timeline.
 *
 * **Don't use when** the whole card must be clickable (not supported yet, see `docs/decisions.md`),
 * or you only want spacing or a background (use layout CSS instead).
 * Don't use **horizontal** in a multi-column card grid: the 40% media gets too narrow.
 *
 * @import import { Card } from "@/components/Card";
 */
export function Card({ media, variant = "stacked", as: Tag = "div", className, children, ...rest }: CardProps) {
  return (
    <Tag className={cx(CARD, VARIANT[variant], className)} {...rest}>
      {media ? <div className={cx(MEDIA_BASE, MEDIA[variant])}>{media}</div> : null}
      <div className={cx(BODY, BODY_VARIANT[variant])}>{children}</div>
    </Tag>
  );
}
