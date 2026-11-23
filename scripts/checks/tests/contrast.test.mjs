// The contrast check must fail below the threshold and ignore exempt pairs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkContrast, contrastRatio } from "../contrast.mjs";
import { loadTokens, readJson } from "../../lib/tokens.mjs";

const pairs = await readJson("checks/contrast-pairs.json");
const tokens = await loadTokens({ mode: "light" });
const resolveColor = (n) => tokens.resolve(n).value;

test("WCAG ratio: black on white is 21:1, same color is 1:1", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#ffffff") * 100) / 100, 21);
  assert.equal(contrastRatio("#808080", "#808080"), 1);
});

test("current light tokens pass every rule", () => {
  const r = checkContrast({ pairs, resolveColor });
  assert.equal(r.ok, true, JSON.stringify(r.rows.filter((x) => x.status === "fail"), null, 2));
});

test("a pair below the threshold fails (gray.300 text on page)", () => {
  const p = structuredClone(pairs);
  p.rules.push({ id: "bad", fg: "color.gray.300", bg: ["color.background.page"], kind: "text", rule: "test" });
  const r = checkContrast({ pairs: p, resolveColor });
  assert.equal(r.ok, false);
  const row = r.rows.find((x) => x.id === "bad");
  assert.equal(row.status, "fail");
  assert.ok(row.ratio < 4.5);
});

test("changing a primitive so border.strong drops below 3:1 fails", () => {
  const r = checkContrast({ pairs, resolveColor: (n) => (n === "color.border.strong" ? "#c7c7c7" : resolveColor(n)) });
  assert.equal(r.ok, false);
  assert.ok(r.rows.some((x) => x.id === "border-strong" && x.status === "fail"));
});

test("exempt pairs are reported but never fail", () => {
  const r = checkContrast({ pairs, resolveColor });
  const exempt = r.rows.filter((x) => x.status === "exempt");
  assert.ok(exempt.some((x) => x.ratio < x.min));
});
