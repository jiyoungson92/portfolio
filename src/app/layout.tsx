import type { Metadata } from "next";
import { AppShell } from "./app-shell";
import { bodyClassName } from "./body";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jiyoung Son",
  description: "Product designer based in Helsinki",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className={bodyClassName}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
