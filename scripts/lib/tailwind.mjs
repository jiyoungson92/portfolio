// Token → Tailwind theme mapping (docs/tokens.md → "Tailwind").
// Shared by scripts/build-tokens.mjs (writes src/styles/tailwind-theme.css) and
// scripts/checks/hardcoded.mjs (knows which token variables have no theme class).
//
// Rule: every token gets exactly one Tailwind theme variable
//   --{namespace}-{token name}   e.g. color.background.page → --color-color-background-page → bg-color-background-page
// so a class is always "utility + token name". Tokens whose CSS property has no Tailwind theme
// namespace (durations, border/outline widths, outline offsets) get no theme variable; use them with
// the variable shorthand instead, e.g. duration-(--button-transition-duration).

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
    case "number":
      if (has(path, "line-height")) return "leading";
      break;
    case "dimension":
      if (has(path, "letter-spacing")) return "tracking";
      if (has(path, "font-size") || (["font", "heading", "text"].includes(path[0]) && has(path, "size"))) return "text";
      if (has(path, "radius")) return "radius";
      if (has(path, "border-width", "focus-ring") || (path[0] === "focus" && path[1] === "ring")) return null; // border-(length:--…), outline-(length:--…), outline-offset-(--…)
      if (path[0] === "space" || path[0] === "size" || has(path, "padding", "padding-x", "padding-y", "gap", "min-height")) return "spacing";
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
