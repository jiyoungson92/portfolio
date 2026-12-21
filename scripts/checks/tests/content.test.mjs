// The content check fails on NDA content in protected cases and on missing alt text, and only warns on placeholders.
// Fixtures: fixtures/content-broken (deliberately wrong), fixtures/content-ok (correct protected stub + placeholders).
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { test } from "node:test";
import { MEDIA_LIMITS, checkContent, loadContentInput, mediaSlots, mediaTags } from "../content.mjs";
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

test("case body media tags: missing alt and missing files fail", () => {
  const p = problems(broken());
  assert.match(p, /no-alt\/body\.mdoc:3: \{% figure %\} without alt text \(alt\)/);
  assert.match(p, /no-alt\/body\.mdoc:3: \{% figure %\} image: file \/images\/cases\/no-alt\/missing\.png not found/);
  assert.match(p, /no-alt\/body\.mdoc:5: \{% figure-pair %\} without alt text \(altB\)/);
  assert.doesNotMatch(p, /figure-pair %\} without alt text \(altA\)/);
  assert.match(p, /no-alt\/body\.mdoc:7: \{% video %\} video: file \/videos\/cases\/no-alt\/clip\.mp4 not found/);
});

test("a video without a poster is a media warning, not a failure", () => {
  const r = broken();
  assert.ok(r.mediaWarnings.some((w) => /no-alt\/body\.mdoc:7/.test(w.file) && /without a poster/.test(w.text)));
});

test("in-memory: media files over the size limits, or a video that isn't MP4, only warn", () => {
  const publicBytes = new Map([
    ["/images/cases/x/big.jpg", MEDIA_LIMITS.imageBytes + 1],
    ["/images/cases/x/ok.webp", MEDIA_LIMITS.imageBytes],
    ["/videos/cases/x/big.mp4", MEDIA_LIMITS.videoBytes + 1],
    ["/videos/cases/x/clip.mov", 10],
    ["/images/cases/x/loop.gif", 10],
  ]);
  const r = checkContent({ files: [], cases: [], publicFiles: new Set(publicBytes.keys()), publicBytes });
  assert.equal(r.ok, true);
  const text = r.mediaWarnings.map((w) => `${w.file}: ${w.text}`).join("\n");
  assert.match(text, /big\.jpg: image is \d+ KB, over the 500 KB limit/);
  assert.doesNotMatch(text, /ok\.webp/);
  assert.match(text, /big\.mp4: video is \d+ KB, over the 5120 KB limit/);
  assert.match(text, /clip\.mov: video is not MP4/);
  assert.match(text, /loop\.gif: GIF: convert it to an MP4 video block/);
});

test("in-memory: a highlight-visual number the case doesn't have fails; showing one twice only warns", () => {
  const body = "## Key decisions\n\n### One\n\n{% highlight-visual number=1 /%}\n\n### Two\n\n{% highlight-visual number=1 /%}\n\n### Three\n\n{% highlight-visual number=3 /%}\n";
  const cases = [{ slug: "x", dir: "content/cases/x", data: { visibility: { discriminant: "public", value: { visuals: [{}, {}] } } }, files: [] }];
  const r = checkContent({ files: [{ path: "content/cases/x/body.mdoc", text: body }], cases, publicFiles: new Set() });
  assert.equal(r.ok, false);
  assert.deepEqual(r.failures.map((f) => f.file), ["content/cases/x/body.mdoc:13"]);
  assert.match(r.failures[0].problem, /number 3: the case has 2 Highlights visual/);
  assert.match(r.mediaWarnings.map((w) => `${w.file}: ${w.text}`).join("\n"), /body\.mdoc:9: .*number 1 is shown more than once/);
});

test("mediaSlots: at most one image or video per section and per item; none is fine", () => {
  const body = [
    "## The challenge", "", '{% figure alt="a" /%}', "", '{% video alt="b" /%}',
    "## Key decisions", "### First", "", '{% figure alt="c" /%}', "### Second", "No media.",
    "## Features", "### One", '{% figure-pair altA="d" altB="e" /%}',
    "## What I learned", "Text only is fine here.",
  ].join("\n");
  assert.deepEqual(mediaSlots(body), [{ line: 1, text: 'section "The challenge" has 2 images or videos (one at most)' }]);
});

test("mediaTags reads quoted, bare and boolean attributes with their line", () => {
  const tags = mediaTags('Intro\n\n{% figure image="/a.png" alt="An \\"A\\"" wide=true /%}');
  assert.deepEqual(tags, [{ name: "figure", attributes: { image: "/a.png", alt: 'An "A"', wide: true }, line: 3 }]);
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
