"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { PauseIcon, PlayIcon } from "@/components/icons";
import { Text } from "@/components/Text";
import type { CaseVisual, ContentImage } from "@/lib/work";
import { MEDIA_SIZES, type MediaSizes } from "@/styles/media-sizes";
import { useReducedMotion } from "./use-reduced-motion";

// Case media shared by the home cards (case-visuals.tsx) and the case body blocks (markdoc-media.tsx).
// Images: next/image with the file's own size (read at build time, src/lib/content.ts) and `sizes` from the layout
// tokens (src/styles/media-sizes.ts, generated). Videos play muted and looped only while on screen, with a
// Pause/Play button (WCAG 2.2.2); under prefers-reduced-motion they start paused. Without a file yet, a 16:10
// placeholder shows the alt text (docs/content.md → Images).

export const MEDIA_FRAME = "block w-full h-auto rounded-radius-container bg-card-media-background";

export type MediaKind = "Image" | "Video";

/** Where a file goes: the alt text that says what belongs there, and its kind when known (case body blocks). */
export function MediaPlaceholder({ alt, kind }: { alt: string; kind?: MediaKind }) {
  return (
    <div className={`${MEDIA_FRAME} aspect-layout-aspect-media-feature flex flex-col items-center justify-center gap-space-stack-xs p-card-padding`} role="img" aria-label={alt}>
      {kind && (
        <Text as="span" tone="secondary" size="sm" aria-hidden="true">
          {kind}
        </Text>
      )}
      <Text tone="secondary" size="sm" aria-hidden="true">
        {alt}
      </Text>
    </div>
  );
}

/**
 * How a visual sits in its column. own: its own aspect ratio (case body blocks). feature: a 16:10 box, cropped to
 * cover (the home Highlights card, owner 8.4b).
 */
export type MediaFit = "own" | "feature";
const FIT: Record<MediaFit, string> = { own: "", feature: "aspect-layout-aspect-media-feature object-cover" };

/** An image at its own aspect ratio (or 16:10), as wide as its column; a placeholder until the file exists. */
export function CaseImage({ image, sizes, kind, fit = "own" }: { image: ContentImage; sizes: MediaSizes; kind?: MediaKind; fit?: MediaFit }) {
  if (!image.src || !image.width || !image.height) return <MediaPlaceholder alt={image.alt} kind={kind} />;
  return <Image className={`${MEDIA_FRAME} ${FIT[fit]}`} src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={MEDIA_SIZES[sizes]} />;
}

export function CaseVideo({ src, poster, alt, fit = "own" }: { src: string; poster: string | null; alt: string; fit?: MediaFit }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null); // null: no choice yet
  const [onScreen, setOnScreen] = useState(false);
  const playing = choice ?? !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (playing && onScreen) el.play().catch(() => {});
    else el.pause();
  }, [playing, onScreen]);

  return (
    <div className="relative">
      <video ref={ref} className={`${MEDIA_FRAME} ${FIT[fit]}`} src={src} poster={poster ?? undefined} aria-label={alt} muted loop playsInline preload="metadata" />
      {/* Inside the video, bottom left (owner, work polish): a small dark frosted icon button. */}
      <Button
        variant="overlay"
        size="sm"
        iconOnly
        aria-label={playing ? "Pause video" : "Play video"}
        onClick={() => setChoice(!playing)}
        className="absolute bottom-space-stack-md left-space-stack-md"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </Button>
    </div>
  );
}

/** A visual: the video (image = poster), else the image, else a placeholder. */
export function CaseVisualView({ visual, sizes, kind, fit }: { visual: CaseVisual; sizes: MediaSizes; kind?: MediaKind; fit?: MediaFit }) {
  if (visual.video) return <CaseVideo src={visual.video} poster={visual.image.src} alt={visual.image.alt} fit={fit} />;
  return <CaseImage image={visual.image} sizes={sizes} kind={kind} fit={fit} />;
}
