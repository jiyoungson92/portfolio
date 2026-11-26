// The hard-coded value check must flag raw values and non-token Tailwind classes, and allow only tokens and the documented reset values.
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { checkHardcoded, loadHardcodedInput, parseAllowedResets, tailwindTokenVars } from "../hardcoded.mjs";
import { ROOT, loadTokens } from "../../lib/tokens.mjs";

const allowed = parseAllowedResets(readFileSync(path.join(ROOT, "docs/tokens.md"), "utf8"));
const { primitive, semantic, component } = await loadTokens({ mode: "light" });
const vars = tailwindTokenVars({ primitive, semantic, component });
const css = (content) => checkHardcoded({ allowed, vars, files: [{ path: "x.css", content }] });
const tsx = (content, file = "X.tsx") => checkHardcoded({ allowed, vars, files: [{ path: file, content }] });
const values = (r) => r.findings.map((f) => f.value);

test("allowed reset values come from docs/tokens.md", () => {
  assert.deepEqual(allowed, ["0", "none", "inherit", "100%", "auto"]);
});

// --- Tailwind classes -------------------------------------------------------

test("Tailwind arbitrary values fail: p-[13px], bg-[#333], with variants too", () => {
  const r = tsx(`export const A = () => <div className="flex p-[13px] bg-[#333] hover:text-[22px] md:w-[calc(var(--space-24)*2)]" />;`);
  assert.equal(r.ok, false);
  assert.deepEqual(values(r), ["p-[13px]", "bg-[#333]", "hover:text-[22px]", "md:w-[calc(var(--space-24)*2)]"]);
  assert.match(r.findings[0].context, /arbitrary value/);
  assert.equal(r.findings[0].line, 1);
});

test("Tailwind arbitrary properties fail", () => {
  const r = tsx(`const c = "[mask-type:alpha] hover:[--scroll-offset:56px]";`);
  assert.deepEqual(values(r), ["[mask-type:alpha]", "hover:[--scroll-offset:56px]"]);
});

test("reset values may be written as arbitrary values: m-[0], w-[100%], min-w-[0]", () => {
  const r = tsx(`const c = "m-[0] w-[100%] min-w-[0] h-[auto] [&>img]:block [&>:is(img,svg)]:w-full";`);
  assert.equal(r.ok, true, JSON.stringify(r.findings));
});

test("bare numbers with a unit fail: border-2, duration-150, rotate-45, opacity-50; border alone is 1px", () => {
  const r = tsx(`const c = "border-2 duration-150 rotate-45 -rotate-3 opacity-50 outline-offset-2 focus-visible:outline-2 border border-t";`);
  assert.deepEqual(values(r), ["border-2", "duration-150", "rotate-45", "-rotate-3", "opacity-50", "outline-offset-2", "focus-visible:outline-2", "border", "border-t"]);
});

test("variable shorthand: only token variables without a theme class pass", () => {
  const ok = tsx(`const c = "duration-(--button-transition-duration) border-(length:--card-border-width) outline-offset-(--button-focus-ring-offset)";`);
  assert.equal(ok.ok, true, JSON.stringify(ok.findings));
  const bad = tsx(`const c = "bg-(--color-text-primary) p-(--my-padding)";`);
  assert.deepEqual(values(bad), ["bg-(--color-text-primary)", "p-(--my-padding)"]);
  assert.match(bad.findings[0].context, /use bg-color-text-primary/);
  assert.match(bad.findings[1].context, /not a token variable/);
});

test("token classes, static utilities and unitless counts pass", () => {
  const r = tsx(`const c = "bg-button-primary-background-default enabled:hover:bg-button-primary-background-hover px-button-padding-x-md text-heading-size-display-lg gap-space-4 grid grid-cols-3 inline-flex w-full h-auto motion-safe:hover:animate-shape-wiggle";`);
  assert.equal(r.ok, true, JSON.stringify(r.findings));
});

test("CSS @apply is checked like class strings", () => {
  const r = css(".a {\n  @apply flex p-[13px];\n}\n");
  assert.deepEqual(r.findings.map((f) => [f.line, f.value]), [[2, "p-[13px]"]]);
});

test("a broken copy of Button.tsx fails on exactly the changed class", () => {
  const source = readFileSync(path.join(ROOT, "src/components/Button/Button.tsx"), "utf8");
  const broken = source.replace("px-button-padding-x-md", "px-[13px]").replace("bg-button-primary-background-default ", "bg-[#333] ");
  assert.notEqual(broken, source);
  const r = checkHardcoded({ allowed, vars, files: [{ path: "src/components/Button/Button.tsx", content: broken }] });
  assert.deepEqual(values(r).sort(), ["bg-[#333]", "px-[13px]"]);
});

test("the loader reads a project root: a component with p-[13px] fails", () => {
  const root = mkdtempSync(path.join(tmpdir(), "hardcoded-"));
  mkdirSync(path.join(root, "src/components/Bad"), { recursive: true });
  mkdirSync(path.join(root, "docs"));
  cpSync(path.join(ROOT, "docs/tokens.md"), path.join(root, "docs/tokens.md"));
  cpSync(path.join(ROOT, "tokens"), path.join(root, "tokens"), { recursive: true });
  writeFileSync(path.join(root, "src/components/Bad/Bad.tsx"), `export const Bad = () => <p className="p-[13px] text-color-text-primary" />;\n`);
  return loadHardcodedInput(root).then((input) => {
    const r = checkHardcoded(input);
    assert.equal(r.ok, false);
    assert.deepEqual(r.findings.map((f) => [f.file, f.line, f.value]), [["src/components/Bad/Bad.tsx", 1, "p-[13px]"]]);
  });
});

// --- Token tiers: no primitives in components and pages ---------------------

test("components and pages fail on primitive classes and variables", () => {
  const component = tsx(
    `const c = "gap-space-4 bg-color-warm-900 hover:text-color-ultramarine-500 rounded-radius-lg font-font-family-inter duration-(--motion-duration-short) border-(length:--border-width-1)";
const s = { color: "var(--color-warm-900)" };`,
    "src/components/Thing/Thing.tsx",
  );
  assert.deepEqual(values(component), ["gap-space-4", "bg-color-warm-900", "hover:text-color-ultramarine-500", "rounded-radius-lg", "font-font-family-inter", "duration-(--motion-duration-short)", "border-(length:--border-width-1)", "var(--color-warm-900)"]);
  assert.match(component.findings[0].context, /primitive token in a component or page/);
  const page = tsx(`export default function Page() { return <main className="p-space-8 bg-color-background-page" />; }`, "src/app/about/page.tsx");
  assert.deepEqual(values(page), ["p-space-8"]);
  const outsideCss = css(".x {\n  color: var(--color-warm-900);\n}\n"); // x.css: not in src/components or src/app
  assert.equal(outsideCss.ok, true, "outside components and pages the tier rule does not apply");
  const componentCss = checkHardcoded({ allowed, vars, files: [{ path: "src/components/Thing/Thing.css", content: ".x {\n  color: var(--color-warm-900);\n  @apply gap-space-2;\n}\n" }] });
  assert.deepEqual(componentCss.findings.map((f) => [f.line, f.value]).sort(), [[2, "var(--color-warm-900)"], [3, "gap-space-2"]]);
});

test("components and pages may use semantic and component tokens", () => {
  const r = tsx(
    `const c = "text-color-text-primary bg-color-background-page px-space-control-padding-x-md rounded-radius-control font-font-family-body px-button-padding-x-md rounded-card-radius duration-(--button-transition-duration) border-(length:--card-border-width) outline-offset-(--focus-ring-offset)";
const s = { color: "var(--shape-color-1)", gap: "var(--space-stack-md)" };`,
    "src/components/Thing/Thing.tsx",
  );
  assert.equal(r.ok, true, JSON.stringify(r.findings));
});

test("a component token whose name ends like a primitive is not mistaken for one", () => {
  const extra = tailwindTokenVars({ primitive, semantic, component: [...component, { path: ["badge", "radius", "lg"], type: "dimension" }] });
  const r = checkHardcoded({ allowed, vars: extra, files: [{ path: "src/components/Badge/Badge.tsx", content: `const c = "rounded-badge-radius-lg";` }] });
  assert.equal(r.ok, true, JSON.stringify(r.findings));
});

test("stories and Storybook docs pages may use primitives (layout and token demos)", () => {
  const story = tsx(`const c = "grid gap-space-4"; const s = { height: "calc(var(--space-24) * 3)" };`, "src/components/Thing/Thing.stories.tsx");
  const docs = tsx(`const c = "text-font-size-100 rounded-radius-sm";`, "src/stories/TokenDocs.tsx");
  assert.equal(story.ok, true, JSON.stringify(story.findings));
  assert.equal(docs.ok, true, JSON.stringify(docs.findings));
});

test("the real Button.tsx with a primitive class fails", () => {
  const source = readFileSync(path.join(ROOT, "src/components/Button/Button.tsx"), "utf8");
  const broken = source.replace("bg-button-primary-background-default ", "bg-color-warm-900 ");
  const r = checkHardcoded({ allowed, vars, files: [{ path: "src/components/Button/Button.tsx", content: broken }] });
  assert.deepEqual(values(r), ["bg-color-warm-900"]);
});

// --- Raw values (CSS and TS) ----------------------------------------------

test("#333 in CSS fails with file and line", () => {
  const r = css(".a {\n  margin: 0;\n  color: #333;\n}\n");
  assert.equal(r.ok, false);
  assert.deepEqual(r.findings.map((f) => [f.file, f.line, f.value]), [["x.css", 3, "#333"]]);
});

test("rgb(), hsl() and px/rem/% lengths fail in CSS", () => {
  const r = css(".a { background: rgb(0, 0, 0); color: hsl(0 0% 10%); padding: 8px; gap: 1.5rem; width: 50%; }");
  assert.deepEqual(values(r), ["rgb()", "hsl()", "0%", "10%", "8px", "1.5rem", "50%"]);
});

test("CSS: reset values, token variables, unitless numbers and comments pass", () => {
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
