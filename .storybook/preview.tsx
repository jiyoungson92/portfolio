import type { Preview } from "@storybook/nextjs-vite";

// Same global CSS as the site: tokens.css + base body styles.
import "../src/app/globals.css";

const preview: Preview = {
  tags: ["autodocs"],
  parameters: {
    layout: "padded",
    controls: { expanded: true },
    a11y: {
      // Show violations in the Accessibility panel as warnings (no test runner yet).
      test: "todo",
    },
  },
};

export default preview;
