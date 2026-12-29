import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { SHAPE_COLORS } from "../Shape/colors";
import { Pattern } from "./Pattern";

const COLORS = [...SHAPE_COLORS, "color.background.page"] as const;
const BACKGROUNDS = [...COLORS, "none"] as const;

// Frame heights are multiples of a spacing token: no class until layout tokens exist (docs/decisions.md).

const meta = {
  title: "Shapes/Pattern",
  component: Pattern,
  args: { motif: "ribbon", foreground: "color.shape.1", background: "color.background.page", seed: 1, playful: false },
  argTypes: {
    motif: { control: "inline-radio", options: ["ribbon", "pebble", "ribbon-line"] },
    foreground: { control: "select", options: COLORS },
    background: { control: "select", options: BACKGROUNDS },
    seed: { control: { type: "number", min: 1, step: 1 } },
  },
  render: (args) => (
    <div className="w-full h-size-320">
      <Pattern {...args} />
    </div>
  ),
} satisfies Meta<typeof Pattern>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Ribbon stripes: shape color on paper. */
export const RibbonOnPaper: Story = {};

/** Ribbon stripes: paper on a shape color. */
export const RibbonPaperOnColor: Story = { args: { foreground: "color.background.page", background: "color.shape.2" } };

/** Pebble check: shape color on paper. */
export const PebbleOnPaper: Story = { args: { motif: "pebble" } };

/** Pebble check: tone-on-tone. */
export const PebbleToneOnTone: Story = { args: { motif: "pebble", foreground: "color.shape.2", background: "color.shape.1" } };

/**
 * Ribbon line: one continuous wavy stripe in a thin band (32px here, the case story's end). The band keeps its
 * height; a wider frame shows more of the wave instead of stretching it.
 */
export const RibbonLine: Story = {
  args: { motif: "ribbon-line", foreground: "color.shape.4" },
  render: (args) => (
    <div className="flex flex-col gap-space-6">
      {["w-full", "w-size-320"].map((w) => (
        <div key={w} className={`${w} h-size-32`}>
          <Pattern {...args} />
        </div>
      ))}
    </div>
  ),
};

/**
 * No background (`background="none"`): only the wave is drawn, so the surface behind it shows through. Here a ribbon
 * line in ultramarine over a lemon surface, as under the hero headline word over the lake.
 */
export const RibbonLineNoBackground: Story = {
  args: { motif: "ribbon-line", foreground: "color.shape.1", background: "none", seed: 5 },
  render: (args) => (
    <div className="p-space-6 bg-shape-color-3">
      <div className="w-size-320 h-size-20">
        <Pattern {...args} />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const svg = canvasElement.querySelector("svg");
    await expect(svg).not.toBeNull();
    await expect(svg?.querySelector("rect")).toBeNull();
  },
};

/** Ribbon line in every shape color, and a different seed for each. */
export const RibbonLineColors: Story = {
  parameters: { controls: { include: [] } },
  render: () => (
    <div className="flex flex-col gap-space-6">
      {SHAPE_COLORS.map((c, i) => (
        <div key={c} className="w-full h-size-32" title={`${c}, seed ${i + 1}`}>
          <Pattern motif="ribbon-line" foreground={c} seed={i + 1} />
        </div>
      ))}
    </div>
  ),
};

/** Same seed renders the same pattern; a different seed gives a different one. */
export const Seeds: Story = {
  parameters: { controls: { include: ["motif"] } },
  render: (args) => (
    <div className="grid grid-cols-3 gap-space-4">
      {[7, 7, 8].map((seed, i) => (
        <div key={i} className="w-full h-size-240" title={`seed ${seed}`}>
          <Pattern {...args} seed={seed} />
        </div>
      ))}
    </div>
  ),
  args: { motif: "pebble" },
};

/** Playful: each pebble wiggles on hover (all forced here). Off under prefers-reduced-motion. */
export const PlayfulPebbles: Story = {
  args: { motif: "pebble", playful: true },
  parameters: { pseudo: { hover: true } },
};
