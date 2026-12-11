"use client";

import Link from "next/link";
import { Card } from "@/components/Card";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { useReading } from "@/components/ReadingController";
import { Shape, SHAPE_COLORS } from "@/components/Shape";
import { Text } from "@/components/Text";
import { groupByYear, moreWork, type CaseSummary } from "@/lib/work";
import { ContentImageView } from "./content-image";
import { cardGridSmall, plainList, textLink } from "./layout-classes";

// Work lists that follow the reading switch (design/prototype-spec.md §4–5).
// One timeline with every case; Selected cases are large cards inside it, the others thin rows.
// Highlights: Selected cards show the case summary, no links. Deep dive: short cards whose titles link to the case pages.
// Look (Step 8.3b): a sand band (page.tsx), one continuous rail, year labels beside it, a lemon pebble for
// Selected cases and a small muted dot for the others.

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

/** A Selected case: a large horizontal card (media left, body right; stacked on mobile). */
function SelectedCard({ c, index, deep }: { c: CaseSummary; index: number; deep: boolean }) {
  const s = c.summary;
  return (
    <Card as="div" variant="horizontal" media={<CaseMedia c={c} index={index} fill />}>
      <CaseTitle c={c} level={4} linked={deep} />
      <Text tone="secondary" size="sm">
        {c.period} · {category(c)}
      </Text>
      {!s ? (
        <Text tone="secondary">{PROTECTED_LINE}</Text>
      ) : deep ? (
        <>
          <Text>{s.outcome}</Text>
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

/** Any other case: a compact row, title left, period · category right (stacked below breakpoint.desktop). */
function CaseRow({ c, deep }: { c: CaseSummary; deep: boolean }) {
  return (
    <div className="flex flex-col breakpoint-desktop:flex-row breakpoint-desktop:items-baseline breakpoint-desktop:justify-between gap-space-stack-xs">
      <CaseTitle c={c} level={4} linked={deep} />
      <Text tone="secondary" size="sm" className="breakpoint-desktop:text-right">
        {c.period} · {category(c)}
      </Text>
    </div>
  );
}

// Timeline row cells (spec v3 §5). Cells start at the title's first line: `h-lh` is one line of the item title
// (the cell carries the title's font size and line height), so year labels and dots center on that line.
// A Selected row centers its pebble and year on the card instead.
const TITLE_LINE = "text-heading-size-item leading-heading-line-height-title";
const YEAR_CELL = `flex-none w-layout-timeline-year-width flex justify-end ${TITLE_LINE}`;
const RAIL_CELL = `relative flex-none w-layout-timeline-rail-width flex justify-center ${TITLE_LINE}`;
// One continuous rail: each row draws its own piece edge to edge, and rows have no gap between them.
const RAIL_LINE = "absolute inset-y-[0] w-(length:--border-width-default) bg-color-border-subtle";
const YEAR_LABEL =
  "m-[0] font-heading-font-family-section font-heading-font-weight-section text-font-size-timeline-year leading-heading-line-height-display text-color-text-secondary";

/** Home Work section body: one timeline, newest first, grouped by year ("Now" for current work). */
export function WorkList({ cases }: { cases: CaseSummary[] }) {
  const { mode } = useReading();
  const deep = mode === "deep";
  if (cases.length === 0) return <Text tone="secondary">No cases yet.</Text>;
  let selectedIndex = 0;
  return (
    <ol className={`${plainList} flex flex-col`}>
      {groupByYear(cases).flatMap((group) =>
        group.cases.map((c, i) => {
          const selected = c.featuredOrder !== null;
          const align = selected ? "items-center" : "items-start";
          return (
            <li key={c.slug} className="flex gap-space-stack-md">
              <div className={`${YEAR_CELL} ${align}`}>
                {i === 0 ? (
                  <div className="flex items-center h-lh">
                    <h3 className={YEAR_LABEL}>{group.label}</h3>
                  </div>
                ) : null}
              </div>
              <div className={`${RAIL_CELL} ${align}`} aria-hidden="true">
                <span className={RAIL_LINE} />
                <span className="relative flex items-center h-lh">
                  {selected ? (
                    <Shape name="pebble" color="color.shape.3" className="size-size-marker-lg" />
                  ) : (
                    <span className="block size-size-marker rounded-radius-control bg-color-text-secondary" />
                  )}
                </span>
              </div>
              <div
                className={
                  selected
                    ? "flex-1 min-w-[0] py-space-stack-lg"
                    : "flex-1 min-w-[0] py-space-stack-md border-b-solid border-b-(length:--border-width-default) border-b-color-border-subtle"
                }
              >
                {selected ? <SelectedCard c={c} index={selectedIndex++} deep={deep} /> : <CaseRow c={c} deep={deep} />}
              </div>
            </li>
          );
        }),
      )}
    </ol>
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
