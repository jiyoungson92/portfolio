"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "@/components/cx";
import { Shape } from "@/components/Shape";
import { useReducedMotion } from "./use-reduced-motion";

// Hero shape composition (design/prototype-spec.md §3, recomposed by the owner after 8.5). One square frame; every shape is placed and sized in % of
// the frame width (layout.hero.shape.* tokens), so the whole composition scales as one unit.
// Decorative shapes wiggle on hover (mouse only). The sun turns slowly and is a real button that pauses and plays it
// (WCAG 2.2.2); under prefers-reduced-motion it starts paused.

/** Where the sun sits: in the frame from breakpoint.wide, or inline above the headline below it (owner, after 8.5: in the narrow desktop layout the sun ran into the text). */
const SUN_PLACE = {
  frame:
    "absolute max-breakpoint-wide:hidden left-layout-hero-shape-sun-left top-layout-hero-shape-sun-top w-layout-hero-shape-sun-width rotate-(--layout-hero-shape-sun-rotate) transition-all duration-(--motion-swap-duration) ease-motion-swap-exit-easing group-data-[mode=highlights]:opacity-[0] group-data-[mode=highlights]:invisible",
  inline: "breakpoint-wide:hidden group-data-[mode=highlights]:hidden w-layout-hero-mobile-sun-width -ml-layout-hero-mobile-sun-offset",
} as const;

/**
 * The slowly turning sun: a toggle button. Until the user presses it, it follows prefers-reduced-motion.
 * Two are rendered (in the desktop frame and above the mobile headline) and only one is ever displayed, so assistive
 * technology meets one button.
 */
export function HeroSun({ place }: { place: keyof typeof SUN_PLACE }) {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null); // null: no choice yet
  const playing = choice ?? !reduced;
  return (
    <button
      type="button"
      aria-label={playing ? "Pause the sun animation" : "Play the sun animation"}
      onClick={() => setChoice(!playing)}
      className={cx(
        "block p-[0] cursor-pointer rounded-radius-control",
        SUN_PLACE[place],
        "outline-color-focus-ring focus-visible:outline-solid focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-(--focus-ring-offset)",
      )}
    >
      <Shape
        name="sun"
        color="color.shape.2"
        className={cx(
          "block w-full h-auto origin-center",
          // Before any choice the CSS decides (no flash of motion for reduced-motion users before hydration).
          choice === null ? "motion-safe:animate-shape-rotate" : "animate-shape-rotate",
          !playing && "animation-paused",
        )}
      />
    </button>
  );
}

/** A decorative shape in its slot. `slot` holds the position classes (complete class names, so Tailwind finds them). */
function Placed({ slot, children }: { slot: string; children: ReactNode }) {
  return <div className={cx("absolute", slot)}>{children}</div>;
}

const shapeFill = "block w-full h-auto";

/**
 * Holds the frame at its height while the hero's Ask bar is open (owner: the shapes stay where they are when the bar
 * opens or closes). The frame takes the hero's height where it isn't square (below breakpoint.desktop, and on narrow
 * desktops), and the shapes sit in % of it, so the bar's suggestions pushing the hero down would move them.
 */
function useHeldWhileAskOpen() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const frame = ref.current;
    const hero = frame?.closest("section");
    if (!frame || !hero) return;
    const open = () => hero.querySelector("[data-expanded]") !== null;
    let rest = frame.getBoundingClientRect().height;
    let held = false;
    // The height at rest, kept up to date (resizes, reading mode) while the bar is closed.
    const sizes = new ResizeObserver(() => {
      if (!held) rest = frame.getBoundingClientRect().height;
    });
    // React has just opened or closed the bar, before layout: hold at the last height at rest, or let go.
    const toggles = new MutationObserver(() => {
      if (open() && !held) {
        held = true;
        frame.style.height = `${rest}px`;
        frame.style.bottom = "auto";
      } else if (!open() && held) {
        held = false;
        frame.style.removeProperty("height");
        frame.style.removeProperty("bottom");
      }
    });
    sizes.observe(frame);
    toggles.observe(hero, { subtree: true, attributes: true, attributeFilter: ["data-expanded"] });
    return () => {
      sizes.disconnect();
      toggles.disconnect();
    };
  }, []);
  return ref;
}

/**
 * The hero shapes (owner, after 8.5). From breakpoint.desktop: one square frame in its grid columns behind the
 * headline, with three shapes of clear weight: a large lemon lake, a medium ultramarine pebble over its lower right
 * edge and the small vermilion sun at its lower left edge. Below breakpoint.desktop: the frame covers the text block
 * (it takes no space of its own) and holds only the lake, large behind the text; the sun is inline above the
 * headline (`HeroSun place="inline"`, also up to breakpoint.wide) and the pebble is not shown.
 * In Highlights (the hero section's data-mode, HeroSwap) only the lake stays; the pebble and the sun fade away. From
 * breakpoint.desktop the lake grows and moves up and right, off the top and the right edge, like a background behind
 * the headline (owner, after 8.5); the Work band covers what falls below the hero.
 */
export function HeroComposition() {
  const frame = useHeldWhileAskOpen();
  return (
    <div ref={frame} className="max-breakpoint-desktop:absolute max-breakpoint-desktop:inset-x-[0] max-breakpoint-desktop:inset-y-[0] breakpoint-desktop:relative breakpoint-desktop:w-full breakpoint-desktop:aspect-square">
      <Placed slot="left-layout-hero-mobile-lake-left top-layout-hero-mobile-lake-top w-layout-hero-mobile-lake-width max-breakpoint-desktop:max-w-layout-hero-mobile-lake-max-width breakpoint-desktop:left-layout-hero-shape-lake-left breakpoint-desktop:top-layout-hero-shape-lake-top breakpoint-desktop:w-layout-hero-shape-lake-width rotate-(--layout-hero-shape-lake-rotate) origin-top transition-transform duration-(--motion-swap-duration) ease-motion-swap-enter-easing breakpoint-desktop:group-data-[mode=highlights]:scale-(--layout-hero-compact-lake-scale) breakpoint-desktop:group-data-[mode=highlights]:translate-x-layout-hero-compact-lake-shift-x breakpoint-desktop:group-data-[mode=highlights]:-translate-y-layout-hero-compact-lake-shift-y">
        <Shape name="lake" color="color.shape.3" playful className={shapeFill} />
      </Placed>
      <Placed slot="max-breakpoint-desktop:hidden left-layout-hero-shape-pebble-left top-layout-hero-shape-pebble-top w-layout-hero-shape-pebble-width rotate-(--layout-hero-shape-pebble-rotate) transition-all duration-(--motion-swap-duration) ease-motion-swap-exit-easing group-data-[mode=highlights]:opacity-[0] group-data-[mode=highlights]:invisible">
        <Shape name="pebble" color="color.shape.1" playful className={shapeFill} />
      </Placed>
      <HeroSun place="frame" />
    </div>
  );
}
