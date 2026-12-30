import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import type { ShapeName } from "../Shape";
import { Tag } from "./Tag";

const SKILLS: { label: string; shape: ShapeName }[] = [
  { label: "UX/UI design", shape: "pebble" },
  { label: "Concept development", shape: "sun" },
  { label: "User research", shape: "drop" },
  { label: "Service design", shape: "leaf" },
  { label: "Strategic design", shape: "moon" },
];

const meta = {
  title: "Components/Tag",
  component: Tag,
  args: { children: "Design systems", variant: "quiet", shape: "pebble", as: "span" },
  argTypes: {
    variant: { control: "inline-radio", options: ["quiet", "soft"] },
    shape: { control: "select", options: [undefined, "pebble", "leaf", "sun", "moon", "drop"] },
    as: { control: "inline-radio", options: ["span", "li"] },
  },
} satisfies Meta<typeof Tag>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Label with a shape icon. */
export const WithShape: Story = {};

/** Label only. */
export const WithoutShape: Story = { args: { shape: undefined } };

/** Variant soft: warm neutral fill, warm outline, dark warm text, lemon icon, slightly rounded corners. */
export const Soft: Story = { args: { variant: "soft" } };

/** Variant soft, label only. */
export const SoftWithoutShape: Story = { args: { variant: "soft", shape: undefined } };

/**
 * Every recommended shape, and a tag without one, in both variants. Tag is not interactive, so there are no hover,
 * focus or disabled states to show (docs/states.md).
 */
export const AllShapes: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-space-4">
      {(["quiet", "soft"] as const).map((variant) => (
        <div key={variant} className="flex flex-wrap gap-space-2">
          {SKILLS.map(({ label, shape }) => (
            <Tag key={label} variant={variant} shape={shape}>
              {label}
            </Tag>
          ))}
          <Tag variant={variant}>No shape</Tag>
        </div>
      ))}
    </div>
  ),
};

/** As `li` in a wrapping list, the way the home page lists skills. */
export const InAList: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <ul aria-label="What I do" className="m-[0] p-[0] list-none flex flex-wrap gap-space-2">
      {SKILLS.map(({ label, shape }) => (
        <Tag key={label} as="li" shape={shape}>
          {label}
        </Tag>
      ))}
    </ul>
  ),
};

/** Narrow screen: the list wraps. */
export const InAListMobile: Story = {
  ...InAList,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
