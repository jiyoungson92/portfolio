"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { cx } from "../cx";
import { Pattern } from "../Pattern";
import { Shape } from "../Shape";
import { SendIcon } from "../icons";

export type AskMessage = { role: "question" | "answer"; text: string };

export type AskChatProps = {
  /** Suggested questions shown as chips. Clicking one asks it. */
  suggestions?: string[];
  /** Returns the answer to a question. Canned answers for now; the real chat is Step 8.6. */
  answer: (question: string) => string;
  /** Messages to start with (stories). Default: none. */
  initialMessages?: AskMessage[];
  /** Text to start the question field with, e.g. a question picked elsewhere on the page. It is not sent. Default: empty. */
  initialDraft?: string;
  /** Label of the question field. Default: "Your question". */
  inputLabel?: string;
  /** Extra classes (layout only). */
  className?: string;
};

// Tailwind classes from tokens/component/ask-chat.json (docs/tokens.md → Tailwind).
const MESSAGE = "flex flex-col gap-ask-chat-message-gap m-[0] p-ask-chat-message-padding rounded-ask-chat-message-radius text-ask-chat-font-size-md";
const COMPOSER =
  "flex items-center gap-ask-chat-composer-gap p-ask-chat-composer-padding ps-ask-chat-composer-padding-x bg-ask-chat-composer-background backdrop-blur-ask-chat-composer-backdrop-blur border-solid " +
  "border-(length:--ask-chat-composer-border-width) border-ask-chat-composer-border rounded-ask-chat-composer-radius " +
  "focus-within:outline-solid focus-within:outline-(length:--ask-chat-focus-ring-width) focus-within:outline-offset-(--ask-chat-focus-ring-offset) outline-ask-chat-focus-ring-color";
const CHIP =
  "inline-flex items-center m-[0] min-h-ask-chat-chip-min-height px-ask-chat-chip-padding-x py-ask-chat-chip-padding-y rounded-ask-chat-chip-radius cursor-pointer " +
  "bg-ask-chat-chip-background text-ask-chat-chip-text-default hover:text-ask-chat-chip-text-hover text-ask-chat-font-size-sm text-left " +
  "transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing " +
  "outline-ask-chat-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--ask-chat-focus-ring-width) focus-visible:outline-offset-(--ask-chat-focus-ring-offset)";
// The send button: a full circle, as AskBar's (owner, Ask redesign).
const SEND =
  "inline-flex flex-none items-center justify-center size-ask-chat-send-min-height rounded-ask-chat-send-radius cursor-pointer disabled:cursor-not-allowed " +
  "bg-ask-chat-send-background-default text-ask-chat-send-text-default not-disabled:hover:bg-ask-chat-send-background-hover " +
  "disabled:bg-ask-chat-send-background-disabled disabled:text-ask-chat-send-text-disabled " +
  "transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing " +
  "outline-ask-chat-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--ask-chat-focus-ring-width) focus-visible:outline-offset-(--ask-chat-focus-ring-offset)";
const INPUT =
  "flex-1 min-w-[0] field-sizing-content resize-none bg-transparent text-ask-chat-composer-text placeholder:text-ask-chat-composer-placeholder text-ask-chat-font-size-md outline-none";

// A short, thin ribbon line (Pattern ribbon-line) under the dialog title, an accent rather than a rule (owner, Ask redesign; the one above the suggestions
// went once the sand tray marked that edge).
// Decorative, so hidden from assistive technology; viridian, like the line that ends a case story (owner: not the moon's ultramarine).
const DIVIDER = (
  <div aria-hidden="true" className="flex-none w-full max-w-ask-chat-divider-max-width h-ask-chat-divider-height">
    <Pattern motif="ribbon-line" foreground="color.shape.4" background="none" seed={3} />
  </div>
);

/**
 * The Ask about me conversation: the thread (questions right, answers left), suggested questions just above the
 * composer (always there), and the composer with a round send button. Sits inside a
 * `Dialog`. Enter sends, Shift+Enter adds a new line, and Enter while composing with an input method
 * (IME, e.g. Korean or Japanese) never sends. New answers are announced politely to screen readers.
 *
 * **Use when** rendering the content of the Ask dialog.
 *
 * **Don't use when** you need a general form or a comment field.
 *
 * The question field is marked `data-autofocus`, so `Dialog` focuses it when it opens.
 *
 * @import import { AskChat } from "@/components/AskChat";
 */
export function AskChat({ suggestions = [], answer, initialMessages = [], initialDraft = "", inputLabel = "Your question", className }: AskChatProps) {
  const [messages, setMessages] = useState<AskMessage[]>(initialMessages);
  const [draft, setDraft] = useState(initialDraft);
  const inputId = useId();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const logRef = useRef<HTMLDivElement>(null);

  // A new question or answer: keep the latest one in view.
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages]);

  // A starting question: put the caret after it, so the visitor can edit or just press Enter.
  useEffect(() => {
    const input = inputRef.current;
    if (input && initialDraft) input.setSelectionRange(initialDraft.length, initialDraft.length);
  }, [initialDraft]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "question", text }, { role: "answer", text: answer(text) }]);
    setDraft("");
    inputRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // isComposing (and keyCode 229 in older Safari) means an IME is still building the text: Enter confirms it, never sends.
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    ask(event.currentTarget.value);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  return (
    <div className={cx("flex flex-col flex-1 min-h-[0] gap-ask-chat-gap", className)}>
      {DIVIDER}
      {/* Fills the room above the suggestions and the composer; in a fixed-height dialog only this part scrolls. */}
      <div ref={logRef} role="log" aria-live="polite" aria-label="Conversation" className="flex flex-col flex-1 min-h-[0] overflow-y-auto overscroll-contain gap-ask-chat-message-gap py-ask-chat-thread-padding-y mask-ask-chat-thread">
        {messages.map((m, i) => (
          // Questions on the right in a sand bubble, answers on the left (owner, Ask redesign). The labels stay for
          // screen readers; the sides say it visually.
          <p
            key={i}
            className={cx(
              MESSAGE,
              m.role === "question" ? "self-end text-right bg-ask-chat-message-question-background text-ask-chat-message-question-text" : "self-start text-ask-chat-message-answer-text",
            )}
          >
            <span className="sr-only">{m.role === "question" ? "You asked" : "Answer"}</span>
            <span className="whitespace-pre-wrap">{m.text}</span>
          </p>
        ))}
      </div>

      {/* Sand tray behind the suggestions and the field (owner, Ask redesign); the chips are white on it. */}
      <div className="flex flex-col gap-ask-chat-gap p-ask-chat-tray-padding bg-ask-chat-tray-background rounded-ask-chat-tray-radius">
        {suggestions.length > 0 ? (
          <ul aria-label="Suggested questions" className="flex flex-wrap gap-ask-chat-chips-gap list-none m-[0] p-[0]">
            {suggestions.map((s) => (
              <li key={s}>
                <button type="button" className={CHIP} onClick={() => ask(s)}>
                  {s}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <form className={COMPOSER} onSubmit={onSubmit}>
          <Shape name="moon" color="color.shape.1" className="flex-none size-ask-chat-composer-icon-size" />
          <label htmlFor={inputId} className="sr-only">
            {inputLabel}
          </label>
          <textarea
            ref={inputRef}
            id={inputId}
            data-autofocus=""
            rows={1}
            value={draft}
            placeholder="Ask me anything"
            className={INPUT}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim()} className={SEND}>
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
}
