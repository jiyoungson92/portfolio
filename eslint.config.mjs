import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Storybook build output:
    "storybook-static/**",
    // Before/after comparison captures and their Storybook builds (scripts/compare).
    ".compare/**",
    // Figma sync: templates run inside Figma (top-level return), output is generated.
    "scripts/figma-sync/figma/**",
    "scripts/figma-sync/out/**",
  ]),
  // Local Figma plugin: runs in Figma's plugin sandbox.
  {
    files: ["figma-plugin/**/*.js"],
    languageOptions: { globals: { figma: "readonly", __html__: "readonly" } },
  },
]);

export default eslintConfig;
