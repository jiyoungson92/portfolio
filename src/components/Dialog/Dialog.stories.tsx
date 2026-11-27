import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../Button";
import { Text } from "../Text";
import { Dialog } from "./Dialog";

type Args = { title: string; description?: string; startOpen?: boolean };

function Demo({ title, description, startOpen = false }: Args) {
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description}>
        <Text>Dialog content goes here.</Text>
        <Button variant="secondary" data-autofocus="">
          First action
        </Button>
      </Dialog>
    </>
  );
}

const meta = {
  title: "Components/Dialog",
  component: Dialog,
  args: { open: false, onClose: () => {}, title: "Dialog title", description: "One line that explains the dialog." },
  render: (args) => <Demo title={args.title} description={args.description} />,
} satisfies Meta<typeof Dialog>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Closed: only the trigger. */
export const Closed: Story = {};

/** Open, then close with Escape: focus goes into the dialog and back to the trigger. */
export const FocusAndEscape: Story = {
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: "Open dialog" });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    const dialog = body.getByRole("dialog", { name: "Dialog title" });
    await expect(dialog).toBeVisible();
    await expect(body.getByRole("button", { name: "First action" })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toHaveFocus();
  },
};

/** The × button closes it too. */
export const CloseButton: Story = {
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: "Open dialog" });
    await userEvent.click(trigger);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(body.getByRole("button", { name: "Close" }));
    await expect(body.queryByRole("dialog")).toBeNull();
    await expect(trigger).toHaveFocus();
  },
};

/** Open on load (for the look). Below breakpoint.desktop it is a bottom sheet. */
export const Open: Story = { render: (args) => <Demo title={args.title} description={args.description} startOpen /> };

/** Bottom sheet on a phone-sized viewport. */
export const MobileSheet: Story = {
  render: (args) => <Demo title={args.title} description={args.description} startOpen />,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
