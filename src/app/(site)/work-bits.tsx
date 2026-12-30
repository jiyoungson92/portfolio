"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { ArrowRightIcon } from "@/components/icons";
import { Pattern } from "@/components/Pattern";
import { useReading, type ReadingMode } from "@/components/ReadingController";
import { Shape, SHAPE_COLORS } from "@/components/Shape";
import { Tag } from "@/components/Tag";
import { Text } from "@/components/Text";
import type { WorkIntro } from "@/lib/content";
import { groupByYear, moreWork, type CaseSummary } from "@/lib/work";
import { HighlightVisual } from "./case-visuals";
import { HandRail } from "./hand-rail";
import { PointerCursor } from "./pointer-cursor";
import { swapTiming } from "./swap-timing";
import { ContentImageView } from "./content-image";
import { cardGridLarge, focusRing, plainList, textLink, timelineLabel } from "./layout-classes";

// Work lists that follow the reading switch (design/prototype-spec.md §4–5).
// One timeline with every case; Selected cases are large cards inside it, the others thin rows.
// Highlights: Selected cards show the case summary, no links. Deep dive: short cards whose titles link to the case pages.
// Look (Step 8.3b): a sand band (page.tsx), one continuous rail, year labels beside it, a lemon pebble for
// Selected cases and a small muted dot for the others; no rail on mobile.

/** Line shown instead of the summary for a protected (NDA) case. */
const PROTECTED_LINE = "The full story is shared on request.";

const category = (c: CaseSummary) => c.disciplines.join(", ");

/** Case title: a link to the case page in Deep dive (public cases only), plain text otherwise. */
function CaseTitle({ c, level, linked }: { c: CaseSummary; level: HeadingLevel; linked: boolean }) {
  return (
    <Heading level={level} size="item">
      {linked ? (
        <Link href={`/work/${c.slug}`} className={textLink}>
          {c.title}
        </Link>
      ) : (
        c.title
      )}
    </Heading>
  );
}

/**
 * Card media: the cover image, or a one-motif pattern until there is one.
 * `fill`: no box of its own; it fills the card's media area (Card `horizontal` sets the size).
 */
function CaseMedia({ c, index, fill = false }: { c: CaseSummary; index: number; fill?: boolean }) {
  // In the horizontal card the image keeps its own ratio, centered in the media column (owner, work polish: on tablet
  // widths the card grows taller than the image and cover-cropping cut the important parts away); the card's media
  // background shows above and below.
  if (c.cover?.src && fill) {
    return (
      <div className="flex items-center">
        <ContentImageView image={c.cover} />
      </div>
    );
  }
  if (c.cover?.src) return <ContentImageView image={c.cover} />;
  const pattern = <Pattern motif={index % 2 === 0 ? "ribbon" : "pebble"} foreground={SHAPE_COLORS[index % SHAPE_COLORS.length]} seed={index + 1} />;
  if (fill) return pattern;
  return (
    <div className="aspect-layout-aspect-media">
      <Pattern motif={index % 2 === 0 ? "ribbon" : "pebble"} foreground={SHAPE_COLORS[index % SHAPE_COLORS.length]} seed={index + 1} />
    </div>
  );
}

// A number on the Highlights card is as large as the case title (owner, 8.4b: three sizes on the card), but it is not
// a heading, so it takes the Heading item classes on a plain element instead of a Heading.
const FIGURE =
  "m-[0] text-heading-color font-heading-font-family-item font-heading-font-weight-item tracking-heading-letter-spacing-item text-heading-size-item leading-heading-line-height-title";

/** Up to 4 numbers in a 2 × 2 grid at every width (owner, work polish; was one row of 4 from breakpoint.desktop). */
/** The label of a number, with a * when the number is an estimate (the note follows the numbers; owner, work polish). */
export function MetricLabel({ label, estimated }: { label: string; estimated: boolean }) {
  return (
    <>
      {label}
      {estimated && (
        <>
          <span aria-hidden="true">*</span>
          <span className="sr-only"> (estimated)</span>
        </>
      )}
    </>
  );
}

/** "* Estimated" under the numbers when one of them is an estimate (owner, work polish). */
export function EstimatedNote({ metrics }: { metrics: { estimated: boolean }[] }) {
  if (!metrics.some((m) => m.estimated)) return null;
  return (
    <Text tone="secondary" size="sm" aria-hidden="true">
      * Estimated
    </Text>
  );
}

export function Metrics({ metrics }: { metrics: { value: string; label: string; estimated: boolean }[] }) {
  if (metrics.length === 0) return null;
  return (
    <div className="flex flex-col gap-space-stack-xs">
      <ul className={`${plainList} grid grid-cols-2 gap-space-stack-md`}>
        {metrics.map((m) => (
          <li key={`${m.value}-${m.label}`} className="flex flex-col justify-between">
            {/* Label above the number in caps, like the case page (owner, work polish). A label that wraps to two lines
                keeps the numbers of the row on one line (the number sits at the bottom). */}
            <p className={`m-[0] ${CAPS_LABEL}`}>
              <MetricLabel label={m.label} estimated={m.estimated} />
            </p>
            <p className={FIGURE}>{m.value}</p>
          </li>
        ))}
      </ul>
      <EstimatedNote metrics={metrics} />
    </div>
  );
}

/**
 * The arrow at the end of a linked card or row; it takes the link hover color with its `group`.
 * In a card it sits on the title's first line; in a row the row centers it vertically (owner, 8.3b).
 */
function Arrow({ onTitleLine = false }: { onTitleLine?: boolean }) {
  const place = onTitleLine ? `${TITLE_LINE} h-lh` : "";
  return (
    <span
      className={`${place} flex-none flex items-center text-color-text-secondary group-hover:text-color-interactive-hover transition duration-(--motion-interaction-duration) ease-motion-interaction-easing motion-safe:group-hover:translate-x-layout-timeline-arrow-shift`}
    >
      <ArrowRightIcon />
    </span>
  );
}

/** A whole card or row as one link to the case page (Deep dive). Protected cases link to their public summary page. */
function CaseLink({ c, className, children }: { c: CaseSummary; className?: string; children: ReactNode }) {
  return (
    <Link
      href={`/work/${c.slug}`}
      data-cursor-label="Read case"
      data-cursor-icon="right"
      className={`group block no-underline text-color-text-primary rounded-card-radius ${focusRing} ${className ?? ""}`}
    >
      {children}
    </Link>
  );
}

/** A thin rule above a card's closing group (facts, numbers): the header pill's hairline (owner), one stack gap below it. */
const RULE = "border-t-solid border-t-(length:--border-width-default) border-t-color-border-hairline pt-space-stack-md";
/**
 * Small capital labels for facts and numbers, on the case page and the TL;DR card (owner, 8.4b; card: work polish):
 * Text sm's font, size and muted color, in capitals, semibold (font.weight.body-strong, like the header pill) and opened
 * up with font.letter-spacing.caps. Text has no weight option, so the classes are set here.
 */
export const CAPS_LABEL =
  "font-text-font-family font-font-weight-body-strong text-text-size-sm leading-text-line-height-sm text-color-text-secondary uppercase tracking-font-letter-spacing-caps";

/** One line of small text: its font size and line height, so `h-lh` matches it. */
const SMALL_LINE = "text-text-size-sm leading-text-line-height-sm";

/** The features in one line each, numbered like the case page's feature labels (01, 02, 03). */
function Features({ slug, solution, features }: { slug: string; solution: string | null; features: string[] }) {
  if (features.length === 0 && !solution) return null;
  const labelId = `${slug}-solution`;
  return (
    <div className="flex flex-col gap-space-stack-md">
      {/* The case page's section label for its features (owner, work polish), in the caps label style, then one
          sentence on the solution as a whole; a paragraph's space before the features (owner). */}
      <div className="flex flex-col gap-space-stack-xs">
        <p id={labelId} className={`m-[0] ${CAPS_LABEL}`}>
          Solution
        </p>
        {solution && <Text>{solution}</Text>}
      </div>
      <ol aria-labelledby={labelId} className={`${plainList} flex flex-col gap-space-stack-xs`}>
        {features.map((f, i) => (
          <li key={f} className="flex items-baseline gap-space-inline-sm">
            <span className={`${SMALL_LINE} flex-none font-text-font-family font-text-font-weight text-color-text-secondary`} aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <Text as="span">{f}</Text>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** A labelled fact on a case card: a small muted label over its value. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-stack-xs">
      <dt className={CAPS_LABEL}>{label}</dt>
      <dd className="m-[0]">
        <Text as="span">{children}</Text>
      </dd>
    </div>
  );
}

/**
 * A Selected case (owner, 8.3b).
 * Highlights (the one-pager to skim; owner, 8.4b): a full-width card that fits one laptop screen. From
 * breakpoint.wide (owner, work polish; was breakpoint.desktop) the one visual (the "Show in Highlights" block, else the cover or its pattern) fills the left
 * half at 16:10 and the text sits right of it; below it the visual is on top. Text (owner, work polish): title, meta,
 * the client and role side by side, the context in ink; under a thin rule the solution and the features in one line
 * each; the numbers (label above number), then the award with a small sun. From breakpoint.wide the client, role and
 * award sit under the visual on the left, the numbers under the solution on the right. No link.
 * Deep dive (case by case): a horizontal card, cover left and a short body right (owner, work polish): title, meta,
 * the outcome with its key numbers written in (no role: owner, work polish). The whole card links to the case page,
 * with an arrow.
 */
function SelectedCard({ c, index, deep }: { c: CaseSummary; index: number; deep: boolean }) {
  const s = c.summary;
  const meta = (
    <Text tone="secondary" size="sm">
      {c.period} · {category(c)}
    </Text>
  );
  if (deep) {
    return (
      <CaseLink c={c}>
        <Card
          as="div"
          variant="horizontal"
          data-swap-card=""
          media={<CaseMedia c={c} index={index} fill />}
        >
          <div className="flex items-start justify-between gap-space-stack-md">
            <Heading level={4} size="item" className="group-hover:text-color-interactive-hover">
              {c.title}
            </Heading>
            <Arrow onTitleLine />
          </div>
          {meta}
          {s ? (
            <Text data-swap-part="">{s.outcome}</Text>
          ) : (
            <Text tone="secondary">{PROTECTED_LINE}</Text>
          )}
        </Card>
      </CaseLink>
    );
  }
  const visual = c.visuals[0];
  // Card horizontal without its media slot: the same borderless surface as before; the two columns are laid out here.
  // From breakpoint.wide (owner, work polish): left the visual, client and role, then the award; right the title, the
  // context, the solution, then the numbers. Below it one column in reading order: the two column wrappers are
  // `display: contents` there and `order` interleaves their parts (visual, title, facts, context, solution, numbers,
  // award).
  // The text column comes first in the HTML, so assistive technology meets the title first; from breakpoint.wide the
  // columns are placed with col-start / row-start.
  const numbers = s && s.metrics.length > 0 && (
    // Under a thin rule, so the numbers stand apart from the features above (owner, work polish).
    <div data-swap-part="" className={`order-6 ${RULE}`}>
      <Metrics metrics={s.metrics} />
    </div>
  );
  // The award, a small sun before it (owner, work polish: back on the card). From breakpoint.wide it sits at the bottom
  // of the left column, level with the end of the text column (the column stretches, the award takes the free space).
  const award = s?.award && (
    <p data-swap-part="" className="order-7 m-[0] flex items-start gap-space-inline-sm breakpoint-wide:mt-auto">
      <span className={`${SMALL_LINE} flex items-center h-lh`} aria-hidden="true">
        <Shape name="sun" color="color.shape.2" className="size-size-icon-sm" />
      </span>
      <Text tone="secondary" size="sm" as="span">
        {s.award}
      </Text>
    </p>
  );
  const column = "contents breakpoint-wide:flex breakpoint-wide:flex-col breakpoint-wide:gap-card-gap breakpoint-wide:min-w-[0] breakpoint-wide:row-start-1";
  return (
    <Card as="div" variant="horizontal" data-swap-card="">
      <div className="flex flex-col gap-card-gap breakpoint-wide:grid breakpoint-wide:grid-cols-2 breakpoint-wide:gap-layout-card-gap breakpoint-wide:items-start">
        <div className={`${column} breakpoint-wide:col-start-2`}>
          <div className="order-2 flex flex-col gap-space-stack-xs">
            <CaseTitle c={c} level={4} linked={false} />
            {meta}
          </div>
          {s ? (
            <>
              <Text data-swap-part="" className="order-4">
                {s.context}
              </Text>
              {(s.solution || s.features.length > 0) && (
                <div data-swap-part="" className={`order-5 flex flex-col gap-space-stack-md ${RULE}`}>
                  <Features slug={c.slug} solution={s.solution} features={s.features} />
                </div>
              )}
              {numbers}
            </>
          ) : (
            <Text tone="secondary" className="order-4">
              {PROTECTED_LINE}
            </Text>
          )}
        </div>
        <div className={`${column} breakpoint-wide:col-start-1 breakpoint-wide:self-stretch`}>
          {/* Below breakpoint.wide the visual keeps its larger gap to the text (card-gap + this margin = layout.card-gap).
              Its corners use radius.inset, smaller than the card's (owner, work polish: the same radius inside a padded
              card looked rounder than the card). */}
          <div className="order-1 min-w-[0] max-breakpoint-wide:mb-space-stack-md [&_img]:rounded-radius-inset [&_video]:rounded-radius-inset [&_[role=img]]:rounded-radius-inset">
            {visual ? (
              <HighlightVisual visual={visual} />
            ) : (
              <div className="overflow-hidden rounded-radius-inset aspect-layout-aspect-media-feature [&>*]:w-full [&>*]:h-full [&>img]:object-cover">
                <CaseMedia c={c} index={index} fill />
              </div>
            )}
          </div>
          {s && (c.client || c.role) && (
            <dl data-swap-part="" className="order-3 m-[0] grid grid-cols-1 breakpoint-desktop:grid-cols-2 gap-space-stack-md">
              {c.client && <Fact label="Client">{c.client}</Fact>}
              {c.role && <Fact label="Role">{c.role}</Fact>}
            </dl>
          )}
          {award}
        </div>
      </div>
    </Card>
  );
}

/**
 * Any other case, in Deep dive only (owner, 8.3b: Highlights shows the Selected cases alone).
 * An open row on the sand band (work polish: lighter than the Selected cards, so the two kinds read apart), the title
 * and the disciplines under it (no period: the timeline already shows the year); rows that follow each other are
 * divided by a hairline (WorkList). The row links as a whole to the case page, with an arrow; on hover it takes the
 * card surface, and its title and arrow the link hover color. Protected cases link to their public summary page.
 */
function CaseRow({ c }: { c: CaseSummary }) {
  return (
    <CaseLink
      c={c}
      className="px-card-padding py-space-stack-md hover:bg-card-background transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing"
    >
      <div className="flex items-center gap-space-stack-md">
        <div className="flex-1 min-w-[0] flex flex-col gap-space-stack-xs">
          <Heading level={4} size="item" className="group-hover:text-color-interactive-hover">
            {c.title}
          </Heading>
          <Text tone="secondary" size="sm">
            {category(c)}
          </Text>
        </div>
        <Arrow />
      </div>
    </CaseLink>
  );
}

/**
 * Work section header (owner, work polish): the title names the reading mode ("Deep dive: Projects" /
 * "TL;DR: 3 Selected projects", content/work.yaml) and quiet labels under it (the years covered, the selected cases with
 * their lemon pebble, and in Deep dive the total; Tag soft, owner). No intro line (owner: the labels already say it).
 */
export function WorkHeader({ intro, cases }: { intro: WorkIntro; cases: CaseSummary[] }) {
  const { mode } = useReading();
  const deep = mode === "deep";
  const selected = cases.filter((c) => c.featuredOrder !== null).length;
  const total = cases.length;
  const since = cases.length > 0 ? Math.min(...cases.map((c) => c.timelineYear)) : null;
  const fill = (t: string) => t.replaceAll("{selected}", String(selected)).replaceAll("{total}", String(total));
  // On a mode switch the new title and labels fade in with the list's swap (owner, work polish; `motion.swap.*`);
  // not under reduced motion, not off screen, not on the first render.
  // When the header is above the screen, a change in its height (the title wraps differently) is made up in the scroll
  // position, so the timeline on screen does not jump before its own swap.
  const headerRef = useRef<HTMLDivElement>(null);
  const firstMode = useRef(mode);
  const headerHeight = useRef(0);
  // Kept current on resizes too; read below before the switch's own resize is observed.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      headerHeight.current = el.getBoundingClientRect().height;
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    const before = headerHeight.current;
    headerHeight.current = box.height;
    if (mode === firstMode.current) return;
    firstMode.current = mode;
    if (before > 0 && box.bottom < 0 && Math.abs(box.height - before) >= 1) {
      window.scrollTo({ top: window.scrollY + box.height - before, behavior: "instant" });
      return;
    }
    if (box.bottom < 0 || box.top > window.innerHeight || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = swapTiming();
    const fade = el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t.duration, easing: t.exitEasing });
    return () => fade.cancel();
  }, [mode]);
  return (
    <div ref={headerRef} className="flex flex-col gap-space-stack-md">
      <Heading id="work-title" level={2} size="section">
        {fill(deep ? intro.titleDeepDive : intro.titleHighlights)}
      </Heading>
      <ul aria-label="At a glance" className={`${plainList} flex flex-wrap gap-space-inline-sm`}>
        {since !== null && (
          <Tag as="li" variant="soft">
            <span aria-hidden="true">&rsquo;{String(since).slice(-2)} to Present</span>
            <span className="sr-only">{since} to present</span>
          </Tag>
        )}
        <Tag as="li" variant="soft" shape="pebble">
          {selected} selected projects
        </Tag>
        {deep && <Tag as="li" variant="soft">{total} projects in total</Tag>}
      </ul>
    </div>
  );
}

// Timeline (spec v3 §5).
// From breakpoint.desktop: each year is a group of [year column | rail | rows]. The year label sits on its group's
// first line and scrolls with it (owner, work polish: a label that followed the reader made a year read as one long
// project, since cases are grouped by the year they ended).
// The rail is one hand-drawn line behind the whole list (HandRail, owner work polish), so rows and groups have no gaps.
// Markers and the label sit on the first line of a row's title (`h-lh` is one line of the item title: the cells carry
// the title's font size and line height); in a Selected row that line is inside the card, below its padding.
// Below breakpoint.desktop (owner, 8.3b): no year column and no rail, just the year as a small heading above its rows.
const TITLE_LINE = "text-heading-size-item leading-heading-line-height-title";
const YEAR_COLUMN = "hidden breakpoint-desktop:block flex-none w-layout-timeline-year-width";
const RAIL_CELL = "relative hidden breakpoint-desktop:flex flex-none w-layout-timeline-rail-width justify-center";
const YEAR_LABEL = `${timelineLabel} text-color-text-secondary`;
// Row kinds: Selected cards, and the other cases as linked containers (Deep dive only).
type RowKind = "selected" | "linked";
const rowKind = (c: CaseSummary): RowKind => (c.featuredOrder !== null ? "selected" : "linked");
// The first line of each kind: its font size and line height, so `h-lh` matches it.
const LINE: Record<RowKind, string> = { selected: TITLE_LINE, linked: TITLE_LINE };
// Space above a row's first line: the row's own padding, plus the card or container padding.
// Split in two (work polish): the row's padding goes on the cell, the card or container padding on the marker or label
// alone.
const LINE_PAD: Record<RowKind, string> = {
  selected: "pt-space-stack-md",
  linked: "pt-space-stack-xs",
};
const LINE_GAP: Record<RowKind, string> = {
  selected: "mt-card-padding",
  linked: "mt-space-stack-md",
};
// Linked rows keep a small padding (work polish): their hover surface stops short of the hairline dividers. Selected
// cards: 12px above and below from breakpoint.desktop, so 24px between two cards (owner, work polish; was 48px).
const ROW_CELL: Record<RowKind, string> = {
  selected: "flex-1 min-w-[0] py-space-stack-xs breakpoint-desktop:py-space-stack-md",
  linked: "flex-1 min-w-[0] py-space-stack-xs",
};
/** Hairline above a linked row that follows another linked row. */
const ROW_DIVIDER = "border-t-solid border-t-(length:--border-width-default) border-t-color-border-hairline";
// Markers answer the row's hover (work polish): the dot takes the link hover color, the pebble wiggles (mouse only,
// none under reduced motion).
// The dots are ultramarine like the hand-drawn rail they sit on (owner, work polish: grey dots got lost on it); on hover
// they turn ink, since the link hover color is the rail's own.
const DOT = "block size-layout-timeline-dot rounded-radius-control bg-shape-color-1";
const MARKER: Record<Exclude<RowKind, "selected">, string> = {
  linked: `${DOT} transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing group-hover/row:bg-color-text-primary`,
};
const PEBBLE_MARKER = "size-layout-timeline-pebble transform-fill origin-center motion-safe:group-hover/row:animate-shape-wiggle";

/** The swap key of the TL;DR closing row that points to Deep dive. */
const MORE_KEY = "more";

/** The cases each reading mode shows: Highlights the Selected cases only (owner, 8.3b), Deep dive every case. */
const casesFor = (all: CaseSummary[], mode: ReadingMode) => (mode === "deep" ? all : all.filter((c) => c.featuredOrder !== null));

/** The swap keys a mode shows: a row per case and the year label of each year group (desktop and mobile apiece). */
function swapKeys(all: CaseSummary[], mode: ReadingMode) {
  const keys = new Set<string>();
  for (const g of groupByYear(casesFor(all, mode))) {
    keys.add(`year:${g.label}`);
    keys.add(`year-m:${g.label}`);
    for (const c of g.cases) keys.add(c.slug);
  }
  if (mode === "highlights") keys.add(MORE_KEY);
  return keys;
}

const drawn = (el: Element) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 || r.height > 0;
};
const byPlace = (a: Element, b: Element) => {
  const ra = a.getBoundingClientRect();
  const rb = b.getBoundingClientRect();
  return ra.top - rb.top || ra.left - rb.left;
};
/** The rows and year labels on screen now (hidden ones, like the year label of the other breakpoint, left out). */
const keyed = (root: HTMLElement) =>
  new Map(
    Array.from(root.querySelectorAll<HTMLElement>("[data-swap-key]"))
      .filter(drawn)
      .map((el) => [el.dataset.swapKey ?? "", el]),
  );
/** The parts a card shows in one mode only (the TL;DR card's details, the Deep dive card's outcome), in screen order. */
const parts = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>("[data-swap-part]")).filter(drawn).sort(byPlace);

type Snapshot = {
  /** Page positions (scroll included) and heights of the rows and year labels that stay. */
  rects: Map<string, { left: number; top: number; height: number }>;
  height: number;
  /** The first staying row on screen and its viewport top: the page is scrolled so it stays put. */
  anchor: { key: string; top: number } | null;
};

/**
 * Home Work section body: one timeline, newest first, grouped by year ("Now" for current work).
 * Highlights shows the Selected cases only (owner, 8.3b); Deep dive shows every case.
 *
 * Switching modes swaps it like the hero headline, a brick wall rebuilt (owner, work polish; `motion.swap.*`): the
 * parts that leave fold away one by one from the bottom (the rows only Deep dive shows, the card details only one mode
 * shows); then the rows that stay slide to their new places, a Selected card that grows reveals downwards, and the new
 * rows and card details click in one by one from the top while the list eases to its new height. The first row on
 * screen stays where it was. Instant under reduced motion and when the list is off screen. Only the look moves: the
 * content, focus order and accessible names switch as before.
 */
export function WorkList({ cases: all }: { cases: CaseSummary[] }) {
  const { mode, setMode } = useReading();
  // Set when the TL;DR closing row's button switches to Deep dive: the button goes away, so focus moves to the first
  // case that comes in. From the keyboard that case is also scrolled into view; after a click the screen stays put.
  const focusArriving = useRef<"keyboard" | "pointer" | null>(null);
  const [shown, setShown] = useState<ReadingMode>(mode);
  const listRef = useRef<HTMLDivElement>(null);
  const running = useRef<Animation[]>([]);
  const swapTimer = useRef<number | undefined>(undefined);
  const generation = useRef(0);
  const shownRef = useRef(shown);
  const pending = useRef<Snapshot | null>(null);
  const keysFor = useMemo(() => ({ deep: swapKeys(all, "deep"), highlights: swapKeys(all, "highlights") }), [all]);

  const stopRunning = () => {
    running.current.forEach((a) => a.cancel());
    running.current = [];
    window.clearTimeout(swapTimer.current);
    if (listRef.current) listRef.current.style.overflow = "";
  };

  useEffect(() => {
    shownRef.current = shown;
  }, [shown]);

  // Step 1: what leaves folds away, last first; then the swap.
  useEffect(() => {
    const current = shownRef.current;
    generation.current++;
    stopRunning();
    pending.current = null;
    if (mode === current) return;
    const list = listRef.current;
    const box = list?.getBoundingClientRect();
    const offScreen = !list || !box || box.bottom < 0 || box.top > window.innerHeight;
    if (offScreen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(mode);
      return;
    }
    const gen = generation.current;
    const t = swapTiming();
    const next = keysFor[mode];
    const before = keyed(list);
    const leaving = Array.from(before).filter(([key]) => !next.has(key)).map(([, el]) => el);
    const folding = [...leaving, ...parts(list)].sort(byPlace).reverse();
    const fold: Keyframe[] = [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `scale(${t.scale})` }];
    running.current = folding.map((el, i) => el.animate(fold, { duration: t.exitDuration, delay: i * t.stagger, easing: t.exitEasing, fill: "forwards" }));
    // A timer, not the animations' finished promises: a browser that stops drawing frames (a hidden tab) must still
    // swap the content.
    const exitTotal = folding.length > 0 ? t.exitDuration + (folding.length - 1) * t.stagger : 0;
    swapTimer.current = window.setTimeout(() => {
      if (gen !== generation.current || !listRef.current) return;
      const rects: Snapshot["rects"] = new Map();
      // The anchor: the first staying row that starts on screen, else the one the screen starts in (a card above it may
      // grow or shrink off screen).
      let anchor: Snapshot["anchor"] = null;
      let partly: Snapshot["anchor"] = null;
      for (const [key, el] of keyed(listRef.current)) {
        if (!next.has(key)) continue;
        const r = el.getBoundingClientRect();
        rects.set(key, { left: r.left + window.scrollX, top: r.top + window.scrollY, height: r.height });
        if (key.startsWith("year")) continue;
        if (!anchor && r.top >= 0 && r.top < window.innerHeight) anchor = { key, top: r.top };
        if (!partly && r.bottom > 0) partly = { key, top: r.top };
      }
      anchor ??= partly;
      pending.current = { rects, height: listRef.current.getBoundingClientRect().height, anchor };
      setShown(mode);
    }, exitTotal);
  }, [mode, keysFor]);

  // Step 2, before paint: keep the anchor row in place, slide what stays, reveal a growing card, click in what is new,
  // ease the list to its new height.
  useLayoutEffect(() => {
    const from = pending.current;
    const list = listRef.current;
    pending.current = null;
    if (!from || !list) return;
    // Finish step 1's folds (their fill would keep the new parts hidden) before starting step 2.
    running.current.forEach((a) => a.cancel());
    const now = keyed(list);
    if (from.anchor) {
      const el = now.get(from.anchor.key);
      const shift = el ? el.getBoundingClientRect().top - from.anchor.top : 0;
      if (Math.abs(shift) >= 1) window.scrollTo({ top: window.scrollY + shift, behavior: "instant" });
    }
    const t = swapTiming();
    const animations: Animation[] = [];
    const arriving: HTMLElement[] = [];
    for (const [key, el] of now) {
      const old = from.rects.get(key);
      if (!old) {
        arriving.push(el);
        continue;
      }
      const r = el.getBoundingClientRect();
      const dx = old.left - (r.left + window.scrollX);
      const dy = old.top - (r.top + window.scrollY);
      if (Math.abs(dx) >= 1 || Math.abs(dy) >= 1) {
        animations.push(el.animate([{ transform: `matrix(1, 0, 0, 1, ${dx}, ${dy})` }, { transform: "none" }], { duration: t.duration, easing: t.enterEasing }));
      }
      // A card that grows opens downwards from its old height (a clip, so nothing around it is laid out again).
      const card = el.querySelector<HTMLElement>("[data-swap-card]");
      const cut = r.height - old.height;
      if (card && cut >= 1) {
        const clip = (px: number) => `inset(0 0 ${px}px 0 round var(--card-radius))`;
        animations.push(card.animate([{ clipPath: clip(cut) }, { clipPath: clip(0) }], { duration: t.duration, easing: t.enterEasing }));
      }
    }
    const clicking = [...arriving, ...parts(list)].sort(byPlace);
    const click: Keyframe[] = [{ opacity: 0, transform: `scale(${t.scale})` }, { opacity: 1, transform: "none" }];
    clicking.forEach((el, i) => animations.push(el.animate(click, { duration: t.duration, delay: i * t.stagger, easing: t.enterEasing, fill: "backwards" })));
    // Measured heights, not design values: the list eases between the two layouts' natural heights, clipped meanwhile.
    const height = list.getBoundingClientRect().height;
    if (Math.abs(height - from.height) >= 1) {
      const gen = generation.current;
      list.style.overflow = "clip";
      const grow = list.animate([{ height: `${from.height}px` }, { height: `${height}px` }], { duration: t.duration, easing: t.exitEasing });
      grow.finished
        .catch(() => undefined)
        .then(() => {
          if (gen === generation.current && listRef.current) listRef.current.style.overflow = "";
        });
      animations.push(grow);
    }
    running.current = animations;
  }, [shown]);

  useEffect(() => {
    if (!focusArriving.current || shown !== "deep" || !listRef.current) return;
    const how = focusArriving.current;
    focusArriving.current = null;
    const first = Array.from(listRef.current.querySelectorAll<HTMLElement>("li[data-swap-key]")).find((li) => !keysFor.highlights.has(li.dataset.swapKey ?? ""));
    const link = first?.querySelector<HTMLElement>("a");
    link?.focus({ preventScroll: true });
    if (how === "keyboard") link?.scrollIntoView({ block: "center" });
  }, [shown, keysFor]);

  const deep = shown === "deep";
  const cases = casesFor(all, shown);
  if (cases.length === 0) return <Text tone="secondary">No cases yet.</Text>;
  let selectedIndex = 0;
  // Linked rows that follow another linked row (across years too) get a hairline above them.
  const groups = groupByYear(cases);
  const ordered = groups.flatMap((g) => g.cases);
  const divided = new Set(ordered.filter((c, i) => i > 0 && rowKind(c) === "linked" && rowKind(ordered[i - 1]) === "linked").map((c) => c.slug));
  return (
    <div
      ref={listRef}
      data-cursor-area=""
      className="relative flex flex-col gap-layout-card-gap breakpoint-desktop:gap-[0] data-[cursor-ready=true]:cursor-none data-[cursor-ready=true]:[&_*]:cursor-none"
    >
      {/* The timeline cursor (owner, work polish): a dot over the timeline, "Read case →" over a case link. */}
      <PointerCursor dot />
      {/* The rail: one hand-drawn line through the whole list (owner, work polish: a ruled line looked stark), in the
          hero arrow's stroke, in ultramarine (color.shape.1, like the hero word's hand-drawn line; owner: not red), in the rail column, under the markers. Desktop only, like the rail. Decorative. */}
      <div className="absolute inset-y-[0] left-[0] hidden breakpoint-desktop:flex pointer-events-none" aria-hidden="true">
        <div className={YEAR_COLUMN} />
        <HandRail className="flex-none w-layout-timeline-rail-width h-full text-shape-color-1" />
      </div>
      {groups.map((group) => {
        const first = rowKind(group.cases[0]);
        return (
          <div key={group.label} className="flex">
            {/* Desktop: the year beside the rail. Mobile: the same heading above the rows. Only one is ever
                displayed, so assistive technology meets the year once. */}
            <div className={YEAR_COLUMN}>
              <div data-swap-key={`year:${group.label}`} className={`flex justify-end ${LINE_PAD[first]} ${LINE[first]}`}>
                <div className={`flex items-center h-lh ${LINE_GAP[first]}`}>
                  <h3 className={YEAR_LABEL}>
                    {group.label}
                  </h3>
                </div>
              </div>
            </div>
            <div className="flex-1 min-w-[0] flex flex-col gap-space-stack-md breakpoint-desktop:gap-[0]">
              <h3 data-swap-key={`year-m:${group.label}`} className={`breakpoint-desktop:hidden ${YEAR_LABEL}`}>
                {group.label}
              </h3>
              <ol className={`${plainList} flex flex-col`}>
                {group.cases.map((c) => {
                  const kind = rowKind(c);
                  return (
                    <li key={c.slug} data-swap-key={c.slug} className="group/row flex gap-space-stack-md">
                      <div className={`${RAIL_CELL} items-start ${LINE_PAD[kind]} ${LINE[kind]}`} aria-hidden="true">
                        <span className={`relative flex items-center h-lh ${LINE_GAP[kind]}`}>
                          {kind === "selected" ? (
                            <Shape name="pebble" color="color.shape.3" className={PEBBLE_MARKER} />
                          ) : (
                            <span className={MARKER[kind]} />
                          )}
                        </span>
                      </div>
                      <div className={`${ROW_CELL[kind]} ${divided.has(c.slug) ? ROW_DIVIDER : ""}`}>
                        {kind === "selected" ? <SelectedCard c={c} index={selectedIndex++} deep={deep} /> : <CaseRow c={c} />}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        );
      })}
      {!deep && all.length > cases.length && (
        // TL;DR closing row (owner, work polish): the timeline goes on into Deep dive. A quiet outlined band on the
        // rail, after the last Selected card; its button switches the reading mode (the same as the header switch).
        <div data-swap-key={MORE_KEY} className="flex">
          <div className={YEAR_COLUMN} />
          <div className={`${RAIL_CELL} items-center`} aria-hidden="true">
            <span className={`relative ${DOT}`} />
          </div>
          <div className="flex-1 min-w-[0] breakpoint-desktop:pl-space-stack-md breakpoint-desktop:py-space-stack-md">
            {/* Frosted paper with a hairline (owner). The button spans the band on mobile, goes under the line below
                breakpoint.wide, and sits beside it from there. */}
            <div className="flex flex-col items-stretch breakpoint-desktop:items-start breakpoint-wide:flex-row breakpoint-wide:items-center breakpoint-wide:justify-between gap-space-stack-md rounded-card-radius border-solid border-(length:--border-width-default) border-color-border-hairline bg-color-background-translucent backdrop-blur-blur-translucent px-card-padding py-space-stack-md">
              <Text tone="secondary">Want to see more cases and the full story of each?</Text>
              <Button
                variant="secondary"
                className="flex-none"
                onClick={(e) => {
                  // detail is 0 for a press from the keyboard (Enter or Space), the click count otherwise.
                  focusArriving.current = e.detail === 0 ? "keyboard" : "pointer";
                  setMode("deep");
                }}
              >
                View Deep dive
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Case page "More work": 3 other cases, featured first, 3 to a row at most (owner, after 8.5). Titles link to public case pages. */
export function MoreWork({ cases, currentSlug }: { cases: CaseSummary[]; currentSlug: string }) {
  const shown = moreWork(cases, currentSlug);
  if (shown.length === 0) return <Text tone="secondary">More cases are on the way.</Text>;
  return (
    <ul className={`${cardGridLarge} ${plainList}`}>
      {shown.map((c, i) => (
        <Card as="li" key={c.slug} media={<CaseMedia c={c} index={i + 1} />}>
          <CaseTitle c={c} level={3} linked />
          <Text tone="secondary">{c.summary ? c.summary.outcome : PROTECTED_LINE}</Text>
        </Card>
      ))}
    </ul>
  );
}
