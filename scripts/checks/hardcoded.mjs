// Hard-coded value check: colors (hex, rgb, hsl) and sizes with units that don't go through tokens.
// Scans src/**/*.{css,ts,tsx} except the generated src/styles/tokens.css.
// Allowed reset values are read from docs/tokens.md ("Allowed reset values"), the single source of that list.

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { ROOT } from "../lib/tokens.mjs";

const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const COLOR_FN = /\b(?:rgba?|hsla?)\s*\(/gi;
const LENGTH = /(?<![\w#.-])-?\d*\.?\d+(?:px|rem|em|%|vh|vw|vmin|vmax|ms|s)(?![\w-])/g;

/** Parses the bullet list under "Allowed reset values" in docs/tokens.md. */
export function parseAllowedResets(markdown) {
  const lines = markdown.split("\n");
  const start = lines.findIndex((l) => /Allowed reset values/i.test(l));
  if (start < 0) throw new Error('docs/tokens.md has no "Allowed reset values" list');
  const values = [];
  for (const line of lines.slice(start + 1)) {
    const m = /^\s*-\s*`([^`]+)`\s*$/.exec(line);
    if (m) values.push(m[1]);
    else if (values.length && line.trim()) break;
  }
  return values;
}

const lineAt = (text, index) => text.slice(0, index).split("\n").length;
const blankComments = (text, re) => text.replace(re, (m) => m.replace(/[^\n]/g, " ")); // keep line numbers

function findInValue(value, allowed) {
  const hits = [];
  for (const m of value.matchAll(HEX)) hits.push(m[0]);
  for (const m of value.matchAll(COLOR_FN)) hits.push(m[0].replace(/\s*\($/, "()"));
  for (const m of value.matchAll(LENGTH)) if (!allowed.includes(m[0])) hits.push(m[0]);
  return hits;
}

function scanCss(file, text, allowed) {
  const clean = blankComments(text, /\/\*[\s\S]*?\*\//g);
  const findings = [];
  for (const m of clean.matchAll(/(^|[;{\s])(-{0,2}[a-zA-Z][\w-]*)\s*:\s*([^;{}]+);/g)) {
    const [, , prop, rawValue] = m;
    const value = rawValue.trim();
    if (prop.startsWith("--")) continue; // custom property definitions belong in tokens
    if (allowed.includes(value)) continue;
    for (const hit of findInValue(value, allowed)) {
      findings.push({ file, line: lineAt(clean, m.index + m[1].length), value: hit, context: `${prop}: ${value}` });
    }
  }
  return findings;
}

function scanTs(file, text, allowed) {
  let clean = blankComments(text, /\/\*[\s\S]*?\*\//g);
  clean = clean.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, p) => p + " ".repeat(m.length - p.length));
  const findings = [];
  for (const m of clean.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    for (const hit of findInValue(m[2], allowed)) {
      findings.push({ file, line: lineAt(clean, m.index), value: hit, context: m[0].slice(0, 80) });
    }
  }
  for (const m of clean.matchAll(/style=\{\{([\s\S]*?)\}\}/g)) {
    for (const n of m[1].matchAll(/([\w]+)\s*:\s*(-?\d*\.?\d+)\b(?!\s*["'`])/g)) {
      if (Number(n[2]) === 0) continue;
      findings.push({ file, line: lineAt(clean, m.index + 8 + n.index), value: n[2], context: `${n[1]}: ${n[2]} (inline style number)` });
    }
  }
  return findings;
}

/**
 * @param {{files: Array<{path: string, content: string}>, allowed: string[]}} input
 */
export function checkHardcoded({ files, allowed }) {
  const findings = [];
  for (const { path: file, content } of files) {
    if (file.endsWith(".css")) findings.push(...scanCss(file, content, allowed));
    else findings.push(...scanTs(file, content, allowed));
  }
  return { name: "hardcoded", ok: findings.length === 0, findings, scanned: files.length, allowed };
}

export const EXCLUDED = ["src/styles/tokens.css"];

/** Reads src/**\/*.{css,ts,tsx} (minus generated files) and the allowed list from docs. */
export async function loadHardcodedInput(root = ROOT) {
  const entries = await readdir(path.join(root, "src"), { recursive: true });
  const files = [];
  for (const rel of entries.sort()) {
    const p = path.posix.join("src", rel.split(path.sep).join("/"));
    if (!/\.(css|tsx?)$/.test(p) || EXCLUDED.includes(p)) continue;
    files.push({ path: p, content: await readFile(path.join(root, p), "utf8") });
  }
  const allowed = parseAllowedResets(await readFile(path.join(root, "docs/tokens.md"), "utf8"));
  return { files, allowed };
}
