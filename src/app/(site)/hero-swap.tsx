"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Heading } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { useReading, type ReadingMode } from "@/components/ReadingController";
import { useOpenAsk } from "./ask";
import { focusRing } from "./layout-classes";
import { PointerCursor } from "./pointer-cursor";

// Hero headline swap between reading modes (owner, after 8.5). Deep dive shows the long headline, Highlights a short
// one. Switching modes rebuilds the headline like a brick wall: the words that leave fold away one by one from the
// end, the words both headlines share slide to their new places, and the new words click in one by one. The hero gets
// shorter or taller with it. Instant under reduced motion, and when the hero is off screen (the page doesn't jump).

type Word = { key: string; text: string };

const normalize = (word: string) => word.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

/** Splits both headlines into words. Words they share (longest common subsequence) get the same key, so they stay. */
function pairWords(deep: string, highlights: string): Record<ReadingMode, Word[]> {
  const a = deep.split(/\s+/).filter(Boolean);
  const b = highlights.split(/\s+/).filter(Boolean);
  const table = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = normalize(a[i]) === normalize(b[j]) ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const deepKeys = a.map((_, i) => `deep-${i}`);
  const highlightsKeys = b.map((_, j) => `highlights-${j}`);
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (normalize(a[i]) === normalize(b[j])) {
      deepKeys[i] = highlightsKeys[j] = `shared-${i}`;
      i++;
      j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return {
    deep: a.map((text, i) => ({ key: deepKeys[i], text })),
    highlights: b.map((text, j) => ({ key: highlightsKeys[j], text })),
  };
}

/** Motion values from the tokens (motion.swap.*), read when a swap starts. */
function swapTiming() {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const ms = (name: string) => {
    const value = read(name);
    return value.endsWith("ms") ? parseFloat(value) : parseFloat(value) * 1000;
  };
  return {
    duration: ms("--motion-swap-duration"),
    exitDuration: ms("--motion-swap-exit-duration"),
    stagger: ms("--motion-swap-stagger"),
    exitEasing: read("--motion-swap-exit-easing"),
    enterEasing: read("--motion-swap-enter-easing"),
    scale: read("--motion-swap-scale"),
  };
}

// A headline word that opens Ask (owner, Ask redesign): it turns ultramarine and wiggles like a shape on hover, and
// Ask opens with a question about it in the field. The wiggle is off under reduced motion.
const ASK_WORD = `relative inline-block cursor-pointer rounded-radius-control hover:text-color-interactive-hover motion-safe:hover:animate-shape-wiggle transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing ${focusRing}`;

/**
 * One word. The underlined word carries the wavy ribbon line (Pattern ribbon-line), hidden from assistive technology.
 * A word in `asks` is a button that opens Ask with its question.
 */
function Tile({
  word,
  underlined,
  asks,
  arrow,
  register,
}: {
  word: Word;
  underlined: string;
  asks: Record<string, string>;
  /** The down arrow in the ask word's cursor label: Deep dive only (owner, work polish: not needed in TL;DR). */
  arrow: boolean;
  register: (key: string, el: HTMLSpanElement | null) => void;
}) {
  const openAsk = useOpenAsk();
  const askWord = Object.keys(asks).find((k) => word.text.includes(k));
  const core = askWord ?? (underlined && word.text.includes(underlined) ? underlined : "");
  const at = core ? word.text.indexOf(core) : -1;
  const inner = (
    <>
      {core}
      {core === underlined ? (
        // Right under the word and behind the letters, so where it meets the next line the letters stay on top.
        <span
          aria-hidden="true"
          className="absolute -z-10 inset-x-[0] top-full -translate-y-layout-hero-underline-offset h-layout-hero-underline-height motion-safe:animate-hero-underline"
        >
          <Pattern motif="ribbon-line" foreground="color.shape.1" background="none" seed={5} />
        </span>
      ) : null}
    </>
  );
  return (
    <span ref={(el) => register(word.key, el)} className="relative inline-block">
      {at < 0 ? (
        word.text
      ) : (
        <>
          {word.text.slice(0, at)}
          {askWord ? (
            // No bubble (owner, work polish: it covered the underline): over the word the pointer becomes an
            // "Ask about …" label like the timeline's "Read case" (PointerCursor), with a down arrow in Deep dive only.
            // The accessible name says the same.
            <button
              type="button"
              aria-label={`Ask about ${askWord}`}
              data-cursor-label={`Ask about ${askWord}`}
              data-cursor-icon={arrow ? "down" : undefined}
              className={ASK_WORD}
              onClick={() => openAsk({ question: asks[askWord] })}
            >
              {inner}
            </button>
          ) : (
            <span className="relative inline-block">{inner}</span>
          )}
          {word.text.slice(at + core.length)}
        </>
      )}
    </span>
  );
}

export type HeroSwapProps = {
  /** Headline in Deep dive and in Highlights. */
  headlines: Record<ReadingMode, string>;
  /** The word that gets the wavy underline (only its first occurrence in a headline). */
  underlined: string;
  /** Headline words that open Ask, each with the question it puts in the field. Default: none. */
  asks?: Record<string, string>;
  /** What follows the headline in each mode; it fades out before the swap and in after it. */
  extras: Record<ReadingMode, ReactNode>;
  /** Shown above the headline (the inline sun). */
  above: ReactNode;
  /** The shape composition, in its own grid cell. */
  shapes: ReactNode;
  className: string;
  textClassName: string;
  shapesClassName: string;
};

/**
 * The hero section. It carries `data-mode` (the mode it shows, which lags the reading mode while the words leave),
 * so its parts can style themselves with `group-data-[mode=highlights]:`.
 */
export function HeroSwap({ headlines, underlined, asks = {}, extras, above, shapes, className, textClassName, shapesClassName }: HeroSwapProps) {
  const { mode } = useReading();
  const [shown, setShown] = useState<ReadingMode>(mode);
  const words = useMemo(() => pairWords(headlines.deep, headlines.highlights), [headlines.deep, headlines.highlights]);

  const sectionRef = useRef<HTMLElement>(null);
  const extrasRef = useRef<HTMLDivElement>(null);
  const tiles = useRef(new Map<string, HTMLSpanElement>());
  const running = useRef<Animation[]>([]);
  const swapTimer = useRef<number | undefined>(undefined);
  const generation = useRef(0);
  const shownRef = useRef(shown);
  const pending = useRef<{ rects: Map<string, DOMRect>; height: number } | null>(null);

  const register = (key: string, el: HTMLSpanElement | null) => {
    if (el) tiles.current.set(key, el);
    else tiles.current.delete(key);
  };

  const stopRunning = () => {
    running.current.forEach((a) => a.cancel());
    running.current = [];
    window.clearTimeout(swapTimer.current);
  };

  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  // Step 1: the leaving words fold away (last word first) and the extras fade; then the swap.
  useEffect(() => {
    const current = shownRef.current;
    generation.current++;
    stopRunning();
    pending.current = null;
    if (mode === current) return;
    const section = sectionRef.current;
    const box = section?.getBoundingClientRect();
    const offScreen = !box || box.bottom < 0 || box.top > window.innerHeight;
    if (offScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(mode);
      return;
    }
    const gen = generation.current;
    const t = swapTiming();
    const staying = new Set(words[mode].map((w) => w.key));
    const leaving = words[current].filter((w) => !staying.has(w.key)).reverse();
    const fold: Keyframe[] = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `scale(${t.scale})` }];
    const animations = leaving.flatMap((w, i) => {
      const el = tiles.current.get(w.key);
      return el ? [el.animate(fold, { duration: t.exitDuration, delay: i * t.stagger, easing: t.exitEasing, fill: "forwards" })] : [];
    });
    for (const el of Array.from(extrasRef.current?.children ?? [])) {
      animations.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: t.exitDuration, easing: t.exitEasing, fill: "forwards" }));
    }
    running.current = animations;
    // A timer, not the animations' finished promises: a browser that stops drawing frames (a hidden tab) must still
    // swap the content.
    const exitTotal = t.exitDuration + Math.max(0, leaving.length - 1) * t.stagger;
    swapTimer.current = window.setTimeout(() => {
      if (gen !== generation.current || !sectionRef.current) return;
      const rects = new Map<string, DOMRect>();
      for (const w of words[current]) {
        const el = tiles.current.get(w.key);
        if (el && staying.has(w.key)) rects.set(w.key, el.getBoundingClientRect());
      }
      pending.current = { rects, height: sectionRef.current.getBoundingClientRect().height };
      setShown(mode);
    }, exitTotal);
  }, [mode, words]);

  // Step 2, before paint: shared words slide from their old places, new words click in one by one, the extras fade
  // in and the section eases to its new height.
  useLayoutEffect(() => {
    const from = pending.current;
    const section = sectionRef.current;
    pending.current = null;
    if (!from || !section) return;
    // Finish step 1's fades (their fill would keep the new extras hidden) before starting step 2.
    running.current.forEach((a) => a.cancel());
    const t = swapTiming();
    const animations: Animation[] = [];
    let arriving = 0;
    for (const w of words[shown]) {
      const el = tiles.current.get(w.key);
      if (!el) continue;
      const old = from.rects.get(w.key);
      if (old) {
        const now = el.getBoundingClientRect();
        const slide = [{ transform: `matrix(1, 0, 0, 1, ${old.left - now.left}, ${old.top - now.top})` }, { transform: "none" }];
        animations.push(el.animate(slide, { duration: t.duration, easing: t.enterEasing }));
      } else {
        const click = [{ opacity: 0, transform: `scale(${t.scale})` }, { opacity: 1, transform: "none" }];
        animations.push(el.animate(click, { duration: t.duration, delay: arriving++ * t.stagger, easing: t.enterEasing, fill: "backwards" }));
      }
    }
    const extrasDelay = arriving * t.stagger;
    for (const el of Array.from(extrasRef.current?.children ?? [])) {
      animations.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t.duration, delay: extrasDelay, easing: t.exitEasing, fill: "backwards" }));
    }
    // Measured heights, not design values: the section eases between the two layouts' natural heights.
    const height = section.getBoundingClientRect().height;
    const grow = section.animate([{ height: `${from.height}px` }, { height: `${height}px` }], { duration: t.duration + extrasDelay, easing: t.exitEasing });
    animations.push(grow);
    running.current = animations;
  }, [shown, words]);

  return (
    // data-cursor-area: over an ask word the pointer becomes its label (PointerCursor); only there the native pointer
    // is hidden, once the cursor is ready (mouse only).
    <section
      ref={sectionRef}
      aria-labelledby="hero-title"
      data-mode={shown}
      data-cursor-area=""
      className={`group data-[cursor-ready=true]:[&_[data-cursor-label]]:cursor-none ${className}`}
    >
      <PointerCursor />
      <div className={textClassName}>
        {above}
        {/* A little more room under the headline than between the items below it (owner, after 8.5). */}
        <Heading id="hero-title" level={1} size="hero" className="mb-space-stack-md">
          {words[shown].map((w, i) => (
            <span key={w.key}>
              {i > 0 && " "}
              <Tile word={w} underlined={underlined} asks={asks} arrow={shown === "deep"} register={register} />
            </span>
          ))}
        </Heading>
        {/* display: contents keeps the column's gap between the extras; each child fades on its own. */}
        <div ref={extrasRef} className="contents">
          {extras[shown]}
        </div>
      </div>
      <div className={shapesClassName}>{shapes}</div>
    </section>
  );
}
