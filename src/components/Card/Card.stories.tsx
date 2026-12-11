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
