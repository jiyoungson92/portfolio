// The CSS variable check must pass on the generated CSS and fail on a broken var() reference.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCssVars, externalVarsFrom, loadCssVarsInput } from "../css-vars.mjs";

const input = await loadCssVarsInput();

test("generated tokens.css and tailwind-theme.css have no broken var() references", () => {
  const r = checkCssVars(input);
  assert.equal(r.ok, true, JSON.stringify(r.missing, null, 2));
  assert.ok(r.referenced > 100, `only ${r.referenced} references scanned`);
});

test("the dark block's primitive references resolve to :root definitions (the Style Dictionary warning)", () => {
  const tokens = input.files.find((f) => f.file.endsWith("tokens.css")).css;
  const dark = tokens.slice(tokens.indexOf('[data-theme="dark"]'));
  assert.match(dark, /var\(--color-warm-900\)/);
  assert.equal(checkCssVars({ files: [{ file: "dark-only.css", css: dark }], external: [] }).ok, false, "dark block alone should not define primitives");
  assert.equal(checkCssVars(input).ok, true);
});

test("a deliberately broken reference fails, with file and line", () => {
  const files = structuredClone(input.files);
  files[0].css += "\n:root {\n  --color-broken: var(--color-does-not-exist);\n}\n";
  const r = checkCssVars({ files, external: input.external });
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing.map((m) => m.name), ["--color-does-not-exist"]);
  assert.equal(r.missing[0].file, files[0].file);
  assert.equal(r.missing[0].line, files[0].css.split("\n").length - 2);
});

test("a fallback does not excuse a broken reference, and nested var() are checked", () => {
  const css = ":root { --a: 1px; --b: var(--missing-one, var(--a)); --c: var(--a, var(--missing-two)); }";
  const r = checkCssVars({ files: [{ file: "t.css", css }], external: [] });
  assert.deepEqual(r.missing.map((m) => m.name), ["--missing-one", "--missing-two"]);
});

test("next/font variables from src/app/fonts.ts count as defined (set at runtime on <html>)", () => {
  assert.deepEqual(externalVarsFrom('const a = X({ variable: "--font-a" }); const b = Y({ variable: "--font-b" });'), ["--font-a", "--font-b"]);
  assert.ok(input.external.includes("--font-inter"));
  const r = checkCssVars({ files: input.files, external: [] });
  assert.ok(r.missing.some((m) => m.name === "--font-inter"), "without fonts.ts the font variables are missing");
});
