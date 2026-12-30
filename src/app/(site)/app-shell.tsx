"use client";

import type { ReactNode } from "react";
import { ReadingController, ReadingProvider } from "@/components/ReadingController";
import { SiteHeader } from "@/components/SiteHeader";
import type { ReadingHints } from "@/lib/content";
import { AskProvider } from "./ask";
import { container } from "./layout-classes";
import { PointerCursor } from "./pointer-cursor";

// Header links (design/prototype-spec.md §1). Only /about can be the current page: links with # never are.
const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

/**
 * Everything around the page content: the header (with the reading switch in its pill) and the Ask dialog.
 * It lives in the site layout, which stays mounted across navigation, so the reading mode persists.
 */
export function AppShell({ hints, children }: { hints: ReadingHints; children: ReactNode }) {
  return (
    <ReadingProvider>
      <AskProvider>
        {/* The site's pointer cursor (owner, work polish: everywhere, not only the Work timeline): a dark frosted dot that
            becomes a label over an element with data-cursor-label ("Read case", "Ask about …"). Mouse only, once ready;
            text fields and the Ask dialog keep the native pointer. display: contents, so the layout is unchanged. */}
        <div
          data-cursor-area=""
          className="contents data-[cursor-ready=true]:[&_:not(dialog,dialog_*,input,textarea,select)]:cursor-none"
        >
          <PointerCursor dot />
          <SiteHeader name="Jiyoung Son" shortName="Jiyoung" links={LINKS} className={container}>
            {/* Tooltips under Deep dive / TL;DR (owner): one line each, from content/reading.yaml. */}
            <ReadingController hints={hints} />
          </SiteHeader>
          {children}
        </div>
      </AskProvider>
    </ReadingProvider>
  );
}
