// Generates the Figma scripts for a code → Figma sync (docs/figma.md).
// Run: node scripts/figma-sync/build-sync.mjs [--replace]
// Output: scripts/figma-sync/out/variables.js and components.js (git-ignored).
// Each output is passed as-is to the Figma MCP `use_figma` tool. Values come from
// tokens/*.json and component JSDoc, never typed by hand.

import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.join(ROOT, "scripts/figma-sync/out");
const REPLACE = process.argv.includes("--replace");

const readJson = async (p) => JSON.parse(await readFile(path.join(ROOT, p), "utf8"));
const listJson = async (dir) =>
  (await readdir(path.join(ROOT, dir))).filter((f) => f.endsWith(".json")).sort().map((f) => `${dir}/${f}`);

// ---------- flatten DTCG ----------
function flatten(node, trail = [], inheritedType, out = []) {
  const type = node.$type ?? inheritedType;
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || !child || typeof child !== "object") continue;
    const p = [...trail, key];
    if ("$value" in child) out.push({ path: p, type: child.$type ?? type, value: child.$value, description: child.$description });
    else flatten(child, p, type, out);
  }
  return out;
}

// ---------- value conversion ----------
const FIGMA_TYPE = {
  color: "COLOR",
  dimension: "FLOAT",
  number: "FLOAT",
  fontWeight: "FLOAT",
  duration: "FLOAT",
  fontFamily: "STRING",
  cubicBezier: "STRING",
};
function hexToRgb(hex) {
  const h = hex.replace("#", "");
  const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
  return { r: n(0), g: n(2), b: n(4) };
}
function rawValue(token) {
  const v = token.value;
  switch (token.type) {
    case "color":
      return hexToRgb(v);
    case "dimension":
    case "duration":
      return parseFloat(String(v)); // px / ms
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
const refName = (v) => {
  const m = /^\{([^{}]+)\}$/.exec(String(v));
  return m ? m[1].split(".").join("/") : null;
};

// Semantic scopes: where each role may be picked in Figma. Primitives are hidden ([]).
function semanticScopes(p) {
  const [a, b] = p;
  if (a === "color") {
    if (b === "background") return ["FRAME_FILL", "SHAPE_FILL"];
    if (b === "text") return ["TEXT_FILL"];
    if (b === "border" || b === "focus") return ["STROKE_COLOR"];
    return ["ALL_FILLS", "STROKE_COLOR"]; // interactive, accent
  }
  if (a === "space") return ["GAP"];
  if (a === "radius") return ["CORNER_RADIUS"];
  if (a === "size") return ["WIDTH_HEIGHT"];
  if (a === "border-width") return ["STROKE_FLOAT"];
  if (a === "focus") return p[2] === "width" ? ["STROKE_FLOAT"] : [];
  if (a === "font" && b === "family") return ["FONT_FAMILY"];
  if (a === "font" && b === "size") return ["FONT_SIZE"];
  if (a === "font" && b === "weight") return ["FONT_WEIGHT"];
  return []; // line-height (ratio, see docs/figma.md), motion
}

function toVariable(token, scopes, values) {
  return {
    name: token.path.join("/"),
    type: FIGMA_TYPE[token.type],
    scopes,
    web: `var(--${token.path.join("-")})`,
    description: token.description,
    values,
  };
}

// ---------- collections ----------
const primitiveTokens = [];
for (const f of await listJson("tokens/primitive")) primitiveTokens.push(...flatten(await readJson(f)));
const primitive = {
  name: "Primitive",
  modes: ["value"],
  tokens: primitiveTokens.map((t) => toVariable(t, [], { value: { value: rawValue(t) } })),
};

const semanticFiles = (await listJson("tokens/semantic")).filter((f) => !f.endsWith("color.dark.json"));
const semanticTokens = [];
for (const f of semanticFiles) semanticTokens.push(...flatten(await readJson(f)));
const dark = new Map(flatten(await readJson("tokens/semantic/color.dark.json")).map((t) => [t.path.join("/"), t]));
const semantic = {
  name: "Semantic",
  modes: ["light", "dark"],
  tokens: semanticTokens.map((t) => {
    const name = t.path.join("/");
    const values = { light: { alias: refName(t.value) } };
    if (dark.has(name)) values.dark = { alias: refName(dark.get(name).value) };
    return toVariable(t, semanticScopes(t.path), values);
  }),
};
for (const t of semantic.tokens) for (const v of Object.values(t.values)) if (!v.alias) throw new Error(`Semantic ${t.name} is not a reference`);

// ---------- component data from code ----------
async function jsdoc(name) {
  const src = await readFile(path.join(ROOT, `src/components/${name}/${name}.tsx`), "utf8");
  const exportAt = src.search(new RegExp(`export function ${name}\\b`));
  const start = src.lastIndexOf("/**", exportAt);
  const end = src.indexOf("*/", start);
  if (exportAt < 0 || start < 0 || end > exportAt || src.slice(end + 2, exportAt).trim()) {
    throw new Error(`No JSDoc directly above export function ${name}`);
  }
  return src
    .slice(start + 3, end)
    .split("\n")
    .map((l) => l.replace(/^\s*\* ?/, ""))
    .join("\n")
    .replace(/\*\*/g, "")
    .replace(/^@import (.*)$/m, "Import: $1")
    .trim();
}
const buttonTokens = await readJson("tokens/component/button.json");
const ref = (v) => refName(v.$value);
const bc = buttonTokens.button;
const colorsFor = (variant) => {
  const c = bc[variant];
  const pickState = (prop, state) => (c[prop]?.[state] ? ref(c[prop][state]) : c[prop]?.default ? ref(c[prop].default) : null);
  const out = {};
  for (const state of ["default", "hover", "disabled"]) {
    out[state] = {
      background: pickState("background", state),
      text: pickState("text", state),
      // primary has no border tokens: its border reuses the background (docs/components.md)
      border: c.border ? pickState("border", state) : pickState("background", state),
    };
  }
  return out;
};
// Line height is a unitless ratio in code; Figma gets it as a percent (not bindable, see docs/figma.md).
const lineHeightOf = (semanticRef) => {
  const sem = semanticTokens.find((t) => t.path.join(".") === semanticRef);
  const primitiveName = refName(sem.value).split("/").join(".");
  const prim = primitiveTokens.find((t) => t.path.join(".") === primitiveName);
  return Math.round(Number(prim.value) * 100);
};

const componentData = {
  replace: REPLACE,
  names: ["Button", "Heading", "Text", "Card"],
  descriptions: Object.fromEntries(await Promise.all(["Button", "Heading", "Text", "Card"].map(async (n) => [n, await jsdoc(n)]))),
  button: {
    variants: ["primary", "secondary"],
    sizes: ["md", "sm"],
    states: ["default", "hover", "focus-visible", "disabled"],
    colors: { primary: colorsFor("primary"), secondary: colorsFor("secondary") },
    lineHeightPercent: lineHeightOf("font.line-height.control"),
  },
  heading: {
    sizes: ["display-lg", "display-md", "display-sm", "title-lg", "title-md", "title-sm"],
    lineHeightPercent: { display: lineHeightOf("font.line-height.display"), title: lineHeightOf("font.line-height.title") },
  },
  text: { sizes: ["lg", "md", "sm"], tones: ["primary", "secondary"], lineHeightPercent: lineHeightOf("font.line-height.body") },
  card: { exampleWidth: 320 },
};

// ---------- emit ----------
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
async function emit(template, data, outName) {
  const src = await readFile(path.join(ROOT, "scripts/figma-sync/figma", template), "utf8");
  const code = src.replace("/*__DATA__*/", JSON.stringify(data));
  new AsyncFunction("figma", code); // syntax check (top-level await/return are valid inside)
  await writeFile(path.join(OUT, outName), code);
  return code.length;
}
await mkdir(OUT, { recursive: true });
const sizes = {
  "variables.js": await emit("variables.figma.js", { primitive, semantic }, "variables.js"),
  "components.js": await emit("components.figma.js", componentData, "components.js"),
};
console.log(`✓ Primitive ${primitive.tokens.length}, Semantic ${semantic.tokens.length} variables`);
for (const [f, n] of Object.entries(sizes)) console.log(`✓ scripts/figma-sync/out/${f} (${(n / 1024).toFixed(1)} KB)`);
