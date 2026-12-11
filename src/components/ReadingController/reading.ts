// Reading mode shared by the ReadingController and the pages (design/prototype-spec.md §4).
// Highlights: the case summaries on the home cards. Deep dive: short cards that link to the full case pages.

export type ReadingMode = "highlights" | "deep";

/** The two options, in display order. */
export const READING_MODES: ReadingMode[] = ["highlights", "deep"];

export const READING_MODE_LABEL: Record<ReadingMode, string> = { highlights: "Highlights", deep: "Deep dive" };

/** Starting mode: Highlights (spec v3). */
export const DEFAULT_READING_MODE: ReadingMode = "highlights";
