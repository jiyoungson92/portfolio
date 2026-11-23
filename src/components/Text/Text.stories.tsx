import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Text, type TextSize, type TextTone } from "./Text";

const SIZES: TextSize[] = ["lg", "md", "sm"];
const TONES: TextTone[] = ["primary", "secondary"];

const meta = {
  title: "Components/Text",
  component: Text,
  args: { children: "The quick brown fox jumps over the lazy dog.", size: "md", tone: "primary", as: "p" },
  argTypes: {
    size: { control: "inline-radio", options: SIZES },
    tone: { control: "inline-radio", options: TONES },
    as: { control: "inline-radio", options: ["p", "span"] },
  },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Secondary: Story = { args: { tone: "secondary" } };

/** Every size × tone. */
export const AllSizesAndTones: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div style={{ display: "grid", gap: "var(--space-3)" }}>
      {TONES.flatMap((tone) =>
        SIZES.map((size) => (
          <Text key={`${tone}-${size}`} size={size} tone={tone}>
            size {size}, tone {tone}: The quick brown fox jumps over the lazy dog.
          </Text>
        )),
      )}
    </div>
  ),
};

/** `as="span"` for an inline run inside a paragraph. */
export const InlineSpan: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <Text>
      A paragraph with an inline{" "}
      <Text as="span" tone="secondary">
        secondary span
      </Text>{" "}
      inside it.
    </Text>
  ),
};
