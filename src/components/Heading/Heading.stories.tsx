import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Heading, type HeadingLevel, type HeadingSize } from "./Heading";

const LEVELS: HeadingLevel[] = [1, 2, 3, 4, 5, 6];
const SIZES: HeadingSize[] = ["hero", "page", "section", "item", "small"];

const meta = {
  title: "Components/Heading",
  component: Heading,
  args: { level: 2, children: "Section heading" },
  argTypes: {
    level: { control: "inline-radio", options: LEVELS },
    size: { control: "select", options: [undefined, ...SIZES] },
  },
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Each level with its default size (no `size` prop). */
export const Levels: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-space-4">
      {LEVELS.map((level) => (
        <Heading key={level} level={level}>
          Level {level} heading
        </Heading>
      ))}
    </div>
  ),
};

/** Every visual size, all rendered as `h2`: level and size are independent. */
export const Sizes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-space-4">
      {SIZES.map((size) => (
        <Heading key={size} level={2} size={size}>
          h2 at size {size}
        </Heading>
      ))}
    </div>
  ),
};

/** An `h2` that looks smaller than the default (`section`). */
export const LevelDiffersFromSize: Story = {
  args: { level: 2, size: "item", children: "h2 that looks like item" },
};

/** Fluid sizes: resize the viewport (or the Storybook viewport toolbar) to see them scale between their min and max. */
export const Fluid: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="grid gap-space-6">
      <Heading level={1} size="hero">
        A placeholder hero sentence at the fluid hero size.
      </Heading>
      <Heading level={1} size="page">
        Page title
      </Heading>
      <Heading level={2} size="section">
        Section heading
      </Heading>
    </div>
  ),
};
