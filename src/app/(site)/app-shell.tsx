"use client";

import type { ReactNode } from "react";
import { ReadingController, ReadingProvider } from "@/components/ReadingController";
import { SiteHeader } from "@/components/SiteHeader";
import { AskProvider } from "./ask";
import { container } from "./layout-classes";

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
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ReadingProvider>
      <AskProvider>
        <SiteHeader name="Jiyoung Son" shortName="Jiyoung" links={LINKS} className={container}>
          <ReadingController />
        </SiteHeader>
        {children}
      </AskProvider>
    </ReadingProvider>
  );
}
