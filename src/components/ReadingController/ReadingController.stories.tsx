import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { ReadingController } from "./ReadingController";
import { ReadingProvider } from "./ReadingProvider";
import type { ReadingMode } from "./reading";

type Args = React.ComponentProps<typeof ReadingController> & { initialMode?: ReadingMode };

const meta = {
  title: "Components/ReadingController",
  component: ReadingController,
  argTypes: { initialMode: { control: "inline-radio", options: ["highlights", "deep"] } },
  render: ({ initialMode, ...args }: Args) => (
    <ReadingProvider initialMode={initialMode}>
      {/* Shown on the header pill's translucent surface, as on the site. */}
      <div className="inline-flex p-site-header-padding rounded-site-header-radius bg-site-header-background border-solid border-(length:--site-header-border-width) border-site-header-border-color">
        <ReadingController {...args} />
      </div>
    </ReadingProvider>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Default: Deep dive selected (the first option). */
export const DeepDive: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radiogroup", { name: "Reading mode" })).toBeVisible();
    await expect(canvas.getByRole("radio", { name: "Deep dive" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "TL;DR, short version" })).not.toBeChecked();
  },
};

/** TL;DR (the Highlights mode) selected: the sand pill sits under the second option. */
export const Highlights: Story = {
  name: "TL;DR",
  args: { initialMode: "highlights" },
  play: async ({ canvas }) => {
    const tldr = canvas.getByRole("radio", { name: "TL;DR, short version" });
    await expect(tldr).toBeChecked();
    await expect(tldr).toHaveTextContent("TL;DR");
  },
};

/** Hover on the unselected option, forced with the pseudo-states addon. */
export const Hover: Story = { parameters: { pseudo: { hover: true } } };

/** Keyboard focus ring, forced with the pseudo-states addon. */
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true } } };

/** A click selects the other option. */
export const ClickSelects: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "TL;DR, short version" }));
    await expect(canvas.getByRole("radio", { name: "TL;DR, short version" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "Deep dive" })).not.toBeChecked();
  },
};

/** Tab reaches only the selected option; the arrow keys move and select, and wrap around. */
export const KeyboardFlow: Story = {
  play: async ({ canvas }) => {
    const highlights = canvas.getByRole("radio", { name: "TL;DR, short version" });
    const deep = canvas.getByRole("radio", { name: "Deep dive" });
    await userEvent.tab();
    await expect(deep).toHaveFocus();
    await expect(highlights).toHaveAttribute("tabindex", "-1");

    await userEvent.keyboard("{ArrowRight}");
    await expect(highlights).toHaveFocus();
    await expect(highlights).toBeChecked();

    await userEvent.keyboard("{ArrowRight}");
    await expect(deep).toHaveFocus();
    await expect(deep).toBeChecked();

    await userEvent.keyboard("{ArrowLeft}");
    await expect(highlights).toBeChecked();
  },
};

const HINTS = { deep: "Every case, with the full story behind it", highlights: "Three selected cases, results at a glance" };

/** With `hints`: each option gets a Tooltip below it, and the hint is the option's accessible description. */
export const WithHints: Story = {
  args: { hints: HINTS },
  decorators: [
    (Story) => (
      <div className="flex justify-center p-space-16">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Deep dive" })).toHaveAccessibleDescription(HINTS.deep);
    await expect(canvas.getByRole("radio", { name: "TL;DR, short version" })).toHaveAccessibleDescription(HINTS.highlights);
  },
};

/** With `hints`, keyboard focus forced: the selected option's tooltip shows at once. */
export const WithHintsFocusVisible: Story = {
  ...WithHints,
  play: undefined,
  parameters: { pseudo: { focusVisible: ['[role="radio"][aria-checked="true"]'] } },
};
