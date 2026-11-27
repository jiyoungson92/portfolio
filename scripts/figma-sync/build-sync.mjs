// Generates the Figma scripts for a code → Figma sync (docs/figma.md).
// Run: node scripts/figma-sync/build-sync.mjs [--replace]
// Output: scripts/figma-sync/out/variables.js, components.js, shapes.js and text.js (git-ignored).
// Each output is passed as-is to the Figma MCP `use_figma` tool. Values come from
// tokens/*.json and component JSDoc, never typed by hand.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { FIGMA_TYPE, ROOT, flatten, hexToRgb, isFigmaVariable, listJson, loadTokens, rawValue, readJson, refName } from "../lib/tokens.mjs";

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
  if (a === "layout") {
    if (b === "grid" || b === "hero") return []; // column counts: layout code, not a Figma property
    if (b === "content" || b === "panel" || (b === "card" && p[2] === "min-width")) return ["WIDTH_HEIGHT"];
    return ["GAP"]; // padding, section and card gaps, floating offset
  }
  if (a === "breakpoint") return []; // a media query, not a Figma property
  if (a === "radius") return ["CORNER_RADIUS"];
  if (a === "size") return ["WIDTH_HEIGHT"];
  if (a === "border-width") return ["STROKE_FLOAT"];
  if (a === "focus") return p[2] === "width" ? ["STROKE_FLOAT"] : [];
  if (a === "font" && b === "family") return ["FONT_FAMILY"];
  if (a === "font" && b === "size") return ["FONT_SIZE"];
  if (a === "font" && b === "weight") return ["FONT_WEIGHT"];
  return []; // line-height (ratio, see docs/figma.md), motion, shadow (not a variable)
}

function toVariable(token, scopes, values) {
  return {
    name: token.path.join("/"),
    type: FIGMA_TYPE[token.type],
    ...(scopes.length ? { scopes } : {}), // empty scopes (hidden) are the template's default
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

// ---------- extend: new variants and components, in place (extend.figma.js) ----------
const readingSrc = await readFile(path.join(ROOT, "src/components/ReadingController/reading.ts"), "utf8");
const presets = [...readingSrc.matchAll(/\{ id: "([^"]+)", label: "([^"]+)", breadth: "[^"]+", depth: "[^"]+", description: "([^"]+)" \}/g)].map((m) => ({ id: m[1], label: m[2], description: m[3] }));
if (presets.length !== 4) throw new Error("Could not read the 4 PRESETS from reading.ts");
const shadowToken = primitiveShadow("shadow.md");
function primitiveShadow(name) {
  const t = tk.byName.get(name);
  const { r, g, b, a = 1 } = hexToRgb(t.value.color);
  return { color: { r, g, b, a }, offset: { x: parseFloat(t.value.offsetX), y: parseFloat(t.value.offsetY) }, radius: parseFloat(t.value.blur), spread: parseFloat(t.value.spread) };
}
const extendData = {
  fonts: {
    body: fontOf("font.family.body", "font.weight.body"),
    bodyStrong: fontOf("font.family.body", "font.weight.body-strong"),
    headingTitle: fontOf("heading.font-family.title-md", "heading.font-weight.title-md", "heading.letter-spacing.title-md"),
    hero: fontOf("heading.font-family.hero", "heading.font-weight.hero", "heading.letter-spacing.hero"),
    section: fontOf("heading.font-family.section", "heading.font-weight.section", "heading.letter-spacing.section"),
  },
  lineHeight: {
    body: lineHeightOf("font.line-height.body"),
    bodyStrong: lineHeightOf("font.line-height.control"),
    headingTitle: lineHeightOf("font.line-height.title"),
    display: lineHeightOf("font.line-height.display"),
  },
  shadow: shadowToken,
  descriptions: Object.fromEntries(await Promise.all(["Heading", "Button", "SiteHeader", "ReadingController", "Dialog", "AskChat"].map(async (n) => [n, await jsdoc(n)]))),
  heading: [
    { size: "hero", cloneFrom: "display-lg", font: "hero", sizeVar: "font/size/hero" },
    { size: "section", cloneFrom: "display-md", font: "section", sizeVar: "font/size/section" },
  ],
  button: {
    sizes: ["md", "sm"],
    states: ["default", "hover", "focus-visible", "disabled"],
    text: Object.fromEntries(["default", "hover", "disabled"].map((st) => [st, ref(bc.text.text[st])])),
  },
  siteHeader: { exampleWidth: 960, links: ["Work", "About", "Contact"] },
  reading: {
    title: "How much time do you have?",
    subtitle: "It follows you into every case.",
    presets,
    selectedPreset: "5min",
    summary: "5 min read",
    breadths: ["Selected", "Recent", "All"],
    depths: ["Brief", "Standard", "Deep"],
    selectedCell: [0, 1],
  },
  ask: {
    suggestions: ["[placeholder] Suggested question 1", "[placeholder] Suggested question 2"],
    messages: [
      ["question", "You asked", "[placeholder] A question"],
      ["answer", "Answer", "[placeholder] An answer."],
    ],
  },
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
  "extend.js": await emit("extend.figma.js", extendData, "extend.js"),
};
// variables + extend in one use_figma call (fewer MCP calls): each part runs in its own scope.
{
  // Comment lines and indentation are dropped: use_figma accepts at most 50,000 characters.
  const part = async (f) =>
    (await readFile(path.join(OUT, f), "utf8"))
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("//"))
      .join("\n");
  const code = [
    "// variables.js then extend.js in one call (generated by build-sync.mjs).",
    `const variables = await (async () => {\n${await part("variables.js")}\n})();`,
    `if (variables.aliasErrors && variables.aliasErrors.length) return { variables, extend: "skipped: alias errors" };`,
    `const extend = await (async () => {\n${await part("extend.js")}\n})();`,
    "return { variables, extend };",
  ].join("\n");
  new AsyncFunction("figma", code);
  if (code.length > 50000) throw new Error(`variables-extend.js is ${code.length} characters; use_figma accepts 50,000. Run variables.js and extend.js separately.`);
  await writeFile(path.join(OUT, "variables-extend.js"), code);
  sizes["variables-extend.js"] = code.length;
}
console.log(`✓ Primitive ${primitive.tokens.length}, Semantic ${semantic.tokens.length} variables`);
for (const [f, n] of Object.entries(sizes)) console.log(`✓ scripts/figma-sync/out/${f} (${(n / 1024).toFixed(1)} KB)`);
