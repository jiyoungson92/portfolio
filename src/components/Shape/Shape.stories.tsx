import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import portrait from "../../../public/images/about/portrait.webp";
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

const grid = "flex flex-wrap gap-space-6";
const cell = "flex flex-col items-center gap-space-2";

export const Default: Story = {};

/** Every shape at the same size. */
export const AllShapes: Story = {
  parameters: { controls: { include: ["color", "size"] } },
  render: (args) => (
    <div className={`${grid} items-end`}>
      {SHAPE_NAMES.map((name) => (
        <div key={name} className={cell}>
          <Shape {...args} name={name} />
          <Text as="span" size="sm" tone="secondary">
            {name}
          </Text>
        </div>
      ))}
    </div>
  ),
};

/** Each shape must read at 16px and 24px as well as large. Ribbon is used only from 24px (docs/shapes.md). */
export const Sizes: Story = {
  parameters: { controls: { include: ["color"] } },
  render: (args) => (
    <div className="flex flex-col gap-space-6">
      {[16, 24, 96].map((size) => (
        <div key={size} className={`${grid} items-center`}>
          <Text as="span" size="sm" tone="secondary">
            {size}px
          </Text>
          {SHAPE_NAMES.filter((name) => !(name === "ribbon" && size < 24)).map((name) => (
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
    <div className={`${grid} items-end`}>
      {SHAPE_COLORS.map((color) => (
        <div key={color} className={cell}>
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
    <div className="flex items-start gap-space-4">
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

/** Click the sun: one springy turn (mouse/touch only; no motion under prefers-reduced-motion). */
export const SunClick: Story = {
  args: { name: "sun", size: 160, playful: true },
  play: async ({ canvasElement }) => {
    const sun = canvasElement.querySelector<SVGSVGElement>('svg[data-shape="sun"]')!;
    await userEvent.click(sun);
    await expect(sun.getAttribute("class")).toMatch(/spin/);
    await waitFor(() => expect(sun.getAttribute("class")).not.toMatch(/spin/), { timeout: 2000 });
  },
};

/** Click the pebble: cycles through the four shape colors (color change stays under reduced motion). */
export const PebbleClick: Story = {
  args: { name: "pebble", size: 160, playful: true },
  play: async ({ canvasElement }) => {
    const pebble = canvasElement.querySelector<SVGSVGElement>('svg[data-shape="pebble"]')!;
    await expect(pebble.getAttribute("class")).toMatch(/\btext-shape-color-1\b/);
    await userEvent.click(pebble);
    await expect(pebble.getAttribute("class")).not.toMatch(/\btext-shape-color-1\b/);
    await expect(pebble.getAttribute("class")).toMatch(/\btext-shape-color-2\b/);
  },
};

/** A sample photo for image mode: the About portrait (public/images/about/portrait.webp). */
const PHOTO = { src: portrait.src, alt: "Portrait of Jiyoung Son" };

/** Image mode: a photo cut to the shape, cropped to fill. Announced as an image with its alt text (not hidden). */
export const Image: Story = {
  args: { name: "pebble", size: 280, image: PHOTO },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("img", { name: "Portrait of Jiyoung Son" })).toBeVisible();
    const svg = canvasElement.querySelector<SVGSVGElement>('svg[data-shape="pebble"]')!;
    await expect(svg).not.toHaveAttribute("aria-hidden");
    await expect(svg.querySelector("clipPath path")).not.toBeNull();
  },
};

/** Image mode in every shape at the same size. The ribbon and fragments are thin, so a photo hardly reads in them. */
export const ImageAllShapes: Story = {
  parameters: { controls: { include: ["size"] } },
  args: { size: 160 },
  render: (args) => (
    <div className={`${grid} items-end`}>
      {SHAPE_NAMES.map((name) => (
        <div key={name} className={cell}>
          <Shape size={args.size} name={name} image={PHOTO} />
          <Text as="span" size="sm" tone="secondary">
            {name}
          </Text>
        </div>
      ))}
    </div>
  ),
};
