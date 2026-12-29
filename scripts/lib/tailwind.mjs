// Token → Tailwind theme mapping (docs/tokens.md → "Tailwind").
// Shared by scripts/build-tokens.mjs (writes src/styles/tailwind-theme.css) and
// scripts/checks/hardcoded.mjs (knows which token variables have no theme class).
//
// Rule: every token gets exactly one Tailwind theme variable
//   --{namespace}-{token name}   e.g. color.background.page → --color-color-background-page → bg-color-background-page
// so a class is always "utility + token name". Tokens whose CSS property has no Tailwind theme
// namespace (durations, border/outline widths, outline offsets) get no theme variable; use them with
// the variable shorthand instead, e.g. duration-(--button-transition-duration).
// Two exceptions to "theme variable = var(--token)":
//   - breakpoints are written with their literal value (media queries can't read var()), see LITERAL_NAMESPACES;
//   - grid templates Tailwind can't write without an arbitrary value get generated @utility rules (tailwindUtilities).

/** Token CSS variable name (same as Style Dictionary's name/kebab): ["font","size","body","md"] → "font-size-body-md". */
export const tokenVarName = (path) => path.join("-");

const has = (path, ...segments) => segments.some((s) => path.includes(s));

/**
 * Tailwind theme namespace for one token, or null when Tailwind has no theme namespace for its property.
 * Throws for a token no rule covers, so a new kind of token needs a decision here (and in docs/tokens.md).
 * @param {{path: string[], type: string}} token
 */
export function tailwindNamespace({ path, type }) {
  const name = path.join(".");
  switch (type) {
    case "color":
      return "color";
    case "fontFamily":
      return "font";
    case "fontWeight":
      return "font-weight";
    case "cubicBezier":
      return "ease";
    case "duration":
      return null; // duration-(--…)
    case "shadow":
      return "shadow"; // shadow-shadow-floating
    case "number":
      if (has(path, "line-height")) return "leading";
      if (path[0] === "ratio" || has(path, "aspect")) return "aspect"; // aspect-layout-aspect-media
      if (path[0] === "column" || (path[0] === "layout" && has(path, "grid", "span"))) return null; // col-span-(--…); grid columns: tailwindUtilities
      if (has(path, "scale")) return null; // scale-(--…): Tailwind's scale utilities take bare numbers only
      if (path[0] === "count" || path[0] === "proportion" || has(path, "scallop")) return null; // read only in CSS (calc), e.g. the scalloped Dialog mask
      break;
    case "dimension":
      if (path[0] === "breakpoint") return "breakpoint"; // variant breakpoint-desktop: (literal value, see LITERAL_NAMESPACES)
      if (path[0] === "blur" || has(path, "backdrop-blur")) return "blur"; // backdrop-blur-site-header-backdrop-blur
      if (has(path, "letter-spacing")) return "tracking";
      if (has(path, "font-size") || (["font", "heading", "text"].includes(path[0]) && has(path, "size"))) return "text";
      if (has(path, "radius")) return "radius";
      if (has(path, "border-width", "focus-ring") || (path[0] === "focus" && path[1] === "ring")) return null; // border-(length:--…), outline-(length:--…), outline-offset-(--…)
      if (path[0] === "angle" || has(path, "rotate")) return null; // rotate-(--…): Tailwind's rotate utilities take bare numbers only
      if (path[0] === "percent" || path[0] === "measure" || has(path, "media-width")) return "spacing"; // primitives behind layout.* (left/top/w/max-w)
      if (path[0] === "space" || path[0] === "size" || path[0] === "layout" || has(path, "padding", "padding-x", "padding-y", "gap", "chips-gap", "min-height", "cell-min-height", "dot-size", "icon-size", "max-width", "height", "offset")) return "spacing";
      break;
  }
  throw new Error(`No Tailwind namespace rule for token ${name} ($type ${type}). Add one in scripts/lib/tailwind.mjs and docs/tokens.md.`);
}

/** All theme entries for a token list: [{ themeVar, cssVar, namespace, token }] (namespace null → no theme variable). */
export function tailwindEntries(tokens) {
  return tokens.map((token) => {
    const namespace = tailwindNamespace(token);
    const cssVar = `--${tokenVarName(token.path)}`;
    return { token, namespace, cssVar, themeVar: namespace ? `--${namespace}-${tokenVarName(token.path)}` : null };
  });
}

/** Namespaces Tailwind needs as literal values (media queries can't use var()). Written in a plain @theme block. */
export const LITERAL_NAMESPACES = new Set(["breakpoint"]);

/**
 * Generated @utility rules for layout tokens that Tailwind can only express with an arbitrary value:
 *   layout.grid.columns       → grid-cols-layout-grid-columns: repeat(var(--…), minmax(0, 1fr))
 *   layout.card.min-width.*   → grid-cols-fill-layout-card-min-width-*: as many columns as fit, each at
 *                               least the min width (never wider than the container), no breakpoints
 * @param {Array<{path: string[]}>} tokens
 * @returns {Array<{className: string, css: string}>}
 */
export function tailwindUtilities(tokens) {
  const out = [];
  for (const { path } of tokens) {
    const name = tokenVarName(path);
    if (path.join(".") === "layout.grid.columns")
      out.push({ className: `grid-cols-${name}`, css: `grid-template-columns: repeat(var(--${name}), minmax(0, 1fr));` });
    if (path.slice(0, 3).join(".") === "layout.card.min-width")
      out.push({ className: `grid-cols-fill-${name}`, css: `grid-template-columns: repeat(auto-fill, minmax(min(var(--${name}), 100%), 1fr));` });
  }
  return out;
}
