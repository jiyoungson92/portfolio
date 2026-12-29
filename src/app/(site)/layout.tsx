import type { ReactNode } from "react";
import { getReadingHints } from "@/lib/content";
import { AppShell } from "./app-shell";

// Site pages: header (with the reading switch) and Ask around every page. Layouts stay mounted across
// navigation, so the reading mode follows the reader from the home page into every case.
export default async function SiteLayout({ children }: { children: ReactNode }) {
  const hints = await getReadingHints();
  return <AppShell hints={hints}>{children}</AppShell>;
}
