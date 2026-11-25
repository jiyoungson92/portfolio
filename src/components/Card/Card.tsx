import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../cx";

export type CardElement = "div" | "article" | "section" | "li";

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** Optional image area at the top, e.g. an <img> or next/image. */
  media?: ReactNode;
  /** Rendered element. Default: "div". */
  as?: CardElement;
  ref?: Ref<HTMLElement & HTMLDivElement & HTMLLIElement>;
};

// Tailwind classes from tokens/component/card.json (docs/tokens.md → Tailwind).
const CARD =
  "m-[0] flex flex-col overflow-hidden bg-card-background border-solid border-(length:--card-border-width) border-card-border-color rounded-card-radius";
// Images, SVGs and videos fill the media area edge to edge.
const MEDIA = "bg-card-media-background [&>:is(img,svg,video)]:block [&>:is(img,svg,video)]:w-full [&>:is(img,svg,video)]:h-auto";
const BODY = "flex flex-col gap-card-gap p-card-padding";

/**
 * A static container with a surface background, border, rounded corners and inner padding.
 * An optional `media` area sits edge to edge at the top.
 *
 * **Use when** grouping related content into one visual unit, e.g. a project preview.
 * Use `as` to pick the right element (`article` for standalone content, `li` inside a list).
 *
 * **Don't use when** the whole card must be clickable (not supported yet, see `docs/decisions.md`),
 * or you only want spacing or a background (use layout CSS instead).
 *
 * @import import { Card } from "@/components/Card";
 */
export function Card({ media, as: Tag = "div", className, children, ...rest }: CardProps) {
  return (
    <Tag className={cx(CARD, className)} {...rest}>
      {media ? <div className={MEDIA}>{media}</div> : null}
      <div className={BODY}>{children}</div>
    </Tag>
  );
}
