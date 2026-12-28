import type { CaseVisual } from "@/lib/work";
import { CaseVisualView } from "./case-media";

// The visual on a Selected home card in Highlights (owner, 8.4b: one visual): a 16:10 box, half the card from
// breakpoint.desktop and full width below it. Video, image and placeholder behaviour: case-media.tsx.

/** The one Highlights visual, cropped to a 16:10 box. */
export function HighlightVisual({ visual }: { visual: CaseVisual }) {
  return <CaseVisualView visual={visual} sizes="wideHalf" fit="feature" />;
}
