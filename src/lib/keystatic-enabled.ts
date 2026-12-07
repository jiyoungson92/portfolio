/**
 * The content editor (/keystatic and /api/keystatic) runs only in development (`npm run dev`).
 * A production build (`next build`, `next start`, Vercel) gets 404 for both (docs/content.md → Editing).
 * One flag, read by src/proxy.ts, the API route and the editor layout.
 */
export function isKeystaticEnabled(env: string | undefined = process.env.NODE_ENV): boolean {
  return env === "development";
}
