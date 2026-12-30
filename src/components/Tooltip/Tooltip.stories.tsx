import type { Decorator, Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "../Button";
import { ArrowDownIcon } from "../icons";
import { Tooltip } from "./Tooltip";

// Room around the control so the open tooltip is not clipped by the story frame.
const frame: Decorator[] = [
  (Story) => (
    <div className="flex items-center justify-center p-space-12">
      <Story />
    </div>
  ),
];

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  args: {
    content: "Every case, with the full story behind it",
    placement: "bottom",
    children: <Button variant="secondary">Deep dive</Button>,
  },
  argTypes: {
    icon: { control: false },
    placement: { control: "inline-radio", options: ["bottom", "top"] },
    children: { control: false },
  },
  decorators: frame,
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: only the control shows. Rest the pointer on it, or Tab to it, to see the tooltip. */
export const Default: Story = {};

/** Placement top, e.g. for a control at the bottom of the screen. */
export const Top: Story = { args: { placement: "top" } };

/** Hover forced with the pseudo-states addon (the real tooltip waits a short pause before it fades in). */
export const Hover: Story = { parameters: { pseudo: { hover: true } } };

/** Keyboard focus (`:focus-visible`) forced with the pseudo-states addon: the tooltip shows at once. */
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true } } };

/** Placement top, hover forced. */
export const TopHover: Story = { args: { placement: "top" }, parameters: { pseudo: { hover: true } } };

/** With an icon after the text, hover forced: the hero words' "Ask about …" with a down arrow (the question goes into the Ask field). */
export const WithIconHover: Story = {
  args: { content: "Ask about curiosity", icon: <ArrowDownIcon />, children: <Button variant="text">curiosity</Button> },
  parameters: { pseudo: { hover: true } },
};

/**
 * Both placements at rest, hovered and focused. A tooltip has no disabled state of its own: on a disabled control,
 * which takes no focus or hover, it never shows (docs/states.md).
 */
export const AllStates: Story = {
  parameters: {
    controls: { disable: true },
    pseudo: {
      hover: ["#hover-bottom > [data-dismissed]", "#hover-top > [data-dismissed]"],
      focusVisible: ["#focus-bottom button", "#focus-top button"],
    },
  },
  decorators: [],
  render: () => {
    const cell = (placement: "bottom" | "top", state: "Rest" | "Hover" | "Focus") => {
      const content = placement === "bottom" ? "Every case, with the full story behind it" : "Three selected cases, results at a glance";
      const tooltip = (
        <Tooltip content={content} placement={placement}>
          <Button variant="secondary">{`${state}, ${placement}`}</Button>
        </Tooltip>
      );
      return state === "Rest" ? (
        <div key={`${placement}-${state}`}>{tooltip}</div>
      ) : (
        <div key={`${placement}-${state}`} id={`${state.toLowerCase()}-${placement}`} className="inline-flex">
          {tooltip}
        </div>
      );
    };
    return (
      <div className="grid grid-cols-2 w-full gap-y-space-24 p-space-16 justify-items-center">
        {(["Rest", "Hover", "Focus"] as const).flatMap((state) => [cell("bottom", state), cell("top", state)])}
      </div>
    );
  },
};
