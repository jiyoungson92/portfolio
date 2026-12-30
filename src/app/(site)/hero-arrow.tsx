import { cx } from "@/components/cx";

// The hero's hand-drawn arrow to Work (owner, after 8.5): large, in vermilion (color.shape.2, 3.55:1 on paper, above
// the 3:1 non-text minimum for a control's only content). Drawn with currentColor; the link that holds it carries the label.
// The same hand draws the arrow up at the top of the Work timeline rail (owner, work polish).

/** A wobbly hand-drawn arrow pointing down, sized by size.icon.lg. Decorative: hidden from assistive technology. */
export function HandDrawnArrowDown({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx("block flex-none size-size-icon-lg", className)}
    >
      <path d="M19.6 4.5c.7 4.1-.3 8.4.2 12.6.4 4.6.3 9.3.6 14.4" />
      <path d="M10.8 23.2c3.1 2.4 6.4 5.4 9.5 9.1 2.4-3.6 5.4-6.9 9-10" />
    </svg>
  );
}

/**
 * The same arrow pointing up, its shaft reaching the bottom edge so a line below it (the Work timeline rail) continues
 * it; sized by size.icon.lg. Decorative: hidden from assistive technology.
 */
export function HandDrawnArrowUp({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 4 40 36"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx("block flex-none w-size-icon-lg h-auto", className)}
    >
      <path d="M20.4 40c-.2-1.6-.3-3-.4-4.5-.6-4.1.4-8.4-.1-12.6-.4-4.6-.3-9.3-.6-14.4" />
      <path d="M10.8 16.8c3.1-2.4 6.4-5.4 9.5-9.1 2.4 3.6 5.4 6.9 9 10" />
    </svg>
  );
}
