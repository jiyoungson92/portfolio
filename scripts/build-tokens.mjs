// Builds src/styles/tokens.css and src/styles/tailwind-theme.css from the DTCG JSON in tokens/.
// Run with: npm run tokens (also runs automatically before dev, build and Storybook)
//
// 1. Check reference direction: component -> semantic -> primitive. Fails the build otherwise.
// 2. Two Style Dictionary passes share the same primitives:
//    base -> :root                (primitives + semantic (light colors) + component)
//    dark -> [data-theme="dark"]  (only the semantic colors from color.dark.json)
// 3. The results are joined into one CSS file (tokens.css).
// 4. The Tailwind theme (tailwind-theme.css) is generated from the same base tokens: the default
//    Tailwind theme is switched off and every token becomes one theme variable that points at the
//    token's CSS variable (mapping rules: scripts/lib/tailwind.mjs, docs/tokens.md → "Tailwind").

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import StyleDictionary from "style-dictionary";
import { tailwindEntries } from "./lib/tailwind.mjs";

const OUTPUT = "src/styles/tokens.css";
const TAILWIND_OUTPUT = "src/styles/tailwind-theme.css";
const TIERS = ["primitive", "semantic", "component"];
const DARK_FILE = "tokens/semantic/color.dark.json";

const HEADER = [
  "/**",
  " * 자동 생성 파일 — 직접 수정 금지 (Auto-generated, do not edit).",
  " * 원본: tokens/*.json · 빌드: npm run tokens",
  " */",
].join("\n");

// ---------------------------------------------------------------------------
// Source files per tier
// ---------------------------------------------------------------------------
const listJson = async (dir) => {
  const entries = await readdir(dir, { recursive: true });
  return entries.filter((f) => f.endsWith(".json")).map((f) => path.join(dir, f)).sort();
};
const files = Object.fromEntries(
  await Promise.all(TIERS.map(async (tier) => [tier, await listJson(`tokens/${tier}`)])),
);

// ---------------------------------------------------------------------------
// Reference-direction check (docs/naming.md, docs/tokens.md)
//   semantic  -> must reference a primitive
//   component -> must reference a semantic
// ---------------------------------------------------------------------------
const ALLOWED_TARGET = { semantic: "primitive", component: "semantic" };
const REFERENCE = /^\{([^{}]+)\}$/;

const collectTokens = (node, trail, out) => {
  if (node && typeof node === "object" && "$value" in node) {
    out.push({ path: trail.join("."), value: node.$value });
    return;
  }
  for (const [key, child] of Object.entries(node ?? {})) {
    if (!key.startsWith("$")) collectTokens(child, [...trail, key], out);
  }
};

const tierOf = new Map(); // token path -> tier
const tokensByTier = { primitive: [], semantic: [], component: [] };
for (const tier of TIERS) {
  for (const file of files[tier]) {
    const found = [];
    collectTokens(JSON.parse(await readFile(file, "utf8")), [], found);
    for (const token of found) {
      tierOf.set(token.path, tier);
      tokensByTier[tier].push({ ...token, file });
    }
  }
}

const errors = [];
for (const tier of ["semantic", "component"]) {
  for (const { path: tokenPath, value, file } of tokensByTier[tier]) {
    const match = typeof value === "string" ? REFERENCE.exec(value) : null;
    if (!match) {
      errors.push(`${file}: ${tokenPath} must be a single reference like {…}, got ${JSON.stringify(value)}`);
      continue;
    }
    const target = match[1];
    const targetTier = tierOf.get(target);
    if (!targetTier) errors.push(`${file}: ${tokenPath} references unknown token {${target}}`);
    else if (targetTier !== ALLOWED_TARGET[tier])
      errors.push(
        `${file}: ${tier} token ${tokenPath} references ${targetTier} {${target}}; ${tier} tokens may only reference ${ALLOWED_TARGET[tier]} tokens`,
      );
  }
}
if (errors.length) {
  console.error(`✗ Token reference check failed (${errors.length}):\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log("✓ Reference direction OK (component → semantic → primitive)");

// ---------------------------------------------------------------------------
// Units (docs/tokens.md): authored in px. Font sizes and spacing are output in
// rem (16px = 1rem). Small fixed values (radius, size, border widths) stay px.
// ---------------------------------------------------------------------------
const ROOT_FONT_SIZE_PX = 16;
const isRemScale = (token) =>
  token.$type === "dimension" &&
  (token.path[0] === "space" || (token.path[0] === "font" && token.path[1] === "size"));

StyleDictionary.registerTransform({
  name: "size/px-to-rem-scales",
  type: "value",
  filter: isRemScale,
  transform: (token) => {
    const match = /^(-?\d*\.?\d+)px$/.exec(String(token.$value));
    if (!match) return token.$value;
    const px = Number(match[1]);
    return px === 0 ? "0" : `${px / ROOT_FONT_SIZE_PX}rem`;
  },
});

const TRANSFORMS = [...StyleDictionary.hooks.transformGroups.css, "size/px-to-rem-scales"];

// No file header inside each pass; the single header above is written once.
const cssPlatform = (options, filter) => ({
  transforms: TRANSFORMS,
  files: [
    {
      destination: "tokens.css",
      format: "css/variables",
      ...(filter ? { filter } : {}),
      options: { outputReferences: true, showFileHeader: false, ...options },
    },
  ],
});

const base = new StyleDictionary({
  source: [...files.primitive, ...files.semantic.filter((f) => f !== DARK_FILE), ...files.component],
  platforms: { css: cssPlatform({ selector: ":root" }) },
  log: { verbosity: "default" },
});

const dark = new StyleDictionary({
  source: [...files.primitive, DARK_FILE],
  platforms: {
    css: cssPlatform({ selector: '[data-theme="dark"]' }, (token) => token.filePath.endsWith(DARK_FILE)),
  },
  log: { verbosity: "default" },
});

const render = async (sd) => {
  const [file] = await sd.formatPlatform("css");
  return file.output.trim();
};

const css = [HEADER, await render(base), await render(dark)].join("\n\n") + "\n";

await mkdir(path.dirname(OUTPUT), { recursive: true });
await writeFile(OUTPUT, css);
console.log(`✓ Wrote ${OUTPUT}`);

// ---------------------------------------------------------------------------
// Tailwind theme (token-only). `inline` makes each utility use the token variable directly
// (e.g. .bg-color-background-page { background-color: var(--color-background-page) }), so dark mode
// and any later token change flow through tokens.css. `--*: initial` removes every default theme
// value (colors, spacing scale, fonts, radii, …), so only token classes exist.
// ---------------------------------------------------------------------------
const { allTokens } = await base.getPlatformTokens("css");
const entries = tailwindEntries(allTokens.map((t) => ({ path: t.path, type: t.$type })));
const tokenVars = new Set(entries.map((e) => e.cssVar));
const clash = entries.filter((e) => e.themeVar && tokenVars.has(e.themeVar));
if (clash.length) {
  console.error(`✗ Tailwind theme variable would overwrite a token variable: ${clash.map((e) => e.themeVar).join(", ")}`);
  process.exit(1);
}
const themed = entries.filter((e) => e.themeVar);
const varOnly = entries.filter((e) => !e.themeVar);
const themeCss = [
  HEADER,
  "",
  "/* Tailwind theme: tokens only (docs/tokens.md → Tailwind). Class = utility + token name, e.g. bg-color-background-page. */",
  "/* No theme namespace in Tailwind, use the variable shorthand: " + varOnly.map((e) => e.cssVar).join(", ") + " */",
  "@theme inline {",
  "  --*: initial;",
  ...themed.map((e) => `  ${e.themeVar}: var(${e.cssVar});`),
  "}",
  "",
].join("\n");
await writeFile(TAILWIND_OUTPUT, themeCss);
console.log(`✓ Wrote ${TAILWIND_OUTPUT} (${themed.length} theme variables, ${varOnly.length} variable-shorthand only)`);
