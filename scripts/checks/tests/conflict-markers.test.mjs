// The conflict marker check must pass on the repository and fail on leftover merge conflict markers.
// Markers are built with repeat() so this file never contains a real one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkConflictMarkers, loadConflictMarkersInput } from "../conflict-markers.mjs";

const OPEN = "<".repeat(7);
const SPLIT = "=".repeat(7);
const CLOSE = ">".repeat(7);
const BASE = "|".repeat(7);
const check = (text, file = "docs/x.md") => checkConflictMarkers({ files: [{ file, text }] });

test("the repository's tracked files have no conflict markers", () => {
  const input = loadConflictMarkersInput();
  const r = checkConflictMarkers(input);
  assert.equal(r.ok, true, JSON.stringify(r.findings, null, 2));
  assert.ok(r.scanned > 100, `only ${r.scanned} files scanned`);
  assert.ok(input.files.some((f) => f.file === "docs/decisions.md"), "docs are scanned");
});

test("a committed conflict (the docs/decisions.md case) fails with file, line and every marker", () => {
  const text = ["| a | b |", `${OPEN} HEAD`, "| main row |", SPLIT, "| branch row |", `${CLOSE} eefc8ba (docs: something)`, ""].join("\n");
  const r = check(text, "docs/decisions.md");
  assert.equal(r.ok, false);
  assert.deepEqual(
    r.findings.map((f) => [f.file, f.line, f.marker]),
    [
      ["docs/decisions.md", 2, OPEN],
      ["docs/decisions.md", 4, SPLIT],
      ["docs/decisions.md", 6, CLOSE],
    ],
  );
});

test("diff3 base markers, bare markers and CRLF line ends are found", () => {
  const r = check([OPEN, "a", `${BASE} merged common ancestors`, "b", SPLIT, "c", CLOSE].join("\r\n"), "src/x.ts");
  assert.deepEqual(r.findings.map((f) => f.line), [1, 3, 5, 7]);
});

test("a lone marker half (e.g. only the closing line left) still fails", () => {
  assert.equal(check(`text\n${CLOSE} feature-branch\n`).ok, false);
});

test("Markdown that only looks similar passes: setext underlines, longer runs, markers inside a line", () => {
  const text = ["Title", SPLIT, "", "Rule", "=".repeat(10), `${"<".repeat(8)} not a marker`, `a ${OPEN} b`, `${CLOSE}x`, "> quote"].join("\n");
  const r = check(text);
  assert.equal(r.ok, true, JSON.stringify(r.findings));
});
