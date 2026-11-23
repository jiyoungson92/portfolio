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
  /** Native button type. Default: "button", so it never submits a form by accident. */
  type?: "button" | "submit" | "reset";
  /** Native disabled state. Disabled buttons are skipped by Tab. Default: false. */
  disabled?: boolean;
};

/**
 * A native `<button>` that triggers an action on the current page.
 * Variants: **primary** (filled) and **secondary** (outlined). Sizes: **md** (min 44px) and **sm** (min 32px).
 *
 * **Use when** the user performs an action: submit a form, open a dialog, toggle something.
 *
 * **Don't use when** the click navigates to another page or URL. Use a link (`<a>` / `next/link`) instead.
 * Don't use `sm` for main touch targets on mobile; `md` meets the 44px minimum.
 *
 * `type` defaults to `"button"`, so it never submits a form by accident.
 * The focus ring (`color.focus.ring`) shows on keyboard focus (`:focus-visible`).
 *
 * @import import { Button } from "@/components/Button";
 */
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
