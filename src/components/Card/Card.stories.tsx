import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { Heading } from "../Heading";
import { Text } from "../Text";
import { Card } from "./Card";

/** Empty 16:9 box; the card's media background shows through. */
function MediaPlaceholder() {
  return <svg viewBox="0 0 16 9" aria-hidden="true" />;
}

const meta = {
  title: "Components/Card",
  component: Card,
  args: { as: "div", variant: "stacked" },
  argTypes: {
    variant: { control: "inline-radio", options: ["stacked", "horizontal"] },
    as: { control: "inline-radio", options: ["div", "article", "section", "li"] },
    linked: { control: "boolean" },
    media: { control: false },
  },
  render: (args) => (
    <Card {...args}>
      <Heading level={3} size="item">
        Card title
      </Heading>
      <Text tone="secondary">A static container with surface, border, radius and padding.</Text>
    </Card>
  ),
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithoutMedia: Story = {};

export const WithMedia: Story = { args: { media: <MediaPlaceholder /> } };

/** Variant horizontal: media left (40%) and body right from breakpoint.desktop, media on top at 16:10 below it; no border. */
export const Horizontal: Story = {
  args: { variant: "horizontal", media: <MediaPlaceholder /> },
  render: (args) => (
    <Card {...args}>
      <Heading level={3} size="item">
        Featured project
      </Heading>
      <Text tone="secondary">2023 to 2025 · Research, concept, UX/UI</Text>
      <Text>One-line outcome of the project, then a short context in a second sentence.</Text>
    </Card>
  ),
};

/** Horizontal below breakpoint.desktop: stacked, media 16:10 on top. */
export const HorizontalMobile: Story = {
  ...Horizontal,
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

/** Both variants, with and without media. */
export const AllVariants: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="flex flex-col gap-space-6">
      {(["stacked", "horizontal"] as const).flatMap((variant) =>
        [true, false].map((withMedia) => (
          <Card key={`${variant}-${withMedia}`} variant={variant} media={withMedia ? <MediaPlaceholder /> : undefined}>
            <Heading level={3} size="item">
              {variant}, {withMedia ? "with media" : "without media"}
            </Heading>
            <Text tone="secondary">Card body text.</Text>
          </Card>
        )),
      )}
    </div>
  ),
};

// A link around the whole card, as on the Work timeline: block, no underline, rounded like the card, with the focus ring.
const CARD_LINK =
  "group block no-underline text-color-text-primary rounded-card-radius outline-color-focus-ring focus-visible:outline-solid focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-(--focus-ring-offset)";

/** linked: the card inside a link that is the whole card. On the link's hover the border darkens to a neutral (`color.border.hover`). */
export const Linked: Story = {
  args: { variant: "horizontal", media: <MediaPlaceholder />, linked: true },
  render: (args) => (
    <a href="#linked" className={CARD_LINK}>
      <Card {...args}>
        <Heading level={3} size="item" className="group-hover:text-color-interactive-hover">
          Featured project
        </Heading>
        <Text tone="secondary">2023 to 2025 · Research, concept, UX/UI</Text>
      </Card>
    </a>
  ),
};

/** Linked, hover forced with the pseudo-states addon: the border darker (neutral), here the title in the link hover color. */
export const LinkedHover: Story = { ...Linked, parameters: { pseudo: { hover: true } } };

/** Linked, focus forced: the link draws the focus ring around the card. */
export const LinkedFocusVisible: Story = { ...Linked, parameters: { pseudo: { focusVisible: true } } };

/** Linked, both variants: default, hover and focus. */
export const LinkedAllStates: Story = {
  parameters: { controls: { disable: true }, pseudo: { hover: ["#hover-stacked", "#hover-horizontal"], focusVisible: ["#focus-stacked", "#focus-horizontal"] } },
  render: () => (
    <div className="flex flex-col gap-space-6">
      {(["stacked", "horizontal"] as const).flatMap((variant) =>
        (["default", "hover", "focus"] as const).map((state) => (
          <a key={`${variant}-${state}`} id={state === "default" ? undefined : `${state}-${variant}`} href="#linked" className={CARD_LINK}>
            <Card variant={variant} linked media={<MediaPlaceholder />}>
              <Heading level={3} size="item" className="group-hover:text-color-interactive-hover">
                {variant}, {state}
              </Heading>
              <Text tone="secondary">Card body text.</Text>
            </Card>
          </a>
        )),
      )}
    </div>
  ),
};

/** Cards as `article`, with a heading, text and actions inside. */
export const ArticleWithActions: Story = {
  args: { as: "article", media: <MediaPlaceholder /> },
  render: (args) => (
    <Card {...args}>
      <Heading level={3} size="item">
        Project name
      </Heading>
      <Text tone="secondary">Short project description.</Text>
      <div className="flex gap-space-3">
        <Button size="sm">Action</Button>
        <Button size="sm" variant="secondary">
          Secondary
        </Button>
      </div>
    </Card>
  ),
};

/** Cards as `li` inside a list. */
export const InAList: Story = {
  parameters: { controls: { disable: true } },
  render: () => (
    <ul className="grid gap-space-6 m-[0] p-[0] list-none">
      {["One", "Two"].map((name) => (
        <Card key={name} as="li" media={<MediaPlaceholder />}>
          <Heading level={3} size="item">
            Card {name}
          </Heading>
          <Text tone="secondary">Inside a list.</Text>
        </Card>
      ))}
    </ul>
  ),
};
