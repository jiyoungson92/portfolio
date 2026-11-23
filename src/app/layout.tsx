import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jiyoung Son",
  description: "Product designer based in Helsinki",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
