// Page layout classes from the layout tokens (docs/layout.md). Shared by the shell and pages.

/** Content column: centered, at most layout.content.max-width, with the page side padding. */
export const container =
  "mx-auto w-full max-w-layout-content-max-width px-layout-page-padding-x-mobile breakpoint-desktop:px-layout-page-padding-x-desktop";

/** Vertical rhythm between page sections. The bottom padding keeps the last content clear of the mobile header pill. */
export const sections = "flex flex-col gap-layout-section-gap pb-page-safe-bottom";

/** A section divided from the one above by a faint structural line (border.subtle). */
export const dividedSection = "border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle pt-layout-section-gap";

/** Card grids: as many columns as fit at the card's min width; no breakpoint. */
export const cardGridLarge = "grid grid-cols-fill-layout-card-min-width-lg gap-layout-card-gap";
export const cardGridSmall = "grid grid-cols-fill-layout-card-min-width-sm gap-layout-card-gap";

/** Empty slot placeholder: shows where content goes in this skeleton. */
export const slot = "min-h-size-control-min-height-md p-space-container-padding rounded-radius-container bg-color-background-subtle text-color-text-secondary";

/** Text link (interactive color, underline, focus ring). Adds no font settings, so a link inside a heading keeps the heading font. */
/** Visible focus ring for links and other focusable page elements (docs/accessibility.md). */
export const focusRing =
  "outline-color-focus-ring focus-visible:outline-solid focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-(--focus-ring-offset)";

export const textLink = `text-color-interactive-default hover:text-color-interactive-hover underline ${focusRing}`;

/** Plain list reset for lists of cards or rows. */
export const plainList = "list-none m-[0] p-[0]";

/**
 * Two-column section (spec v3 §8, About): heading left (layout.split.span.heading), content right
 * (layout.split.span.content) from breakpoint.desktop; stacked below it. Use with splitHeading / splitContent.
 */
export const split = "grid grid-cols-layout-grid-columns gap-layout-card-gap";
/** Left column: sticky inside its section from breakpoint.desktop only. */
export const splitHeading =
  "col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-split-span-heading) flex flex-col gap-layout-card-gap self-start breakpoint-desktop:sticky breakpoint-desktop:top-layout-split-sticky-top";
/** Left column without sticking (case pages, owner 8.4a). */
export const splitHeadingStatic =
  "col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-split-span-heading) flex flex-col gap-layout-card-gap self-start";
/** Right column's span alone, for content that sets its own gaps. */
export const splitContentSpan = "col-span-(--layout-grid-columns) breakpoint-desktop:col-span-(--layout-split-span-content)";
export const splitContent = `${splitContentSpan} flex flex-col gap-space-stack-md`;

/**
 * The timeline look, shared by the home Work timeline and the case page's section nav (owner, 8.4b): a label in the
 * heading font at the timeline year size, a faint one-pixel rail line, and a small muted dot as the plain marker.
 */
export const timelineLabel =
  "m-[0] font-heading-font-family-section font-heading-font-weight-section text-font-size-timeline-year leading-heading-line-height-display";
export const timelineRailLine = "absolute inset-y-[0] w-(length:--border-width-default) bg-color-border-subtle";
export const timelineDot = "block size-size-marker rounded-radius-control bg-color-text-secondary";
