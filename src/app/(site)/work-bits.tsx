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
// The section's look (sand background, rail, year labels) comes in Step 8.3b.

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

/** Card media: the cover image, or a one-motif pattern until there is one. */
function CaseMedia({ c, index }: { c: CaseSummary; index: number }) {
  if (c.cover?.src) return <ContentImageView image={c.cover} />;
  return (
    <div className="aspect-video">
      <Pattern motif={index % 2 === 0 ? "ribbon" : "pebble"} foreground={SHAPE_COLORS[index % SHAPE_COLORS.length]} seed={index + 1} />
    </div>
  );
}

/** Up to 4 numbers: a 2 × 2 grid. */
export function Metrics({ metrics }: { metrics: { value: string; label: string }[] }) {
  if (metrics.length === 0) return null;
  return (
    <ul className={`${plainList} grid grid-cols-2 gap-space-stack-md`}>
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

/** A Selected case: a large card. */
function SelectedCard({ c, index, deep }: { c: CaseSummary; index: number; deep: boolean }) {
  const s = c.summary;
  return (
    <Card as="div" media={<CaseMedia c={c} index={index} />}>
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

/** Any other case: a thin row (title + period · category). */
function CaseRow({ c, deep }: { c: CaseSummary; deep: boolean }) {
  return (
    <div className="flex flex-col">
      <CaseTitle c={c} level={4} linked={deep} />
      <Text tone="secondary" size="sm">
        {c.period} · {category(c)}
      </Text>
    </div>
  );
}

/** Home Work section body: one timeline, newest first, grouped by year ("Now" for current work). */
export function WorkList({ cases }: { cases: CaseSummary[] }) {
  const { mode } = useReading();
  const deep = mode === "deep";
  if (cases.length === 0) return <Text tone="secondary">No cases yet.</Text>;
  let selectedIndex = 0;
  let row = 0;
  return (
    <div className="flex flex-col gap-layout-card-gap">
      {groupByYear(cases).map((group) => (
        <section key={group.label} aria-label={group.label} className="grid grid-cols-layout-grid-columns gap-layout-card-gap">
          <Heading level={3} size="section" className="col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-media)">
            {group.label}
          </Heading>
          <ul
            className={`${plainList} col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-hero-span-text) flex flex-col gap-layout-card-gap border-l-solid border-l-(length:--border-width-default) border-l-color-border-subtle pl-space-container-padding`}
          >
            {group.cases.map((c) => (
              <li key={c.slug} className="flex items-start gap-space-stack-md">
                {/* Selected: a lemon pebble (spec §5). The other markers keep the 8.2 stand-in until Step 8.3b. */}
                <Shape name="pebble" size={16} color={c.featuredOrder !== null ? "color.shape.3" : SHAPE_COLORS[row++ % SHAPE_COLORS.length]} />
                <div className="flex-1 min-w-[0]">
                  {c.featuredOrder !== null ? <SelectedCard c={c} index={selectedIndex++} deep={deep} /> : <CaseRow c={c} deep={deep} />}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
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
