/** Decorative shape colors: only the color.shape.* tokens. */
// Spelled out so react-docgen and the components manifest can read the values.
export type ShapeColor = "color.shape.1" | "color.shape.2" | "color.shape.3" | "color.shape.4";
export const SHAPE_COLORS: readonly ShapeColor[] = ["color.shape.1", "color.shape.2", "color.shape.3", "color.shape.4"];

/** Colors a pattern may use: the shape colors plus paper (the page background). */
export type PatternColor = ShapeColor | "color.background.page";

/** Token name → the Shape component token variable (tokens/component/shape.json). */
export function shapeColorVar(token: PatternColor): string {
  const key = token === "color.background.page" ? "paper" : token.slice("color.shape.".length);
  return `var(--shape-color-${key})`;
}
