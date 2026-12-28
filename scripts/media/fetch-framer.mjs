// Downloads the images of the public cases from a Framer CMS export (Step 8.4b).
//
//   node scripts/media/fetch-framer.mjs ~/Documents/portfolio-assets/selected-projects.csv ~/Documents/portfolio-assets
//
// The export also holds protected (NDA) cases. Only the rows whose Slug is listed in CASES are used; no other row's
// fields are printed or written. Image cells look like `data:framer/asset-reference,<id>.<ext>?originalFilename=…`;
// each is fetched from https://framerusercontent.com/images/<id>.<ext> and saved as <out-dir>/<case>/framer/<name>.<ext>.
// The out dir must be outside git (the owner's originals folder). Nothing is written to public/: converting and
// placing the files is scripts/media/prepare.mjs, after the owner has confirmed the mapping.

import { readFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/** Framer slug → folder and Framer field → new file name (without extension). Step 8.4b, table A. */
const CASES = {
  "sh-website-renewal": {
    folder: "sokos",
    fields: {
      "Cover Image": "cover-framer",
      "Hero image": "challenge-before-after",
      "UX Resaerch -> Image": "decision-1-booking-flow",
      "Approach -> Image": "how-we-worked",
      "Solution -> Image": "solution",
      "Feature 1 -> Image": "booking-room",
      "Feature 2 -> Image": "decision-2-cms",
      "Feature 3 -> Image": "decision-3-design-system",
    },
  },
  "finnair-onboard": {
    folder: "finnair",
    fields: {
      // The owner's numbering for the Finnair originals (8.4b).
      "Cover Image": "00-cover",
      "Hero image": "02-hero",
      "Problem -> Image": "10-challenge",
      "Solution -> Image": "15-platform",
      "Feature 1 -> Image": "20-decision",
      "Feature 2 -> Image": "21-decision",
      "Feature 3 -> Image": "22-decision",
      "Approach -> Image": "30-vision",
      "UX Resaerch -> Image": "40-process",
    },
  },
};

const MAGIC = [
  ["png", (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47],
  ["jpg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["gif", (b) => b.subarray(0, 4).toString("ascii") === "GIF8"],
  ["webp", (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP"],
];

/** RFC 4180 CSV: quoted fields may hold commas, quotes ("") and line breaks. */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') (field += '"'), i++;
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") row.push(field), (field = "");
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field), rows.push(row), (row = []), (field = "");
    } else field += ch;
  }
  if (field !== "" || row.length > 0) row.push(field), rows.push(row);
  return rows;
}

/** `data:framer/asset-reference,<id>.<ext>?originalFilename=…` → { file, original } or null. */
function assetRef(cell) {
  const m = /^data:framer\/asset-reference,([A-Za-z0-9_-]+\.[a-z0-9]+)(?:\?(.*))?$/.exec(cell.trim());
  if (!m) return null;
  const original = new URLSearchParams(m[2] ?? "").get("originalFilename") ?? "";
  return { file: m[1], original };
}

async function main() {
  const [csvPath, outDir] = process.argv.slice(2);
  if (!csvPath || !outDir) {
    console.error("Usage: node scripts/media/fetch-framer.mjs <export.csv> <out-dir>");
    process.exit(2);
  }
  const rows = parseCsv((await readFile(csvPath, "utf8")).replace(/^\uFEFF/, ""));
  const header = rows[0].map((h) => h.trim());
  const slugCol = header.indexOf("Slug");
  const failed = [];
  let saved = 0;
  for (const [slug, spec] of Object.entries(CASES)) {
    const row = rows.find((r) => r[slugCol] === slug);
    if (!row) {
      failed.push(`${slug}: row not found`);
      continue;
    }
    const dir = path.join(outDir, spec.folder, "framer");
    await mkdir(dir, { recursive: true });
    for (const [field, name] of Object.entries(spec.fields)) {
      const col = header.indexOf(field);
      const ref = col >= 0 ? assetRef(row[col] ?? "") : null;
      const label = `${spec.folder}/${name} (${field})`;
      if (!ref) {
        failed.push(`${label}: empty or not an asset reference`);
        continue;
      }
      const url = `https://framerusercontent.com/images/${ref.file}`;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = Buffer.from(await res.arrayBuffer());
        const kind = MAGIC.find(([, test]) => test(buf))?.[0];
        if (!kind) throw new Error(`not an image (${res.headers.get("content-type")})`);
        const out = path.join(dir, `${name}.${kind}`);
        await writeFile(out, buf);
        saved++;
        console.log(`ok   ${label} ← ${ref.original || ref.file}  ${(buf.length / 1024).toFixed(0)} KB`);
      } catch (err) {
        failed.push(`${label} ← ${ref.original || ref.file}: ${err.message}`);
      }
    }
  }
  console.log(`\nSaved ${saved} file(s).`);
  if (failed.length) {
    console.log(`Not downloaded (${failed.length}):`);
    for (const f of failed) console.log(`  - ${f}`);
    process.exitCode = 1;
  }
}

await main();
