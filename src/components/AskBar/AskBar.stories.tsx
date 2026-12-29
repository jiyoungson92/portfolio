import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useRef } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";
import { AskBar, type AskBarHandle, type AskBarProps } from "./AskBar";

const SUGGESTIONS = ["[placeholder] Suggested question 1", "[placeholder] Suggested question 2", "[placeholder] Suggested question 3"];
const answer = (q: string) => `[placeholder] Canned answer to “${q}”. The real chat comes in Step 8.6.`;
const THREAD = [
  { role: "question" as const, text: "[placeholder] A question" },
  { role: "answer" as const, text: "[placeholder] An answer." },
];

/** A button outside the bar that opens it with a question, like a hero word. */
function ExpandFromOutside(props: AskBarProps) {
  const ref = useRef<AskBarHandle>(null);
  return (
    <div className="flex flex-col items-start gap-space-4">
      <button type="button" onClick={() => ref.current?.expand("[placeholder] Where does curiosity show up in your work?")}>
        Ask about curiosity
      </button>
      <AskBar {...props} ref={ref} className="w-full" />
    </div>
  );
}

const TOPICS = ["Jiyoung", "Projects", "anything"];
const NAME = "Ask about Jiyoung, Projects or anything";

const meta = {
  title: "Components/AskBar",
  component: AskBar,
  args: { topics: TOPICS, suggestions: SUGGESTIONS, answer: fn(answer) },
  decorators: [
    (Story) => (
      // The open bar fills its container: here the hero's supporting-line width.
      <div className="max-w-layout-hero-measure">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AskBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: the pill with the moon, "Ask about" and the words flipping in turn, each on its own highlighter and typeface, round and round (paused while hovered or focused). */
export const Collapsed: Story = {};

/** One word only: no flipping. */
export const SingleTopic: Story = { args: { topics: ["me"] } };

/** The flip loops: after the last word it starts again from the first. The test only checks that it moves on (timers in a background tab are slow). */
export const FlipLoops: Story = {
  play: async ({ canvasElement }) => {
    const words = () => [...canvasElement.querySelectorAll("button [aria-hidden] > span")].map((el) => el.classList.contains("visible"));
    await expect(words()).toEqual([true, false, false]);
    await waitFor(() => expect(words()).toEqual([false, true, false]), { timeout: 8000 });
  },
};

/** Open, empty: the bar with the moon, the field and the send button, and the suggested questions under it. */
export const Expanded: Story = { args: { defaultExpanded: true } };

/** Open with one question and its answer in a card under the bar. */
export const WithThread: Story = { args: { defaultExpanded: true, initialMessages: THREAD } };

/** Clicking the button stretches it into the bar and focuses the field. */
export const ClickToExpand: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: NAME }));
    const input = await canvas.findByRole("textbox", { name: "Your question" });
    await waitFor(() => expect(input).toHaveFocus());
    await expect(canvas.getByRole("list", { name: "Suggested questions" })).toBeInTheDocument();
  },
};

/** Clicking a suggested question asks it; the answer appears in the conversation and the chips go away. */
export const AskSuggestion: Story = {
  args: { defaultExpanded: true },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: SUGGESTIONS[0] }));
    await expect(args.answer).toHaveBeenCalledWith(SUGGESTIONS[0]);
    await expect(canvas.getByRole("log")).toHaveTextContent("Canned answer");
    await expect(canvas.queryByRole("list", { name: "Suggested questions" })).toBeNull();
  },
};

/** Typing and pressing Enter sends; the field empties. The send button is disabled while the field is empty. */
export const TypeAndSend: Story = {
  args: { defaultExpanded: true },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Your question" });
    await expect(canvas.getByRole("button", { name: "Send" })).toBeDisabled();
    await userEvent.type(input, "My question{Enter}");
    await expect(args.answer).toHaveBeenCalledWith("My question");
    await expect(input).toHaveValue("");
  },
};

/** Escape folds the bar back into the button and gives the button focus. */
export const EscapeCollapses: Story = {
  args: { defaultExpanded: true, initialMessages: THREAD },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Your question" }));
    await userEvent.keyboard("{Escape}");
    const button = await canvas.findByRole("button", { name: NAME });
    await waitFor(() => expect(button).toHaveFocus());
    await expect(canvas.queryByRole("log")).toBeNull();
  },
};

/** Opened from outside with `expand(question)`: the question waits in the field, not sent (the hero words use this). */
/** With `onAsk`: questions are handed on (the home page opens the Ask dialog out of the bar), nothing appears under the bar. */
export const HandsQuestionsOn: Story = {
  args: { defaultExpanded: true, onAsk: fn() },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: SUGGESTIONS[0] }));
    await expect(args.onAsk).toHaveBeenCalledWith(SUGGESTIONS[0], expect.any(HTMLElement));
    await expect(args.answer).not.toHaveBeenCalled();
  },
};

export const ExpandWithQuestion: Story = {
  render: (args) => <ExpandFromOutside {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Ask about curiosity" }));
    const input = await canvas.findByRole("textbox", { name: "Your question" });
    await expect(input).toHaveValue("[placeholder] Where does curiosity show up in your work?");
    await expect(args.answer).not.toHaveBeenCalled();
  },
};

/** Button hover, forced with the pseudo-states addon. */
export const Hover: Story = { parameters: { pseudo: { hover: true } } };

/** Button keyboard focus, forced with the pseudo-states addon. */
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true } } };

/** The open bar while its field has focus: the focus ring goes around the whole bar. */
export const BarFocused: Story = { args: { defaultExpanded: true }, parameters: { pseudo: { focusWithin: true } } };

/** Every state: the button (default, hover, focus), the bar (default, focused) and a chip (default, hover, focus). The send button's states are Button's. */
export const AllStates: Story = {
  parameters: {
    pseudo: {
      hover: ["#trigger-hover button", "#chips-hover li button"],
      focusVisible: ["#trigger-focus-visible button", "#chips-focus-visible li button"],
      focusWithin: ["#bar-focused form"],
    },
    controls: { disable: true },
  },
  render: (args) => (
    <div className="flex flex-col gap-space-6">
      {["default", "hover", "focus-visible"].map((state) => (
        <div key={state} className="flex flex-col gap-space-2">
          <span className="text-color-text-secondary">Button · {state}</span>
          <div id={`trigger-${state}`}>
            <AskBar answer={args.answer} topics={TOPICS} />
          </div>
        </div>
      ))}
      {["default", "focused"].map((state) => (
        <div key={state} className="flex flex-col gap-space-2">
          <span className="text-color-text-secondary">Bar · {state}</span>
          <div id={`bar-${state}`}>
            <AskBar answer={args.answer} suggestions={[]} defaultExpanded />
          </div>
        </div>
      ))}
      {["default", "hover", "focus-visible"].map((state) => (
        <div key={state} className="flex flex-col gap-space-2">
          <span className="text-color-text-secondary">Chip · {state}</span>
          <div id={`chips-${state}`}>
            <AskBar answer={args.answer} suggestions={[SUGGESTIONS[0]]} defaultExpanded />
          </div>
        </div>
      ))}
    </div>
  ),
};
