"use client";

import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from "react";
import { cx } from "../cx";

export type TooltipPlacement = "bottom" | "top";

export type TooltipProps = {
  /** The short description: one line of plain text. Also becomes the control's accessible description. */
  content: string;
  /** A small decorative icon after the text, e.g. `<ArrowDownIcon />` from `@/components/icons`. Sized to `tooltip.icon-size` and hidden from assistive technology. */
  icon?: ReactNode;
  /** The one control it describes: a single focusable element such as a button or link. It gets `aria-describedby`. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  /** Side of the control the tooltip opens on. Default: "bottom". */
  placement?: TooltipPlacement;
  /** Extra classes for the wrapper around the control (layout only). */
  className?: string;
};

// Tailwind classes from tokens/component/tooltip.json (docs/tokens.md → Tailwind).
// The positioned layer carries the offset as padding, so the pointer can cross the gap onto the bubble (WCAG 1.4.13).
const LAYER =
  // Below breakpoint.desktop (touch screens; the header pill there also clips what overflows) the bubble is not
  // drawn; the text stays the control's description.
  "absolute z-30 left-1/2 -translate-x-1/2 pointer-events-none opacity-[0] max-breakpoint-desktop:hidden " +
  "transition-opacity duration-(--tooltip-transition-duration) ease-tooltip-transition-easing " +
  // Hover: after a short pause. Keyboard focus: at once. Escape hides it until the pointer or focus leaves.
  "group-hover/tooltip:opacity-[100%] group-hover/tooltip:delay-(--tooltip-transition-delay) group-hover/tooltip:pointer-events-auto " +
  "group-has-focus-visible/tooltip:opacity-[100%] group-data-[dismissed=true]/tooltip:invisible";
const PLACEMENT: Record<TooltipPlacement, string> = {
  bottom: "top-full pt-tooltip-offset",
  top: "bottom-full pb-tooltip-offset",
};
const BUBBLE =
  "flex items-center gap-tooltip-gap whitespace-nowrap px-tooltip-padding-x py-tooltip-padding-y rounded-tooltip-radius " +
  "bg-tooltip-background backdrop-blur-tooltip-backdrop-blur text-tooltip-text " +
  "font-tooltip-font-family font-tooltip-font-weight text-tooltip-font-size leading-tooltip-line-height tracking-tooltip-letter-spacing";

/**
 * A short description beside a control: a dark frosted bubble (ink at 72% with blur, light text) that fades in
 * when the pointer rests on the control and at once when it gets keyboard focus. Escape hides it; it stays while the
 * pointer moves onto it. Not drawn below `breakpoint.desktop` (touch screens: owner, Tooltip). Its text is also the
 * control's accessible description (`aria-describedby`), so screen reader users hear it without the bubble.
 *
 * **Use when** a control's label is short and a one-line hint helps, e.g. the reading switch's Deep dive / TL;DR.
 *
 * **Don't use when** the text is needed to use the control (put it in the label or next to it), it holds links or
 * other controls, or it is longer than one line.
 *
 * @import import { Tooltip } from "@/components/Tooltip";
 */
export function Tooltip({ content, icon, children, placement = "bottom", className }: TooltipProps) {
  const id = useId();
  const [dismissed, setDismissed] = useState(false);
  const wrapper = useRef<HTMLSpanElement>(null);

  // Escape works wherever focus is, since a hovered control may not have focus. It hides only an open tooltip.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const el = wrapper.current;
      if (event.key === "Escape" && el && (el.matches(":hover") || el.contains(document.activeElement))) setDismissed(true);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const describedBy = [children.props["aria-describedby"], id].filter(Boolean).join(" ");

  return (
    <span
      ref={wrapper}
      data-dismissed={dismissed ? "true" : "false"}
      className={cx("group/tooltip relative inline-flex", className)}
      onPointerLeave={() => setDismissed(false)}
      onBlur={() => setDismissed(false)}
    >
      {cloneElement(children, { "aria-describedby": describedBy })}
      <span className={cx(LAYER, PLACEMENT[placement])}>
        <span role="tooltip" className={BUBBLE}>
          {/* The description is the text alone, so the icon is never read out. */}
          <span id={id}>{content}</span>
          {icon ? (
            <span aria-hidden="true" className="flex [&>svg]:size-tooltip-icon-size">
              {icon}
            </span>
          ) : null}
        </span>
      </span>
    </span>
  );
}
