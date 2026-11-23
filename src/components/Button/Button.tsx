/**
 * Button
 *
 * What: A native <button> that triggers an action on the current page.
 *       Variants: primary (filled) and secondary (outlined). Sizes: md (min 44px), sm (min 32px).
 * Use when: the user performs an action, e.g. submit a form, open a dialog, toggle something.
 * Don't use when: the click navigates to another page or URL. Use a link (<a> / next/link) instead.
 *       Don't use sm for primary touch targets on mobile; md meets the 44px minimum.
 *
 * Notes: type defaults to "button" so it never submits a form by accident.
 *        The focus ring (color.focus.ring) shows on keyboard focus (:focus-visible).
 */
import type { ComponentPropsWithRef } from "react";
import { cx } from "../cx";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "secondary";
export type ButtonSize = "sm" | "md";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  /** Visual emphasis. Default: "primary". */
  variant?: ButtonVariant;
  /** Size and minimum touch target: md = 44px, sm = 32px. Default: "md". */
  size?: ButtonSize;
};

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cx(styles.button, styles[variant], styles[size], className)}
      {...rest}
    />
  );
}
