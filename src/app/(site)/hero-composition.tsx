"use client";

import { useState, type ReactNode } from "react";
import { cx } from "@/components/cx";
import { Shape } from "@/components/Shape";
import { useReducedMotion } from "./use-reduced-motion";

// Hero shape composition (design/prototype-spec.md §3, recomposed by the owner after 8.5). One square frame; every shape is placed and sized in % of
// the frame width (layout.hero.shape.* tokens), so the whole composition scales as one unit.
// Decorative shapes wiggle on hover (mouse only). The sun turns slowly and is a real button that pauses and plays it
// (WCAG 2.2.2); under prefers-reduced-motion it starts paused.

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

/**
 * The hero composition: three shapes with clear weight (owner, after 8.5): a large lemon lake, a medium ultramarine
 * pebble on its lower right edge and the small vermilion sun at its lower left edge. Below breakpoint.desktop the
 * frame is at most layout.hero.frame.max-width; from it the frame fills its grid columns behind the headline.
 */
export function HeroComposition() {
  return (
    <div className="relative w-full max-breakpoint-desktop:max-w-layout-hero-frame-max-width aspect-square">
      <Placed slot="left-layout-hero-shape-lake-left top-layout-hero-shape-lake-top w-layout-hero-shape-lake-width rotate-(--layout-hero-shape-lake-rotate)">
        <Shape name="lake" color="color.shape.3" playful className={shapeFill} />
      </Placed>
      <Placed slot="left-layout-hero-shape-pebble-left top-layout-hero-shape-pebble-top w-layout-hero-shape-pebble-width rotate-(--layout-hero-shape-pebble-rotate)">
        <Shape name="pebble" color="color.shape.1" playful className={shapeFill} />
      </Placed>
      <Sun />
    </div>
  );
}
