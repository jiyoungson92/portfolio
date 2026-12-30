import type { Metadata, Viewport } from "next";
import { bodyClassName } from "./body";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jiyoung Son",
  description: "Product designer based in Helsinki",
};

// viewport-fit=cover lets the mobile header pill read env(safe-area-inset-bottom) and sit above the
// home indicator (src/components/SiteHeader/SiteHeader.css). Width and scale are Next's defaults.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Root layout: document, fonts and global CSS only. The site chrome (header with the reading switch, Ask)
// is in (site)/layout.tsx, so the content editor at /keystatic (development only) renders without it.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // In-page jumps (the hero arrow, the header's Work and Contact) glide instead of jumping (owner); instant under
    // reduced motion. data-scroll-behavior: Next.js still jumps straight to the top when changing pages (Next 16).
    <html lang="en" data-scroll-behavior="smooth" className={`${fontVariables} motion-safe:scroll-smooth`}>
      <body className={bodyClassName}>{children}</body>
    </html>
  );
}
