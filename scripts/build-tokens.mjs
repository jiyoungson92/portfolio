// Builds src/styles/tokens.css from the DTCG JSON in tokens/.
// Run with: npm run tokens
//
// Two Style Dictionary passes share the same primitives:
//   1. base  -> :root                 (all primitives + semantic typography + light colors)
//   2. dark  -> [data-theme="dark"]   (only the semantic colors from color.dark.json)
// The results are joined into one CSS file.

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import StyleDictionary from "style-dictionary";

const OUTPUT = "src/styles/tokens.css";

const HEADER = [
  "/**",
  " * 자동 생성 파일 — 직접 수정 금지 (Auto-generated, do not edit).",
  " * 원본: tokens/*.json · 빌드: npm run tokens",
  " */",
].join("\n");

// Units (see docs/tokens.md): tokens are authored in px. Font sizes and spacing
// are output in rem (16px = 1rem) so they follow the browser's font-size setting.
// Other dimensions (radius, future border widths) stay in px.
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

const PRIMITIVES = "tokens/primitive/**/*.json";

const base = new StyleDictionary({
  source: [PRIMITIVES, "tokens/semantic/typography.json", "tokens/semantic/color.light.json"],
  platforms: { css: cssPlatform({ selector: ":root" }) },
  log: { verbosity: "default" },
});

const dark = new StyleDictionary({
  source: [PRIMITIVES, "tokens/semantic/typography.json", "tokens/semantic/color.dark.json"],
  platforms: {
    css: cssPlatform(
      { selector: '[data-theme="dark"]' },
      (token) => token.filePath.endsWith("semantic/color.dark.json"),
    ),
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
