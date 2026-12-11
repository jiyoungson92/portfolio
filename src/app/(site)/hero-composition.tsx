"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { cx } from "@/components/cx";
import { Shape } from "@/components/Shape";

// Hero shape composition (design/prototype-spec.md §3). One square frame; every shape is placed and sized in % of
// the frame width (layout.hero.shape.* tokens), so the whole composition scales as one unit.
// Decorative shapes wiggle on hover (mouse only). The sun turns slowly and is a real button that pauses and plays it
// (WCAG 2.2.2); under prefers-reduced-motion it starts paused.

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** Whether the user asked for reduced motion (false on the server, where the CSS `motion-safe:` variant decides). */
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/** The slowly turning sun: a toggle button. Until the user presses it, it follows prefers-reduced-motion. */
function Sun() {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null); // null: no choice yet
  const playing = choice ?? !reduced;
  return (
    <button
      type="button"
      aria-label={playing ? "Pause the sun animation" : "Play the sun animation"}
      onClick={() => setChoice(!playing)}
      className={cx(
        "absolute block left-layout-hero-shape-sun-left top-layout-hero-shape-sun-top w-layout-hero-shape-sun-width rotate-(--layout-hero-shape-sun-rotate)",
        "p-[0] cursor-pointer rounded-radius-control",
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

/** The hero composition. `children` sit on the lake, centered on layout.hero.ask (the Ask about me button). */
export function HeroComposition({ children }: { children?: ReactNode }) {
  return (
    <div className="relative w-full max-w-layout-hero-frame-max-width aspect-square">
      <Placed slot="left-layout-hero-shape-lake-left top-layout-hero-shape-lake-top w-layout-hero-shape-lake-width rotate-(--layout-hero-shape-lake-rotate)">
        <Shape name="lake" color="color.shape.1" playful className={shapeFill} />
      </Placed>
      <Placed slot="left-layout-hero-shape-moon-left top-layout-hero-shape-moon-top w-layout-hero-shape-moon-width rotate-(--layout-hero-shape-moon-rotate)">
        <Shape name="moon" color="color.shape.4" playful className={shapeFill} />
      </Placed>
      <Sun />
      <Placed slot="left-layout-hero-shape-pebble-left top-layout-hero-shape-pebble-top w-layout-hero-shape-pebble-width rotate-(--layout-hero-shape-pebble-rotate)">
        <Shape name="pebble" color="color.shape.3" playful className={shapeFill} />
      </Placed>
      <Placed slot="left-layout-hero-shape-fragment-left top-layout-hero-shape-fragment-top w-layout-hero-shape-fragment-width rotate-(--layout-hero-shape-fragment-rotate)">
        {/* The spec's fragment is ink, which Shape doesn't offer (color.shape.* only): ultramarine until it does (gaps.md). */}
        <Shape name="fragment-1" color="color.shape.1" playful className={shapeFill} />
      </Placed>
      {/* On the lake, centered on its point (a zero-size box lets the button overflow it evenly). */}
      {children ? (
        <div className="absolute left-layout-hero-ask-left top-layout-hero-ask-top w-[0] h-[0] flex items-center justify-center">{children}</div>
      ) : null}
    </div>
  );
}
