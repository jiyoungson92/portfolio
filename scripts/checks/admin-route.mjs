// Proves the content editor is blocked in production (docs/checks.md → Editor blocked in production).
// Starts `next start` on a free port against the existing production build (.next/, from `npm run build`),
// then expects 404 for the editor and its API, and 200 for the site. Exit code 1 on any mismatch.
// Usage: npm run build && npm run test:admin-route

import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import net from "node:net";
import path from "node:path";
import { ROOT } from "../lib/tokens.mjs";

/** [method, path, expected status] */
export const EXPECTATIONS = [
  ["GET", "/keystatic", 404],
  ["GET", "/keystatic/collection/cases", 404],
  ["GET", "/keystatic/singleton/hero", 404],
  ["GET", "/api/keystatic/tree", 404],
  ["POST", "/api/keystatic/update", 404],
  ["GET", "/", 200],
  ["GET", "/work/sokos", 200],
];

const freePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

async function waitForServer(base, child, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (child.exitCode !== null) throw new Error(`next start exited with code ${child.exitCode}`);
    try {
      await fetch(base, { redirect: "manual" });
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error(`next start did not answer within ${timeoutMs / 1000}s`);
}

if (!existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
  console.log("✗ No production build in .next/. Run `npm run build` first.");
  process.exit(1);
}

const port = await freePort();
const base = `http://127.0.0.1:${port}`;
const nextBin = path.join(ROOT, "node_modules", ".bin", "next");
// NODE_ENV=production, as on Vercel; a stray NODE_ENV=development in the shell must not open the editor here.
const child = spawn(nextBin, ["start", "-p", String(port), "-H", "127.0.0.1"], {
  cwd: ROOT,
  env: { ...process.env, NODE_ENV: "production" },
  stdio: ["ignore", "pipe", "pipe"],
});
let output = "";
child.stdout.on("data", (d) => (output += d));
child.stderr.on("data", (d) => (output += d));

let failed = false;
try {
  await waitForServer(base, child);
  console.log("\n## Editor blocked in production\n");
  console.log("| Result | Request | Expected | Got |\n| --- | --- | --- | --- |");
  for (const [method, url, expected] of EXPECTATIONS) {
    const res = await fetch(base + url, { method, redirect: "manual", body: method === "POST" ? "{}" : undefined });
    const ok = res.status === expected;
    failed ||= !ok;
    console.log(`| ${ok ? "✓ pass" : "✗ FAIL"} | ${method} ${url} | ${expected} | ${res.status} |`);
  }
} catch (error) {
  failed = true;
  console.log(`✗ ${error.message}\n${output}`);
} finally {
  child.kill("SIGTERM");
}

console.log(failed ? "\n✗ The editor must answer 404 outside development (src/lib/keystatic-enabled.ts, src/proxy.ts)." : "\n✓ Editor and its API answer 404; the site answers 200.");
process.exit(failed ? 1 : 0);
