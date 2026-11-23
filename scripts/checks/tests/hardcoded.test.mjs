// The hard-coded value check must flag raw colors and sizes and allow only the documented reset values.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { checkHardcoded, loadHardcodedInput, parseAllowedResets } from "../hardcoded.mjs";
import { ROOT } from "../../lib/tokens.mjs";

const allowed = parseAllowedResets(readFileSync(path.join(ROOT, "docs/tokens.md"), "utf8"));
const css = (content) => checkHardcoded({ allowed, files: [{ path: "x.module.css", content }] });
const tsx = (content) => checkHardcoded({ allowed, files: [{ path: "X.tsx", content }] });

test("allowed reset values come from docs/tokens.md", () => {
  assert.deepEqual(allowed, ["0", "none", "inherit", "100%", "auto"]);
});

test("#333 in CSS fails with file and line", () => {
  const r = css(".a {\n  margin: 0;\n  color: #333;\n}\n");
  assert.equal(r.ok, false);
  assert.deepEqual(r.findings.map((f) => [f.file, f.line, f.value]), [["x.module.css", 3, "#333"]]);
});

test("rgb(), hsl() and px/rem/% lengths fail", () => {
  const r = css(".a { background: rgb(0, 0, 0); color: hsl(0 0% 10%); padding: 8px; gap: 1.5rem; width: 50%; }");
  assert.deepEqual(r.findings.map((f) => f.value), ["rgb()", "hsl()", "0%", "10%", "8px", "1.5rem", "50%"]);
});

test("reset values, token variables, unitless numbers and comments pass", () => {
  const r = css(`.a {
  margin: 0;
  width: 100%;
  height: auto;
  border: none;
  color: inherit;
  padding: var(--space-4) var(--space-2);
  flex: 1 1 calc(var(--space-24) * 3);
  /* color: #fff; padding: 4px; */
}`);
  assert.equal(r.ok, true, JSON.stringify(r.findings));
});

test("TSX: color strings and inline style numbers fail; token strings pass", () => {
  const r = tsx(`// padding: 44px in a comment is fine
export const A = () => (
  <div style={{ color: "rgb(0,0,0)", padding: 12, margin: 0, gap: "var(--space-2)" }} data-x="16px">
    <svg viewBox="0 0 16 9" />
  </div>
);`);
  assert.deepEqual(r.findings.map((f) => [f.line, f.value]).sort(), [[3, "12"], [3, "16px"], [3, "rgb()"]]);
});

test("current src/ has no hard-coded values", async () => {
  const r = checkHardcoded(await loadHardcodedInput());
  assert.equal(r.ok, true, JSON.stringify(r.findings, null, 2));
  assert.ok(!r.allowed.includes("8px"));
});
