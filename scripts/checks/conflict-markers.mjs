// Conflict marker check: no tracked text file may contain leftover git merge conflict markers.
// A failed merge or rebase that is committed anyway leaves them in docs and code (it happened once while
// rebasing a docs branch), and they don't always break the build: in Markdown they are plain text.
// Markers: a line starting with 7 × "<", 7 × ">" or 7 × "|" (diff3 base) followed by a space or the line end,
// and a line of exactly 7 × "=" while a "<" marker is open (alone it is a Markdown setext heading underline).
// The markers are built with repeat() so this file doesn't match itself.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "../lib/tokens.mjs";

const OPEN = "<".repeat(7);
const CLOSE = ">".repeat(7);
const BASE = "|".repeat(7);
const SPLIT = "=".repeat(7);
const startsMarker = (line, marker) => line === marker || line.startsWith(`${marker} `);

/**
 * @param {{files: {file: string, text: string}[]}} input
 * @returns {{name: "conflict-markers", ok: boolean, scanned: number, findings: {file: string, line: number, marker: string}[]}}
 */
export function checkConflictMarkers({ files }) {
  const findings = [];
  for (const { file, text } of files) {
    let open = false;
    text.split(/\r?\n/).forEach((line, i) => {
      let marker = null;
      if (startsMarker(line, OPEN)) {
        marker = OPEN;
        open = true;
      } else if (startsMarker(line, CLOSE)) {
        marker = CLOSE;
        open = false;
      } else if (startsMarker(line, BASE)) marker = BASE;
      else if (open && line === SPLIT) marker = SPLIT;
      if (marker) findings.push({ file, line: i + 1, marker });
    });
  }
  return { name: "conflict-markers", ok: findings.length === 0, scanned: files.length, findings };
}

/** Every file git tracks, minus binary ones (a NUL byte in the first 8 KB). */
export function loadConflictMarkersInput() {
  const list = execFileSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" }).split("\0").filter(Boolean);
  const files = [];
  for (const file of list) {
    let buf;
    try {
      buf = readFileSync(path.join(ROOT, file));
    } catch {
      continue; // deleted in the working tree, not yet committed
    }
    if (buf.subarray(0, 8192).includes(0)) continue;
    files.push({ file, text: buf.toString("utf8") });
  }
  return { files };
}
