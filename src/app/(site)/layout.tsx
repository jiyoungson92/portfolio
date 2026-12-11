import type { ReactNode } from "react";
import { AppShell } from "./app-shell";

// Site pages: header (with the reading switch) and Ask around every page. Layouts stay mounted across
// navigation, so the reading mode follows the reader from the home page into every case.
export default function SiteLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
