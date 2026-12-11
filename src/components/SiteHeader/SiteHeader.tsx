"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "../cx";
import { Dialog } from "../Dialog";

export type SiteHeaderLink = {
  /** Link target, e.g. "/#work" or "/about". */
  href: string;
  /** Visible link text. */
  label: string;
};

export type SiteHeaderProps = Omit<ComponentPropsWithRef<"header">, "children"> & {
  /** Full name: the large name at the top left, linking to the home page. */
  name: string;
  /** Short name shown inside the pill once the large name has folded away (from breakpoint.desktop). */
  shortName: string;
  /** Home page URL for the names. Default: "/". */
  homeHref?: string;
  /** Navigation links. From breakpoint.desktop they are in the pill; below it they open from the "Menu" button. */
  links?: SiteHeaderLink[];
  /**
   * Path of the current page, compared with each link's path to mark it with the sand pill and
   * `aria-current="page"`. Links with a `#` fragment are never current. Default: the router's pathname.
   */
  currentPath?: string;
  /**
   * Force the scrolled look (large name folded into the pill), e.g. in stories. Default: undefined,
   * which follows the page scroll (folded after scrolling past SCROLL_THRESHOLD).
   */
  scrolled?: boolean;
  /** The reading switch (`ReadingController`), shown after the links, behind a divider. */
  children?: ReactNode;
};

/** Scroll distance in px after which the large name folds into the pill (design/prototype-spec.md §2). */
const SCROLL_THRESHOLD = 40;

// Tailwind classes from tokens/component/site-header.json (docs/tokens.md → Tailwind).
const FOCUS =
  "outline-site-header-focus-ring-color focus-visible:outline-solid focus-visible:outline-(length:--site-header-focus-ring-width) focus-visible:outline-offset-(--site-header-focus-ring-offset)";
const PILL = cx(
  "pointer-events-auto flex items-center p-site-header-padding rounded-site-header-radius",
  "bg-site-header-background backdrop-blur-site-header-backdrop-blur border-solid border-(length:--site-header-border-width) border-site-header-border-color",
);
const ITEM = cx(
  FOCUS,
  "inline-flex items-center whitespace-nowrap cursor-pointer no-underline",
  "min-h-site-header-item-min-height-touch breakpoint-desktop:min-h-site-header-item-min-height-compact px-site-header-item-padding-x rounded-site-header-radius",
  "font-site-header-font-family text-site-header-font-size font-site-header-font-weight text-site-header-item-text-default hover:text-site-header-item-text-hover",
  "transition-colors duration-(--site-header-transition-duration) ease-site-header-transition-easing",
);
const DIVIDER =
  "self-stretch mx-site-header-divider-gap border-l-solid border-l-(length:--site-header-divider-border-width) border-l-site-header-divider-color";
// The names: display font, ultramarine. On hover and keyboard focus a lemon highlighter fills the lower 40% from
// the left; under reduced motion it fades in instead of sliding.
const NAME = cx(
  FOCUS,
  "relative isolate inline-flex items-center no-underline rounded-site-header-radius",
  "font-site-header-name-font-family font-site-header-name-font-weight text-site-header-name-color",
  "after:absolute after:-z-10 after:left-[0] after:bottom-[0] after:h-2/5 after:w-[0] after:bg-site-header-name-highlight",
  "after:transition-all after:duration-(--site-header-highlight-transition-duration) after:ease-site-header-highlight-transition-easing",
  "hover:after:w-full focus-visible:after:w-full",
  "motion-reduce:after:w-full motion-reduce:after:opacity-[0] motion-reduce:hover:after:opacity-[100%] motion-reduce:focus-visible:after:opacity-[100%]",
);
const FOLD = "transition-all duration-(--site-header-fold-duration) ease-site-header-fold-easing";
const SHEET_LINK = cx(
  FOCUS,
  "inline-flex items-center min-h-site-header-item-min-height-touch no-underline rounded-site-header-radius",
  "font-site-header-sheet-link-font-family font-site-header-sheet-link-font-weight text-site-header-sheet-link-font-size text-site-header-item-text-default hover:text-site-header-item-text-hover",
  "transition-colors duration-(--site-header-transition-duration) ease-site-header-transition-easing",
);

/** A link is current when it has no fragment and its path is the current path. */
const isCurrent = (href: string, path: string) => !href.includes("#") && href === path;

/**
 * The site header (spec v3): the large name at the top left, and one translucent pill with the
 * navigation links and the reading switch.
 * From `breakpoint.desktop` the pill floats at the top center and stays there while the page scrolls.
 * After scrolling past 40px the large name shrinks and fades away and the short name appears at the
 * left end of the pill; only the visible one is focusable. Under reduced motion it only fades.
 * Below `breakpoint.desktop` the same pill is fixed at the bottom center (above the browser toolbar,
 * with the safe-area inset), the links collapse into a "Menu" button that opens a bottom sheet
 * (`Dialog`), and the name stays at the top and scrolls away without folding.
 * The current page's link gets a sand pill and `aria-current="page"`.
 *
 * Pages need room at the bottom so the mobile pill never covers the last content (`pb-page-safe-bottom`).
 *
 * **Use when** rendering the one header of the site, in the site layout.
 *
 * **Don't use when** you need a section title (use `Heading`) or in-page navigation such as a back link.
 *
 * @import import { SiteHeader } from "@/components/SiteHeader";
 */
export function SiteHeader({ name, shortName, homeHref = "/", links = [], currentPath, scrolled, children, className, ...rest }: SiteHeaderProps) {
  const pathname = usePathname();
  const path = currentPath ?? pathname ?? "";
  const [pastThreshold, setPastThreshold] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // The link list is shown only from breakpoint.desktop, so its display tells which layout is on
  // without repeating the breakpoint in script.
  const linksRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const update = () => {
      setPastThreshold(window.scrollY > SCROLL_THRESHOLD);
      const list = linksRef.current;
      setDesktop(!!list && getComputedStyle(list).display !== "none");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // The name folds into the pill only from breakpoint.desktop.
  const folded = desktop && (scrolled ?? pastThreshold);

  return (
    <header className={cx("relative z-20", className)} data-folded={folded || undefined} {...rest}>
      {/* The large name: top left on the content edge, not sticky. Same height as the pill, so they line up. */}
      <div className="flex items-center pt-site-header-offset">
        <div className="flex items-center min-h-site-header-item-min-height-touch breakpoint-desktop:min-h-site-header-item-min-height-compact my-site-header-padding">
          <Link
            href={homeHref}
            inert={folded}
            aria-hidden={folded || undefined}
            className={cx(
              NAME,
              FOLD,
              "text-site-header-name-font-size-lg origin-right",
              folded && "opacity-[0] motion-safe:scale-(--site-header-fold-scale)",
            )}
          >
            {name}
          </Link>
        </div>
      </div>

      {/* The pill: fixed at the bottom center below breakpoint.desktop, at the top center from it. */}
      <div className="fixed inset-x-[0] bottom-site-header-safe breakpoint-desktop:bottom-auto breakpoint-desktop:top-site-header-offset flex justify-center pointer-events-none">
        <nav aria-label="Main" className={PILL}>
          {folded ? (
            <Link
              href={homeHref}
              aria-label={`${name}, home`}
              className={cx(NAME, "text-site-header-name-font-size-sm px-site-header-item-padding-x min-h-site-header-item-min-height-compact", "transition-opacity duration-(--site-header-fold-duration) ease-site-header-fold-easing starting:opacity-[0]")}
            >
              {shortName}
            </Link>
          ) : null}
          {links.length > 0 ? (
            <>
              <ul ref={linksRef} className="hidden breakpoint-desktop:flex items-center list-none m-[0] p-[0]">
                {links.map((link) => {
                  const current = isCurrent(link.href, path);
                  return (
                    <li key={link.href}>
                      <Link href={link.href} aria-current={current ? "page" : undefined} className={cx(ITEM, current && "bg-site-header-item-background-current")}>
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                className={cx(ITEM, "breakpoint-desktop:hidden")}
                onClick={() => setMenuOpen(true)}
              >
                Menu
              </button>
            </>
          ) : null}
          {children ? (
            <>
              {links.length > 0 ? <span aria-hidden="true" className={DIVIDER} /> : null}
              {children}
            </>
          ) : null}
        </nav>
      </div>

      {links.length > 0 ? (
        <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title={name} closeLabel="Close menu">
          {/* No second "Main" landmark: the dialog, named by its title, already holds only the navigation. */}
          <ul className="flex flex-col gap-site-header-sheet-gap list-none m-[0] p-[0]">
              {links.map((link) => {
                const current = isCurrent(link.href, path);
                return (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={current ? "page" : undefined} className={SHEET_LINK} onClick={() => setMenuOpen(false)}>
                      {link.label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </Dialog>
      ) : null}
    </header>
  );
}
