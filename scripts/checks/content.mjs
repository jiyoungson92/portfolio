// Content check (docs/checks.md → Content). Reads content/ and public/images/ as files, without Keystatic.
// - warning (never fails): "[placeholder]" left in content, listed with file and line
// - fail: a protected (NDA) case with anything beyond the listing stub, a non-empty Markdoc body, or images
// - fail: an image without alt text, or an image path whose file is missing (YAML, Markdown images and the case
//   body's media tags {% figure %}, {% figure-pair %}, {% video %})
// - warning (never fails), listed apart from placeholders: a media file over its size limit, a video that isn't MP4,
//   a video without a poster (limits: MEDIA_LIMITS below, docs/content.md → Images)
// The protected rule is the public repository's NDA guard (docs/decisions.md → Repository visibility).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { ROOT } from "../lib/tokens.mjs";

export const PLACEHOLDER = "[placeholder]";

/** File size limits for files in public/images and public/videos (docs/content.md → Images; TEMPORARY, gaps.md). */
export const MEDIA_LIMITS = { imageBytes: 500 * 1024, videoBytes: 5 * 1024 * 1024 };
const IMAGE_FILE = /\.(jpe?g|png|webp|avif|gif)$/i;

/** Case body media tags: their alt attributes (required) and file attributes (must exist). keystatic.config.ts → caseBodyComponents. */
export const MEDIA_TAGS = {
  figure: { alt: ["alt"], files: ["image"] },
  "figure-pair": { alt: ["altA", "altB"], files: ["imageA", "imageB"] },
  video: { alt: ["alt"], files: ["video", "poster"] },
  // Points at one of the case's Highlights visuals (its alt and files live there, in index.yaml).
  "highlight-visual": { alt: [], files: [] },
};

/** `##` sections whose `###` items each get exactly one image or video (owner, 8.4a: one per decision, one per feature). */
export const ONE_MEDIA_PER_ITEM = ["Key decisions", "Features"];

/**
 * The media slot rule (owner, 8.4a): at most one image or video per section, and per `###` item; in the
 * ONE_MEDIA_PER_ITEM sections every item has one. Returns { line, text } warnings.
 */
export function mediaSlots(text) {
  const out = [];
  const lines = text.split("\n");
  const tags = mediaTags(text);
  const blocks = []; // { title, level, line, section, media }
  let section = "";
  lines.forEach((line, i) => {
    const h = /^(##|###)\s+(.*)$/.exec(line);
    if (!h) return;
    if (h[1] === "##") section = h[2].trim();
    blocks.push({ title: h[2].trim(), level: h[1].length, line: i + 1, section, media: 0 });
  });
  for (const tag of tags) {
    const block = blocks.filter((b) => b.line < tag.line).at(-1);
    if (block) block.media += 1;
  }
  for (const b of blocks) {
    const what = b.level === 2 ? `section "${b.title}"` : `"${b.title}" in ${b.section}`;
    if (b.media > 1) out.push({ line: b.line, text: `${what} has ${b.media} images or videos (one at most)` });
    if (b.level === 3 && b.media === 0 && ONE_MEDIA_PER_ITEM.includes(b.section)) out.push({ line: b.line, text: `${what} has no image or video (one each)` });
  }
  return out;
}

/** Keys a protected case may have: the listing stub (keystatic.config.ts, everything outside `visibility`). */
export const PROTECTED_KEYS = ["title", "period", "disciplines", "timelineYear", "current", "featured", "visibility"];

const rel = (root, file) => path.relative(root, file).split(path.sep).join("/");

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

/**
 * Reads everything the check needs. `root` is overridable so the tests can point at a broken fixture.
 * @returns {{ files: {path: string, text: string}[], cases: {slug: string, dir: string, data: any, files: string[]}[], publicFiles: Set<string>, publicBytes: Map<string, number> }}
 */
export function loadContentInput({ root = ROOT } = {}) {
  const contentDir = path.join(root, "content");
  const files = walk(contentDir)
    .filter((f) => /\.(ya?ml|mdoc|md)$/.test(f))
    .map((f) => ({ path: rel(root, f), text: readFileSync(f, "utf8") }));

  const casesDir = path.join(contentDir, "cases");
  const cases = existsSync(casesDir)
    ? readdirSync(casesDir)
        .filter((slug) => statSync(path.join(casesDir, slug)).isDirectory())
        .map((slug) => {
          const dir = path.join(casesDir, slug);
          const index = path.join(dir, "index.yaml");
          return {
            slug,
            dir: rel(root, dir),
            data: existsSync(index) ? parse(readFileSync(index, "utf8")) : null,
            files: walk(dir).map((f) => ({ path: rel(root, f), text: readFileSync(f, "utf8") })),
          };
        })
    : [];

  const publicDir = path.join(root, "public");
  const publicPaths = walk(publicDir).map((f) => ["/" + path.relative(publicDir, f).split(path.sep).join("/"), statSync(f).size]);
  const publicFiles = new Set(publicPaths.map(([p]) => p));
  const publicBytes = new Map(publicPaths);
  return { files, cases, publicFiles, publicBytes };
}

/** Every { image, alt } pair in parsed YAML, with a readable location. */
function imagePairs(value, where, out = []) {
  if (Array.isArray(value)) value.forEach((v, i) => imagePairs(v, `${where}[${i}]`, out));
  else if (value && typeof value === "object") {
    if ("image" in value && ("alt" in value || typeof value.image === "string")) out.push({ where, image: value.image, video: value.video, alt: value.alt });
    for (const [k, v] of Object.entries(value)) imagePairs(v, where ? `${where}.${k}` : k, out);
  }
  return out;
}

/** Every media tag in a Markdoc text: name, attributes (strings or true/false) and line. */
export function mediaTags(text) {
  const out = [];
  for (const m of text.matchAll(/\{%\s*(figure-pair|figure|video|highlight-visual)\b([\s\S]*?)\/?%\}/g)) {
    const attributes = {};
    for (const a of m[2].matchAll(/([A-Za-z]\w*)=("(?:[^"\\]|\\.)*"|[^\s/%]+)/g)) {
      const raw = a[2];
      attributes[a[1]] = raw.startsWith('"') ? JSON.parse(raw) : raw === "true" ? true : raw === "false" ? false : raw;
    }
    out.push({ name: m[1], attributes, line: text.slice(0, m.index).split("\n").length });
  }
  return out;
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

/** @param {ReturnType<typeof loadContentInput>} input */
export function checkContent({ files, cases, publicFiles, publicBytes = new Map() }) {
  const warnings = [];
  const mediaWarnings = [];
  const failures = [];

  // 1. Placeholders: warn, with line numbers.
  for (const f of files) {
    f.text.split("\n").forEach((line, i) => {
      if (line.includes(PLACEHOLDER)) warnings.push({ file: `${f.path}:${i + 1}`, text: line.trim() });
    });
  }

  // 2. Protected cases: listing stub only.
  for (const c of cases) {
    if (!c.data || c.data.visibility?.discriminant !== "protected") continue;
    for (const key of Object.keys(c.data)) {
      if (!PROTECTED_KEYS.includes(key)) failures.push({ file: `${c.dir}/index.yaml`, problem: `protected case has "${key}" (only the listing stub is allowed: ${PROTECTED_KEYS.join(", ")})` });
    }
    const value = c.data.visibility?.value;
    if (value !== undefined && value !== null && !(typeof value === "object" && Object.keys(value).length === 0)) {
      failures.push({ file: `${c.dir}/index.yaml`, problem: "protected case has content under visibility (must be empty)" });
    }
    for (const f of c.files) {
      if (f.path.endsWith("/index.yaml")) continue;
      if (f.path.endsWith(".mdoc") && f.text.trim() === "") continue; // Keystatic may keep an empty body file
      failures.push({ file: f.path, problem: "protected case has a content file in this repository (its content belongs in the private repository)" });
    }
    const prefixes = [`/images/cases/${c.slug}/`, `/videos/cases/${c.slug}/`];
    for (const p of publicFiles) {
      if (prefixes.some((prefix) => p.startsWith(prefix))) failures.push({ file: `public${p}`, problem: "protected case has an image or video in this repository" });
    }
  }

  // 3. Images: alt text required; a referenced file must exist.
  for (const f of files.filter((f) => /\.ya?ml$/.test(f.path))) {
    let data;
    try {
      data = parse(f.text);
    } catch (error) {
      failures.push({ file: f.path, problem: `not valid YAML: ${error.message.split("\n")[0]}` });
      continue;
    }
    for (const pair of imagePairs(data, "")) {
      if (typeof pair.alt !== "string" || pair.alt.trim() === "") failures.push({ file: f.path, problem: `${pair.where}: image without alt text` });
      if (typeof pair.image === "string" && pair.image && !publicFiles.has(pair.image)) failures.push({ file: f.path, problem: `${pair.where}: image file ${pair.image} not found in public/` });
      if (typeof pair.video === "string" && pair.video && !publicFiles.has(pair.video)) failures.push({ file: f.path, problem: `${pair.where}: video file ${pair.video} not found in public/` });
      if (typeof pair.video === "string" && pair.video && !pair.image) mediaWarnings.push({ file: f.path, text: `${pair.where}: video without a poster image` });
    }
  }
  for (const f of files.filter((f) => /\.(mdoc|md)$/.test(f.path))) {
    f.text.split("\n").forEach((line, i) => {
      if (/!\[\s*\]\(/.test(line)) failures.push({ file: `${f.path}:${i + 1}`, problem: "Markdoc image without alt text" });
    });
    for (const tag of mediaTags(f.text)) {
      const where = `${f.path}:${tag.line}`;
      const rule = MEDIA_TAGS[tag.name];
      for (const key of rule.alt) {
        const alt = tag.attributes[key];
        if (typeof alt !== "string" || alt.trim() === "") failures.push({ file: where, problem: `{% ${tag.name} %} without alt text (${key})` });
      }
      for (const key of rule.files) {
        const file = tag.attributes[key];
        if (typeof file === "string" && file && !publicFiles.has(file)) failures.push({ file: where, problem: `{% ${tag.name} %} ${key}: file ${file} not found in public/` });
      }
      if (tag.name === "video" && tag.attributes.video && !tag.attributes.poster) mediaWarnings.push({ file: where, text: "{% video %} without a poster image" });
    }
    // A Highlights visual in the body must exist in the case's visuals, and shows once.
    const owner = cases.find((c) => f.path.startsWith(`${c.dir}/`));
    const visualCount = owner?.data?.visibility?.value?.visuals?.length ?? 0;
    const seen = new Set();
    for (const tag of mediaTags(f.text).filter((t) => t.name === "highlight-visual")) {
      const where = `${f.path}:${tag.line}`;
      const n = Number(tag.attributes.number);
      if (!Number.isInteger(n) || n < 1 || n > visualCount) failures.push({ file: where, problem: `{% highlight-visual %} number ${tag.attributes.number ?? "(none)"}: the case has ${visualCount} Highlights visual(s)` });
      else if (seen.has(n)) mediaWarnings.push({ file: where, text: `{% highlight-visual %} number ${n} is shown more than once` });
      seen.add(n);
    }
    for (const slot of mediaSlots(f.text)) mediaWarnings.push({ file: `${f.path}:${slot.line}`, text: slot.text });
  }

  // 4. Media files: size limits and the video format (warnings; docs/content.md → Images).
  for (const [p, bytes] of publicBytes) {
    if (p.startsWith("/images/") && IMAGE_FILE.test(p) && bytes > MEDIA_LIMITS.imageBytes)
      mediaWarnings.push({ file: `public${p}`, text: `image is ${kb(bytes)}, over the ${kb(MEDIA_LIMITS.imageBytes)} limit: resize or compress it` });
    if (p.startsWith("/videos/")) {
      if (!/\.mp4$/i.test(p)) mediaWarnings.push({ file: `public${p}`, text: "video is not MP4 (use MP4, H.264, no sound)" });
      if (bytes > MEDIA_LIMITS.videoBytes) mediaWarnings.push({ file: `public${p}`, text: `video is ${kb(bytes)}, over the ${kb(MEDIA_LIMITS.videoBytes)} limit: shorten or compress it` });
    }
  }

  return { name: "content", ok: failures.length === 0, warnings: [...warnings, ...mediaWarnings], placeholders: warnings, mediaWarnings, failures, scanned: files.length, cases: cases.length };
}
