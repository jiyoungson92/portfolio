// Shared helpers for reading the DTCG tokens in tokens/.
// Used by scripts/figma-sync and scripts/checks. (scripts/build-tokens.mjs uses Style Dictionary.)

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");

export const readJson = async (p) => JSON.parse(await readFile(path.isAbsolute(p) ? p : path.join(ROOT, p), "utf8"));
export const listJson = async (dir, root = ROOT) =>
  (await readdir(path.join(root, dir))).filter((f) => f.endsWith(".json")).sort().map((f) => path.join(root, dir, f));

/** Flattens a DTCG tree into { path: string[], type, value, description } (type is inherited from groups). */
export function flatten(node, trail = [], inheritedType, out = []) {
  const type = node.$type ?? inheritedType;
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || !child || typeof child !== "object") continue;
    const p = [...trail, key];
    if ("$value" in child) out.push({ path: p, type: child.$type ?? type, value: child.$value, description: child.$description });
    else flatten(child, p, type, out);
  }
  return out;
}

/** DTCG $type → Figma variable type. */
export const FIGMA_TYPE = {
  color: "COLOR",
  dimension: "FLOAT",
  number: "FLOAT",
  fontWeight: "FLOAT",
  duration: "FLOAT",
  fontFamily: "STRING",
  cubicBezier: "STRING",
};

/** "#rrggbb" → {r,g,b}; "#rrggbbaa" → {r,g,b,a} (0–1). */
export function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
  return h.length === 8 ? { r: n(0), g: n(2), b: n(4), a: n(6) } : { r: n(0), g: n(2), b: n(4) };
}

/** Token types Figma variables can hold. Others (shadow: a Figma effect style, not a variable) are not synced. */
export const isFigmaVariable = (token) => token.type in FIGMA_TYPE;

/** A raw (non-reference) token value as Figma stores it: color {r,g,b}, px/ms number, or string. */
export function rawValue(token) {
  const v = token.value;
  switch (token.type) {
    case "color":
      return hexToRgb(v);
    case "dimension":
    case "duration":
      return parseFloat(String(v));
    case "number":
    case "fontWeight":
      return Number(v);
    case "fontFamily":
      return (Array.isArray(v) ? v : [v]).map((f) => (/\s/.test(f) ? `'${f}'` : f)).join(", ");
    case "cubicBezier":
      return `cubic-bezier(${v.join(", ")})`;
    default:
      throw new Error(`Unsupported token type ${token.type} at ${token.path.join(".")}`);
  }
}

/** "{color.gray.900}" → "color.gray.900" (or null if not a single reference). */
export const refPath = (v) => {
  const m = /^\{([^{}]+)\}$/.exec(String(v));
  return m ? m[1] : null;
};
/** "{color.gray.900}" → "color/gray/900" (Figma variable name), or null. */
export const refName = (v) => {
  const p = refPath(v);
  return p ? p.split(".").join("/") : null;
};
/** Token path → Figma variable name: color.text.primary → color/text/primary. */
export const figmaName = (dotted) => dotted.split(".").join("/");

/**
 * Loads tokens for one color mode (from `root`/tokens; tests pass a fixture root).
 * Returns { primitive, semantic, component } arrays of flattened tokens (with `name` = dotted path)
 * and `resolve(name)` → the primitive token a name finally points to.
 */
export async function loadTokens({ mode = "light", root = ROOT } = {}) {
  const load = async (files) => {
    const out = [];
    for (const f of files) out.push(...flatten(await readJson(f)).map((t) => ({ ...t, name: t.path.join("."), file: path.relative(root, f) })));
    return out;
  };
  const semanticFiles = (await listJson("tokens/semantic", root)).filter((f) => {
    if (f.endsWith("color.light.json")) return mode === "light";
    if (f.endsWith("color.dark.json")) return mode === "dark";
    return true;
  });
  const primitive = await load(await listJson("tokens/primitive", root));
  const semantic = await load(semanticFiles);
  const component = await load(await listJson("tokens/component", root));
  const byName = new Map([...primitive, ...semantic, ...component].map((t) => [t.name, t]));
  const resolve = (name, seen = new Set()) => {
    const t = byName.get(name);
    if (!t) throw new Error(`Unknown token ${name}`);
    const ref = refPath(t.value);
    if (!ref) return t;
    if (seen.has(name)) throw new Error(`Reference cycle at ${name}`);
    seen.add(name);
    return resolve(ref, seen);
  };
  return { primitive, semantic, component, byName, resolve };
}
