"use client";

import Link from "next/link";
import { Card } from "@/components/Card";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { useReading } from "@/components/ReadingController";
import { Shape, SHAPE_COLORS } from "@/components/Shape";
import { Text } from "@/components/Text";
import type { WorkIntro } from "@/lib/content";
import { groupByYear, moreWork, type CaseSummary } from "@/lib/work";
import { CaseVisuals } from "./case-visuals";
import { ContentImageView } from "./content-image";
import { cardGridSmall, focusRing, plainList, textLink } from "./layout-classes";

// Work lists that follow the reading switch (design/prototype-spec.md §4–5).
// One timeline with every case; Selected cases are large cards inside it, the others thin rows.
// Highlights: Selected cards show the case summary, no links. Deep dive: short cards whose titles link to the case pages.
// Look (Step 8.3b): a sand band (page.tsx), one continuous rail, sticky year labels beside it, a lemon pebble for
// Selected cases and a small muted dot for the others; no rail on mobile.

/** Line shown instead of the summary for a protected (NDA) case. */
const PROTECTED_LINE = "The full story is shared on request.";

const category = (c: CaseSummary) => c.disciplines.join(", ");

/** Case title: a link to the case page in Deep dive (public cases only), plain text otherwise. */
function CaseTitle({ c, level, linked }: { c: CaseSummary; level: HeadingLevel; linked: boolean }) {
  return (
    <Heading level={level} size="item">
      {linked && !c.isProtected ? (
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
  if (c.cover?.src) return <ContentImageView image={c.cover} />;
  const pattern = <Pattern motif={index % 2 === 0 ? "ribbon" : "pebble"} foreground={SHAPE_COLORS[index % SHAPE_COLORS.length]} seed={index + 1} />;
  if (fill) return pattern;
  return (
    <div className="aspect-layout-aspect-media">
      <Pattern motif={index % 2 === 0 ? "ribbon" : "pebble"} foreground={SHAPE_COLORS[index % SHAPE_COLORS.length]} seed={index + 1} />
    </div>
  );
}

/** Up to 4 numbers: a 2 × 2 grid below breakpoint.desktop, one row of 4 from it (spec v3 §5). */
export function Metrics({ metrics }: { metrics: { value: string; label: string }[] }) {
  if (metrics.length === 0) return null;
  return (
    <ul className={`${plainList} grid grid-cols-2 breakpoint-desktop:grid-cols-4 gap-space-stack-md`}>
      {metrics.map((m) => (
        <li key={`${m.value}-${m.label}`} className="flex flex-col">
          <Text size="lg">{m.value}</Text>
          <Text tone="secondary" size="sm">
            {m.label}
          </Text>
        </li>
      ))}
    </ul>
  );
}

/**
 * A Selected case. Highlights: a horizontal card with a brief cover on the left (stacked on mobile).
 * Deep dive (owner, 8.3b): no cover; the card body takes the full width and shows the case's visuals (up to 2,
 * e.g. screen recordings) before the metrics, then role and key decision.
 */
function SelectedCard({ c, index, deep }: { c: CaseSummary; index: number; deep: boolean }) {
  const s = c.summary;
  const showDeep = deep && s !== null;
  return (
    <Card as="div" variant="horizontal" media={showDeep ? undefined : <CaseMedia c={c} index={index} fill />}>
      <CaseTitle c={c} level={4} linked={deep} />
      <Text tone="secondary" size="sm">
        {c.period} · {category(c)}
      </Text>
      {!s ? (
        <Text tone="secondary">{PROTECTED_LINE}</Text>
      ) : deep ? (
        <>
          <Text>{s.outcome}</Text>
          <CaseVisuals visuals={c.visuals} />
          <Metrics metrics={s.metrics} />
          {c.role && <Text tone="secondary">{c.role}</Text>}
          <Text tone="secondary">Key decision: {s.keyDecision}</Text>
        </>
      ) : (
        <>
          <Text>{s.outcome}</Text>
          <Text tone="secondary">{s.context}</Text>
          <Metrics metrics={s.metrics} />
          {s.award && (
            <Text tone="secondary" size="sm">
              {s.award}
            </Text>
          )}
        </>
      )}
    </Card>
  );
}

/**
 * Any other case (owner, 8.3b: weaker than Selected).
 * Highlights: a quiet line, title only, body size in secondary text.
 * Deep dive: a public case is a low container (card surface and radius); the whole row is the link, with an arrow;
 * hover turns the title and arrow to the link hover color. A protected (NDA) case has no page, so it gets no container
 * and no arrow (a box would look clickable): the same row on the band, with "On request" where the arrow goes.
 */
function CaseRow({ c, deep }: { c: CaseSummary; deep: boolean }) {
  if (!deep) {
    return (
      <Text tone="secondary" as="p">
        {c.title}
      </Text>
    );
  }
  const body = (
    <>
      <div className="flex-1 min-w-[0] flex flex-col breakpoint-desktop:flex-row breakpoint-desktop:items-baseline breakpoint-desktop:justify-between gap-space-stack-xs">
        <Heading level={4} size="item" className={c.isProtected ? undefined : "group-hover:text-color-interactive-hover"}>
          {c.title}
        </Heading>
        <Text tone="secondary" size="sm" className="breakpoint-desktop:text-right">
          {c.period} · {category(c)}
        </Text>
      </div>
      {c.isProtected ? (
        <Text tone="secondary" size="sm" className="flex-none">
          On request
        </Text>
      ) : (
        <span aria-hidden="true" className={`${TITLE_LINE} flex-none text-color-text-secondary group-hover:text-color-interactive-hover`}>
          →
        </span>
      )}
    </>
  );
  const box = "flex items-start gap-space-stack-md rounded-card-radius px-card-padding py-space-stack-md";
  if (c.isProtected) return <div className={box}>{body}</div>;
  return (
    <Link href={`/work/${c.slug}`} className={`group ${box} bg-card-background no-underline text-color-text-primary ${focusRing}`}>
      {body}
    </Link>
  );
}

/** Work section intro under the title: one line per reading mode (content/work.yaml). */
export function WorkIntroText({ intro }: { intro: WorkIntro }) {
  const { mode } = useReading();
  return <Text tone="secondary">{mode === "deep" ? intro.deepDive : intro.highlights}</Text>;
}

// Timeline (spec v3 §5; owner 8.3b: the year follows the reader, as on benshih.design).
// From breakpoint.desktop: each year is a group of [year column | rail | rows]. The year label is sticky inside its
// group, so it stays beside the rows while that year scrolls past and the next year's group pushes it out.
// The rail is one continuous line: each row draws its own piece edge to edge, and rows and groups have no gaps.
// Markers and the label sit on the first line of a row's title (`h-lh` is one line of the item title: the cells carry
// the title's font size and line height); in a Selected row that line is inside the card, below its padding.
// Below breakpoint.desktop (owner, 8.3b): no year column and no rail, just the year as a small heading above its rows.
const TITLE_LINE = "text-heading-size-item leading-heading-line-height-title";
const YEAR_COLUMN = "hidden breakpoint-desktop:block flex-none w-layout-timeline-year-width";
const RAIL_CELL = "relative hidden breakpoint-desktop:flex flex-none w-layout-timeline-rail-width justify-center";
const RAIL_LINE = "absolute inset-y-[0] w-(length:--border-width-default) bg-color-border-subtle";
const YEAR_LABEL =
  "m-[0] font-heading-font-family-section font-heading-font-weight-section text-font-size-timeline-year leading-heading-line-height-display text-color-text-secondary";
// Row kinds (owner, 8.3b): Selected cards; the other cases as quiet lines (Highlights) or linked containers (Deep dive).
type RowKind = "selected" | "quiet" | "linked";
const rowKind = (c: CaseSummary, deep: boolean): RowKind => (c.featuredOrder !== null ? "selected" : deep ? "linked" : "quiet");
// The first line of each kind: its font size and line height, so `h-lh` matches it.
const LINE: Record<RowKind, string> = { selected: TITLE_LINE, linked: TITLE_LINE, quiet: "text-text-size-md leading-text-line-height" };
// Space above a row's first line: the row's own padding, plus the card or container padding.
const LINE_OFFSET: Record<RowKind, string> = {
  selected: "pt-space-stack-lg [&>*]:mt-card-padding",
  linked: "pt-space-stack-xs [&>*]:mt-space-stack-md",
  quiet: "pt-space-stack-xs",
};
const ROW_CELL: Record<RowKind, string> = {
  selected: "flex-1 min-w-[0] py-space-stack-xs breakpoint-desktop:py-space-stack-lg",
  linked: "flex-1 min-w-[0] py-space-stack-xs",
  quiet: "flex-1 min-w-[0] py-space-stack-xs",
};
const MARKER: Record<Exclude<RowKind, "selected">, string> = {
  linked: "block size-size-marker rounded-radius-control bg-color-text-secondary",
  quiet: "block size-size-marker-sm rounded-radius-control bg-color-text-secondary",
};

/** Home Work section body: one timeline, newest first, grouped by year ("Now" for current work). */
export function WorkList({ cases }: { cases: CaseSummary[] }) {
  const { mode } = useReading();
  const deep = mode === "deep";
  if (cases.length === 0) return <Text tone="secondary">No cases yet.</Text>;
  let selectedIndex = 0;
  return (
    <div className="flex flex-col gap-layout-card-gap breakpoint-desktop:gap-[0]">
      {groupByYear(cases).map((group) => {
        const first = rowKind(group.cases[0], deep);
        return (
          <div key={group.label} className="flex">
            {/* Desktop: the sticky year beside the rail. Mobile: the same heading above the rows. Only one is ever
                displayed, so assistive technology meets the year once. */}
            <div className={YEAR_COLUMN}>
              <div className={`sticky top-layout-timeline-sticky-top flex justify-end ${LINE_OFFSET[first]} ${LINE[first]}`}>
                <div className="flex items-center h-lh">
                  <h3 className={YEAR_LABEL}>
                    {group.label}
                  </h3>
                </div>
              </div>
            </div>
            <div className="flex-1 min-w-[0] flex flex-col gap-space-stack-md breakpoint-desktop:gap-[0]">
              <h3 className={`breakpoint-desktop:hidden ${YEAR_LABEL}`}>{group.label}</h3>
              <ol className={`${plainList} flex flex-col`}>
                {group.cases.map((c) => {
                  const kind = rowKind(c, deep);
                  return (
                    <li key={c.slug} className="flex gap-space-stack-md">
                      <div className={`${RAIL_CELL} items-start ${LINE_OFFSET[kind]} ${LINE[kind]}`} aria-hidden="true">
                        <span className={RAIL_LINE} />
                        <span className="relative flex items-center h-lh">
                          {kind === "selected" ? (
                            <Shape name="pebble" color="color.shape.3" className="size-size-marker-lg" />
                          ) : (
                            <span className={MARKER[kind]} />
                          )}
                        </span>
                      </div>
                      <div className={ROW_CELL[kind]}>
                        {kind === "selected" ? <SelectedCard c={c} index={selectedIndex++} deep={deep} /> : <CaseRow c={c} deep={deep} />}
                      </div>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Case page "More work": 3 other cases, featured first. Titles link to public case pages. */
export function MoreWork({ cases, currentSlug }: { cases: CaseSummary[]; currentSlug: string }) {
  const shown = moreWork(cases, currentSlug);
  if (shown.length === 0) return <Text tone="secondary">More cases are on the way.</Text>;
  return (
    <ul className={`${cardGridSmall} ${plainList}`}>
      {shown.map((c, i) => (
        <Card as="li" key={c.slug} media={<CaseMedia c={c} index={i + 1} />}>
          <CaseTitle c={c} level={3} linked />
          <Text tone="secondary">{c.summary ? c.summary.outcome : PROTECTED_LINE}</Text>
        </Card>
      ))}
    </ul>
  );
}
