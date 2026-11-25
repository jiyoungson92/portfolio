import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { SHAPE_COLORS } from "../Shape/colors";
import { Pattern } from "./Pattern";

const COLORS = [...SHAPE_COLORS, "color.background.page"] as const;

// Frame heights are multiples of a spacing token: no class until layout tokens exist (docs/decisions.md).
const frame = { height: "calc(var(--space-24) * 3)" } as const;

const meta = {
  title: "Shapes/Pattern",
  component: Pattern,
  args: { motif: "ribbon", foreground: "color.shape.1", background: "color.background.page", seed: 1, playful: false },
  argTypes: {
    motif: { control: "inline-radio", options: ["ribbon", "pebble"] },
    foreground: { control: "select", options: COLORS },
    background: { control: "select", options: COLORS },
    seed: { control: { type: "number", min: 1, step: 1 } },
  },
  render: (args) => (
    <div className="w-full" style={frame}>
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

/** Same seed renders the same pattern; a different seed gives a different one. */
export const Seeds: Story = {
  parameters: { controls: { include: ["motif"] } },
  render: (args) => (
    <div className="grid grid-cols-3 gap-space-4">
      {[7, 7, 8].map((seed, i) => (
        <div key={i} className="w-full" style={{ height: "calc(var(--space-24) * 1.5)" }} title={`seed ${seed}`}>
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
