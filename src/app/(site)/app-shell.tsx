"use client";

import type { ReactNode } from "react";
import { ReadingController, ReadingProvider } from "@/components/ReadingController";
import { SiteHeader } from "@/components/SiteHeader";
import { AskProvider } from "./ask";
import { container } from "./layout-classes";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

/**
 * Everything around the page content: header, reading controller and the Ask dialog.
 * It lives in the root layout, which stays mounted across navigation, so the reading state persists.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <ReadingProvider>
      <AskProvider>
        <SiteHeader name="Jiyoung Son" links={LINKS} className={container} />
        {children}
        <ReadingController />
      </AskProvider>
    </ReadingProvider>
  );
}
