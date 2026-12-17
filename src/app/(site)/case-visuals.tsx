import type { CaseVisual } from "@/lib/work";
import { CaseVisualView } from "./case-media";

// Visuals on a Selected home card in Highlights (owner, 8.3b): up to 2, inside the card body, each at its own size
// (width of its column, height from the file). Two sit side by side from breakpoint.desktop.
// Video, image and placeholder behaviour: case-media.tsx.

/** Up to 2 visuals: one fills the body width; two sit side by side from breakpoint.desktop. */
export function CaseVisuals({ visuals }: { visuals: CaseVisual[] }) {
  const shown = visuals.slice(0, 2);
  if (shown.length === 0) return null;
  return (
    <div className={shown.length === 2 ? "grid grid-cols-1 breakpoint-desktop:grid-cols-2 gap-layout-card-gap items-start" : "grid grid-cols-1"}>
      {shown.map((v, i) => (
        <CaseVisualView key={i} visual={v} sizes={shown.length === 2 ? "wideHalf" : "wide"} />
      ))}
    </div>
  );
}
