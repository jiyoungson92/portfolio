// Runs the deterministic checks and prints the results as tables. Exit code 1 if any check fails.
// Usage: node scripts/checks/index.mjs [--only=contract,hardcoded,contrast,css-vars,content,conflict-markers]
// Needs storybook-static/manifests/components.json (npm run build-storybook) for the contract check.

import { existsSync } from "node:fs";
import path from "node:path";
import { checkConflictMarkers, loadConflictMarkersInput } from "./conflict-markers.mjs";
import { checkContent, loadContentInput } from "./content.mjs";
import { checkContract, codeComponentsFromManifest } from "./contract.mjs";
import { checkContrast } from "./contrast.mjs";
import { checkCssVars, loadCssVarsInput } from "./css-vars.mjs";
import { checkHardcoded, loadHardcodedInput } from "./hardcoded.mjs";
import { ROOT, loadTokens, readJson } from "../lib/tokens.mjs";

// Paths can be overridden (used by tests to feed broken manifests to the real CLI).
const SB_MANIFEST = process.env.CHECKS_SB_MANIFEST ?? "storybook-static/manifests/components.json";
const FIGMA_MANIFEST = process.env.CHECKS_FIGMA_MANIFEST ?? "manifests/figma-manifest.json";

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const only = onlyArg ? onlyArg.slice(7).split(",") : ["contract", "hardcoded", "contrast", "css-vars", "content", "conflict-markers"];

const table = (headers, rows) =>
  [`| ${headers.join(" | ")} |`, `| ${headers.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.map((c) => String(c ?? "").replace(/\|/g, "\\|")).join(" | ")} |`)].join("\n");
const LABEL = { match: "match", mismatch: "mismatch", missing: "missing", extra: "extra", known: "known" };

const results = [];

if (only.includes("contract")) {
  console.log("\n## Contract (code ↔ Figma)\n");
  for (const f of [SB_MANIFEST, FIGMA_MANIFEST]) {
    if (!existsSync(path.isAbsolute(f) ? f : path.join(ROOT, f))) {
      console.log(`✗ Missing ${f}. ${f === SB_MANIFEST ? "Run `npm run build-storybook` (or `npm run check`)." : "Export it with figma-plugin/ (docs/architecture.md)."}`);
      results.push({ name: "contract", ok: false });
    }
  }
  if (!results.some((r) => r.name === "contract")) {
    const r = checkContract({
      codeComponents: codeComponentsFromManifest(await readJson(SB_MANIFEST)),
      tokens: await loadTokens({ mode: "light" }),
      figma: await readJson(FIGMA_MANIFEST),
      known: await readJson("checks/known-differences.json"),
    });
    results.push(r);
    const areas = [...new Set(r.rows.map((x) => x.area))];
    console.log(
      table(
        ["Area", ...Object.values(LABEL)],
        areas.map((a) => [a, ...Object.keys(LABEL).map((s) => r.rows.filter((x) => x.area === a && x.status === s).length)]),
      ),
    );
    if (r.failing.length) {
      console.log("\n### Not matching (Figma must change — code is the source of truth)\n");
      console.log(table(["Status", "Area", "Subject", "Code", "Figma"], r.failing.map((x) => [LABEL[x.status], x.area, x.subject, x.code, x.figma])));
      console.log("\n### Suggested Figma fixes (not applied)\n");
      r.failing.forEach((x, i) => console.log(`${i + 1}. ${x.subject}: ${x.suggestion}`));
      console.log("\nAfter fixing Figma, re-export manifests/figma-manifest.json with the plugin and run the check again.");
    }
    const known = r.rows.filter((x) => x.status === "known");
    console.log(`\nKnown differences not counted (${known.length}): ${known.map((x) => `${x.subject} [${x.known}]`).join(", ")}`);
  }
}

if (only.includes("hardcoded")) {
  console.log("\n## Hard-coded values\n");
  const r = checkHardcoded(await loadHardcodedInput());
  results.push(r);
  console.log(`Scanned ${r.scanned} files in src/ (excluding generated tokens.css, tailwind-theme.css and media-sizes.ts). Allowed reset values: ${r.allowed.join(", ")}`);
  if (r.findings.length) console.log("\n" + table(["File:line", "Value", "Where"], r.findings.map((f) => [`${f.file}:${f.line}`, f.value, f.context])));
  else console.log("No hard-coded colors or sizes, no arbitrary Tailwind values.");
}

if (only.includes("contrast")) {
  console.log("\n## Token contrast\n");
  const pairs = await readJson("checks/contrast-pairs.json");
  for (const mode of pairs.modes) {
    const tokens = await loadTokens({ mode });
    const r = checkContrast({ pairs, resolveColor: (n) => tokens.resolve(n).value });
    results.push(r);
    const STATUS = { pass: "✓ pass", fail: "✗ fail", exempt: "exempt" };
    console.log(`Mode: ${mode}\n`);
    console.log(table(["Result", "Foreground", "Background", "Ratio", "Min", "Rule"], r.rows.map((x) => [STATUS[x.status], `${x.fg} (${x.fgHex})`, `${x.bg} (${x.bgHex})`, `${x.ratio}:1`, `${x.min}:1`, x.id])));
  }
}

if (only.includes("css-vars")) {
  console.log("\n## CSS variable references\n");
  const r = checkCssVars(await loadCssVarsInput());
  results.push(r);
  console.log(`Scanned ${r.referenced} var() references in the generated CSS against ${r.defined} defined variables (incl. next/font variables from src/app/fonts.ts).`);
  if (r.missing.length) console.log("\n" + table(["File:line", "Undefined variable"], r.missing.map((m) => [`${m.file}:${m.line}`, m.name])));
  else console.log("Every var() points at a defined variable.");
}

if (only.includes("content")) {
  console.log("\n## Content\n");
  const r = checkContent(loadContentInput());
  results.push(r);
  console.log(`Scanned ${r.scanned} files in content/ (${r.cases} cases), public/images/ and public/videos/.`);
  if (r.failures.length) console.log("\n### Failing\n\n" + table(["File", "Problem"], r.failures.map((f) => [f.file, f.problem])));
  else console.log("No NDA content in protected cases; every image has alt text.");
  if (r.placeholders.length) {
    console.log(`\n### Warnings: ${r.placeholders.length} placeholder(s) left (not a failure; replace before launch)\n`);
    console.log(table(["File:line", "Text"], r.placeholders.map((w) => [w.file, w.text])));
  }
  if (r.mediaWarnings.length) {
    console.log(`\n### Warnings: ${r.mediaWarnings.length} media file(s) over the limits or missing a poster (docs/content.md → Images)\n`);
    console.log(table(["File", "Problem"], r.mediaWarnings.map((w) => [w.file, w.text])));
  }
}

if (only.includes("conflict-markers")) {
  console.log("\n## Conflict markers\n");
  const r = checkConflictMarkers(loadConflictMarkersInput());
  results.push(r);
  console.log(`Scanned ${r.scanned} tracked text files.`);
  if (r.findings.length) console.log("\n" + table(["File:line", "Marker"], r.findings.map((f) => [`${f.file}:${f.line}`, f.marker])) + "\n\nFinish the merge or rebase by hand: keep the right lines and delete every marker line.");
  else console.log("No leftover merge conflict markers.");
}

console.log("\n## Summary\n");
const byName = new Map();
const warningCount = new Map();
for (const r of results) {
  byName.set(r.name, (byName.get(r.name) ?? true) && r.ok);
  if (r.warnings?.length) warningCount.set(r.name, (warningCount.get(r.name) ?? 0) + r.warnings.length);
}
const label = (n, ok) => (ok ? "✓ pass" : "✗ FAIL") + (warningCount.get(n) ? ` (${warningCount.get(n)} warnings)` : "");
console.log(table(["Check", "Result"], [...byName].map(([n, ok]) => [n, label(n, ok)])));
const failed = [...byName.values()].some((ok) => !ok);
process.exit(failed ? 1 : 0);
