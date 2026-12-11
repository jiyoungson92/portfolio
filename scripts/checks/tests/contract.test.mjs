// The contract check must fail on drift and pass on known differences.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { checkContract, codeComponentsFromManifest } from "../contract.mjs";
import { ROOT, loadTokens, readJson } from "../../lib/tokens.mjs";

// A frozen, consistent snapshot (fixtures/consistent), so these tests check the checker,
// not whether the live project happens to be in sync with Figma right now.
const FIXTURE = path.join(ROOT, "scripts/checks/tests/fixtures/consistent");
const sb = await readJson(path.join(FIXTURE, "components.json"));
const figma = await readJson(path.join(FIXTURE, "figma-manifest.json"));
const known = await readJson("checks/known-differences.json");
const tokens = await loadTokens({ mode: "light", root: FIXTURE });
const run = (overrides = {}) =>
  checkContract({ codeComponents: codeComponentsFromManifest(sb), tokens, figma, known, ...overrides });
const statusOf = (r, area, subject) => r.rows.find((x) => x.area === area && x.subject === subject)?.status;
const findVar = (f, col, name) => f.variables.collections.find((c) => c.name === col).variables.find((v) => v.name === name);

test("a consistent snapshot of code and Figma passes", () => {
  const r = run();
  assert.equal(r.ok, true, JSON.stringify(r.failing, null, 2));
  assert.ok(r.counts.match > 100);
});

test("renamed Button in Figma → missing + extra, fails", () => {
  const f = structuredClone(figma);
  f.components.find((c) => c.name === "Button").name = "Btn";
  const r = run({ figma: f });
  assert.equal(r.ok, false);
  assert.equal(statusOf(r, "component", "Button"), "missing");
  assert.equal(statusOf(r, "component", "Btn"), "extra");
  assert.match(r.failing.find((x) => x.subject === "Button").suggestion, /Create component "Button"/);
});

test("Figma variant value removed → mismatch with a fix suggestion", () => {
  const f = structuredClone(figma);
  const size = f.components.find((c) => c.name === "Button").properties.find((p) => p.name === "size");
  size.variantOptions = ["md"];
  const r = run({ figma: f });
  assert.equal(r.ok, false);
  const row = r.rows.find((x) => x.subject === "Button.size");
  assert.equal(row.status, "mismatch");
  assert.match(row.suggestion, /add sm/);
});

test("a variant value only in code is a mismatch unless listed as variant-code-only", () => {
  const f = structuredClone(figma);
  const size = f.components.find((c) => c.name === "Button").properties.find((p) => p.name === "size");
  size.variantOptions = ["md"];
  const listed = { differences: [{ id: "new-sm", match: { type: "variant-code-only", component: "Button", prop: "size", value: "sm" } }] };
  assert.equal(statusOf(run({ figma: f, known: listed }), "property", "Button.size"), "known");
  // Another value, or a value Figma has and code doesn't, is not hidden by it.
  const other = { differences: [{ id: "x", match: { type: "variant-code-only", component: "Button", prop: "size", value: "lg" } }] };
  assert.equal(statusOf(run({ figma: f, known: other }), "property", "Button.size"), "mismatch");
  size.variantOptions = ["md", "xl"];
  assert.equal(statusOf(run({ figma: f, known: listed }), "property", "Button.size"), "mismatch");
});

test("primitive color changed in Figma → mismatch on the primitive and on the semantic that resolves to it", () => {
  const f = structuredClone(figma);
  findVar(f, "Primitive", "color/gray/900").valuesByMode.value = { color: "#333333", alpha: 1 };
  const r = run({ figma: f });
  assert.equal(r.ok, false);
  assert.equal(statusOf(r, "variable", "Primitive/color/gray/900"), "mismatch");
  assert.equal(statusOf(r, "variable", "Semantic/color/text/primary"), "mismatch");
});

test("semantic alias pointing elsewhere → mismatch", () => {
  const f = structuredClone(figma);
  findVar(f, "Semantic", "color/text/primary").valuesByMode.light = { alias: "color/gray/800" };
  const r = run({ figma: f });
  assert.equal(statusOf(r, "variable", "Semantic/color/text/primary"), "mismatch");
  assert.match(r.failing.find((x) => x.subject === "Semantic/color/text/primary").suggestion, /alias color\/gray\/900/);
});

test("unbound value in a Figma layer → mismatch", () => {
  const f = structuredClone(figma);
  f.components.find((c) => c.name === "Card").layers[0].unbound = ["fills[0]"];
  assert.equal(run({ figma: f }).ok, false);
});

test("a difference that is not in the known list fails; the same one listed passes", () => {
  const f = structuredClone(figma);
  f.components.find((c) => c.name === "Heading").properties.push({ name: "weight", type: "VARIANT", defaultValue: "bold", variantOptions: ["bold"] });
  assert.equal(statusOf(run({ figma: f }), "property", "Heading.weight"), "extra");
  const k = structuredClone(known);
  k.differences.push({ id: "test", match: { type: "prop-figma-only", component: "Heading", prop: "weight" }, reason: "test" });
  const r = run({ figma: f, known: k });
  assert.equal(statusOf(r, "property", "Heading.weight"), "known");
  assert.equal(r.ok, true);
});

test("a code prop whose type the manifest can't read → mismatch that points at the code", () => {
  const comps = codeComponentsFromManifest(sb).map((c) => (c.name === "Button" ? { ...c, props: { ...c.props, size: { kind: "other", raw: "ButtonSize" } } } : c));
  const r = run({ codeComponents: comps });
  const row = r.rows.find((x) => x.subject === "Button.size");
  assert.equal(row.status, "mismatch");
  assert.match(row.suggestion, /Fix the code, not Figma/);
});

test("a code-only component is missing unless the known list says it's code-only", () => {
  const extra = [...codeComponentsFromManifest(sb), { name: "Pattern", props: {} }];
  const strict = run({ codeComponents: extra, known: { differences: [] } });
  assert.equal(strict.rows.find((x) => x.subject === "Pattern").status, "missing");
  const r = run({ codeComponents: extra });
  assert.equal(r.rows.find((x) => x.subject === "Pattern").status, "known");
  assert.equal(r.ok, true);
});

test("without known differences the real data fails (the list is doing the work)", () => {
  assert.equal(run({ known: { differences: [] } }).ok, false);
});

test("CLI exits non-zero on a broken Figma manifest", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "contract-"));
  const f = structuredClone(figma);
  f.components = f.components.filter((c) => c.name !== "Text");
  writeFileSync(path.join(dir, "figma.json"), JSON.stringify(f));
  assert.throws(
    () => execFileSync(process.execPath, ["scripts/checks/index.mjs", "--only=contract"], { cwd: ROOT, env: { ...process.env, CHECKS_FIGMA_MANIFEST: path.join(dir, "figma.json") }, stdio: "pipe" }),
    (e) => e.status === 1 && /Create component "Text"/.test(String(e.stdout)),
  );
});

test("a shadow token is missing unless the known list has its token type; see-through colors compare their alpha", () => {
  const shadow = { path: ["shadow", "md"], name: "shadow.md", type: "shadow", value: { color: "#00000020", offsetX: "0px", offsetY: "8px", blur: "24px", spread: "0px" } };
  const scrim = { path: ["color", "scrim"], name: "color.scrim", type: "color", value: "#11223366" };
  const withExtra = { ...tokens, primitive: [...tokens.primitive, shadow, scrim] };
  const f = structuredClone(figma);
  f.variables.collections.find((c) => c.name === "Primitive").variables.push({ name: "color/scrim", type: "COLOR", valuesByMode: { value: { color: "#112233", alpha: 0.4 } } });

  const r = run({ tokens: withExtra, figma: f, known: { differences: [] } });
  assert.equal(statusOf(r, "variable", "Primitive/shadow/md"), "missing");
  assert.equal(statusOf(r, "variable", "Primitive/color/scrim"), "match");

  const listed = run({ tokens: withExtra, figma: f, known: { differences: [{ id: "shadow", match: { type: "token-type", tokenType: "shadow" } }] } });
  assert.equal(statusOf(listed, "variable", "Primitive/shadow/md"), "known");

  findVar(f, "Primitive", "color/scrim").valuesByMode.value.alpha = 1;
  assert.equal(statusOf(run({ tokens: withExtra, figma: f }), "variable", "Primitive/color/scrim"), "mismatch");
});

test("a code-only variable is missing unless listed as variable-code-only; a changed value only as variable-value", () => {
  const f = structuredClone(figma);
  const col = f.variables.collections.find((c) => c.name === "Semantic");
  col.variables = col.variables.filter((v) => v.name !== "color/text/primary");
  findVar(f, "Primitive", "color/gray/900").valuesByMode.value = { color: "#333333", alpha: 1 };
  const strict = run({ figma: f, known: { differences: [] } });
  assert.equal(statusOf(strict, "variable", "Semantic/color/text/primary"), "missing");
  assert.equal(statusOf(strict, "variable", "Primitive/color/gray/900"), "mismatch");
  const listed = run({
    figma: f,
    known: {
      differences: [
        { id: "new", match: { type: "variable-code-only", collection: "Semantic", variable: "color/text/primary" } },
        { id: "changed", match: { type: "variable-value", collection: "Primitive", variable: "color/gray/900" } },
      ],
    },
  });
  assert.equal(statusOf(listed, "variable", "Semantic/color/text/primary"), "known");
  assert.equal(statusOf(listed, "variable", "Primitive/color/gray/900"), "known");
  // A variable-value entry never hides a variable that is simply missing.
  const wrongType = run({ figma: f, known: { differences: [{ id: "x", match: { type: "variable-value", collection: "Semantic", variable: "color/text/primary" } }] } });
  assert.equal(statusOf(wrongType, "variable", "Semantic/color/text/primary"), "missing");
});
