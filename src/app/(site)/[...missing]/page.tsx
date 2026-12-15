import { notFound } from "next/navigation";

// Unmatched URLs land here so the 404 renders inside the site layout (header pill, reading mode) instead of the
// root layout alone. More specific routes (/keystatic, /api, /work/[slug]) still win (docs/decisions.md → 404 page).
// It only ever throws notFound(), so there is nothing for instant-navigation validation to render: opt out
// (node_modules/next/dist/docs → instant).
export const instant = false;

export default function Missing() {
  notFound();
}
