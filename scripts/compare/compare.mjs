// Before/after comparison, step 2: compare two captures (docs/checks.md → Before/after comparison).
//
//   node scripts/compare/compare.mjs .compare/before .compare/after [--ignore=transition-property,outline-color]
//
// Reports, per Storybook entry: changed screenshots, changed computed styles (grouped by property and value),
// play/render status, axe violations and the playful-shape probes. Exit code 1 if anything differs or the
// after-capture has errors or axe violations on stories; 0 if the screens are the same.
// Properties in --ignore are listed but never fail (use it only for differences the owner accepted).

import { readFileSync } from "node:fs";
import path from "node:path";

const [beforeDir, afterDir] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const ignore = new Set((process.argv.find((a) => a.startsWith("--ignore="))?.slice(9) ?? "").split(",").filter(Boolean));
if (!beforeDir || !afterDir) {
  console.error("Usage: node scripts/compare/compare.mjs <before dir> <after dir> [--ignore=prop,prop]");
  process.exit(2);
}
const read = (dir) => JSON.parse(readFileSync(path.join(dir, "results.json"), "utf8"));
const before = read(beforeDir);
const after = read(afterDir);
// CSS Modules hash keyframe names (_shape-wiggle_1qd16_1); compare the plain name.
const plain = (v) => (typeof v === "string" ? v.replace(/_([\w-]+?)_[\w]{5}_\d+/g, "$1") : v);

let failures = 0;
const fail = (line) => {
  failures++;
  console.log(`✗ ${line}`);
};
console.log(`Before: ${beforeDir} (${before.meta.device}) · After: ${afterDir} (${after.meta.device})\n`);
if (before.meta.device !== after.meta.device) console.log(`! Different devices: ${before.meta.device} vs ${after.meta.device}\n`);

const styleDiffs = new Map(); // "prop: before → after" → { count, example }
let samePng = 0;
const ids = [...new Set([...Object.keys(before.entries), ...Object.keys(after.entries)])];
for (const id of ids) {
  const b = before.entries[id];
  const a = after.entries[id];
  if (!b || !a) {
    fail(`${id}: only in ${b ? "before" : "after"}`);
    continue;
  }
  if (b.png === a.png) samePng++;
  else fail(`${id}: screenshot differs (${path.join(beforeDir, id + ".png")} vs ${path.join(afterDir, id + ".png")})`);
  if (!["success", "rendered"].includes(a.status)) fail(`${id}: after has status ${a.status} ${a.errors.map((e) => e.message).join("; ")}`);
  if (a.type !== "docs" && a.axe.length) fail(`${id}: ${a.axe.length} axe violation(s): ${a.axe.map((v) => v.id).join(", ")}`);
  const axeIds = (x) => x.axe.map((v) => `${v.id}:${v.nodes.length}`).join(",");
  if (axeIds(b) !== axeIds(a)) fail(`${id}: axe results changed: [${axeIds(b)}] → [${axeIds(a)}]`);
  if (b.styles.length !== a.styles.length) fail(`${id}: element count ${b.styles.length} → ${a.styles.length}`);
  b.styles.forEach((eb, i) => {
    const ea = a.styles[i];
    if (!ea || eb.path !== ea.path) return;
    for (const prop of Object.keys(eb)) {
      if (prop === "path") continue;
      const vb = plain(eb[prop]);
      const va = plain(ea[prop]);
      if (vb === va) continue;
      const key = `${prop}: ${vb} → ${va}`;
      const d = styleDiffs.get(key) ?? { prop, count: 0, example: `${id} ${eb.path}` };
      d.count++;
      styleDiffs.set(key, d);
    }
  });
  if (plain(JSON.stringify(b.probes)) !== plain(JSON.stringify(a.probes)))
    fail(`${id}: playful probes differ\n    before ${plain(JSON.stringify(b.probes))}\n    after  ${plain(JSON.stringify(a.probes))}`);
}

if (styleDiffs.size) {
  console.log("\nComputed style differences (count, change, first example):");
  for (const [key, d] of [...styleDiffs].sort((x, y) => y[1].count - x[1].count)) {
    const accepted = ignore.has(d.prop);
    if (!accepted) failures++;
    console.log(`${accepted ? "  (ignored)" : "✗"} ${d.count}× ${key}\n      e.g. ${d.example}`);
  }
}
console.log(`\nScreenshots identical: ${samePng}/${ids.length}. ${failures ? `✗ ${failures} difference(s).` : "✓ Same screens, styles, play results, axe results and probes."}`);
process.exit(failures ? 1 : 0);
