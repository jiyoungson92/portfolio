// Web fonts (docs/tokens.md, Fonts). Each font only declares a CSS variable; the
// primitive tokens font.family.* use those variables, so components never name a font.
import { Bricolage_Grotesque, Chelsea_Market, Inter } from "next/font/google";

/** Display: only the largest text (Heading display-lg). Single weight. */
const chelseaMarket = Chelsea_Market({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-chelsea-market",
});

/** Headings: every Heading size except display-lg. */
const bricolageGrotesque = Bricolage_Grotesque({
  weight: "700",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bricolage-grotesque",
});

/** Body: running text, Text, Button. Variable font (all weights). */
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

/** Class names that declare the three font variables. Put them on <html>. */
export const fontVariables = [chelseaMarket.variable, bricolageGrotesque.variable, inter.variable].join(" ");
