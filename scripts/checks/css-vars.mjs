// CSS variable reference check: every var(--x) in the generated CSS (tokens.css, tailwind-theme.css)
// must point at a custom property defined in that CSS, or at an external one set at runtime
// (the next/font variables declared in src/app/fonts.ts). A broken reference silently falls back to
// the property's initial value in the browser, so it is a failure even when var() has a fallback.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { ROOT } from "../lib/tokens.mjs";

export const GENERATED_CSS = ["src/styles/tokens.css", "src/styles/tailwind-theme.css"];
const FONTS_FILE = "src/app/fonts.ts";

/** Custom properties set outside the generated CSS: next/font `variable: "--font-…"` in src/app/fonts.ts. */
export function externalVarsFrom(fontsSource) {
  return [...fontsSource.matchAll(/variable:\s*"(--[\w-]+)"/g)].map((m) => m[1]);
}

/**
 * @param {{files: {file: string, css: string}[], external: string[]}} input
 * @returns {{name: "css-vars", ok: boolean, defined: number, referenced: number, missing: {name: string, file: string, line: number}[]}}
 */
export function checkCssVars({ files, external }) {
  const defined = new Set(external);
  for (const { css } of files) for (const m of css.matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1]);
  const missing = [];
  let referenced = 0;
  for (const { file, css } of files) {
    css.split("\n").forEach((text, i) => {
      for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) {
        referenced++;
        if (!defined.has(m[1])) missing.push({ name: m[1], file, line: i + 1 });
      }
    });
  }
  return { name: "css-vars", ok: missing.length === 0, defined: defined.size, referenced, missing };
}

export async function loadCssVarsInput() {
  const files = await Promise.all(GENERATED_CSS.map(async (file) => ({ file, css: await readFile(path.join(ROOT, file), "utf8") })));
  const external = externalVarsFrom(await readFile(path.join(ROOT, FONTS_FILE), "utf8"));
  return { files, external };
}
