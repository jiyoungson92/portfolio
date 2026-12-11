// The content check fails on NDA content in protected cases and on missing alt text, and only warns on placeholders.
// Fixtures: fixtures/content-broken (deliberately wrong), fixtures/content-ok (correct protected stub + placeholders).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { checkContent, loadContentInput } from "../content.mjs";
import { ROOT } from "../../lib/tokens.mjs";

const FIXTURES = path.join(ROOT, "scripts/checks/tests/fixtures");
const broken = () => checkContent(loadContentInput({ root: path.join(FIXTURES, "content-broken") }));
const problems = (r) => r.failures.map((f) => `${f.file}: ${f.problem}`).join("\n");

test("protected case with NDA fields fails (role, client, content under visibility)", () => {
  const r = broken();
  assert.equal(r.ok, false);
  assert.match(problems(r), /nda\/index\.yaml: protected case has "client"/);
  assert.match(problems(r), /nda\/index\.yaml: protected case has "role"/);
  assert.match(problems(r), /nda\/index\.yaml: protected case has content under visibility/);
});

test("protected case with a Markdoc body in this repository fails", () => {
  assert.match(problems(broken()), /nda\/body\.mdoc: protected case has a content file/);
});

test("protected case with an image in public/images fails", () => {
  assert.match(problems(broken()), /public\/images\/cases\/nda\/cover\.txt: protected case has an image/);
});

test("image without alt text fails, in YAML and in Markdoc", () => {
  const p = problems(broken());
  assert.match(p, /no-alt\/index\.yaml: visibility\.value\.cover: image without alt text/);
  assert.match(p, /no-alt\/body\.mdoc:1: Markdoc image without alt text/);
});

test("image path whose file is missing fails", () => {
  assert.match(problems(broken()), /cover: image file \/images\/cases\/no-alt\/cover\.png not found/);
});

test("Deep dive video path whose file is missing fails", () => {
  assert.match(problems(broken()), /visuals\[0\]: video file \/videos\/cases\/no-alt\/recording\.mp4 not found/);
});

test("correct protected stub passes; placeholders are warnings, not failures", () => {
  const r = checkContent(loadContentInput({ root: path.join(FIXTURES, "content-ok") }));
  assert.equal(r.ok, true, problems(r));
  assert.deepEqual(
    r.warnings.map((w) => w.file),
    ["content/cases/open/index.yaml:14", "content/cases/open/index.yaml:17"],
  );
});

test("in-memory: a protected case with a non-empty visibility value fails, an empty one passes", () => {
  const stub = { title: "T", period: "P", disciplines: ["D"], timelineYear: 2024, current: false, featured: { discriminant: false } };
  const run = (value) =>
    checkContent({ files: [], publicFiles: new Set(), cases: [{ slug: "x", dir: "content/cases/x", files: [], data: { ...stub, visibility: { discriminant: "protected", value } } }] });
  assert.equal(run({}).ok, true);
  assert.equal(run(null).ok, true);
  assert.equal(run({ client: "C" }).ok, false);
});

test("the repository's own content passes (placeholders only warn)", () => {
  const r = checkContent(loadContentInput());
  assert.equal(r.ok, true, problems(r));
});

test("CLI: content check exits 0 with placeholders and prints them as warnings", () => {
  const out = execFileSync(process.execPath, ["scripts/checks/index.mjs", "--only=content"], { cwd: ROOT, encoding: "utf8" });
  assert.match(out, /content \| ✓ pass \(\d+ warnings\)/);
});
