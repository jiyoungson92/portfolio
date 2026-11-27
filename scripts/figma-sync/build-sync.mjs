// Generates the Figma scripts for a code → Figma sync (docs/figma.md).
// Run: node scripts/figma-sync/build-sync.mjs [--replace]
// Output: scripts/figma-sync/out/variables.js, components.js, shapes.js and text.js (git-ignored).
// Each output is passed as-is to the Figma MCP `use_figma` tool. Values come from
// tokens/*.json and component JSDoc, never typed by hand.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { FIGMA_TYPE, ROOT, flatten, isFigmaVariable, listJson, loadTokens, rawValue, readJson, refName } from "../lib/tokens.mjs";

const OUT = path.join(ROOT, "scripts/figma-sync/out");
const REPLACE = process.argv.includes("--replace");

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
for (const f of await listJson("tokens/primitive")) primitiveTokens.push(...flatten(await readJson(f)).filter(isFigmaVariable));
const primitive = {
  name: "Primitive",
  modes: ["value"],
  tokens: primitiveTokens.map((t) => toVariable(t, [], { value: { value: rawValue(t) } })),
};

const semanticFiles = (await listJson("tokens/semantic")).filter((f) => !f.endsWith("color.dark.json"));
const semanticTokens = [];
for (const f of semanticFiles) semanticTokens.push(...flatten(await readJson(f)).filter(isFigmaVariable));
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

// Figma fonts from the tokens: the primitive font.family key names the font
// (font.family.bricolage-grotesque → "Bricolage Grotesque"), the weight picks the style.
const tk = await loadTokens({ mode: "light" });
const WEIGHT_STYLES = { 400: ["Regular"], 500: ["Medium"], 600: ["SemiBold", "Semi Bold"], 700: ["Bold"] };
const familyName = (key) => key.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const fontOf = (familyToken, weightToken, letterSpacingToken = "font.letter-spacing.body") => {
  const family = tk.resolve(familyToken);
  if (family.path[0] !== "font" || family.path[1] !== "family") throw new Error(`${familyToken} does not resolve to a font.family primitive`);
  const weight = Number(tk.resolve(weightToken).value);
  if (!WEIGHT_STYLES[weight]) throw new Error(`No Figma style name for font weight ${weight} (${weightToken})`);
  const em = parseFloat(String(tk.resolve(letterSpacingToken).value));
  return { family: familyName(family.path[2]), weight, styles: WEIGHT_STYLES[weight], letterSpacingPercent: Math.round(em * 10000) / 100 };
};
const HEADING_SIZES = ["display-lg", "display-md", "display-sm", "title-lg", "title-md", "title-sm"];
const fonts = {
  button: fontOf("button.font-family", "button.font-weight"),
  text: fontOf("text.font-family", "text.font-weight"),
  heading: Object.fromEntries(HEADING_SIZES.map((s) => [s, fontOf(`heading.font-family.${s}`, `heading.font-weight.${s}`, `heading.letter-spacing.${s}`)])),
};

const componentData = {
  replace: REPLACE,
  names: ["Button", "Heading", "Text", "Card"],
  fonts,
  descriptions: Object.fromEntries(await Promise.all(["Button", "Heading", "Text", "Card"].map(async (n) => [n, await jsdoc(n)]))),
  button: {
    variants: ["primary", "secondary"],
    sizes: ["md", "sm"],
    states: ["default", "hover", "focus-visible", "disabled"],
    colors: { primary: colorsFor("primary"), secondary: colorsFor("secondary") },
    lineHeightPercent: lineHeightOf("font.line-height.control"),
  },
  heading: {
    sizes: HEADING_SIZES,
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
// ---------- Shape set (path data from src/components/Shape/shapes.ts) ----------
async function shapeData() {
  const src = await readFile(path.join(ROOT, "src/components/Shape/shapes.ts"), "utf8");
  const shapes = {};
  for (const m of src.matchAll(/"([a-z0-9-]+)":\s*\{\s*viewBox:\s*"([^"]+)",\s*d:\s*\[([\s\S]*?)\],/g)) {
    shapes[m[1]] = { viewBox: m[2], d: [...m[3].matchAll(/"([^"]+)"/g)].map((x) => x[1]) };
  }
  if (Object.keys(shapes).length === 0) throw new Error("No shapes parsed from shapes.ts");
  return { replace: REPLACE, defaultColor: "color/shape/1", baseSize: 96, description: await jsdoc("Shape"), shapes };
}

await mkdir(OUT, { recursive: true });
const sizes = {
  "variables.js": await emit("variables.figma.js", { primitive, semantic }, "variables.js"),
  "components.js": await emit("components.figma.js", componentData, "components.js"),
  "shapes.js": await emit("shapes.figma.js", await shapeData(), "shapes.js"),
  "text.js": await emit("text.figma.js", { fonts }, "text.js"),
};
console.log(`✓ Primitive ${primitive.tokens.length}, Semantic ${semantic.tokens.length} variables`);
for (const [f, n] of Object.entries(sizes)) console.log(`✓ scripts/figma-sync/out/${f} (${(n / 1024).toFixed(1)} KB)`);
