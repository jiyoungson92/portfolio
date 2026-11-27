// Reading state shared by the ReadingController and the pages (design/prototype-spec.md §4).
// Horizontal axis: how much work to show. Vertical axis: how deep each case goes.

export type ReadingBreadth = "selected" | "recent" | "all";
export type ReadingDepth = "brief" | "standard" | "deep";
export type ReadingState = { breadth: ReadingBreadth; depth: ReadingDepth };

export const BREADTHS: ReadingBreadth[] = ["selected", "recent", "all"];
export const DEPTHS: ReadingDepth[] = ["brief", "standard", "deep"];

export const BREADTH_LABEL: Record<ReadingBreadth, string> = { selected: "Selected", recent: "Recent", all: "All" };
export const DEPTH_LABEL: Record<ReadingDepth, string> = { brief: "Brief", standard: "Standard", deep: "Deep" };

export type ReadingPreset = ReadingState & {
  id: string;
  /** Button label and collapsed-pill text, e.g. "5 min". */
  label: string;
  /** One line under the label. */
  description: string;
};

/** The four time presets, in display order (2 × 2). */
export const PRESETS: ReadingPreset[] = [
  { id: "1min", label: "1 min", breadth: "selected", depth: "brief", description: "3 highlights, brief" },
  { id: "5min", label: "5 min", breadth: "selected", depth: "standard", description: "3 highlights, with decisions" },
  { id: "15min", label: "15 min", breadth: "recent", depth: "deep", description: "6 recent, full stories" },
  { id: "everything", label: "Everything", breadth: "all", depth: "deep", description: "All 9, full stories" },
];

/** Starting state: the 5 min preset. */
export const DEFAULT_READING: ReadingState = { breadth: "selected", depth: "standard" };

export const presetOf = (state: ReadingState) => PRESETS.find((p) => p.breadth === state.breadth && p.depth === state.depth);

/** Collapsed-pill text: "5 min read", "Everything", or "Custom: Recent, deep". */
export function readingSummary(state: ReadingState): string {
  const preset = presetOf(state);
  if (preset) return preset.id === "everything" ? preset.label : `${preset.label} read`;
  return `Custom: ${BREADTH_LABEL[state.breadth]}, ${DEPTH_LABEL[state.depth].toLowerCase()}`;
}
