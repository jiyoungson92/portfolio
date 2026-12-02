"use client";

import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { cx } from "../cx";
import { CloseIcon } from "../icons";
import { Shape } from "../Shape";
import {
  BREADTHS,
  BREADTH_LABEL,
  DEPTHS,
  DEPTH_LABEL,
  PRESETS,
  presetOf,
  readingSummary,
  type ReadingState,
} from "./reading";
import { useReading } from "./ReadingProvider";

export type ReadingControllerProps = {
  /** Extra classes for the fixed wrapper (layout only). */
  className?: string;
};

// Tailwind classes from tokens/component/reading-controller.json (docs/tokens.md → Tailwind).
const SURFACE =
  "pointer-events-auto bg-reading-controller-background text-reading-controller-text-primary border-solid " +
  "border-(length:--reading-controller-border-width) border-reading-controller-border-color shadow-reading-controller-shadow";
const FOCUS =
  "outline-reading-controller-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--reading-controller-focus-ring-width) focus-visible:outline-offset-(--reading-controller-focus-ring-offset)";
const PILL = cx(
  SURFACE,
  FOCUS,
  "inline-flex items-center justify-center gap-reading-controller-pill-gap w-full breakpoint-desktop:w-auto min-h-reading-controller-pill-min-height px-reading-controller-pill-padding-x",
  "rounded-reading-controller-pill-radius text-reading-controller-font-size-md font-reading-controller-font-weight-strong cursor-pointer",
);
const PANEL = cx(
  SURFACE,
  "flex flex-col gap-reading-controller-panel-gap w-full breakpoint-desktop:max-w-reading-controller-panel-max-width p-reading-controller-panel-padding",
  // Mobile: bottom sheet (rounded top, open bottom edge). Desktop: floating panel.
  "rounded-t-reading-controller-panel-radius border-b-[0] breakpoint-desktop:rounded-reading-controller-panel-radius breakpoint-desktop:border-b-(length:--reading-controller-border-width)",
);
const ICON_BUTTON = cx(
  FOCUS,
  "inline-flex items-center justify-center flex-none size-reading-controller-pill-min-height rounded-reading-controller-pill-radius cursor-pointer",
  "text-reading-controller-text-primary hover:bg-reading-controller-preset-background-hover transition-colors duration-(--reading-controller-transition-duration) ease-reading-controller-transition-easing",
);
const PRESET_BASE = cx(
  FOCUS,
  "flex flex-col items-start gap-reading-controller-preset-gap min-h-reading-controller-preset-min-height p-reading-controller-preset-padding text-left cursor-pointer",
  "border-solid border-(length:--reading-controller-border-width) rounded-reading-controller-preset-radius",
  "transition-colors duration-(--reading-controller-transition-duration) ease-reading-controller-transition-easing",
);
const PRESET: Record<"default" | "selected", { box: string; description: string }> = {
  default: {
    box: "bg-reading-controller-preset-background-default hover:bg-reading-controller-preset-background-hover border-reading-controller-preset-border-default text-reading-controller-preset-text-default",
    description: "text-reading-controller-preset-text-secondary",
  },
  selected: {
    box: "bg-reading-controller-preset-background-selected border-reading-controller-preset-border-selected text-reading-controller-preset-text-selected",
    description: "text-reading-controller-preset-text-selected",
  },
};
const CELL = cx(
  FOCUS,
  "relative z-10 flex items-center justify-center min-h-reading-controller-map-cell-min-height cursor-pointer rounded-reading-controller-map-radius",
  "hover:bg-reading-controller-map-cell-hover transition-colors duration-(--reading-controller-transition-duration) ease-reading-controller-transition-easing",
);
// The puck is one third of the map in each direction and moves between thirds (left/top), so it lines up with the cells.
const PUCK_X: Record<(typeof BREADTHS)[number], string> = { selected: "left-[0]", recent: "left-1/3", all: "left-2/3" };
const PUCK_Y: Record<(typeof DEPTHS)[number], string> = { brief: "top-[0]", standard: "top-1/3", deep: "top-2/3" };
const LABEL = "text-reading-controller-map-font-size text-reading-controller-text-secondary";

/**
 * The reading controller: one floating control, shared by every page, that sets how much work to show
 * (Selected / Recent / All) and how deep each case goes (Brief / Standard / Deep).
 * Collapsed it is a pill at the bottom center with the current state ("5 min read",
 * "Custom: Recent, deep"). Expanded it shows four time presets first, then a 3 × 3 map that shows
 * where you are and can be tapped, dragged or used with the arrow keys for any of the nine states.
 * Below `breakpoint.desktop` the pill is full width and the panel is a bottom sheet over a scrim that works like a
 * modal: Tab and Shift+Tab stay inside it, and Esc, × or a tap on the scrim collapses it. On wider screens the
 * panel is non-modal (Tab moves on to the page).
 *
 * Reads and writes the state from `ReadingProvider` (put the provider in the root layout so the
 * state persists across navigation).
 *
 * **Use when** rendering the site's one reading controller, in the root layout.
 *
 * **Don't use when** you need a generic choice control or tabs; this is a single site-wide control.
 *
 * @import import { ReadingController } from "@/components/ReadingController";
 */
export function ReadingController({ className }: ReadingControllerProps) {
  const { reading, setReading, open, setOpen } = useReading();
  const panelId = useId();
  const titleId = useId();
  const pillRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLElement>(null);
  const cellRefs = useRef(new Map<string, HTMLButtonElement>());
  const moveFocus = useRef<"pill" | "close" | null>(null);

  // After expanding or collapsing, focus the toggle that replaced the one that was used.
  useEffect(() => {
    const target = moveFocus.current === "close" ? closeRef.current : moveFocus.current === "pill" ? pillRef.current : null;
    moveFocus.current = null;
    target?.focus();
  }, [open]);

  const toggle = (next: boolean) => {
    moveFocus.current = next ? "close" : "pill";
    setOpen(next);
  };

  const key = (s: ReadingState) => `${s.breadth}-${s.depth}`;
  const choose = (next: ReadingState, focus = false) => {
    setReading(next);
    if (focus) cellRefs.current.get(key(next))?.focus();
  };

  function onCellKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const b = BREADTHS.indexOf(reading.breadth);
    const d = DEPTHS.indexOf(reading.depth);
    const step: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const move = step[event.key];
    if (!move) return;
    event.preventDefault();
    const nb = Math.min(BREADTHS.length - 1, Math.max(0, b + move[0]));
    const nd = Math.min(DEPTHS.length - 1, Math.max(0, d + move[1]));
    choose({ breadth: BREADTHS[nb], depth: DEPTHS[nd] }, true);
  }

  // Tap or drag on the map: the pointer position picks the nearest cell.
  function pickAt(event: PointerEvent<HTMLDivElement>) {
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const col = Math.min(BREADTHS.length - 1, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * BREADTHS.length)));
    const row = Math.min(DEPTHS.length - 1, Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * DEPTHS.length)));
    const next = { breadth: BREADTHS[col], depth: DEPTHS[row] };
    if (key(next) !== key(reading)) choose(next);
  }

  const current = presetOf(reading);

  // Below breakpoint.desktop the panel is a bottom sheet and acts like a modal: Tab and Shift+Tab cycle
  // inside it. The scrim is shown only there (breakpoint-desktop:hidden), so it tells which layout is on
  // without repeating the breakpoint in script. On desktop the panel stays non-modal.
  function trapTab(event: KeyboardEvent<HTMLElement>) {
    const scrim = scrimRef.current;
    const sheet = sheetRef.current;
    if (!scrim || !sheet || getComputedStyle(scrim).display === "none") return;
    const items = [...sheet.querySelectorAll<HTMLElement>("button, [href], input, textarea, select, [tabindex]")].filter(
      (el) => el.tabIndex >= 0 && !el.hasAttribute("disabled"),
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || !sheet.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !sheet.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className={cx(
        "fixed inset-x-[0] bottom-[0] z-20 flex justify-center pointer-events-none",
        open
          ? "breakpoint-desktop:px-reading-controller-offset breakpoint-desktop:pb-reading-controller-offset"
          : "px-reading-controller-offset pb-reading-controller-offset",
        className,
      )}
    >
      {open ? (
        // Mobile only: a scrim behind the bottom sheet. Tapping it collapses the controller, like ×.
        // Hidden from assistive tech: keyboard users have × and Escape (and Tab stays inside the sheet).
        <div
          ref={scrimRef}
          aria-hidden="true"
          data-testid="reading-scrim"
          className="fixed inset-[0] pointer-events-auto bg-reading-controller-scrim breakpoint-desktop:hidden"
          onClick={() => toggle(false)}
        />
      ) : null}
      {open ? (
        <section
          ref={sheetRef}
          id={panelId}
          aria-labelledby={titleId}
          className={cx("relative", PANEL)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              toggle(false);
            } else if (event.key === "Tab") {
              trapTab(event);
            }
          }}
        >
          <div className="flex items-start gap-reading-controller-pill-gap">
            <div className="flex flex-col flex-1">
              <p id={titleId} className="m-[0] text-reading-controller-font-size-md font-reading-controller-font-weight-strong">
                How much time do you have?
              </p>
              <p className={cx("m-[0]", LABEL)}>It follows you into every case.</p>
            </div>
            <button
              ref={closeRef}
              type="button"
              className={ICON_BUTTON}
              aria-expanded="true"
              aria-controls={panelId}
              aria-label="Close reading options"
              onClick={() => toggle(false)}
            >
              <CloseIcon />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-reading-controller-preset-gap">
            {PRESETS.map((preset) => {
              const look = PRESET[current?.id === preset.id ? "selected" : "default"];
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={current?.id === preset.id}
                  className={cx(PRESET_BASE, look.box)}
                  onClick={() => choose({ breadth: preset.breadth, depth: preset.depth })}
                >
                  <span className="text-reading-controller-font-size-md font-reading-controller-font-weight-strong">{preset.label}</span>
                  <span className={cx("text-reading-controller-font-size-sm", look.description)}>{preset.description}</span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-reading-controller-map-gap">
            <div className="flex flex-col gap-reading-controller-map-gap" aria-hidden="true">
              <div className="flex flex-col flex-1 justify-around">
                {DEPTHS.map((d) => (
                  <span key={d} className={LABEL}>
                    {DEPTH_LABEL[d]}
                  </span>
                ))}
              </div>
              {/* Same height as the axis labels under the map, so the row labels line up with the rows. */}
              <span className={cx("invisible", LABEL)}>{BREADTH_LABEL.all}</span>
            </div>
            <div className="flex flex-col flex-1 gap-reading-controller-map-gap">
              <div
                ref={mapRef}
                role="radiogroup"
                aria-label="Work and depth"
                className="relative grid grid-cols-3 bg-reading-controller-map-background rounded-reading-controller-map-radius select-none touch-none"
                onPointerDown={(event) => {
                  mapRef.current?.setPointerCapture(event.pointerId);
                  pickAt(event);
                }}
                onPointerMove={(event) => {
                  if (mapRef.current?.hasPointerCapture(event.pointerId)) pickAt(event);
                }}
              >
                {DEPTHS.flatMap((d) =>
                  BREADTHS.map((b) => {
                    const checked = reading.breadth === b && reading.depth === d;
                    return (
                      <button
                        key={`${b}-${d}`}
                        ref={(el) => {
                          if (el) cellRefs.current.set(`${b}-${d}`, el);
                          else cellRefs.current.delete(`${b}-${d}`);
                        }}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        aria-label={`${BREADTH_LABEL[b]}, ${DEPTH_LABEL[d].toLowerCase()}`}
                        tabIndex={checked ? 0 : -1}
                        className={CELL}
                        onClick={() => choose({ breadth: b, depth: d })}
                        onKeyDown={onCellKeyDown}
                      >
                        <span aria-hidden="true" className="size-reading-controller-map-dot-size rounded-reading-controller-pill-radius bg-reading-controller-map-dot" />
                      </button>
                    );
                  }),
                )}
                <span
                  aria-hidden="true"
                  className={cx(
                    "absolute z-20 flex items-center justify-center w-1/3 h-1/3 pointer-events-none",
                    "transition-all duration-(--reading-controller-puck-transition-duration) ease-reading-controller-puck-transition-easing motion-reduce:transition-none",
                    PUCK_X[reading.breadth],
                    PUCK_Y[reading.depth],
                  )}
                >
                  <Shape name="pebble" size={28} />
                </span>
              </div>
              <div className="grid grid-cols-3 text-center" aria-hidden="true">
                {BREADTHS.map((b) => (
                  <span key={b} className={LABEL}>
                    {BREADTH_LABEL[b]}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <button ref={pillRef} type="button" className={PILL} aria-expanded="false" aria-controls={panelId} onClick={() => toggle(true)}>
          <Shape name="pebble" size={16} />
          <span className="sr-only">Reading time: </span>
          <span>{readingSummary(reading)}</span>
        </button>
      )}
    </div>
  );
}
