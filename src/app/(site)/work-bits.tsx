"use client";

import Link from "next/link";
import { Card } from "@/components/Card";
import { Heading, type HeadingLevel } from "@/components/Heading";
import { Pattern } from "@/components/Pattern";
import { DEPTHS, useReading, type ReadingDepth } from "@/components/ReadingController";
import { Shape, SHAPE_COLORS } from "@/components/Shape";
import { Text } from "@/components/Text";
import { casesForBreadth, groupByYear, moreWork, type CaseSummary } from "@/lib/work";
import { ContentImageView } from "./content-image";
import { cardGridLarge, cardGridSmall, plainList, textLink } from "./layout-classes";

// Work lists that follow the reading controller (design/prototype-spec.md §4–5).
// Horizontal axis: which cases (Selected cards, Recent / All timeline). Vertical axis: how many lines each shows.

const atLeast = (depth: ReadingDepth, min: ReadingDepth) => DEPTHS.indexOf(depth) >= DEPTHS.indexOf(min);

/** Case title: a link for public cases (keeps the heading font), plain text for protected ones. */
function CaseTitle({ c, level }: { c: CaseSummary; level: HeadingLevel }) {
  return (
    <Heading level={level} size="item">
      {c.isProtected ? c.title : (
        <Link href={`/work/${c.slug}`} className={textLink}>
          {c.title}
        </Link>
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

function ProtectedNote() {
  return (
    <Text tone="secondary" size="sm">
      Protected (NDA)
    </Text>
  );
}

/** Selected: large cards in featured order. Standard adds role, Deep adds the first key decision. */
function SelectedCards({ cases, depth }: { cases: CaseSummary[]; depth: ReadingDepth }) {
  return (
    <ul className={`${cardGridLarge} ${plainList}`}>
      {cases.map((c, i) => (
        <Card as="li" key={c.slug} media={<CaseMedia c={c} index={i} />}>
          <CaseTitle c={c} level={3} />
          {c.isProtected ? <ProtectedNote /> : <Text>{c.outcome}</Text>}
          {atLeast(depth, "standard") && <Text tone="secondary">{c.role}</Text>}
          {atLeast(depth, "deep") && c.firstDecision && <Text tone="secondary">Key decision: {c.firstDecision}</Text>}
        </Card>
      ))}
    </ul>
  );
}

/** Recent / All: grouped by year, newest first. Standard adds the outcome, Deep adds role and key decision. */
function Timeline({ cases, depth }: { cases: CaseSummary[]; depth: ReadingDepth }) {
  let n = 0;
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
                <Shape name="pebble" size={16} color={SHAPE_COLORS[n++ % SHAPE_COLORS.length]} />
                <div className="flex flex-col gap-space-stack-md">
                  <CaseTitle c={c} level={4} />
                  {c.isProtected && <ProtectedNote />}
                  {atLeast(depth, "standard") && c.outcome && <Text>{c.outcome}</Text>}
                  {atLeast(depth, "deep") && <Text tone="secondary">{c.role}</Text>}
                  {atLeast(depth, "deep") && c.firstDecision && <Text tone="secondary">Key decision: {c.firstDecision}</Text>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Home Work section body. */
export function WorkList({ cases }: { cases: CaseSummary[] }) {
  const { reading } = useReading();
  const shown = casesForBreadth(cases, reading.breadth);
  if (shown.length === 0) return <Text tone="secondary">No cases yet.</Text>;
  return reading.breadth === "selected" ? <SelectedCards cases={shown} depth={reading.depth} /> : <Timeline cases={shown} depth={reading.depth} />;
}

/** Case page "More work": count follows the controller's horizontal axis (3 / 6 / all). */
export function MoreWork({ cases, currentSlug }: { cases: CaseSummary[]; currentSlug: string }) {
  const { reading } = useReading();
  const shown = moreWork(cases, currentSlug, reading.breadth);
  if (shown.length === 0) return <Text tone="secondary">More cases are on the way.</Text>;
  return (
    <ul className={`${cardGridSmall} ${plainList}`}>
      {shown.map((c, i) => (
        <Card as="li" key={c.slug} media={<CaseMedia c={c} index={i + 1} />}>
          <CaseTitle c={c} level={3} />
          {c.isProtected ? <ProtectedNote /> : <Text tone="secondary">{c.outcome}</Text>}
        </Card>
      ))}
    </ul>
  );
}
