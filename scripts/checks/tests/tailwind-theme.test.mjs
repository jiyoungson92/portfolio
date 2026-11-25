// The Tailwind setup must be token-only: default theme classes produce no CSS, token classes do,
// and the generated theme covers every token (docs/tokens.md → Tailwind).
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { test } from "node:test";
import { tailwindEntries, tailwindNamespace } from "../../lib/tailwind.mjs";
import { ROOT, loadTokens } from "../../lib/tokens.mjs";

const require = createRequire(path.join(ROOT, "package.json"));
const postcss = require("postcss");
const tailwind = require("@tailwindcss/postcss");
const GLOBALS = path.join(ROOT, "src/app/globals.css");

/** Builds src/app/globals.css with extra class candidates and returns the CSS. */
async function build(classes) {
  const css = readFileSync(GLOBALS, "utf8") + `\n@source inline(${JSON.stringify(classes.join(" "))});\n`;
  return (await postcss([tailwind()]).process(css, { from: GLOBALS })).css;
}
/** True when the CSS has a rule for exactly this class (not just a longer class that starts with it). */
// (The classes tested here are plain letters, digits and dashes, so they need no CSS escaping.)
const has = (css, cls) => new RegExp(String.raw`\.${cls}(?=[\s{:,])`).test(css);

test("Tailwind's default theme is off: default classes produce no CSS", async () => {
  const defaults = ["bg-red-500", "text-gray-900", "p-4", "m-0", "gap-2", "text-lg", "font-sans", "font-bold", "rounded", "rounded-lg", "leading-tight", "tracking-wide", "shadow-md", "ease-in-out", "max-w-md", "w-64"];
  const css = await build(defaults);
  assert.deepEqual(defaults.filter((c) => has(css, c)), []);
});

test("token classes produce CSS that uses the token variable", async () => {
  const css = await build(["bg-color-background-page", "px-button-padding-x-md", "text-heading-size-display-lg", "font-font-family-body", "font-font-weight-body", "rounded-card-radius", "tracking-heading-letter-spacing-display-lg", "leading-font-line-height-body", "ease-button-transition-easing"]);
  for (const [cls, decl] of [
    ["bg-color-background-page", "background-color: var(--color-background-page)"],
    ["px-button-padding-x-md", "padding-inline: var(--button-padding-x-md)"],
    ["text-heading-size-display-lg", "font-size: var(--heading-size-display-lg)"],
    ["font-font-family-body", "font-family: var(--font-family-body)"],
    ["font-font-weight-body", "font-weight: var(--font-weight-body)"],
    ["rounded-card-radius", "border-radius: var(--card-radius)"],
    ["tracking-heading-letter-spacing-display-lg", "letter-spacing: var(--heading-letter-spacing-display-lg)"],
    ["leading-font-line-height-body", "line-height: var(--font-line-height-body)"],
    ["ease-button-transition-easing", "transition-timing-function: var(--button-transition-easing)"],
  ]) {
    assert.ok(has(css, cls), `${cls} missing`);
    assert.ok(css.includes(decl), `${decl} missing`);
  }
});

test("the generated theme is up to date and has one entry per token with a namespace", async () => {
  const { primitive, semantic, component } = await loadTokens({ mode: "light" });
  const entries = tailwindEntries([...primitive, ...semantic, ...component]);
  const theme = readFileSync(path.join(ROOT, "src/styles/tailwind-theme.css"), "utf8");
  assert.match(theme, /@theme inline \{\n {2}--\*: initial;/);
  for (const e of entries.filter((x) => x.themeVar)) assert.ok(theme.includes(`  ${e.themeVar}: var(${e.cssVar});`), `${e.themeVar} missing; run npm run tokens`);
  const lines = theme.split("\n").filter((l) => /^ {2}--[\w-]+: var\(/.test(l));
  assert.equal(lines.length, entries.filter((x) => x.themeVar).length);
});

test("a token with no mapping rule fails loudly", () => {
  assert.throws(() => tailwindNamespace({ path: ["shadow", "md"], type: "shadow" }), /No Tailwind namespace rule for token shadow.md/);
  assert.equal(tailwindNamespace({ path: ["button", "transition", "duration"], type: "duration" }), null);
  assert.equal(tailwindNamespace({ path: ["card", "padding"], type: "dimension" }), "spacing");
});
