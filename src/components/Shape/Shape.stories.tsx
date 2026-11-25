import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Text } from "../Text";
import { SHAPE_COLORS } from "./colors";
import { Shape } from "./Shape";
import { SHAPE_NAMES } from "./shapes";

const meta = {
  title: "Shapes/Shape",
  component: Shape,
  args: { name: "leaf", color: "color.shape.1", size: 96, playful: false },
  argTypes: {
    name: { control: "select", options: SHAPE_NAMES },
    color: { control: "inline-radio", options: SHAPE_COLORS },
    size: { control: { type: "number", min: 8, max: 600, step: 8 } },
  },
} satisfies Meta<typeof Shape>;

export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: "flex", flexWrap: "wrap", gap: "var(--space-6)", alignItems: "flex-end" } as const;
const cell = { display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-2)" } as const;

export const Default: Story = {};

/** Every shape at the same size. */
export const AllShapes: Story = {
  parameters: { controls: { include: ["color", "size"] } },
  render: (args) => (
    <div style={grid}>
      {SHAPE_NAMES.map((name) => (
        <div key={name} style={cell}>
          <Shape {...args} name={name} />
          <Text as="span" size="sm" tone="secondary">
            {name}
          </Text>
        </div>
      ))}
    </div>
  ),
};

/** Each shape must read at 16px and 24px as well as large. */
export const Sizes: Story = {
  parameters: { controls: { include: ["color"] } },
  render: (args) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-6)" }}>
      {[16, 24, 96].map((size) => (
        <div key={size} style={{ ...grid, alignItems: "center" }}>
          <Text as="span" size="sm" tone="secondary">
            {size}px
          </Text>
          {SHAPE_NAMES.map((name) => (
            <Shape key={name} {...args} name={name} size={size} />
          ))}
        </div>
      ))}
    </div>
  ),
};

/** One large form (lake at 400px), as in a hero. */
export const Large: Story = { args: { name: "lake", size: 400 } };

/** The four shape colors. */
export const Colors: Story = {
  parameters: { controls: { include: ["name", "size"] } },
  render: (args) => (
    <div style={grid}>
      {SHAPE_COLORS.map((color) => (
        <div key={color} style={cell}>
          <Shape {...args} color={color} />
          <Text as="span" size="sm" tone="secondary">
            {color}
          </Text>
        </div>
      ))}
    </div>
  ),
};

/** A composition of three shapes: one large, the rest small (the 2–3 per composition rule). */
export const Composition: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "flex", alignItems: "flex-start", gap: "var(--space-4)" }}>
      <Shape name="lake" size={240} color="color.shape.1" />
      <Shape name="sun" size={48} color="color.shape.2" />
      <Shape name="fragment-2" size={24} color="color.shape.3" />
    </div>
  ),
};

/** Playful: hover wiggles like paper (forced hover here). Off under prefers-reduced-motion. */
export const PlayfulHover: Story = {
  args: { name: "leaf", playful: true },
  parameters: { pseudo: { hover: true } },
};
