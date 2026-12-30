"use client";

import { useRef, type KeyboardEvent } from "react";
import { cx } from "../cx";
import { Tooltip } from "../Tooltip";
import { READING_MODES, READING_MODE_LABEL, READING_MODE_NAME, type ReadingMode } from "./reading";
import { useReading } from "./ReadingProvider";

export type ReadingControllerProps = {
  /** A one-line hint per option, shown in a `Tooltip` below it on hover and keyboard focus (and read as its description). Options without one have no tooltip. */
  hints?: Partial<Record<ReadingMode, string>>;
  /** Extra classes for the switch (layout only). */
  className?: string;
};

// Tailwind classes from tokens/component/reading-controller.json (docs/tokens.md → Tailwind).
const OPTION = cx(
  "relative z-10 w-full inline-flex items-center justify-center whitespace-nowrap cursor-pointer",
  "min-h-reading-controller-option-min-height-touch breakpoint-desktop:min-h-reading-controller-option-min-height-compact px-reading-controller-option-padding-x rounded-reading-controller-option-radius",
  "font-reading-controller-font-family text-reading-controller-font-size font-reading-controller-font-weight",
  "transition-colors duration-(--reading-controller-transition-duration) ease-reading-controller-transition-easing",
  "outline-reading-controller-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--reading-controller-focus-ring-width) focus-visible:outline-offset-(--reading-controller-focus-ring-offset)",
);
const OPTION_TEXT: Record<"selected" | "default", string> = {
  selected: "text-reading-controller-option-text-selected",
  default: "text-reading-controller-option-text-default hover:text-reading-controller-option-text-hover",
};
// The sand pill is half the switch wide and moves between the halves (both options get the same width).
const INDICATOR_POSITION: Record<ReadingMode, string> = { deep: "left-[0]", highlights: "left-1/2" };

/**
 * The reading switch: one control, shared by every page, with two options, **Deep dive** (short cards that
 * link to the full case pages; first and the default) and **Highlights**, labelled "TL;DR" (owner, after 8.5; the case summaries on the home cards).
 * A radio group: Tab reaches the selected option, the arrow keys move and select. The selected option
 * sits on a sand pill that slides between the two (no movement under reduced motion). With `hints`, each option gets a
 * `Tooltip` below it that says what the mode shows (owner).
 *
 * Reads and writes the mode from `ReadingProvider` (put the provider in the site layout so the mode
 * persists across navigation). It has no frame of its own: `SiteHeader` places it in the header pill.
 *
 * **Use when** rendering the site's one reading switch, in the header pill.
 *
 * **Don't use when** you need a generic choice control or tabs; this is a single site-wide control.
 *
 * @import import { ReadingController } from "@/components/ReadingController";
 */
export function ReadingController({ hints, className }: ReadingControllerProps) {
  const { mode, setMode } = useReading();
  const refs = useRef(new Map<ReadingMode, HTMLButtonElement>());

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
    const move = step[event.key];
    if (move === undefined) return;
    event.preventDefault();
    // Wraps around, as radio groups do.
    const next = READING_MODES[(READING_MODES.indexOf(mode) + move + READING_MODES.length) % READING_MODES.length];
    setMode(next);
    refs.current.get(next)?.focus();
  }

  return (
    <div role="radiogroup" aria-label="Reading mode" className={cx("relative grid grid-cols-2", className)}>
      <span
        aria-hidden="true"
        className={cx(
          "absolute inset-y-[0] w-1/2 rounded-reading-controller-option-radius bg-reading-controller-option-background-selected pointer-events-none",
          "transition-all duration-(--reading-controller-slide-transition-duration) ease-reading-controller-slide-transition-easing motion-reduce:transition-none",
          INDICATOR_POSITION[mode],
        )}
      />
      {READING_MODES.map((option) => {
        const checked = option === mode;
        const button = (
          <button
            key={option}
            ref={(el) => {
              if (el) refs.current.set(option, el);
              else refs.current.delete(option);
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={READING_MODE_NAME[option] === READING_MODE_LABEL[option] ? undefined : READING_MODE_NAME[option]}
            tabIndex={checked ? 0 : -1}
            className={cx(OPTION, OPTION_TEXT[checked ? "selected" : "default"])}
            onClick={() => setMode(option)}
            onKeyDown={onKeyDown}
          >
            {READING_MODE_LABEL[option]}
          </button>
        );
        const hint = hints?.[option];
        return hint ? (
          <Tooltip key={option} content={hint} className="z-10">
            {button}
          </Tooltip>
        ) : (
          button
        );
      })}
    </div>
  );
}
