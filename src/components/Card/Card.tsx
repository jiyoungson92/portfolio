import type { HTMLAttributes, ReactNode, Ref } from "react";
import { cx } from "../cx";
import styles from "./Card.module.css";

export type CardElement = "div" | "article" | "section" | "li";

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** Optional image area at the top, e.g. an <img> or next/image. */
  media?: ReactNode;
  /** Rendered element. Default: "div". */
  as?: CardElement;
  ref?: Ref<HTMLElement & HTMLDivElement & HTMLLIElement>;
};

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
    <Tag className={cx(styles.card, className)} {...rest}>
      {media ? <div className={styles.media}>{media}</div> : null}
      <div className={styles.body}>{children}</div>
    </Tag>
  );
}
