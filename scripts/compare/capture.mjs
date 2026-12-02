// Before/after comparison, step 1: capture a built Storybook (docs/checks.md → Before/after comparison).
//
//   node scripts/compare/capture.mjs --out=.compare/before [--storybook=storybook-static] [--device=desktop|touch] [--width=1000] [--only=<id substring>]
//
// For every story and docs entry in <storybook>/index.json it records, in <out>/:
//   - <id>.png              full-page screenshot (--width px wide, default 1000, scale 1). Story viewport globals are
//                           not applied: capture mobile stories with e.g. --width=375 --only=mobile.
//   - results.json          per entry: play result (from Storybook's own events), axe violations, the computed styles
//                           of every rendered element, the screenshot hash, and hover / click / reduced-motion probes
//                           for the playful shapes.
// Uses the local Google Chrome in headless mode over the DevTools protocol (CHROME_PATH to override) and
// axe-core from node_modules. Read-only: it never changes the project.

import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { ROOT } from "../lib/tokens.mjs";

const arg = (name, fallback) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const SB = path.resolve(ROOT, arg("storybook", "storybook-static"));
const OUT = arg("out");
const DEVICE = arg("device", "desktop");
const ONLY = arg("only");
const WIDTH = Number(arg("width", "1000"));
const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
if (!OUT || !["desktop", "touch"].includes(DEVICE) || !(WIDTH > 0)) {
  console.error("Usage: node scripts/compare/capture.mjs --out=<dir> [--storybook=storybook-static] [--device=desktop|touch] [--width=<px>] [--only=<id>]");
  process.exit(2);
}
const out = path.resolve(ROOT, OUT);
await mkdir(out, { recursive: true });

// Desktop: a mouse, so (hover: hover). Touch: Chrome's touch emulation, so (hover: none) and (pointer: coarse)
// as on phones. The media query results are recorded in results.json → meta.media and checked below.

const PROPS = ["display", "position", "box-sizing", "width", "height", "min-height", "margin-top", "margin-right", "margin-bottom", "margin-left", "padding-top", "padding-right", "padding-bottom", "padding-left", "border-top-width", "border-right-width", "border-bottom-width", "border-left-width", "border-top-style", "border-top-color", "border-right-color", "border-bottom-color", "border-left-color", "border-top-left-radius", "border-bottom-right-radius", "background-color", "color", "fill", "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-align", "flex-direction", "flex-grow", "flex-shrink", "flex-basis", "align-items", "justify-content", "row-gap", "column-gap", "grid-template-columns", "overflow-x", "overflow-y", "cursor", "outline-style", "outline-width", "outline-color", "outline-offset", "transition-property", "transition-duration", "transition-timing-function", "animation-name", "animation-duration", "animation-timing-function", "transform-box", "transform-origin", "list-style-type", "vertical-align", "opacity"];

// --- static server + Chrome ---------------------------------------------------
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".png": "image/png" };
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  try {
    const body = await readFile(path.join(SB, p === "/" ? "index.html" : path.normalize(p)));
    res.writeHead(200, { "content-type": MIME[path.extname(p)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;

const profile = path.join(out, ".chrome-profile");
await rm(profile, { recursive: true, force: true });
const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--force-device-scale-factor=1", "--font-render-hinting=none", "--disable-gpu", "--disable-lcd-text", "--disable-partial-raster", "--disable-skia-runtime-opts", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const wsUrl = await new Promise((resolve, reject) => {
  let buf = "";
  chrome.on("error", reject);
  chrome.stderr.on("data", (d) => {
    buf += d;
    const m = /DevTools listening on (ws:\/\/\S+)/.exec(buf);
    if (m) resolve(m[1]);
  });
});
const ws = new WebSocket(wsUrl);
await new Promise((r) => (ws.onopen = r));
let nextId = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (!msg.id || !pending.has(msg.id)) return;
  const { resolve, reject } = pending.get(msg.id);
  pending.delete(msg.id);
  if (msg.error) reject(new Error(JSON.stringify(msg.error)));
  else resolve(msg.result);
};
const send = (method, params = {}, sessionId) =>
  new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
const { targetId } = await send("Target.createTarget", { url: "about:blank" });
const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
const cdp = (method, params) => send(method, params, sessionId);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const evaluate = async (expression) => {
  const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? JSON.stringify(r.exceptionDetails));
  return r.result.value;
};
await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: 800, deviceScaleFactor: 1, mobile: false });
await cdp("Emulation.setTouchEmulationEnabled", DEVICE === "touch" ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });

// Listen to Storybook's own events from the first moment the channel exists: a failing play function
// ends in phase "finished" too, so the phase alone can't tell pass from fail.
await cdp("Page.addScriptToEvaluateOnNewDocument", {
  source: `window.__sb = { events: [] };
  let ch;
  Object.defineProperty(window, "__STORYBOOK_ADDONS_CHANNEL__", { configurable: true, get: () => ch, set: (v) => {
    ch = v;
    for (const name of ["storyFinished", "playFunctionThrewException", "storyThrewException", "storyErrored", "storyMissing", "unhandledErrorsWhilePlaying", "docsRendered"])
      v.on(name, (payload) => window.__sb.events.push({ name, payload: JSON.parse(JSON.stringify(payload ?? null)) }));
  } });`,
});

const waitDone = (docs) => `new Promise((resolve) => {
  const t0 = Date.now();
  const tick = () => {
    const ev = window.__sb.events;
    const done = ${docs} ? ev.some((e) => e.name === "docsRendered") && document.querySelector('#storybook-docs .sbdocs-content') : ev.some((e) => e.name === "storyFinished");
    if (done || ev.some((e) => ["storyErrored", "storyMissing"].includes(e.name))) return resolve(true);
    if (Date.now() - t0 > 20000) return resolve(false);
    setTimeout(tick, 50);
  };
  tick();
})`;

const collect = (docs) => `(() => {
  const scope = ${docs} ? document.querySelector('#storybook-docs .sbdocs-content') : document.querySelector('#storybook-root');
  const props = ${JSON.stringify(PROPS)};
  const out = [];
  const walk = (el, trail) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const o = { path: trail, rect: [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 100) / 100).join(",") };
    for (const p of props) o[p] = cs.getPropertyValue(p);
    out.push(o);
    [...el.children].forEach((c, i) => walk(c, trail + '>' + c.tagName.toLowerCase() + ':' + i));
  };
  walk(scope, 'root');
  return out;
})()`;

// Wait until running transitions and finite animations end, so a capture never lands mid-transition
// (Storybook does this for stories, not for docs pages).
const settle = () =>
  evaluate(`Promise.race([
    Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => null))),
    new Promise((r) => setTimeout(r, 5000)),
  ]).then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))))`);

async function load(url, docs, reducedMotion = "no-preference") {
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: reducedMotion }] });
  await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: 999, y: 799 }); // pointer away from the content
  await cdp("Page.navigate", { url });
  await sleep(200);
  const done = await evaluate(waitDone(docs));
  await evaluate("document.fonts.ready.then(() => true)");
  await sleep(300);
  await settle();
  return done;
}

// Hover the middle playful element, then click it (sun, pebble), with and without reduced motion.
async function probe(url, entryId) {
  const result = {};
  for (const rm of ["no-preference", "reduce"]) {
    await load(url, false, rm);
    const at = await evaluate(`(() => { const all = [...document.querySelectorAll('#storybook-root svg[data-shape], #storybook-root svg g g path')]; const el = all[Math.floor(all.length / 2)]; window.__probe = el; const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    const read = `(() => { const cs = getComputedStyle(window.__probe); return { animation: cs.animationName, duration: cs.animationDuration, easing: cs.animationTimingFunction, cursor: cs.cursor, color: cs.color }; })()`;
    const rest = await evaluate(read);
    await cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x: at.x, y: at.y });
    await sleep(50);
    const hover = await evaluate(read);
    let click = null;
    if (/sun-click|pebble-click/.test(entryId)) {
      await cdp("Input.dispatchMouseEvent", { type: "mousePressed", x: at.x, y: at.y, button: "left", clickCount: 1 });
      await cdp("Input.dispatchMouseEvent", { type: "mouseReleased", x: at.x, y: at.y, button: "left", clickCount: 1 });
      await sleep(60);
      const { animation, duration, easing } = await evaluate(read); // color is mid-transition here, so not recorded
      await settle();
      click = { during: { animation, duration, easing }, after: await evaluate(read) };
    }
    result[rm] = { rest, hover, click };
  }
  return result;
}

const axeSource = await readFile(path.join(ROOT, "node_modules/axe-core/axe.min.js"), "utf8");
const index = JSON.parse(await readFile(path.join(SB, "index.json"), "utf8"));
const results = { meta: { storybook: path.relative(ROOT, SB) || ".", device: DEVICE, width: WIDTH, chrome: (await send("Browser.getVersion")).product }, entries: {} };
await cdp("Page.navigate", { url: `${base}/iframe.html` });
await sleep(300);
results.meta.media = await evaluate(`({ hover: matchMedia("(hover: hover)").matches, pointerFine: matchMedia("(pointer: fine)").matches })`);
if (results.meta.media.hover !== (DEVICE === "desktop")) {
  console.error(`✗ Device emulation failed: (hover: hover) is ${results.meta.media.hover} for ${DEVICE}.`);
  process.exit(1);
}

for (const [id, entry] of Object.entries(index.entries)) {
  if (ONLY && !id.includes(ONLY)) continue;
  const docs = entry.type === "docs";
  const url = `${base}/iframe.html?id=${id}&viewMode=${docs ? "docs" : "story"}`;
  const done = await load(url, docs);
  const events = await evaluate("window.__sb.events");
  const finished = events.find((e) => e.name === "storyFinished")?.payload;
  const errors = events.filter((e) => ["playFunctionThrewException", "storyThrewException", "storyErrored", "storyMissing", "unhandledErrorsWhilePlaying"].includes(e.name)).map((e) => ({ name: e.name, message: String(e.payload?.message ?? e.payload?.description ?? JSON.stringify(e.payload)).slice(0, 300) }));
  // "warning" = a11y addon in "todo" mode reporting; only "error" (play failure, exception, failed report) fails.
  const status = !done ? "timeout" : errors.length ? "error" : docs ? "rendered" : finished?.status === "error" ? "error" : "success";
  const styles = await evaluate(collect(docs));
  const shot = await cdp("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
  const png = Buffer.from(shot.data, "base64");
  await writeFile(path.join(out, `${id}.png`), png);
  await evaluate(axeSource + ";true");
  const axe = await evaluate(`axe.run(document.querySelector('${docs ? "#storybook-docs" : "#storybook-root"}'), { resultTypes: ['violations'] }).then((r) => r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.map((n) => n.target.join(' ')) })))`);
  const probes = /playful|sun-click|pebble-click/.test(id) ? await probe(url, id) : null;
  results.entries[id] = { type: entry.type, status, errors, axe, png: createHash("md5").update(png).digest("hex"), styles, probes };
  console.log(`${status === "success" || status === "rendered" ? "✓" : "✗"} ${id} (${status}${axe.length ? `, axe ${axe.length}` : ""}${probes ? ", probed" : ""})${errors.length ? `\n    ${errors.map((e) => `${e.name}: ${e.message}`).join("\n    ")}` : ""}`);
}

await writeFile(path.join(out, "results.json"), JSON.stringify(results, null, 1));
await rm(profile, { recursive: true, force: true });
chrome.kill();
server.close();
const failed = Object.values(results.entries).filter((e) => !["success", "rendered"].includes(e.status));
console.log(`\nCaptured ${Object.keys(results.entries).length} entries (${DEVICE}) → ${path.relative(ROOT, out)}. ${failed.length ? `✗ ${failed.length} with errors.` : "No render or play errors."}`);
process.exit(failed.length ? 1 : 0);
