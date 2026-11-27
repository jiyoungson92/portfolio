import type { ComponentPropsWithRef } from "react";
import { cx } from "../cx";

export type ButtonVariant = "primary" | "secondary" | "text";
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

// Tailwind classes from tokens/component/button.json (docs/tokens.md → Tailwind).
const BASE =
  "m-[0] inline-flex items-center justify-center border-solid border-(length:--button-border-width) rounded-button-radius " +
  "font-button-font-family font-button-font-weight leading-button-line-height cursor-pointer disabled:cursor-not-allowed " +
  "transition-colors duration-(--button-transition-duration) ease-button-transition-easing " +
  // The ring color is set at rest (invisible without an outline style), so transition-colors never fades it in.
  "outline-button-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--button-focus-ring-width) focus-visible:outline-offset-(--button-focus-ring-offset)";

const SIZE: Record<ButtonSize, string> = {
  md: "min-h-button-min-height-md py-button-padding-y-md px-button-padding-x-md text-button-font-size-md",
  sm: "min-h-button-min-height-sm py-button-padding-y-sm px-button-padding-x-sm text-button-font-size-sm",
};

// Primary: border matches the background so both variants have the same size.
const VARIANT: Record<ButtonVariant, string> = {
  primary:
    "bg-button-primary-background-default border-button-primary-background-default text-button-primary-text-default " +
    "enabled:hover:bg-button-primary-background-hover enabled:hover:border-button-primary-background-hover " +
    "disabled:bg-button-primary-background-disabled disabled:border-button-primary-background-disabled disabled:text-button-primary-text-disabled",
  secondary:
    "bg-button-secondary-background-default border-button-secondary-border-default text-button-secondary-text-default " +
    "enabled:hover:bg-button-secondary-background-hover enabled:hover:border-button-secondary-border-hover enabled:hover:text-button-secondary-text-hover " +
    "disabled:border-button-secondary-border-disabled disabled:text-button-secondary-text-disabled",
  // Text: no fill or visible border (the transparent border keeps the size of the other variants), underlined label.
  text:
    "bg-transparent border-transparent underline text-button-text-text-default " +
    "enabled:hover:text-button-text-text-hover disabled:text-button-text-text-disabled",
};

/**
 * A native `<button>` that triggers an action on the current page.
 * Variants: **primary** (filled), **secondary** (outlined) and **text** (underlined label, no fill or border).
 * Sizes: **md** (min 44px) and **sm** (min 32px).
 *
 * **Use when** the user performs an action: submit a form, open a dialog, toggle something.
 * Use **text** for a quiet action inside running content, e.g. "Ask about me" at the end of a case.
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
      className={cx(BASE, SIZE[size], VARIANT[variant], className)}
      {...rest}
    />
  );
}
