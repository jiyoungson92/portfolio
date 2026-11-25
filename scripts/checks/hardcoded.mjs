// Hard-coded value check (docs/checks.md → 2). Styling is token-only Tailwind, so this checks:
//   A. Tailwind classes (in TS/TSX strings and CSS @apply):
//      - arbitrary values and properties: p-[13px], bg-[#333], [mask-type:alpha] (only the allowed reset values pass: m-[0])
//      - variable shorthands: bg-(--x) only for token variables that have no theme class (durations, border/outline widths)
//      - bare numbers that carry a unit: border-2, duration-150, rotate-45, opacity-50, and border/outline/ring alone (1px)
//   B. Raw values anywhere in src/: hex, rgb(), hsl(), sizes with units, numbers in inline style={{ … }} objects.
// Scans src/**/*.{css,ts,tsx} except the generated files. Allowed reset values are read from docs/tokens.md
// ("Allowed reset values"), the single source of that list.

import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { ROOT, loadTokens } from "../lib/tokens.mjs";
import { tailwindEntries } from "../lib/tailwind.mjs";

const HEX = /#[0-9a-fA-F]{3,8}\b/g;
const COLOR_FN = /\b(?:rgba?|hsla?)\s*\(/gi;
const LENGTH = /(?<![\w#.-])-?\d*\.?\d+(?:px|rem|em|%|vh|vw|vmin|vmax|ms|s)(?![\w-])/g;

// Tailwind utilities whose bare number becomes a unit value (px, ms, deg, %), and the ones that mean 1px alone.
const UNIT_NUMBER =
  /^-?(?:border(?:-[xytrblse])?|outline(?:-offset)?|ring(?:-offset)?|inset-ring|divide-[xy]|duration|delay|rotate(?:-[xyz])?|skew(?:-[xy])?|scale(?:-[xyz])?|opacity|underline-offset|decoration|stroke|blur|brightness|contrast|saturate|hue-rotate|grayscale|invert|sepia|backdrop-[a-z-]+|columns)-\d+(?:\.\d+)?$/;
const BARE_ONE_PX = /^(?:border(?:-[xytrblse])?|outline|ring|inset-ring|divide-[xy])$/;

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

/** Token variables for the Tailwind rules: which have a theme class and which only work as a shorthand. */
export function tailwindTokenVars(tokens) {
  const themed = new Map(); // --color-text-primary → "color-text-primary" (token name in the class)
  const varOnly = new Set();
  for (const e of tailwindEntries(tokens)) {
    if (e.themeVar) themed.set(e.cssVar, e.cssVar.slice(2));
    else varOnly.add(e.cssVar);
  }
  return { themed, varOnly };
}

const lineAt = (text, index) => text.slice(0, index).split("\n").length;
const blankComments = (text, re) => text.replace(re, (m) => m.replace(/[^\n]/g, " ")); // keep line numbers

/** Splits "md:hover:bg-x" into variants and the utility, ignoring ":" inside [] and (). */
function splitVariants(cls) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of cls) {
    if (ch === "[" || ch === "(") depth++;
    if (ch === "]" || ch === ")") depth--;
    if (ch === ":" && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  parts.push(cur);
  return { variants: parts.slice(0, -1), utility: parts.at(-1) };
}

/** Tailwind problems in one whitespace-separated token, or [] when it isn't a problem (or isn't a class). */
function findInClass(cls, allowed, vars) {
  const { utility: raw } = splitVariants(cls);
  const utility = raw.replace(/^!|!$/g, "");
  const out = [];

  const arbitraryProperty = /^\[([a-z-]+):(.+)\]$/.exec(utility);
  if (arbitraryProperty) {
    if (!allowed.includes(arbitraryProperty[2])) out.push(`arbitrary property ${cls}: use a token class`);
    return out;
  }
  const arbitrary = /^-?[a-z][\w-]*?-\[(.+)\]$/.exec(utility);
  if (arbitrary) {
    if (!allowed.includes(arbitrary[1])) out.push(`arbitrary value ${cls}: use a token class (only reset values ${allowed.join(", ")} may be written as [..])`);
    return out;
  }
  const shorthand = /^-?([a-z][\w-]*?)-\((?:[a-z-]+:)?(--[\w-]+)\)$/.exec(utility);
  if (shorthand) {
    const [, prefix, cssVar] = shorthand;
    if (vars.themed.has(cssVar)) out.push(`variable shorthand ${cls}: this token has a theme class, use ${prefix}-${vars.themed.get(cssVar)}`);
    else if (!vars.varOnly.has(cssVar)) out.push(`variable shorthand ${cls}: ${cssVar} is not a token variable`);
    return out;
  }
  if (UNIT_NUMBER.test(utility)) out.push(`bare number ${cls}: a fixed unit value, use a token (e.g. ${utility.replace(/-\d.*$/, "")}-(--…) or a token class)`);
  else if (BARE_ONE_PX.test(utility)) out.push(`${cls} alone is a fixed 1px: use ${utility}-(length:--…-border-width) or another width token`);
  return out;
}

function findInValue(value, allowed) {
  const hits = [];
  for (const m of value.matchAll(HEX)) hits.push(m[0]);
  for (const m of value.matchAll(COLOR_FN)) hits.push(m[0].replace(/\s*\($/, "()"));
  for (const m of value.matchAll(LENGTH)) if (!allowed.includes(m[0])) hits.push(m[0]);
  return hits;
}

/** Tailwind findings in a string of classes; raw-value findings are skipped for tokens already reported as classes. */
function findInString(str, allowed, vars) {
  const hits = [];
  for (const token of str.split(/\s+/).filter(Boolean)) {
    const tw = findInClass(token, allowed, vars);
    if (tw.length) hits.push(...tw.map((reason) => ({ value: token, reason })));
    else hits.push(...findInValue(token, allowed).map((v) => ({ value: v, reason: "raw value" })));
  }
  return hits;
}

function scanCss(file, text, allowed, vars) {
  const clean = blankComments(text, /\/\*[\s\S]*?\*\//g);
  const findings = [];
  for (const m of clean.matchAll(/@apply\s+([^;{}]+);/g)) {
    for (const hit of findInString(m[1], allowed, vars)) {
      if (hit.reason !== "raw value") findings.push({ file, line: lineAt(clean, m.index), value: hit.value, context: hit.reason });
    }
  }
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

function scanTs(file, text, allowed, vars) {
  let clean = blankComments(text, /\/\*[\s\S]*?\*\//g);
  clean = clean.replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (m, p) => p + " ".repeat(m.length - p.length));
  const findings = [];
  for (const m of clean.matchAll(/(["'`])((?:\\.|(?!\1)[^\\\n])*)\1/g)) {
    for (const hit of findInString(m[2], allowed, vars)) {
      findings.push({ file, line: lineAt(clean, m.index), value: hit.value, context: hit.reason === "raw value" ? m[0].slice(0, 80) : hit.reason });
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
 * @param {{files: Array<{path: string, content: string}>, allowed: string[], vars: {themed: Map<string,string>, varOnly: Set<string>}}} input
 */
export function checkHardcoded({ files, allowed, vars }) {
  const findings = [];
  for (const { path: file, content } of files) {
    if (file.endsWith(".css")) findings.push(...scanCss(file, content, allowed, vars));
    else findings.push(...scanTs(file, content, allowed, vars));
  }
  return { name: "hardcoded", ok: findings.length === 0, findings, scanned: files.length, allowed };
}

export const EXCLUDED = ["src/styles/tokens.css", "src/styles/tailwind-theme.css"];

/** Reads src/**\/*.{css,ts,tsx} (minus generated files), the allowed list from docs and the token variables. */
export async function loadHardcodedInput(root = ROOT) {
  const entries = await readdir(path.join(root, "src"), { recursive: true });
  const files = [];
  for (const rel of entries.sort()) {
    const p = path.posix.join("src", rel.split(path.sep).join("/"));
    if (!/\.(css|tsx?)$/.test(p) || EXCLUDED.includes(p)) continue;
    files.push({ path: p, content: await readFile(path.join(root, p), "utf8") });
  }
  const allowed = parseAllowedResets(await readFile(path.join(root, "docs/tokens.md"), "utf8"));
  const { primitive, semantic, component } = await loadTokens({ mode: "light", root });
  return { files, allowed, vars: tailwindTokenVars([...primitive, ...semantic, ...component]) };
}
