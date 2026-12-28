// Converts the owner's media originals into the files the site serves (Step 8.4b; docs/content.md → Preparing media).
//
//   node scripts/media/prepare.mjs ~/Documents/portfolio-assets [name ...]
//
// With names, only those jobs run (e.g. impact-mobile); otherwise all of them.
//
// The originals stay outside the repository and are only read. Output goes to public/images/cases/<slug>/ and
// public/videos/cases/<slug>/ only.
// - Images (sharp): longest edge ≤ 2400px, WebP (quality 80, lowered step by step until ≤ 500 KB). sharp writes no
//   metadata unless asked, so EXIF and location data are dropped.
// - GIFs and videos (ffmpeg): MP4 H.264, no audio track, +faststart, ≤ 30 s, ≤ 1920px wide; over 5 MB → 1600px wide,
//   then a higher CRF until it fits. The poster is a frame taken from the MP4 (1 s in), saved as WebP next to the images.
// Requires ffmpeg and ffprobe on PATH (brew install ffmpeg).

import { execFileSync } from "node:child_process";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const LIMITS = { imageEdge: 2400, imageBytes: 500 * 1024, videoWidth: 1920, videoWidthSmall: 1600, videoBytes: 5 * 1024 * 1024, videoSeconds: 30 };

const SOKOS = "sokos";
const FINNAIR = "enhancing-onboard-service-platform";

/** Original (relative to the originals folder) → slug and output name, without extension. Step 8.4b, table A. */
const JOBS = [
  // Sokos: named after the old site's sections (owner, 8.4b: the case follows that structure).
  { src: "sokos/booking/Layout.png", slug: SOKOS, name: "cover" },
  { src: "sokos/framer/challenge-before-after.png", slug: SOKOS, name: "background-before-after" },
  { src: "sokos/framer/decision-1-booking-flow.gif", slug: SOKOS, name: "process-booking-flow" },
  { src: "sokos/framer/how-we-worked.png", slug: SOKOS, name: "approach-data" },
  { src: "sokos/framer/solution.png", slug: SOKOS, name: "solution" },
  { src: "sokos/framer/booking-room.png", slug: SOKOS, name: "feature-1-booking" },
  { src: "sokos/framer/decision-2-cms.gif", slug: SOKOS, name: "feature-2-cms" },
  { src: "sokos/framer/decision-3-design-system.png", slug: SOKOS, name: "feature-3-design-system" },
  { src: "sokos/impact/sokos-hotels-mobile.jpg", slug: SOKOS, name: "impact-mobile" },
  // Finnair: the owner's numbering, which follows the old site's fields.
  { src: "finnair/Onboard Service Platform/00-cover.png", slug: FINNAIR, name: "00-cover" },
  { src: "finnair/Onboard Service Platform/10-challenge.png.jpg", slug: FINNAIR, name: "10-challenge" },
  { src: "finnair/framer/15-platform.png", slug: FINNAIR, name: "15-platform" },
  { src: "finnair/framer/20-decision.png", slug: FINNAIR, name: "20-decision" },
  { src: "finnair/framer/21-decision.png", slug: FINNAIR, name: "21-decision" },
  { src: "finnair/framer/22-decision.png", slug: FINNAIR, name: "22-decision" },
  { src: "finnair/framer/30-vision.gif", slug: FINNAIR, name: "30-vision" },
  { src: "finnair/framer/40-process.png", slug: FINNAIR, name: "40-process" },
  { src: "finnair/Onboard Service Platform/50-learned.png", slug: FINNAIR, name: "50-learned" },
];

const VIDEO_EXT = new Set([".gif", ".mp4", ".mov", ".webm"]);
const kb = (n) => `${Math.round(n / 1024)} KB`;

async function image(src, out) {
  for (const quality of [80, 72, 64, 56]) {
    const { data, info } = await sharp(src)
      .rotate()
      .resize({ width: LIMITS.imageEdge, height: LIMITS.imageEdge, fit: "inside", withoutEnlargement: true })
      .webp({ quality })
      .toBuffer({ resolveWithObject: true });
    if (data.length <= LIMITS.imageBytes || quality === 56) {
      await writeFile(out, data);
      const over = data.length > LIMITS.imageBytes ? "  OVER LIMIT" : "";
      return `${info.width}×${info.height}, q${quality}, ${kb(data.length)}${over}`;
    }
  }
}

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: ["ignore", "ignore", "inherit"] });
}

function probe(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name,width,height", "-show_entries", "format=duration", "-of", "json", file]);
  const j = JSON.parse(out.toString());
  const audio = execFileSync("ffprobe", ["-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", file]).toString().trim();
  return { codec: j.streams[0].codec_name, width: j.streams[0].width, height: j.streams[0].height, seconds: Number(j.format.duration), audio: audio !== "" };
}

async function video(src, out, poster) {
  let result;
  for (const width of [LIMITS.videoWidth, LIMITS.videoWidthSmall]) {
    for (const crf of [28, 31, 34]) {
      ffmpeg([
        "-i", src, "-t", String(LIMITS.videoSeconds), "-an",
        "-vf", `scale='trunc(min(${width},iw)/2)*2':-2,format=yuv420p`,
        "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-movflags", "+faststart", out,
      ]);
      const { size } = await stat(out);
      result = { width, crf, size };
      if (size <= LIMITS.videoBytes) break;
    }
    if (result.size <= LIMITS.videoBytes) break;
  }
  const p = probe(out);
  const frame = path.join(path.dirname(poster), `.${path.basename(poster)}.png`);
  ffmpeg(["-ss", String(Math.min(1, p.seconds / 2)), "-i", out, "-frames:v", "1", frame]);
  const posterNote = await image(frame, poster);
  execFileSync("rm", [frame]);
  const over = result.size > LIMITS.videoBytes ? "  OVER LIMIT" : "";
  return `${p.codec} ${p.width}×${p.height}, ${p.seconds.toFixed(1)} s, ${p.audio ? "HAS AUDIO" : "no audio"}, crf ${result.crf}, ${kb(result.size)}${over}; poster ${posterNote}`;
}

async function main() {
  const root = process.argv[2];
  if (!root) {
    console.error("Usage: node scripts/media/prepare.mjs <originals-folder> [name ...]");
    process.exit(2);
  }
  const repo = path.resolve(import.meta.dirname, "../..");
  const only = process.argv.slice(3);
  for (const job of JOBS.filter((j) => only.length === 0 || only.includes(j.name))) {
    const src = path.join(root, job.src);
    const images = path.join(repo, "public/images/cases", job.slug);
    await mkdir(images, { recursive: true });
    if (VIDEO_EXT.has(path.extname(src).toLowerCase())) {
      const videos = path.join(repo, "public/videos/cases", job.slug);
      await mkdir(videos, { recursive: true });
      const note = await video(src, path.join(videos, `${job.name}.mp4`), path.join(images, `${job.name}-poster.webp`));
      console.log(`video  ${job.slug}/${job.name}.mp4  ${note}`);
    } else {
      const note = await image(src, path.join(images, `${job.name}.webp`));
      console.log(`image  ${job.slug}/${job.name}.webp  ${note}`);
    }
  }
}

await main();
