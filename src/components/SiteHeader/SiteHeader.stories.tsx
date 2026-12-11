import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ReadingController, ReadingProvider } from "../ReadingController";
import { SiteHeader } from "./SiteHeader";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const meta = {
  title: "Components/SiteHeader",
  component: SiteHeader,
  args: { name: "Jiyoung Son", shortName: "Jiyoung", links: LINKS, currentPath: "/" },
  argTypes: { scrolled: { control: "inline-radio", options: [undefined, false, true] } },
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <ReadingProvider>
      <div className="px-layout-page-padding-x-desktop">
        <SiteHeader {...args}>
          <ReadingController />
        </SiteHeader>
      </div>
    </ReadingProvider>
  ),
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * At the top of the page: the large name at the top left, the pill at the top center (on mobile, at the bottom).
 * On a narrow desktop width with no room for the large name beside the pill, the name starts folded.
 */
export const Top: Story = {
  args: { scrolled: false },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("navigation", { name: "Main" })).toBeVisible();
    const folded = canvasElement.querySelector("header")?.hasAttribute("data-folded");
    const home = canvas.getByRole("link", { name: folded ? "Jiyoung Son, home" : "Jiyoung Son" });
    await expect(home).toHaveAttribute("href", "/");
    await expect(canvas.getByRole("radiogroup", { name: "Reading mode" })).toBeVisible();
  },
};

/** After scrolling (from breakpoint.desktop): the large name has folded away and "Jiyoung" sits in the pill. */
export const Scrolled: Story = {
  args: { scrolled: true },
  globals: { viewport: { value: "desktop", isRotated: false } },
  play: async ({ canvasElement }) => {
    const header = canvasElement.querySelector("header");
    if (!header?.hasAttribute("data-folded")) return; // narrower than breakpoint.desktop: the name doesn't fold
    const canvas = within(canvasElement);
    // Only the visible name is reachable: the large one is inert and hidden from assistive tech.
    // The short name fades in (fold duration), so wait for it.
    const short = canvas.getByRole("link", { name: "Jiyoung Son, home" });
    await waitFor(() => expect(short).toBeVisible());
    await expect(canvas.queryByRole("link", { name: "Jiyoung Son" })).toBeNull();
  },
};

/** Follows the real page scroll: scroll this story's page down past 40px to see the name fold. */
export const FollowsScroll: Story = {
  args: { scrolled: undefined },
  render: (args) => (
    <ReadingProvider>
      <div className="px-layout-page-padding-x-desktop h-size-1240">
        <SiteHeader {...args}>
          <ReadingController />
        </SiteHeader>
      </div>
    </ReadingProvider>
  ),
};

/** The current page's link gets the sand pill and aria-current="page". */
export const CurrentPage: Story = {
  args: { currentPath: "/about", scrolled: false },
  globals: { viewport: { value: "desktop", isRotated: false } },
  play: async ({ canvas }) => {
    const about = canvas.queryByRole("link", { name: "About" });
    if (!about) return; // below breakpoint.desktop the links are in the closed Menu row
    await expect(about).toHaveAttribute("aria-current", "page");
    await expect(canvas.getByRole("link", { name: "Work" })).not.toHaveAttribute("aria-current");
  },
};

/** Link hover (ultramarine) and the lemon highlighter on the name, forced with the pseudo-states addon. */
export const Hover: Story = { args: { scrolled: true }, parameters: { pseudo: { hover: "a" } } };

/** Keyboard focus ring (and highlighter on the name). */
export const FocusVisible: Story = { args: { scrolled: true }, parameters: { pseudo: { focusVisible: "a" } } };

/** Below breakpoint.desktop: the pill is fixed at the bottom center with "Menu" and the reading switch. */
export const Mobile: Story = {
  args: { scrolled: true },
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/**
 * Below breakpoint.desktop: the round Menu button widens its pill into a row of links (Home, Work, About, Contact)
 * while the reading pill fades away; the button then shows × ("Close menu"). Focus moves to Home; Escape closes the
 * row, focus returns to the button and the reading pill comes back.
 */
export const MobileMenu: Story = {
  args: { scrolled: false, currentPath: "/about" },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    const menu = canvas.queryByRole("button", { name: "Menu" });
    if (!menu) return; // wider than breakpoint.desktop: the Menu pill is hidden
    await userEvent.click(menu);
    await expect(menu).toHaveAccessibleName("Close menu");
    await expect(menu).toHaveAttribute("aria-expanded", "true");
    const row = within(canvasElement.ownerDocument.getElementById(menu.getAttribute("aria-controls") ?? "") ?? canvasElement);
    await waitFor(() => expect(row.getByRole("link", { name: "Home" })).toHaveFocus());
    await expect(row.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    // The reading pill is inert (and fading away) while the row is open.
    await expect(canvas.getByRole("radiogroup", { name: "Reading mode" }).closest("[inert]")).not.toBeNull();
    await userEvent.keyboard("{Escape}");
    await expect(menu).toHaveFocus();
    await expect(menu).toHaveAccessibleName("Menu");
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.getByRole("radiogroup", { name: "Reading mode" }).closest("[inert]")).toBeNull();
  },
};
