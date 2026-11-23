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
  args: { as: "div" },
  argTypes: {
    as: { control: "inline-radio", options: ["div", "article", "section", "li"] },
    media: { control: false },
  },
  render: (args) => (
    <Card {...args}>
      <Heading level={3} size="title-md">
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

/** Cards as `article`, with a heading, text and actions inside. */
export const ArticleWithActions: Story = {
  args: { as: "article", media: <MediaPlaceholder /> },
  render: (args) => (
    <Card {...args}>
      <Heading level={3} size="title-md">
        Project name
      </Heading>
      <Text tone="secondary">Short project description.</Text>
      <div style={{ display: "flex", gap: "var(--space-3)" }}>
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
    <ul style={{ display: "grid", gap: "var(--space-6)", margin: 0, padding: 0, listStyle: "none" }}>
      {["One", "Two"].map((name) => (
        <Card key={name} as="li" media={<MediaPlaceholder />}>
          <Heading level={3} size="title-md">
            Card {name}
          </Heading>
          <Text tone="secondary">Inside a list.</Text>
        </Card>
      ))}
    </ul>
  ),
};
