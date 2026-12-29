import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { Button } from "../Button";
import { Text } from "../Text";
import { Pattern } from "../Pattern";
import { Dialog, type DialogShape } from "./Dialog";

type Args = { title: string; description?: string; startOpen?: boolean; shape?: DialogShape };

function Demo({ title, description, startOpen = false, shape }: Args) {
  const [open, setOpen] = useState(startOpen);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title={title} description={description} shape={shape}>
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
  args: { open: false, onClose: () => {}, title: "Dialog title", description: "One line that explains the dialog.", shape: "rounded" },
  argTypes: { shape: { control: "inline-radio", options: ["rounded", "scalloped"] } },
  render: (args) => <Demo title={args.title} description={args.description} shape={args.shape} />,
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
function FromOrigin({ title, description, shape }: Args) {
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<HTMLElement | null>(null);
  return (
    <>
      <Button onClick={(e) => (setOrigin(e.currentTarget), setOpen(true))}>Open dialog</Button>
      <Dialog open={open} origin={origin} onClose={() => setOpen(false)} title={title} description={description} shape={shape}>
        <Text>Dialog content goes here.</Text>
      </Dialog>
    </>
  );
}

/** With `origin`: grows out of that element and shrinks back into it (instant under reduced motion). */
export const GrowsFromOrigin: Story = {
  render: (args) => <FromOrigin title={args.title} description={args.description} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await within(document.body).findByRole("dialog");
    await expect(dialog).toBeVisible();
    await userEvent.keyboard("{Escape}");
  },
};

export const Open: Story = { render: (args) => <Demo title={args.title} description={args.description} shape={args.shape} startOpen /> };

/** Bottom sheet on a phone-sized viewport. */
export const MobileSheet: Story = {
  render: (args) => <Demo title={args.title} description={args.description} shape={args.shape} startOpen />,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** shape="scalloped": round arches along the top and bottom edges of the modal (the Ask dialog). */
export const Scalloped: Story = {
  args: { shape: "scalloped" },
  render: (args) => <Demo title={args.title} description={args.description} shape={args.shape} startOpen />,
};

/** shape="scalloped" below breakpoint.desktop: a bottom sheet with arches along its top edge only. */
export const ScallopedMobileSheet: Story = {
  args: { shape: "scalloped" },
  render: (args) => <Demo title={args.title} description={args.description} shape={args.shape} startOpen />,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** shape="scalloped" with `origin`: grows out of the button; keyboard and Escape work as for the rounded shape. */
export const ScallopedFromOrigin: Story = {
  args: { shape: "scalloped" },
  render: (args) => <FromOrigin title={args.title} description={args.description} shape={args.shape} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Open dialog" }));
    const dialog = await within(document.body).findByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(within(dialog).getByRole("button", { name: "Close" })).toHaveFocus();
    // Focus returning after the shrink is covered by FocusAndEscape (the shrink waits on the animation clock).
    await userEvent.keyboard("{Escape}");
  },
};

/** With `titleAccent`: a short decoration right under the title, as the Ask dialog's vermilion ribbon line. */
export const TitleAccent: Story = {
  render: (args) => {
    function WithAccent() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open dialog</Button>
          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            title="Ask me anything"
            titleAccent={<Pattern motif="ribbon-line" foreground="color.shape.2" background="none" seed={3} />}
            shape={args.shape}
          >
            <Text>Dialog content goes here.</Text>
          </Dialog>
        </>
      );
    }
    return <WithAccent />;
  },
};
