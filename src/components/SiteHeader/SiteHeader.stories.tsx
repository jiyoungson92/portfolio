import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { SiteHeader } from "./SiteHeader";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const meta = {
  title: "Components/SiteHeader",
  component: SiteHeader,
  args: { name: "Jiyoung Son", links: LINKS },
  argTypes: { scrolled: { control: "inline-radio", options: [undefined, false, true] } },
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <div className="px-layout-page-padding-x-desktop">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At the top of the page: no background or border. */
export const Top: Story = {
  args: { scrolled: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Jiyoung Son" })).toHaveAttribute("href", "/");
  },
};

/** After scrolling: a floating pill (surface, strong border, soft shadow). */
export const Scrolled: Story = { args: { scrolled: true } };

/** Follows the real page scroll: scroll this story's page down past 40px to see the pill. */
export const FollowsScroll: Story = {
  args: { scrolled: undefined },
  decorators: [
    (Story) => (
      <div className="h-size-1240">
        <Story />
      </div>
    ),
  ],
};

/** Link hover (ultramarine), forced with the pseudo-states addon. */
export const LinkHover: Story = { args: { scrolled: true }, parameters: { pseudo: { hover: "a" } } };

/** Keyboard focus ring on a link. */
export const LinkFocusVisible: Story = { args: { scrolled: true }, parameters: { pseudo: { focusVisible: "a" } } };

/** Below breakpoint.desktop only the name shows (mobile menu not decided). */
export const Mobile: Story = {
  args: { scrolled: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
