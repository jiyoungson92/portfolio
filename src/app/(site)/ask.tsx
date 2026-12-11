"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { AskChat } from "@/components/AskChat";
import { Button } from "@/components/Button";
import { Dialog } from "@/components/Dialog";
import { ChatIcon } from "@/components/icons";

// Ask about me (design/prototype-spec.md §7). Never inline: entry points open one dialog.
// Answers are canned placeholders; the real chat is Step 8.6.
const SUGGESTIONS = ["[placeholder] Suggested question 1", "[placeholder] Suggested question 2", "[placeholder] Suggested question 3"];
const answer = () => "[placeholder] Canned answer. Real answers come in Step 8.6.";

const AskContext = createContext<(() => void) | null>(null);

/** Provides `openAsk` and renders the one Ask dialog. In the root layout. */
export function AskProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const openAsk = useMemo(() => () => setOpen(true), []);
  return (
    <AskContext.Provider value={openAsk}>
      {children}
      <Dialog open={open} onClose={() => setOpen(false)} title="Ask about me" description="Answers come only from this portfolio and my CV.">
        {open ? <AskChat suggestions={SUGGESTIONS} answer={answer} /> : null}
      </Dialog>
    </AskContext.Provider>
  );
}

/** A text button that opens the Ask dialog. `inverse`: on the hero lake (Button `text-inverse`). */
export function AskTrigger({ children = "Ask about me", inverse = false }: { children?: ReactNode; inverse?: boolean }) {
  const openAsk = useContext(AskContext);
  return (
    <Button variant={inverse ? "text-inverse" : "text"} onClick={() => openAsk?.()} className="gap-space-control-padding-y-md whitespace-nowrap">
      <ChatIcon />
      {children}
    </Button>
  );
}
