import type { CaseVisual } from "@/lib/work";
import { CaseVisualView } from "./case-media";

// The visual on a Selected home card in Highlights (owner, 8.4b: one visual): a 16:10 box, half the card from
// breakpoint.wide and full width below it (owner, work polish). `sizes` "wide": up to breakpoint.wide it is the full
// width, and above it the full-width file also covers a 2x screen at half width. Video, image and placeholder behaviour: case-media.tsx.

/** The one Highlights visual, cropped to a 16:10 box. */
export function HighlightVisual({ visual }: { visual: CaseVisual }) {
  return <CaseVisualView visual={visual} sizes="wide" fit="feature" />;
}
