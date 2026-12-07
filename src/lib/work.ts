// Which cases show where (design/prototype-spec.md §4–5). Pure functions with no imports, so the
// tests in scripts/checks/tests/work.test.mjs can load this file directly with Node.

export type Breadth = "selected" | "recent" | "all";

/** One case as the lists need it (home Work section, "More work"). Plain data, safe to send to the client. */
export type CaseSummary = {
  slug: string;
  title: string;
  role: string;
  disciplines: string[];
  timelineYear: number;
  /** Ongoing: grouped under "Now" instead of its year. */
  current: boolean;
  /** Position in Selected work (1 = first), or null when not featured. */
  featuredOrder: number | null;
  /** NDA case: listed without a link; its content lives in the private repository. */
  isProtected: boolean;
  /** Public cases only (null for protected). */
  outcome: string | null;
  firstDecision: string | null;
  cover: { src: string | null; alt: string } | null;
};

/** How many items each breadth shows when a fixed number is needed ("More work"). */
export const RECENT_COUNT = 6;
const SELECTED_COUNT = 3;

const byTitle = (a: CaseSummary, b: CaseSummary) => a.title.localeCompare(b.title);

/** Featured cases in featured order (pride, not recency). */
export function selectedCases(cases: CaseSummary[]): CaseSummary[] {
  return cases
    .filter((c) => c.featuredOrder !== null)
    .toSorted((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0) || byTitle(a, b));
}

/** Newest first: current cases, then by timeline year (descending); ties by featured order, then title. */
export function timelineCases(cases: CaseSummary[]): CaseSummary[] {
  const featured = (c: CaseSummary) => c.featuredOrder ?? Number.POSITIVE_INFINITY;
  return cases.toSorted(
    (a, b) =>
      Number(b.current) - Number(a.current) ||
      b.timelineYear - a.timelineYear ||
      featured(a) - featured(b) ||
      byTitle(a, b),
  );
}

/** The cases a breadth shows on the home page: Selected = featured, Recent = newest 6, All = everything. */
export function casesForBreadth(cases: CaseSummary[], breadth: Breadth): CaseSummary[] {
  if (breadth === "selected") return selectedCases(cases);
  const timeline = timelineCases(cases);
  return breadth === "recent" ? timeline.slice(0, RECENT_COUNT) : timeline;
}

export type YearGroup = { label: string; cases: CaseSummary[] };

/** Timeline groups in display order: "Now" first, then years, newest first. */
export function groupByYear(cases: CaseSummary[]): YearGroup[] {
  const groups: YearGroup[] = [];
  for (const c of timelineCases(cases)) {
    const label = c.current ? "Now" : String(c.timelineYear);
    const last = groups.at(-1);
    if (last?.label === label) last.cases.push(c);
    else groups.push({ label, cases: [c] });
  }
  return groups;
}

/** "More work" on a case page: other cases, as many as the breadth allows (3 / 6 / all). */
export function moreWork(cases: CaseSummary[], currentSlug: string, breadth: Breadth): CaseSummary[] {
  const others = cases.filter((c) => c.slug !== currentSlug);
  if (breadth === "all") return timelineCases(others);
  if (breadth === "recent") return timelineCases(others).slice(0, RECENT_COUNT);
  // Selected: featured first, topped up from the timeline so the count stays at 3 when possible.
  const featured = selectedCases(others);
  const rest = timelineCases(others).filter((c) => !featured.includes(c));
  return [...featured, ...rest].slice(0, SELECTED_COUNT);
}
