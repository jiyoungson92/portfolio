// Auto-generated, do not edit. Source: tokens/*.json (layout) · Build: npm run tokens (scripts/build-tokens.mjs).
// next/image `sizes` per place an image can sit: wide = full content width, content = the 8-column side of a
// split section, *Half = one of two side by side. Below breakpoint.desktop everything is full width.
export const MEDIA_SIZES = {
  "wide": "(min-width: 1320px) 1240px, (min-width: 768px) calc(100vw - 80px), calc(100vw - 32px)",
  "content": "(min-width: 1320px) 819px, (min-width: 768px) calc((100vw - 80px - 264px) * 0.6667 + 168px), calc(100vw - 32px)",
  "contentHalf": "(min-width: 1320px) 398px, (min-width: 768px) calc((calc((100vw - 80px - 264px) * 0.6667 + 168px) - 24px) / 2), calc(100vw - 32px)",
  "wideHalf": "(min-width: 1320px) 608px, (min-width: 768px) calc((100vw - 80px - 24px) / 2), calc(100vw - 32px)"
} as const;

export type MediaSizes = keyof typeof MEDIA_SIZES;
