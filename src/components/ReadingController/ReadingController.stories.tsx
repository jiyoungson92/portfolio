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

const FOCUSABLE = "button, [href], input, textarea, select, [tabindex]";
/**
 * The bottom-sheet layout is on only below breakpoint.desktop (the scrim is visible only there). Mobile play
 * tests check it first and stop when the frame is wider: Storybook applies the mobile1 viewport, but the
 * capture tool runs at 1000px unless given --width=375 (docs/checks.md → Before/after comparison).
 */
const sheetLayoutOn = (canvasElement: HTMLElement) => {
  const scrim = canvasElement.querySelector<HTMLElement>('[data-testid="reading-scrim"]');
  return !!scrim && getComputedStyle(scrim).display !== "none";
};
const focusables = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.tabIndex >= 0 && !el.hasAttribute("disabled"));

/** On mobile the bottom sheet is modal for the keyboard: Tab from the last control wraps to the first, Shift+Tab back. */
export const MobileSheetTrapsFocus: Story = {
  args: { initialOpen: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    if (!sheetLayoutOn(canvasElement)) return; // wider than breakpoint.desktop: nothing to check here
    const sheet = canvas.getByRole("region", { name: "How much time do you have?" });
    const items = focusables(sheet);
    const first = items[0];
    const last = items[items.length - 1];
    last.focus();
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(last).toHaveFocus();
    for (let i = 0; i < items.length + 2; i++) await userEvent.tab();
    await expect(sheet).toContainElement(document.activeElement as HTMLElement);
  },
};

/** On desktop the panel is non-modal: Tab from its last control leaves it. */
export const DesktopPanelIsNonModal: Story = {
  args: { initialOpen: true },
  globals: { viewport: { value: "desktop", isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    if (sheetLayoutOn(canvasElement)) return; // narrower than breakpoint.desktop: the sheet is modal there
    const panel = canvas.getByRole("region", { name: "How much time do you have?" });
    const items = focusables(panel);
    items[items.length - 1].focus();
    await userEvent.tab();
    await expect(panel).not.toContainElement(document.activeElement as HTMLElement);
  },
};

/** Tapping the scrim outside the bottom sheet collapses it and focus goes to the pill. */
export const MobileScrimTapCollapses: Story = {
  args: { initialOpen: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    if (!sheetLayoutOn(canvasElement)) return; // wider than breakpoint.desktop: the scrim is hidden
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
