import type { Preview } from "@storybook/nextjs-vite";

// Same global CSS as the site: tokens.css + token-only Tailwind.
import "../src/app/globals.css";
import { bodyClassName } from "../src/app/body";
import { fontVariables } from "../src/app/fonts";

// Same font variables as layout.tsx. They must be on <html>, where the tokens resolve.
document.documentElement.classList.add(...fontVariables.split(" "));
// Same base body styles as layout.tsx.
document.body.classList.add(...bodyClassName.split(" "));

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
