import { Text } from "@/components/Text";
import type { CaseVisual, ContentImage } from "@/lib/work";
import type { MediaSizes } from "@/styles/media-sizes";
import { CaseImage, CaseVisualView } from "./case-media";

// Media blocks of a case body (Markdoc tags figure, figure-pair, video and highlight-visual; fields in keystatic.config.ts →
// caseBodyComponents). src/lib/content.ts resolves each tag's files into `media` (with the image size) before render.
// A block sits in the text column of its section, or across the full content width when `wide`.

function Figure({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="m-[0] flex flex-col gap-space-stack-xs">
      {children}
      {caption && (
        <figcaption>
          <Text tone="secondary" size="sm">
            {caption}
          </Text>
        </figcaption>
      )}
    </figure>
  );
}

const captionOf = (a: Record<string, unknown>) => (typeof a.caption === "string" ? a.caption : "");
export const isWide = (a: Record<string, unknown>) => a.wide === true;

/** One image (tag `figure`). */
export function FigureBlock({ attributes: a }: { attributes: Record<string, unknown> }) {
  return (
    <Figure caption={captionOf(a)}>
      <CaseImage image={a.media as ContentImage} sizes={isWide(a) ? "wide" : "content"} kind="Image" />
    </Figure>
  );
}

/** Two images side by side from breakpoint.desktop, stacked below it (tag `figure-pair`). */
export function FigurePairBlock({ attributes: a }: { attributes: Record<string, unknown> }) {
  const [first, second] = a.media as [ContentImage, ContentImage];
  const sizes: MediaSizes = isWide(a) ? "wideHalf" : "contentHalf";
  return (
    <Figure caption={captionOf(a)}>
      <div className="grid grid-cols-1 breakpoint-desktop:grid-cols-2 gap-layout-card-gap items-start">
        <CaseImage image={first} sizes={sizes} kind="Image" />
        <CaseImage image={second} sizes={sizes} kind="Image" />
      </div>
    </Figure>
  );
}

/** A muted, looping video with a poster and a pause button (tag `video`). */
export function VideoBlock({ attributes: a }: { attributes: Record<string, unknown> }) {
  return (
    <Figure caption={captionOf(a)}>
      <CaseVisualView visual={a.media as CaseVisual} sizes={isWide(a) ? "wide" : "content"} kind="Video" />
    </Figure>
  );
}

/** One of the case's Highlights visuals, shown once in the body section it belongs to (tag `highlight-visual`). */
export function HighlightVisualBlock({ attributes: a }: { attributes: Record<string, unknown> }) {
  const visual = a.media as CaseVisual | null;
  if (!visual) return null; // a missing number fails the content check
  return (
    <Figure caption={captionOf(a)}>
      <CaseVisualView visual={visual} sizes={isWide(a) ? "wide" : "content"} kind="Video" />
    </Figure>
  );
}
