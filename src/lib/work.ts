// Which cases show where (design/prototype-spec.md §4–5). Pure functions with no imports, so the
// tests in scripts/checks/tests/work.test.mjs can load this file directly with Node.

/** The summary group of a public case: the Highlights card, and the top of the case page. */
export type CaseSummaryGroup = {
  outcome: string;
  context: string;
  /**
   * Up to 4. `description` is shown on the case page only. `estimated`: the label gets a * and a "* Estimated" note
   * follows the numbers (owner, work polish).
   */
  metrics: { value: string; label: string; description: string; estimated: boolean }[];
  award: string | null;
  /** One sentence on the solution as a whole, before the features on the Highlights card (owner, work polish). */
  solution: string | null;
  /** Up to 3 one-line summaries of the case's features, for the Highlights card (owner, work polish). */
  features: string[];
};

/**
 * An image from content/ with its alt text. `src` is null until the file exists (a placeholder shows the alt).
 * `width`/`height` are the file's own pixel size, read at build time (next/image needs them); null without a file.
 */
export type ContentImage = { src: string | null; alt: string; width: number | null; height: number | null };

/** A visual: a video (with the image as its poster), an image, or neither yet (a placeholder). */
export type CaseVisual = { video: string | null; image: ContentImage };

/** One case as the lists need it (home Work timeline, "More work"). Plain data, safe to send to the client. */
export type CaseSummary = {
  slug: string;
  title: string;
  /** Display text, e.g. "2023 to 2025". */
  period: string;
  /** Shown as the category, e.g. "Research, concept, UX/UI". */
  disciplines: string[];
  timelineYear: number;
  /** Ongoing: grouped under "Now" instead of its year. */
  current: boolean;
  /** Position in Selected work (1 = first), or null when not featured. */
  featuredOrder: number | null;
  /** NDA case: its page is a public summary only; its content lives in the private repository (Step 9: password). */
  isProtected: boolean;
  /** Public cases only (null for protected). */
  role: string | null;
  /** Public cases only (null for protected). Shown on the Highlights card. */
  client: string | null;
  summary: CaseSummaryGroup | null;
  /** The Highlights visual: the body image or video block marked "Show in Highlights" (one at most; public cases only). */
  visuals: CaseVisual[];
  cover: ContentImage | null;
};

/** How many cases "More work" shows on a case page. */
export const MORE_WORK_COUNT = 3;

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

export type YearGroup = { label: string; cases: CaseSummary[] };

/** Timeline groups in display order: "Now" first, then years, newest first. Every case is in the timeline. */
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

/** "More work" on a case page: other cases, featured first, topped up from the timeline to MORE_WORK_COUNT. */
export function moreWork(cases: CaseSummary[], currentSlug: string): CaseSummary[] {
  const others = cases.filter((c) => c.slug !== currentSlug);
  const featured = selectedCases(others);
  const rest = timelineCases(others).filter((c) => !featured.includes(c));
  return [...featured, ...rest].slice(0, MORE_WORK_COUNT);
}
