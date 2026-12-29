"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AskBar, type AskBarHandle } from "@/components/AskBar";
import { AskChat, type AskMessage } from "@/components/AskChat";
import { Button } from "@/components/Button";
import { Dialog, type DialogOrigin } from "@/components/Dialog";
import { Pattern } from "@/components/Pattern";
import { ChatIcon } from "@/components/icons";

// Ask about me (design/prototype-spec.md §7). On the home page it is inline (owner, Ask redesign): an "Ask about …"
// pill stretches into a bar in the hero (AskInline). Elsewhere entry points open one dialog.
// Answers are canned placeholders; the real chat is Step 8.6.
/** The words that flip after "Ask about" on the home page's button (owner, Ask redesign). */
const TOPICS = ["Jiyoung", "Projects", "anything"];
const SUGGESTIONS = ["[placeholder] Suggested question 1", "[placeholder] Suggested question 2", "[placeholder] Suggested question 3"];
const answer = () => "[placeholder] Canned answer. Real answers come in Step 8.6.";

/** How Ask opens: a question to put in the field (not sent), a thread to start with, and the element it grows out of. */
export type AskOpenOptions = { question?: string; messages?: AskMessage[]; origin?: DialogOrigin };
type OpenAsk = (options?: AskOpenOptions) => void;

/** `register`: the page's inline bar announces itself (null when it leaves), so `openAsk` opens it instead of the dialog. */
type AskContextValue = { openAsk: OpenAsk; register: (handle: AskBarHandle | null) => void };
const AskContext = createContext<AskContextValue | null>(null);

/** Opens Ask: the page's inline bar if it has one, otherwise the dialog. Outside `AskProvider` it does nothing. */
export function useOpenAsk(): OpenAsk {
  return useContext(AskContext)?.openAsk ?? (() => {});
}

/** Provides `openAsk` and renders the one Ask dialog. In the root layout. */
export function AskProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<AskMessage[]>([]);
  const [origin, setOrigin] = useState<DialogOrigin>(null);
  // A new conversation each time it opens.
  const [session, setSession] = useState(0);
  const inline = useRef<AskBarHandle | null>(null);
  const value = useMemo<AskContextValue>(
    () => ({
      register: (handle) => {
        inline.current = handle;
      },
      openAsk: ({ question = "", messages = [], origin = null } = {}) => {
        // A question picked on the page goes into the inline bar, if the page has one.
        if (inline.current && messages.length === 0) return inline.current.expand(question);
        setQuestion(question);
        setMessages(messages);
        setOrigin(() => origin); // A function origin is stored, not called as an updater.
        setSession((n) => n + 1);
        setOpen(true);
      },
    }),
    [],
  );
  return (
    <AskContext.Provider value={value}>
      {children}
      <Dialog
        open={open}
        origin={origin}
        fixedHeight
        onClose={() => setOpen(false)}
        title="Ask me anything"
        // A short vermilion ribbon line right under "Ask me" (owner, Ask redesign).
        titleAccent={<Pattern motif="ribbon-line" foreground="color.shape.2" background="none" seed={3} />}
      >
        {/* Mounted from the first open on, so it shrinks away with the dialog; a new conversation each time. */}
        {session > 0 ? (
          <AskChat key={session} suggestions={SUGGESTIONS} answer={answer} initialDraft={question} initialMessages={messages} />
        ) : null}
      </Dialog>
    </AskContext.Provider>
  );
}

/** Ask about me in the page flow (AskBar). While it is on the page, `openAsk` with a question (the hero words) opens it; its first question opens the dialog out of the bar. */
export function AskInline({ className }: { className?: string }) {
  const context = useContext(AskContext);
  const register = context?.register;
  const openAsk = context?.openAsk;
  const bar = useRef<AskBarHandle>(null);
  useEffect(() => {
    if (!register) return;
    // A stable handle that always calls the bar's latest expand.
    register({ expand: (question) => bar.current?.expand(question), surface: () => bar.current?.surface() ?? null });
    return () => register(null);
  }, [register]);
  // The first question opens the dialog out of the bar, with the answer in it (owner: answers under the bar left
  // awkward space in the hero).
  return (
    <AskBar
      ref={bar}
      topics={TOPICS}
      suggestions={SUGGESTIONS}
      answer={answer}
      onAsk={(q) => openAsk?.({ messages: [{ role: "question", text: q }, { role: "answer", text: answer() }], origin: () => bar.current?.surface() ?? null })}
      className={className}
    />
  );
}

/** A text button that opens the Ask dialog. `inverse`: on the hero lake (Button `text-inverse`). */
export function AskTrigger({ children = "Ask about me", inverse = false }: { children?: ReactNode; inverse?: boolean }) {
  const openAsk = useOpenAsk();
  return (
    <Button variant={inverse ? "text-inverse" : "text"} onClick={(e) => openAsk({ origin: e.currentTarget })} className="gap-space-control-padding-y-md whitespace-nowrap">
      <ChatIcon />
      {children}
    </Button>
  );
}
