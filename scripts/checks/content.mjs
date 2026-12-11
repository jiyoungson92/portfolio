// Content check (docs/checks.md → Content). Reads content/ and public/images/ as files, without Keystatic.
// - warning (never fails): "[placeholder]" left in content, listed with file and line
// - fail: a protected (NDA) case with anything beyond the listing stub, a non-empty Markdoc body, or images
// - fail: an image without alt text, or an image path whose file is missing
// The protected rule is the public repository's NDA guard (docs/decisions.md → Repository visibility).

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { ROOT } from "../lib/tokens.mjs";

export const PLACEHOLDER = "[placeholder]";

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
 * @returns {{ files: {path: string, text: string}[], cases: {slug: string, dir: string, data: any, files: string[]}[], publicFiles: Set<string> }}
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

  const publicFiles = new Set(walk(path.join(root, "public")).map((f) => "/" + path.relative(path.join(root, "public"), f).split(path.sep).join("/")));
  return { files, cases, publicFiles };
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

/** @param {ReturnType<typeof loadContentInput>} input */
export function checkContent({ files, cases, publicFiles }) {
  const warnings = [];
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
    }
  }
  for (const f of files.filter((f) => /\.(mdoc|md)$/.test(f.path))) {
    f.text.split("\n").forEach((line, i) => {
      if (/!\[\s*\]\(/.test(line)) failures.push({ file: `${f.path}:${i + 1}`, problem: "Markdoc image without alt text" });
    });
  }

  return { name: "content", ok: failures.length === 0, warnings, failures, scanned: files.length, cases: cases.length };
}
