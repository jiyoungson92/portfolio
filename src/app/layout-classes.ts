// Page layout classes from the layout tokens (docs/layout.md). Shared by the shell and pages.

/** Content column: centered, at most layout.content.max-width, with the page side padding. */
export const container =
  "mx-auto w-full max-w-layout-content-max-width px-layout-page-padding-x-mobile breakpoint-desktop:px-layout-page-padding-x-desktop";

/** Vertical rhythm between page sections. */
export const sections = "flex flex-col gap-layout-section-gap pb-layout-page-padding-bottom";

/** A section divided from the one above by a faint structural line (border.subtle). */
export const dividedSection = "border-t-solid border-t-(length:--border-width-default) border-t-color-border-subtle pt-layout-section-gap";

/** Card grids: as many columns as fit at the card's min width; no breakpoint. */
export const cardGridLarge = "grid grid-cols-fill-layout-card-min-width-lg gap-layout-card-gap";
export const cardGridSmall = "grid grid-cols-fill-layout-card-min-width-sm gap-layout-card-gap";

/** Empty slot placeholder: shows where content goes in this skeleton. */
export const slot = "min-h-size-control-min-height-md p-space-container-padding rounded-radius-container bg-color-background-subtle text-color-text-secondary";
