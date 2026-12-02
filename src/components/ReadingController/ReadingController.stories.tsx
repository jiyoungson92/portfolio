import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent } from "storybook/test";
import { ReadingController } from "./ReadingController";
import { ReadingProvider } from "./ReadingProvider";
import type { ReadingState } from "./reading";

type Args = React.ComponentProps<typeof ReadingController> & { initialOpen?: boolean; initialReading?: ReadingState };

const meta = {
  title: "Components/ReadingController",
  component: ReadingController,
  parameters: { layout: "fullscreen" },
  render: ({ initialOpen, initialReading, ...args }: Args) => (
    <ReadingProvider initialOpen={initialOpen} initialReading={initialReading}>
      <div className="min-h-size-480">
        <ReadingController {...args} />
      </div>
    </ReadingProvider>
  ),
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Collapsed: a pill with the current state. */
export const Collapsed: Story = {
  play: async ({ canvas }) => {
    const pill = canvas.getByRole("button", { name: "Reading time: 5 min read" });
    await expect(pill).toHaveAttribute("aria-expanded", "false");
  },
};

/** A state that isn't a preset reads "Custom: …". */
export const CollapsedCustom: Story = { args: { initialReading: { breadth: "recent", depth: "brief" } } };

/** Expanded: presets first, then the 3 × 3 map. */
export const Expanded: Story = { args: { initialOpen: true } };

/** Below breakpoint.desktop the expanded panel is a bottom sheet over a scrim. */
export const MobileSheet: Story = { args: { initialOpen: true }, globals: { viewport: { value: "mobile1", isRotated: false } } };

/** Tapping the scrim outside the bottom sheet collapses it and focus goes to the pill. */
export const MobileScrimTapCollapses: Story = {
  args: { initialOpen: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByTestId("reading-scrim"));
    const pill = canvas.getByRole("button", { name: "Reading time: 5 min read" });
    await expect(pill).toHaveAttribute("aria-expanded", "false");
    await expect(pill).toHaveFocus();
    await expect(canvas.queryByTestId("reading-scrim")).toBeNull();
  },
};

/** Preset and map hover, forced with the pseudo-states addon. */
export const Hover: Story = { args: { initialOpen: true }, parameters: { pseudo: { hover: true } } };

/** Keyboard focus rings, forced with the pseudo-states addon. */
export const FocusVisible: Story = { args: { initialOpen: true }, parameters: { pseudo: { focusVisible: true } } };

/** Open with the pill, pick a preset, move on the map with arrow keys, collapse with Escape. */
export const KeyboardFlow: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Reading time/ }));
    await expect(canvas.getByRole("button", { name: "Close reading options" })).toHaveFocus();

    await userEvent.click(canvas.getByRole("button", { name: /15 min/ }));
    await expect(canvas.getByRole("button", { name: /15 min/ })).toHaveAttribute("aria-pressed", "true");
    await expect(canvas.getByRole("radio", { name: "Recent, deep" })).toBeChecked();

    canvas.getByRole("radio", { name: "Recent, deep" }).focus();
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByRole("radio", { name: "Recent, standard" })).toHaveFocus();
    await expect(canvas.getByRole("radio", { name: "Recent, standard" })).toBeChecked();

    await userEvent.keyboard("{Escape}");
    const pill = canvas.getByRole("button", { name: "Reading time: Custom: Recent, standard" });
    await expect(pill).toHaveFocus();
  },
};
