import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";

const meta = {
  title: "Components/Button",
  component: Button,
  args: { children: "Button", variant: "primary", size: "md", disabled: false },
  argTypes: {
    variant: { control: "inline-radio", options: ["primary", "secondary", "text", "text-inverse"] },
    size: { control: "inline-radio", options: ["md", "sm"] },
    type: { control: "inline-radio", options: ["button", "submit", "reset"] },
    onClick: { action: "clicked" },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Secondary: Story = { args: { variant: "secondary" } };

export const Text: Story = { args: { variant: "text" } };

/** On a dark accent surface only (`color.background.accent`, e.g. the hero lake). */
const onAccent: Story["decorators"] = [
  (Story) => (
    <div className="inline-flex p-space-container-padding bg-color-background-accent">
      <Story />
    </div>
  ),
];

export const TextInverse: Story = { args: { variant: "text-inverse" }, decorators: onAccent };

export const TextInverseHover: Story = { args: { variant: "text-inverse" }, decorators: onAccent, parameters: { pseudo: { hover: true } } };

export const TextInverseFocusVisible: Story = {
  args: { variant: "text-inverse" },
  decorators: onAccent,
  parameters: { pseudo: { focusVisible: true } },
};

export const Small: Story = { args: { size: "sm" } };

export const Disabled: Story = { args: { disabled: true } };

/** Hover state, forced with the pseudo-states addon. */
export const Hover: Story = { parameters: { pseudo: { hover: true } } };

/** Keyboard focus state (`:focus-visible`), forced with the pseudo-states addon. */
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true } } };

/** Link mode: with `href` the Button renders `<a href>` in the same look, e.g. the CV opening in a new tab. No disabled state. */
export const Link: Story = {
  args: { variant: "secondary", size: "sm", href: "/cv/cv-jiyoung-son.pdf", target: "_blank", rel: "noopener", children: "Download CV" },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", { name: "Download CV" });
    await expect(link.tagName).toBe("A");
    await expect(link).toHaveAttribute("href", "/cv/cv-jiyoung-son.pdf");
    await expect(canvas.queryByRole("button")).toBeNull();
  },
};

/** Link mode, hover forced with the pseudo-states addon: the same hover look as the button. */
export const LinkHover: Story = { ...Link, play: undefined, parameters: { pseudo: { hover: true } } };

/** Link mode, keyboard focus forced with the pseudo-states addon. */
export const LinkFocusVisible: Story = { ...Link, play: undefined, parameters: { pseudo: { focusVisible: true } } };

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "text", "text-inverse"];
/** Variants that sit on the accent surface, and variants without a disabled look (owner, 8.3b). */
const ON_ACCENT: ButtonVariant[] = ["text-inverse"];
const NO_DISABLED: ButtonVariant[] = ["text-inverse"];
const SIZES: ButtonSize[] = ["md", "sm"];
const STATES = ["default", "hover", "focus-visible", "disabled"] as const;
const id = (v: string, s: string, st: string) => `btn-${v}-${s}-${st}`;

/** Every variant × size × state. Hover and focus are forced per button. */
export const AllStates: Story = {
  parameters: {
    pseudo: {
      hover: VARIANTS.flatMap((v) => SIZES.map((s) => `#${id(v, s, "hover")}`)),
      focusVisible: VARIANTS.flatMap((v) => SIZES.map((s) => `#${id(v, s, "focus-visible")}`)),
    },
    controls: { disable: true },
  },
  render: () => (
    <table className="border-separate border-spacing-space-4">
      <thead>
        <tr>
          <td />
          {STATES.map((st) => (
            <th key={st} scope="col" className="text-left text-font-size-body-sm">
              {st}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {VARIANTS.flatMap((v) =>
          SIZES.map((s) => (
            <tr key={`${v}-${s}`}>
              <th scope="row" className="text-left text-font-size-body-sm">
                {v} / {s}
              </th>
              {STATES.map((st) => (
                <td key={st} className={ON_ACCENT.includes(v) ? "p-space-control-padding-y-md bg-color-background-accent" : undefined}>
                  {st === "disabled" && NO_DISABLED.includes(v) ? null : (
                    <Button id={id(v, s, st)} variant={v} size={s} disabled={st === "disabled"}>
                      Button
                    </Button>
                  )}
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  ),
};

const LINK_STATES = ["default", "hover", "focus-visible"] as const;
const linkId = (v: string, s: string, st: string) => `link-${v}-${s}-${st}`;

/** Link mode (`href`): every variant × size × state. Same look as the buttons; a link has no disabled state. */
export const LinkAllStates: Story = {
  parameters: {
    pseudo: {
      hover: VARIANTS.flatMap((v) => SIZES.map((s) => `#${linkId(v, s, "hover")}`)),
      focusVisible: VARIANTS.flatMap((v) => SIZES.map((s) => `#${linkId(v, s, "focus-visible")}`)),
    },
    controls: { disable: true },
  },
  render: () => (
    <table className="border-separate border-spacing-space-4">
      <thead>
        <tr>
          <td />
          {LINK_STATES.map((st) => (
            <th key={st} scope="col" className="text-left text-font-size-body-sm">
              {st}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {VARIANTS.flatMap((v) =>
          SIZES.map((s) => (
            <tr key={`${v}-${s}`}>
              <th scope="row" className="text-left text-font-size-body-sm">
                {v} / {s}
              </th>
              {LINK_STATES.map((st) => (
                <td key={st} className={ON_ACCENT.includes(v) ? "p-space-control-padding-y-md bg-color-background-accent" : undefined}>
                  <Button id={linkId(v, s, st)} href="#" variant={v} size={s}>
                    Link
                  </Button>
                </td>
              ))}
            </tr>
          )),
        )}
      </tbody>
    </table>
  ),
};
