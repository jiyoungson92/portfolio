// Reading mode shared by the ReadingController and the pages (design/prototype-spec.md §4).
// Highlights: the case summaries on the home cards. Deep dive: short cards that link to the full case pages.

export type ReadingMode = "highlights" | "deep";

/** The two options, in display order: Deep dive first (owner, after 8.5). */
export const READING_MODES: ReadingMode[] = ["deep", "highlights"];

/** Visible labels. Highlights shows as "TL;DR" (owner, after 8.5); the mode keeps its name in code. */
export const READING_MODE_LABEL: Record<ReadingMode, string> = { highlights: "TL;DR", deep: "Deep dive" };

/**
 * Accessible names: the visible label first (WCAG 2.5.3), then what it means, because "TL;DR" can be read out
 * letter by letter with its punctuation.
 */
export const READING_MODE_NAME: Record<ReadingMode, string> = { highlights: "TL;DR, short version", deep: "Deep dive" };

/** Starting mode: Deep dive (owner, after 8.5; was Highlights in spec v3). */
export const DEFAULT_READING_MODE: ReadingMode = "deep";
