"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentPropsWithRef } from "react";
import { cx } from "../cx";

export type SiteHeaderLink = {
  /** Link target, e.g. "/#work". */
  href: string;
  /** Visible link text. */
  label: string;
};

export type SiteHeaderProps = Omit<ComponentPropsWithRef<"header">, "children"> & {
  /** Site name, shown first and linking to the home page. */
  name: string;
  /** Home page URL for the name. Default: "/". */
  homeHref?: string;
  /** Navigation links. Hidden below breakpoint.desktop (the mobile menu is not decided yet). */
  links?: SiteHeaderLink[];
  /**
   * Force the scrolled (floating pill) look, e.g. in stories. Default: undefined, which follows the
   * page scroll (pill after scrolling past SCROLL_THRESHOLD).
   */
  scrolled?: boolean;
};

/** Scroll distance in px after which the header turns into the floating pill (design/prototype-spec.md §2). */
const SCROLL_THRESHOLD = 40;

// Tailwind classes from tokens/component/site-header.json (docs/tokens.md → Tailwind).
const BAR =
  "flex items-center gap-site-header-gap min-h-site-header-min-height px-site-header-padding-x " +
  "border-solid border-(length:--site-header-border-width) rounded-site-header-radius " +
  "transition duration-(--site-header-transition-duration) ease-site-header-transition-easing";
const BAR_FLAT = "border-transparent bg-transparent";
const BAR_SCROLLED = "bg-site-header-background-scrolled border-site-header-border-color-scrolled shadow-site-header-shadow-scrolled";
const LINK =
  "inline-flex items-center min-h-site-header-min-height font-site-header-font-family font-site-header-font-weight text-site-header-font-size " +
  "text-site-header-link-text-default hover:text-site-header-link-text-hover no-underline transition-colors " +
  "duration-(--site-header-transition-duration) ease-site-header-transition-easing rounded-site-header-radius " +
  "outline-site-header-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--site-header-focus-ring-width) focus-visible:outline-offset-(--site-header-focus-ring-offset)";

/**
 * The site header: the name (link home) and the main navigation, sticky at the top of every page.
 * At the top of the page it has no background; after scrolling it floats as a pill with the surface
 * color, a strong (operable) border and a soft shadow, a little below the top edge.
 * Below `breakpoint.desktop` only the name shows (the mobile menu is not decided yet).
 *
 * **Use when** rendering the one header of the site, in the root layout.
 *
 * **Don't use when** you need a section title (use `Heading`) or in-page navigation such as a back link.
 *
 * @import import { SiteHeader } from "@/components/SiteHeader";
 */
export function SiteHeader({ name, homeHref = "/", links = [], scrolled, className, ...rest }: SiteHeaderProps) {
  const [pastThreshold, setPastThreshold] = useState(false);

  useEffect(() => {
    if (scrolled !== undefined) return;
    const update = () => setPastThreshold(window.scrollY > SCROLL_THRESHOLD);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [scrolled]);

  const isPill = scrolled ?? pastThreshold;

  return (
    <header className={cx("sticky top-[0] z-10 pt-site-header-offset", className)} data-scrolled={isPill || undefined} {...rest}>
      <nav aria-label="Main" className={cx(BAR, isPill ? BAR_SCROLLED : BAR_FLAT)}>
        <Link href={homeHref} className={LINK}>
          {name}
        </Link>
        {links.length > 0 ? (
          <ul className="hidden breakpoint-desktop:flex items-center gap-site-header-gap ml-auto list-none m-[0] p-[0]">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={LINK}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </nav>
    </header>
  );
}
