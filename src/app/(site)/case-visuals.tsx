"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Text } from "@/components/Text";
import type { CaseVisual } from "@/lib/work";
import { useReducedMotion } from "./use-reduced-motion";

// Deep dive visuals on a Selected card (owner, 8.3b): up to 2, inside the card body, each at its own size
// (width of its column, height from the file). Two sit side by side from breakpoint.desktop.
// A video plays muted and looped only while it is on screen, with a pause/play button (WCAG 2.2.2);
// under prefers-reduced-motion it starts paused. Without a file yet, a 16:10 placeholder shows the alt text.

const FRAME = "block w-full h-auto rounded-radius-container bg-card-media-background";

function Placeholder({ alt }: { alt: string }) {
  return (
    <div className={`${FRAME} aspect-layout-aspect-media-feature flex items-center justify-center p-card-padding`} role="img" aria-label={alt}>
      <Text tone="secondary" size="sm" aria-hidden="true">
        {alt}
      </Text>
    </div>
  );
}

function Video({ src, poster, alt }: { src: string; poster: string | null; alt: string }) {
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
    <div className="flex flex-col items-start gap-space-stack-xs">
      <video ref={ref} className={FRAME} src={src} poster={poster ?? undefined} aria-label={alt} muted loop playsInline preload="metadata" />
      <Button variant="text" size="sm" onClick={() => setChoice(!playing)}>
        {playing ? "Pause video" : "Play video"}
      </Button>
    </div>
  );
}

function Visual({ v }: { v: CaseVisual }) {
  if (v.video) return <Video src={v.video} poster={v.image} alt={v.alt} />;
  // Plain <img>: content images have no stored dimensions yet (gaps.md).
  // eslint-disable-next-line @next/next/no-img-element
  if (v.image) return <img className={FRAME} src={v.image} alt={v.alt} />;
  return <Placeholder alt={v.alt} />;
}

/** Up to 2 visuals: one fills the body width; two sit side by side from breakpoint.desktop. */
export function CaseVisuals({ visuals }: { visuals: CaseVisual[] }) {
  const shown = visuals.slice(0, 2);
  if (shown.length === 0) return null;
  return (
    <div className={shown.length === 2 ? "grid grid-cols-1 breakpoint-desktop:grid-cols-2 gap-layout-card-gap items-start" : "grid grid-cols-1"}>
      {shown.map((v, i) => (
        <Visual key={i} v={v} />
      ))}
    </div>
  );
}
