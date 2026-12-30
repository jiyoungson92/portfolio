import type { ComponentPropsWithRef } from "react";
import { cx } from "../cx";

export type ButtonVariant = "primary" | "secondary" | "text" | "text-inverse" | "overlay";
export type ButtonSize = "sm" | "md";

export type ButtonProps = ComponentPropsWithRef<"button"> & {
  /** Visual emphasis. Default: "primary". */
  variant?: ButtonVariant;
  /** Size and minimum touch target: md = 44px, sm = 32px. Default: "md". */
  size?: ButtonSize;
  /**
   * Icon-only: a circle as wide as it is tall, holding one icon (children: an `<svg>`). Give it an `aria-label`, since
   * there is no visible text. Default: false.
   */
  iconOnly?: boolean;
  /** Native button type. Default: "button", so it never submits a form by accident. Ignored in link mode. */
  type?: "button" | "submit" | "reset";
  /** Native disabled state. Disabled buttons are skipped by Tab. Default: false. Ignored in link mode: a link has no disabled state. */
  disabled?: boolean;
  /** Link mode: with an `href` the Button renders a link (`<a href>`) with the same look, e.g. a CV that opens in a new tab. */
  href?: string;
  /** Link mode only: where the link opens, e.g. "_blank" for a new tab (pair it with `rel="noopener"`). */
  target?: string;
  /** Link mode only: the link relation, e.g. "noopener". */
  rel?: string;
};

// Tailwind classes from tokens/component/button.json (docs/tokens.md → Tailwind).
const BASE =
  "m-[0] inline-flex items-center justify-center border-solid border-(length:--button-border-width) rounded-button-radius " +
  "font-button-font-family font-button-font-weight leading-button-line-height cursor-pointer disabled:cursor-not-allowed " +
  "transition-colors duration-(--button-transition-duration) ease-button-transition-easing " +
  // The ring color is set at rest per variant (FOCUS_RING; invisible without an outline style), so transition-colors never fades it in.
  "focus-visible:outline-solid focus-visible:outline-(length:--button-focus-ring-width) focus-visible:outline-offset-(--button-focus-ring-offset)";

// One ring color per variant, so two outline colors never compete: text-inverse sits on ultramarine, where the default ring would vanish.
const FOCUS_RING: Record<ButtonVariant, string> = {
  primary: "outline-button-focus-ring-color",
  secondary: "outline-button-focus-ring-color",
  text: "outline-button-focus-ring-color",
  "text-inverse": "outline-button-text-inverse-focus-ring-color",
  overlay: "outline-button-focus-ring-color",
};

const SIZE: Record<ButtonSize, string> = {
  md: "min-h-button-min-height-md py-button-padding-y-md px-button-padding-x-md text-button-font-size-md",
  sm: "min-h-button-min-height-sm py-button-padding-y-sm px-button-padding-x-sm text-button-font-size-sm",
};

// Icon-only: a square of the size's min height with no padding; the pill radius (button.radius) makes it a circle.
const ICON_ONLY: Record<ButtonSize, string> = {
  md: "size-button-min-height-md p-[0] [&>svg]:size-button-icon-size",
  sm: "size-button-min-height-sm p-[0] [&>svg]:size-button-icon-size",
};

// Primary: border matches the background so both variants have the same size.
const VARIANT: Record<ButtonVariant, string> = {
  primary:
    "bg-button-primary-background-default border-button-primary-background-default text-button-primary-text-default " +
    "not-disabled:hover:bg-button-primary-background-hover not-disabled:hover:border-button-primary-background-hover " +
    "disabled:bg-button-primary-background-disabled disabled:border-button-primary-background-disabled disabled:text-button-primary-text-disabled",
  secondary:
    "bg-button-secondary-background-default border-button-secondary-border-default text-button-secondary-text-default " +
    "not-disabled:hover:bg-button-secondary-background-hover not-disabled:hover:border-button-secondary-border-hover not-disabled:hover:text-button-secondary-text-hover " +
    "disabled:border-button-secondary-border-disabled disabled:text-button-secondary-text-disabled",
  // Text: no fill or visible border (the transparent border keeps the size of the other variants), underlined label.
  text:
    "bg-transparent border-transparent underline text-button-text-text-default " +
    "not-disabled:hover:text-button-text-text-hover disabled:text-button-text-text-disabled",
  // Text on dark surfaces (color.background.accent, e.g. the hero lake): surface label, lemon on hover. No disabled look (owner, 8.3b).
  "text-inverse":
    "bg-transparent border-transparent underline text-button-text-inverse-text-default not-disabled:hover:text-button-text-inverse-text-hover",
  // Over images and videos (owner, /add-component Button icon-only): ink at 72% with blur, light label, 88% on hover.
  // No disabled look (not needed yet).
  overlay:
    "bg-button-overlay-background-default border-transparent backdrop-blur-button-overlay-backdrop-blur text-button-overlay-text-default " +
    "not-disabled:hover:bg-button-overlay-background-hover",
};

/**
 * A native `<button>` that triggers an action on the current page, or, with `href`, a link (`<a>`) with the same look.
 * Variants: **primary** (filled), **secondary** (outlined), **text** (underlined label, no fill or border) and
 * **text-inverse** (the text button on a dark accent surface: surface label, lemon on hover, surface focus ring) and
 * **overlay** (dark frosted, over images and videos: ink at 72% with blur, light label, darker on hover).
 * Sizes: **md** (min 44px) and **sm** (min 32px). **`iconOnly`**: a circle with one icon and an `aria-label`.
 *
 * **Use when** the user performs an action: submit a form, open a dialog, toggle something.
 * Use **text** for a quiet action inside running content, e.g. "Ask about me" at the end of a case.
 * Use **text-inverse** only on `color.background.accent` (ultramarine), e.g. "Ask about me" on the hero lake.
 * Use **overlay** with **iconOnly** for a control that sits on media, e.g. the pause/play button inside a case video.
 *
 * With **`href`** (link mode) it renders `<a href>` in the same variants and sizes, for a link that should stand out as a
 * button, e.g. "Download CV" opening the CV in a new tab. A link has no disabled state.
 *
 * **Don't use when** the click navigates and should read as running text: use a text link (`<a>` / `next/link`).
 * Don't use link mode for pages inside the site that need client navigation (it is a plain `<a>`, not `next/link`).
 * Don't use `sm` for main touch targets on mobile; `md` meets the 44px minimum.
 * Don't use **text-inverse** on light backgrounds (its label would fail contrast) or for an action that can be disabled (it has no disabled look).
 * Don't use **overlay** on the plain page (it is made for media) or for an action that can be disabled (no disabled look).
 * Don't use **iconOnly** without an `aria-label`, or when a visible word would be clearer.
 *
 * `type` defaults to `"button"`, so it never submits a form by accident.
 * The focus ring (`color.focus.ring`) shows on keyboard focus (`:focus-visible`).
 *
 * @import import { Button } from "@/components/Button";
 */
export function Button({
  variant = "primary",
  size = "md",
  iconOnly = false,
  type = "button",
  disabled,
  href,
  target,
  rel,
  className,
  ...rest
}: ButtonProps) {
  const classes = cx(BASE, FOCUS_RING[variant], SIZE[size], iconOnly && ICON_ONLY[size], VARIANT[variant], className);
  if (href !== undefined) {
    // Link mode: the same look on an <a>. Button-only props (type, disabled) are dropped; the rest are shared attributes.
    return <a href={href} target={target} rel={rel} className={classes} {...(rest as ComponentPropsWithRef<"a">)} />;
  }
  return <button type={type} disabled={disabled} className={classes} {...rest} />;
}
