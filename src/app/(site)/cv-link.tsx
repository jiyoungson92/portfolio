import { textLink } from "./layout-classes";

/**
 * "CV (PDF)": the CV file in public/cv/, opened in a new tab (owner, 8.5). Hidden until the About editor's CV link
 * is set. The new tab is announced to screen readers; sighted readers see "(PDF)".
 */
export function CvLink({ href, className = "" }: { href: string | null; className?: string }) {
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener" className={`${className} ${textLink}`.trim()}>
      CV (PDF)<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
