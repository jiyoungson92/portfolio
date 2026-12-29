import { Button } from "@/components/Button";

/**
 * "Download CV ↗": the CV PDF in public/cv/, opened in a new tab, as a small secondary Button in link mode. Only under
 * About → Experience (owner, after 8.5). Hidden until the About editor's CV link is set. The arrow is decorative;
 * screen readers hear "opens in a new tab".
 */
export function CvLink({ href, className }: { href: string | null; className?: string }) {
  if (!href) return null;
  return (
    <Button href={href} target="_blank" rel="noopener" variant="secondary" size="sm" className={className}>
      Download CV&nbsp;<span aria-hidden="true">↗</span>
      <span className="sr-only"> (opens in a new tab)</span>
    </Button>
  );
}
