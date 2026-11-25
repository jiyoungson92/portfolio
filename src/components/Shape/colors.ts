/** Decorative shape colors: only the color.shape.* tokens. */
export const SHAPE_COLORS = ["color.shape.1", "color.shape.2", "color.shape.3", "color.shape.4"] as const;
export type ShapeColor = (typeof SHAPE_COLORS)[number];

/** Colors a pattern may use: the shape colors plus paper (the page background). */
export type PatternColor = ShapeColor | "color.background.page";

/** Token name → the Shape component token variable (tokens/component/shape.json). */
export function shapeColorVar(token: PatternColor): string {
  const key = token === "color.background.page" ? "paper" : token.slice("color.shape.".length);
  return `var(--shape-color-${key})`;
}
