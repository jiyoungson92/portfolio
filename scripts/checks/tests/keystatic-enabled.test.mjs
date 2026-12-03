// The content editor runs only in development (src/lib/keystatic-enabled.ts). The production build is
// tested end to end by scripts/checks/admin-route.mjs (npm run test:admin-route).
import assert from "node:assert/strict";
import { test } from "node:test";
import { isKeystaticEnabled } from "../../../src/lib/keystatic-enabled.ts";

test("editor enabled only when NODE_ENV is development", () => {
  assert.equal(isKeystaticEnabled("development"), true);
  for (const env of ["production", "test", "", undefined, "Development"]) assert.equal(isKeystaticEnabled(env), false, String(env));
});
