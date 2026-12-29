"use client";

import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, useSyncExternalStore, type FocusEvent, type FormEvent, type KeyboardEvent, type Ref } from "react";
import type { AskMessage } from "../AskChat";
import { cx } from "../cx";
import { SendIcon } from "../icons";
import { Shape } from "../Shape";

/** Opens the bar from outside, e.g. a headline word that asks about itself. */
export type AskBarHandle = {
  /** Stretches the button into the bar (if it isn't open yet), puts `question` in the field (not sent) and focuses it. */
  expand: (question?: string) => void;
  /** What is on screen now: the open bar, or the pill when folded. A dialog can grow out of it and shrink back into it. */
  surface: () => HTMLElement | null;
};

export type AskBarProps = {
  /** Returns the answer to a question. Canned answers for now; the real chat is Step 8.6. */
  answer: (question: string) => string;
  /** Hands each question on instead of answering under the bar, e.g. to a dialog that grows out of the bar (`bar` is the bar element to grow from). Without it, answers appear in cards under the bar. */
  onAsk?: (question: string, bar: HTMLElement) => void;
  /** Suggested questions shown as chips under the open bar until the first question. Clicking one asks it. */
  suggestions?: string[];
  /** First words of the button the bar grows out of. Default: "Ask about". */
  label?: string;
  /** Words that flip in turn after the label, each on its own highlighter color (up to three colors, then they repeat). One round, ending on the last word; it replays on hover. Default: ["me"]. */
  topics?: string[];
  /** Placeholder of the question field. Default: "Ask me anything". */
  placeholder?: string;
  /** Visually hidden label of the question field. Default: "Your question". */
  inputLabel?: string;
  /** Start open (stories). Default: false. */
  defaultExpanded?: boolean;
  /** Messages to start with (stories). Default: none. */
  initialMessages?: AskMessage[];
  /** `expand()` for opening it from outside. */
  ref?: Ref<AskBarHandle>;
  /** Extra classes (layout only). The open bar fills this element's width. */
  className?: string;
};

// Tailwind classes from tokens/component/ask-bar.json (docs/tokens.md → Tailwind).
const FOCUS =
  "outline-ask-bar-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--ask-bar-focus-ring-width) focus-visible:outline-offset-(--ask-bar-focus-ring-offset)";
const BAR = cx(
  "flex items-center gap-ask-bar-gap p-ask-bar-padding ps-ask-bar-padding-x rounded-ask-bar-radius overflow-hidden",
  "bg-ask-bar-background backdrop-blur-ask-bar-backdrop-blur border-solid border-(length:--ask-bar-border-width) border-ask-bar-border-color",
  "outline-ask-bar-focus-ring-color focus-within:outline-solid focus-within:outline-(length:--ask-bar-focus-ring-width) focus-within:outline-offset-(--ask-bar-focus-ring-offset)",
);
// The pill the bar grows out of: the bar's own surface, so opening only changes its width and content.
const TRIGGER = cx(
  FOCUS,
  "group inline-flex items-center gap-ask-bar-gap p-ask-bar-padding ps-ask-bar-padding-x pe-ask-bar-trigger-padding-x rounded-ask-bar-radius cursor-pointer whitespace-nowrap",
  "bg-ask-bar-background backdrop-blur-ask-bar-backdrop-blur border-solid border-(length:--ask-bar-border-width) border-ask-bar-border-color",
  "font-ask-bar-trigger-font-weight text-ask-bar-input-font-size text-ask-bar-trigger-text-default hover:text-ask-bar-trigger-text-hover",
  "transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing",
);
// A square-cornered highlighter block, like the one under the header name.
const MARKER = "col-start-1 row-start-1 justify-self-start px-ask-bar-marker-padding-x";
// One highlighter and typeface per word, in turn (owner: highlighter backgrounds, a change of typeface). Each color pair passes 4.5:1.
const MARKERS = [
  "bg-ask-bar-marker-1-background-default text-ask-bar-marker-1-text-default font-ask-bar-marker-1-font-family font-ask-bar-marker-1-font-weight",
  "bg-ask-bar-marker-2-background-default text-ask-bar-marker-2-text-default font-ask-bar-marker-2-font-family font-ask-bar-marker-2-font-weight",
  "bg-ask-bar-marker-3-background-default text-ask-bar-marker-3-text-default font-ask-bar-marker-3-font-family font-ask-bar-marker-3-font-weight",
];
// The send button: a full circle (owner, Ask redesign).
const SEND = cx(
  FOCUS,
  "inline-flex flex-none items-center justify-center size-ask-bar-send-min-height rounded-ask-bar-send-radius cursor-pointer disabled:cursor-not-allowed",
  "bg-ask-bar-send-background-default text-ask-bar-send-text-default not-disabled:hover:bg-ask-bar-send-background-hover",
  "disabled:bg-ask-bar-send-background-disabled disabled:text-ask-bar-send-text-disabled",
  "transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing",
);
const INPUT =
  "flex-1 min-w-[0] bg-transparent text-ask-bar-input-text placeholder:text-ask-bar-input-placeholder text-ask-bar-input-font-size outline-none";
const CHIP = cx(
  FOCUS,
  "inline-flex items-center m-[0] min-h-ask-bar-chip-min-height px-ask-bar-chip-padding-x py-ask-bar-chip-padding-y rounded-ask-bar-chip-radius cursor-pointer text-left",
  "bg-ask-bar-chip-background text-ask-bar-chip-text-default hover:text-ask-bar-chip-text-hover text-ask-bar-chip-font-size",
  "transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing",
);
const ANSWER =
  "flex flex-col gap-ask-bar-answer-gap w-full m-[0] p-ask-bar-answer-padding rounded-ask-bar-answer-radius bg-ask-bar-answer-background border-solid border-(length:--ask-bar-border-width) border-ask-bar-answer-border-color text-ask-bar-answer-text text-ask-bar-answer-font-size-md";
const LABEL = "text-ask-bar-answer-font-size-sm text-ask-bar-answer-label";

/** Groups the thread into question + answer pairs: one card each. */
function pairs(messages: AskMessage[]): [AskMessage | undefined, AskMessage | undefined][] {
  const out: [AskMessage | undefined, AskMessage | undefined][] = [];
  for (const m of messages) {
    if (m.role === "question" || out.length === 0) out.push(m.role === "question" ? [m, undefined] : [undefined, m]);
    else out[out.length - 1][1] = m;
  }
  return out;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const reducedMotion = () => window.matchMedia(REDUCED_MOTION).matches;
function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** A duration token in ms ("450ms" or ".45s"). */
function ms(style: CSSStyleDeclaration, name: string) {
  const raw = style.getPropertyValue(name).trim();
  const value = raw.endsWith("ms") ? parseFloat(raw) : parseFloat(raw) * 1000;
  return Number.isFinite(value) ? value : 0;
}

/** Motion values from the tokens (ask-bar.expand.*), read when the bar starts to move. */
function expandTiming() {
  const style = getComputedStyle(document.documentElement);
  return { duration: ms(style, "--ask-bar-expand-duration"), easing: style.getPropertyValue("--ask-bar-expand-easing").trim() || "ease" };
}

/** Motion values from the tokens (ask-bar.flip.*). */
function flipTiming() {
  const style = getComputedStyle(document.documentElement);
  return {
    duration: ms(style, "--ask-bar-flip-duration"),
    interval: ms(style, "--ask-bar-flip-interval"),
    easing: style.getPropertyValue("--ask-bar-flip-easing").trim() || "ease",
  };
}

/**
 * Slides an element open or shut under the bar (its height, and the stack gap above it) while it fades, so the page
 * below moves with it instead of jumping (owner: natural, not sudden). Returns the animation.
 */
function slide(el: HTMLElement, open: boolean, duration: number, easing: string) {
  const height = el.getBoundingClientRect().height;
  const gap = parseFloat(getComputedStyle(el.parentElement ?? el).rowGap) || 0;
  const shut = { height: "0", marginTop: `${-gap}px`, opacity: 0, overflow: "hidden" };
  const full = { height: `${height}px`, marginTop: "0", opacity: 1, overflow: "hidden" };
  return el.animate(open ? [shut, full] : [full, shut], { duration, easing, fill: open ? "none" : "forwards" });
}

/** Fades the element in (true) or out, over `duration`. */
function fade(el: HTMLElement | null | undefined, show: boolean, duration: number, easing: string) {
  return el?.animate({ opacity: show ? [0, 1] : [1, 0] }, { duration, easing, fill: show ? "none" : "forwards" });
}

/** "a", "a or b", "a, b or c": the button's accessible name lists every word. */
function spoken(words: string[]) {
  return words.length < 2 ? (words[0] ?? "") : `${words.slice(0, -1).join(", ")} or ${words[words.length - 1]}`;
}

/**
 * The words after the label, flipping in turn like a split-flap sign, round and round (owner). Each flip folds the
 * word shut and springs the next one open. It pauses while the pill is hovered or focused (WCAG 2.2.2: a way to
 * stop it), while the pill is off screen and while the tab is hidden. All words sit in one grid cell, so the pill
 * keeps the width of the longest. Under reduced motion only the last word shows. Hidden from assistive technology:
 * the button's visually hidden text lists every word.
 */
function FlipWords({ topics }: { topics: string[] }) {
  const [step, setStep] = useState(0);
  const reduced = useSyncExternalStore(subscribeReducedMotion, reducedMotion, () => false);
  const shown = reduced ? topics.length - 1 : step % topics.length;
  const words = useRef<(HTMLSpanElement | null)[]>([]);
  const root = useRef<HTMLSpanElement>(null);
  const animate = useRef(false);

  useEffect(() => {
    const pill = root.current?.parentElement;
    if (!pill || topics.length < 2 || reduced) return;
    let timer = 0;
    let shut: Animation | undefined;
    let hovered = false;
    let focused = false;
    let visible = true;
    const paused = () => hovered || focused || !visible || document.hidden;

    // Each word stays `interval`, then folds shut (scaleY to 0) and the next one opens.
    const tick = () => {
      if (paused()) return;
      const { duration } = flipTiming();
      const leaving = words.current[shown];
      shut = leaving?.animate([{ transform: "none" }, { transform: "scaleY(0)" }], { duration: duration / 2, easing: "ease-in", fill: "forwards" });
      const next = () => {
        shut?.cancel();
        animate.current = true;
        setStep((n) => n + 1);
      };
      if (shut) shut.finished.then(next, () => {});
      else next();
    };
    const schedule = () => {
      window.clearTimeout(timer);
      if (!paused()) timer = window.setTimeout(tick, flipTiming().interval);
    };
    const update = () => (paused() ? window.clearTimeout(timer) : schedule());
    const on = (set: (v: boolean) => void, v: boolean) => () => {
      set(v);
      update();
    };
    const enter = on((v) => (hovered = v), true);
    const leave = on((v) => (hovered = v), false);
    const focusIn = on((v) => (focused = v), true);
    const focusOut = on((v) => (focused = v), false);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    io.observe(pill);
    pill.addEventListener("pointerenter", enter);
    pill.addEventListener("pointerleave", leave);
    pill.addEventListener("focus", focusIn);
    pill.addEventListener("blur", focusOut);
    document.addEventListener("visibilitychange", update);
    schedule();
    return () => {
      window.clearTimeout(timer);
      shut?.cancel();
      io.disconnect();
      pill.removeEventListener("pointerenter", enter);
      pill.removeEventListener("pointerleave", leave);
      pill.removeEventListener("focus", focusIn);
      pill.removeEventListener("blur", focusOut);
      document.removeEventListener("visibilitychange", update);
    };
    // Runs again after every flip (shown), so the next one is scheduled from the word now showing.
  }, [shown, reduced, topics.length]);

  // The new word opens with a small spring.
  useLayoutEffect(() => {
    if (!animate.current) return;
    animate.current = false;
    const { duration, easing } = flipTiming();
    words.current[shown]?.animate([{ transform: "scaleY(0)" }, { transform: "none" }], { duration, easing });
  }, [shown]);

  return (
    <span ref={root} aria-hidden="true" className="inline-grid">
      {topics.map((t, i) => (
        <span
          key={t}
          ref={(el) => {
            words.current[i] = el;
          }}
          className={cx(MARKER, MARKERS[i % MARKERS.length], i === shown ? "visible" : "invisible")}
        >
          {t}
        </span>
      ))}
    </span>
  );
}

/**
 * Ask about me, in the page: a pill button ("Ask about" + words flipping in turn on highlighter colors) that
 * stretches sideways into an input bar, like a search button turning into a search field. The bar has the header pill's translucent look, a moon before the field and a
 * send button. Suggested questions sit under it until the first question. With `onAsk` each question is handed on
 * (the home page opens the Ask dialog out of the bar); without it each answer appears in a card under
 * the bar and pushes the page down. Enter sends (never while an input method is composing). Escape folds it
 * back into the button, and so does leaving it while it's empty. Under reduced motion it opens and closes
 * instantly. New answers are announced politely to screen readers.
 *
 * **Use when** a page offers Ask about me in its own flow, such as the home hero.
 *
 * **Don't use when** Ask must open on top of the page from anywhere (use `AskChat` in a `Dialog`).
 *
 * @import import { AskBar } from "@/components/AskBar";
 */
export function AskBar({
  answer,
  onAsk,
  suggestions = [],
  label = "Ask about",
  topics = ["me"],
  placeholder = "Ask me anything",
  inputLabel = "Your question",
  defaultExpanded = false,
  initialMessages = [],
  ref,
  className,
}: AskBarProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [messages, setMessages] = useState<AskMessage[]>(initialMessages);
  const [draft, setDraft] = useState("");
  const inputId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLFormElement>(null);
  const sendIconRef = useRef<HTMLSpanElement>(null);
  const chipsRef = useRef<HTMLUListElement>(null);
  // The pill comes back from a fold: its content fades in instead of appearing at once.
  const unfolded = useRef(false);
  const turning = useRef<Animation | null>(null);
  // A question was handed on (onAsk): focus has gone to the dialog, so leaving the bar doesn't fold it until focus comes back.
  const handedOff = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Width of the button when it was pressed: the bar starts and ends there.
  const fromWidth = useRef(0);
  const opening = useRef(false);
  const focusTrigger = useRef(false);
  const running = useRef<Animation | null>(null);
  const collapsing = useRef(false);

  function expand(question?: string) {
    if (question !== undefined) setDraft(question);
    if (collapsing.current) {
      // Asked to open while folding away (focus left for a headline word): stay open.
      running.current?.cancel();
      running.current = null;
      turning.current?.cancel(); // The arrow turns back to point forward.
      turning.current = null;
      collapsing.current = false;
    }
    if (!expanded) {
      fromWidth.current = triggerRef.current?.getBoundingClientRect().width ?? 0;
      opening.current = true;
      setExpanded(true);
    } else {
      const input = inputRef.current;
      input?.focus();
      // After React has put the question in the field.
      requestAnimationFrame(() => input?.setSelectionRange(input.value.length, input.value.length));
    }
  }
  useImperativeHandle(ref, () => ({ expand, surface: () => barRef.current ?? triggerRef.current }));

  /** Folds back into the button. `refocus`: give focus back to the button (Escape), not when focus left on its own. */
  function collapse(refocus: boolean) {
    const bar = barRef.current;
    const done = () => {
      running.current = null;
      collapsing.current = false;
      focusTrigger.current = refocus;
      setExpanded(false);
      setMessages([]);
      setDraft("");
    };
    if (!bar || reducedMotion() || !fromWidth.current) return done();
    const { duration, easing } = expandTiming();
    running.current?.cancel();
    const shrink = bar.animate([{ width: `${bar.getBoundingClientRect().width}px` }, { width: `${fromWidth.current}px` }], { duration, easing, fill: "forwards" });
    running.current = shrink;
    // The send arrow turns half round while the bar shrinks, pointing back the way it goes (owner, Ask redesign).
    turning.current?.cancel();
    turning.current = sendIconRef.current?.animate([{ transform: "none" }, { transform: "rotate(0.5turn)" }], { duration, easing, fill: "forwards" }) ?? null;
    // The suggestions slide shut and the field's text fades, so only the pill's surface is left to become the pill.
    const extras = [chipsRef.current && slide(chipsRef.current, false, duration, easing), fade(inputRef.current, false, duration / 2, easing)];
    shrink.addEventListener("cancel", () => extras.forEach((x) => x?.cancel()));
    collapsing.current = true;
    shrink.finished.then(() => {
      unfolded.current = true;
      done();
    }, () => {});
  }

  // Opening: focus the field, caret after any question, and stretch from the button's width to the bar's.
  useLayoutEffect(() => {
    if (!expanded || !opening.current) return;
    opening.current = false;
    const input = inputRef.current;
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
    const bar = barRef.current;
    if (!bar || reducedMotion() || !fromWidth.current) return;
    const { duration, easing } = expandTiming();
    const to = bar.getBoundingClientRect().width;
    running.current = bar.animate([{ width: `${fromWidth.current}px` }, { width: `${to}px` }], { duration, easing });
    // The suggestions slide open under it and the field's text fades in, instead of appearing at once.
    if (chipsRef.current) slide(chipsRef.current, true, duration, easing);
    fade(inputRef.current, true, duration, easing);
  }, [expanded]);

  // Back to the pill after a fold: its words fade in over the second half of the fold's timing.
  useLayoutEffect(() => {
    if (expanded || !unfolded.current) return;
    unfolded.current = false;
    const { duration, easing } = expandTiming();
    triggerRef.current?.querySelectorAll<HTMLElement>(":scope > :not(svg)").forEach((el) => fade(el, true, duration / 2, easing));
  }, [expanded]);

  // Closed with Escape: focus goes back to the button.
  useEffect(() => {
    if (!expanded && focusTrigger.current) {
      focusTrigger.current = false;
      triggerRef.current?.focus();
    }
  }, [expanded]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    setDraft("");
    if (onAsk && barRef.current) {
      // Handed on (the home page's dialog grows out of the bar): the bar stays open, as it was, while the dialog is
      // open (owner: nothing changes behind it), and the dialog shrinks back into it when it closes.
      handedOff.current = true;
      onAsk(text, barRef.current);
      return;
    }
    setMessages((m) => [...m, { role: "question", text }, { role: "answer", text: answer(text) }]);
    inputRef.current?.focus();
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(draft);
  }

  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    // Enter sends here (not through the form's implicit submit, which skips a send button that is still disabled
    // from the last render). isComposing (and keyCode 229 in older Safari) means an IME is still building the text:
    // Enter confirms it, never sends.
    event.preventDefault();
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    ask(event.currentTarget.value);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && expanded) {
      event.preventDefault();
      collapse(true);
    }
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    // Leaving an empty bar folds it away; once there is a question or an answer it stays open.
    if (event.currentTarget.contains(event.relatedTarget as Node | null) || handedOff.current) return;
    if (!draft.trim() && messages.length === 0) collapse(false);
  }

  return (
    // data-expanded: the page can tell the bar is open (the home hero holds its shapes still meanwhile).
    <div data-expanded={expanded || undefined} className={cx("flex flex-col items-start gap-ask-bar-stack-gap", className)} onKeyDown={onKeyDown} onBlur={onBlur} onFocus={() => (handedOff.current = false)}>
      {expanded ? (
        <form ref={barRef} className={cx(BAR, "w-full")} onSubmit={onSubmit}>
          <Shape name="moon" color="color.shape.1" className="flex-none size-ask-bar-icon-size" />
          <label htmlFor={inputId} className="sr-only">
            {inputLabel}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            type="text"
            autoComplete="off"
            enterKeyHint="send"
            value={draft}
            placeholder={placeholder}
            className={INPUT}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onInputKeyDown}
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim()} className={SEND}>
            {/* Turns half round as the bar folds back into the pill (owner, Ask redesign). */}
            <span ref={sendIconRef} className="inline-flex">
              <SendIcon />
            </span>
          </button>
        </form>
      ) : (
        <button ref={triggerRef} type="button" onClick={() => expand()} className={TRIGGER}>
          <Shape name="moon" color="color.shape.1" className="flex-none size-ask-bar-icon-size" />
          {/* As tall as the bar's send button, so the pill and the bar are the same height and opening only widens it. */}
          <span className="inline-flex items-center min-h-ask-bar-send-min-height">{label}</span>
          <FlipWords topics={topics} />
          {/* The name lists every word; the flipping words are hidden from assistive technology. */}
          <span className="sr-only">{` ${spoken(topics)}`}</span>
        </button>
      )}

      {expanded && messages.length === 0 && suggestions.length > 0 ? (
        <ul ref={chipsRef} aria-label="Suggested questions" className="flex flex-wrap gap-ask-bar-gap list-none m-[0] p-[0]">
          {suggestions.map((s) => (
            <li key={s}>
              <button type="button" className={CHIP} onClick={() => ask(s)}>
                {s}
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {expanded && !onAsk ? (
        // Always there while open, so screen readers already know the live region when the first answer arrives.
        <div role="log" aria-live="polite" aria-label="Conversation" className="flex flex-col gap-ask-bar-stack-gap w-full">
          {pairs(messages).map(([question, reply], i) => (
            <div key={i} className={ANSWER}>
              <p className="flex flex-col m-[0]">
                <span className={LABEL}>You asked</span>
                <span className="whitespace-pre-wrap">{question?.text}</span>
              </p>
              {reply ? <p className="m-[0] whitespace-pre-wrap">{reply.text}</p> : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
