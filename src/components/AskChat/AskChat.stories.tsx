import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, fn, userEvent } from "storybook/test";
import { AskChat } from "./AskChat";

const SUGGESTIONS = ["[placeholder] Suggested question 1", "[placeholder] Suggested question 2", "[placeholder] Suggested question 3"];
const answer = (q: string) => `[placeholder] Canned answer to “${q}”. The real chat comes in Step 8.6.`;

const meta = {
  title: "Components/AskChat",
  component: AskChat,
  args: { suggestions: SUGGESTIONS, answer: fn(answer) },
  decorators: [
    (Story) => (
      <div className="max-w-layout-panel-max-width">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AskChat>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Empty thread with suggested questions. */
export const Empty: Story = {};

/** A thread with one question and answer. */
export const WithThread: Story = {
  args: { initialMessages: [{ role: "question", text: "[placeholder] A question" }, { role: "answer", text: "[placeholder] An answer." }] },
};

/** Clicking a suggested question asks it. */
export const AskSuggestion: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: SUGGESTIONS[0] }));
    await expect(args.answer).toHaveBeenCalledWith(SUGGESTIONS[0]);
    await expect(canvas.getByRole("log")).toHaveTextContent("Canned answer");
  },
};

/** Enter sends, Shift+Enter adds a line. */
export const EnterAndShiftEnter: Story = {
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "Your question" });
    await userEvent.type(input, "first line{Shift>}{Enter}{/Shift}second line");
    await expect(input).toHaveValue("first line\nsecond line");
    await expect(args.answer).not.toHaveBeenCalled();
    await userEvent.type(input, "{Enter}");
    await expect(args.answer).toHaveBeenCalledWith("first line\nsecond line");
    await expect(input).toHaveValue("");
  },
};

/** Keyboard focus ring on the composer and buttons. */
export const FocusVisible: Story = { parameters: { pseudo: { focusVisible: true, focusWithin: true } } };
