import type { PatternColor, ShapeColor } from "./colors";

// Tailwind class names, written out in full so Tailwind finds them in the source.

/** Shape fill (currentColor) per shape color token. */
export const SHAPE_TEXT_CLASS: Record<ShapeColor, string> = {
  "color.shape.1": "text-shape-color-1",
  "color.shape.2": "text-shape-color-2",
  "color.shape.3": "text-shape-color-3",
  "color.shape.4": "text-shape-color-4",
};

/** SVG fill per pattern color token (Pattern background and motif). */
export const PATTERN_FILL_CLASS: Record<PatternColor, string> = {
  "color.shape.1": "fill-shape-color-1",
  "color.shape.2": "fill-shape-color-2",
  "color.shape.3": "fill-shape-color-3",
  "color.shape.4": "fill-shape-color-4",
  "color.background.page": "fill-shape-color-paper",
};

/** Paper-like wiggle on hover, turned around the element's own center. Also used by Pattern for each pebble. */
export const PLAYFUL_CLASS = "transform-fill origin-center motion-safe:hover:animate-shape-wiggle";
