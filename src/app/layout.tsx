import type { Metadata } from "next";
import { bodyClassName } from "./body";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jiyoung Son",
  description: "Product designer based in Helsinki",
};

// Root layout: document, fonts and global CSS only. The site chrome (header, reading controller, Ask)
// is in (site)/layout.tsx, so the content editor at /keystatic (development only) renders without it.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className={bodyClassName}>{children}</body>
    </html>
  );
}
