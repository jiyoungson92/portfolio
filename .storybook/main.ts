import type { StorybookConfig } from "@storybook/nextjs-vite";

const config: StorybookConfig = {
  framework: "@storybook/nextjs-vite",
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-docs",
    "@storybook/addon-a11y",
    "@storybook/addon-mcp",
    "storybook-addon-pseudo-states",
  ],
  features: {
    // Serves /manifests/components.json (used by the addon-mcp docs tools).
    componentsManifest: true,
  },
  core: {
    disableTelemetry: true,
  },
  typescript: {
    // Default docgen. Unlike react-docgen-typescript, it reads the `@import` JSDoc tag,
    // so the manifest shows our real import path (@/components/…) instead of the package name.
    reactDocgen: "react-docgen",
  },
};

export default config;
