"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { cx } from "../cx";
import { CloseIcon, MenuIcon } from "../icons";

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
  /** Navigation links. From breakpoint.desktop they are in the pill; below it the "Menu" button widens into a row of them, after a "Home" link. */
  links?: SiteHeaderLink[];
  /**
   * Path of the current page, compared with each link's path to mark it with the sand pill and
   * `aria-current="page"`. Links with a `#` fragment are never current. Default: the router's pathname.
   */
  currentPath?: string;
  /**
   * Force the scrolled look (large name folded into the pill), e.g. in stories. Default: undefined,
   * which follows the page scroll (folded after scrolling past SCROLL_THRESHOLD). When the large name
   * has no room beside the centered pill, it is folded whatever this says.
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
// The pill's surface without its padding (the mobile Menu pill pads its two parts itself, so both pills are equally tall).
const PILL_SURFACE = cx(
  "pointer-events-auto flex items-center rounded-site-header-radius",
  "bg-site-header-background backdrop-blur-site-header-backdrop-blur border-solid border-(length:--site-header-border-width) border-site-header-border-color",
);
const PILL = cx(PILL_SURFACE, "p-site-header-padding");
// An item without side padding: the round Menu button is as wide as it is tall.
const ITEM_BASE = cx(
  FOCUS,
  "inline-flex items-center whitespace-nowrap cursor-pointer no-underline",
  "min-h-site-header-item-min-height-touch breakpoint-desktop:min-h-site-header-item-min-height-compact rounded-site-header-radius",
  "font-site-header-font-family text-site-header-font-size font-site-header-font-weight text-site-header-item-text-default hover:text-site-header-item-text-hover",
  "transition-colors duration-(--site-header-transition-duration) ease-site-header-transition-easing",
);
const ITEM = cx(ITEM_BASE, "px-site-header-item-padding-x");
const DIVIDER =
  "self-stretch mx-site-header-divider-gap border-l-solid border-l-(length:--site-header-divider-border-width) border-l-site-header-divider-color";
// The names: display font, ultramarine. On hover and keyboard focus a lemon highlighter fills the lower 40% of the
// letters from the left; under reduced motion it fades in instead of sliding. The highlighter sits on an inner span
// (HIGHLIGHT) so it follows the text, not the link box: inside the pill the link is taller than the text.
const NAME = cx(
  FOCUS,
  "group inline-flex items-center no-underline rounded-site-header-radius",
  "font-site-header-name-font-family font-site-header-name-font-weight text-site-header-name-color",
);
const HIGHLIGHT = cx(
  "relative isolate",
  "after:absolute after:-z-10 after:left-[0] after:bottom-[0] after:h-2/5 after:w-[0] after:bg-site-header-name-highlight",
  "after:transition-all after:duration-(--site-header-highlight-transition-duration) after:ease-site-header-highlight-transition-easing",
  "group-hover:after:w-full group-focus-visible:after:w-full",
  "motion-reduce:after:w-full motion-reduce:after:opacity-[0] motion-reduce:group-hover:after:opacity-[100%] motion-reduce:group-focus-visible:after:opacity-[100%]",
);
const FOLD = "transition-all duration-(--site-header-fold-duration) ease-site-header-fold-easing";
// Below breakpoint.desktop the Menu pill and the reading pill change width together (owner, 8.3b, after the iOS 26
// tab bar): the Menu pill widens into a row of links while the reading pill narrows and fades away. Instant under
// reduced motion. The width moves through max-width (0 ↔ menu.links.max-width, wider than the content).
const MENU_MOTION = "transition-all duration-(--site-header-menu-duration) ease-site-header-menu-easing motion-reduce:transition-none";

/** A link is current when it has no fragment and its path is the current path. */
const isCurrent = (href: string, path: string) => !href.includes("#") && href === path;

/**
 * The site header (spec v3): the large name at the top left, and one translucent pill with the
 * navigation links and the reading switch.
 * From `breakpoint.desktop` the pill floats at the top center and stays there while the page scrolls.
 * After scrolling past 40px the large name shrinks and fades away and the short name appears at the
 * left end of the pill; only the visible one is focusable. When the large name has no room beside the
 * centered pill (narrow desktop widths), it starts folded. Under reduced motion it only fades.
 * Below `breakpoint.desktop` two pills float at the bottom center (above the browser toolbar, with the
 * safe-area inset): a round Menu button and, beside it, the reading switch. Menu widens its pill into a
 * row of links (Home and the navigation links) while the reading pill narrows and fades away; the
 * button (a menu icon) then shows × and is named "Close menu". Escape, a tap outside, moving focus out
 * and choosing a link close it, and the reading pill comes back. Instant under reduced motion.
 * The name stays at the top and scrolls away without folding.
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
  // For the room check: the large name's box (not transformed by the fold), the pill, and the short name in it.
  const nameBoxRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const shortRef = useRef<HTMLAnchorElement>(null);
  const [roomy, setRoomy] = useState(true);
  const pillRef = useRef<HTMLDivElement>(null);
  const menuLinksRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    const update = () => {
      setPastThreshold(window.scrollY > SCROLL_THRESHOLD);
      const list = linksRef.current;
      setDesktop(!!list && getComputedStyle(list).display !== "none");
      // Room check: the large name must end at least the pill offset before the centered pill starts.
      // The pill's width is measured without the short name, as it is when the name is not folded.
      const nameBox = nameBoxRef.current;
      const pill = pillRef.current;
      if (nameBox && pill) {
        const pillWidth = pill.getBoundingClientRect().width - (shortRef.current?.getBoundingClientRect().width ?? 0);
        const pillLeft = (document.documentElement.clientWidth - pillWidth) / 2;
        // The pill wrapper's top is the pill offset from breakpoint.desktop, resolved to px.
        const wrapper = navRef.current?.parentElement;
        const gap = wrapper ? parseFloat(getComputedStyle(wrapper).top) || 0 : 0;
        setRoomy(nameBox.getBoundingClientRect().right + gap <= pillLeft);
      }
    };
    update();
    // The name and the pill change width when fonts load or the reading switch changes; the page with the window.
    const observer = new ResizeObserver(update);
    observer.observe(document.documentElement);
    if (nameBoxRef.current) observer.observe(nameBoxRef.current);
    if (pillRef.current) observer.observe(pillRef.current);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // The name folds into the pill only from breakpoint.desktop: after scrolling, or at once when the
  // large name has no room beside the centered pill (narrow desktop widths).
  const folded = desktop && (!roomy || (scrolled ?? pastThreshold));

  // The Menu row exists only below breakpoint.desktop.
  const panelOpen = menuOpen && !desktop;
  // On open, focus moves to the first link in the row (Home). A tap outside the nav closes the row.
  useEffect(() => {
    if (!panelOpen) return;
    menuLinksRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [panelOpen]);
  // A link to the page already shown (e.g. Home on the home page) scrolls back to the top, as a full page load
  // would; Next.js leaves the scroll position alone when the path does not change.
  const toTopIfHere = (href: string) => {
    if (href.split("#")[0] === path) window.scrollTo(0, 0);
  };
  const closeMenu = (returnFocus: boolean) => {
    setMenuOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  };

  return (
    <header className={cx("relative z-20", className)} data-folded={folded || undefined} {...rest}>
      {/* The large name: top left on the content edge, not sticky. Same height as the pill, so they line up. */}
      <div className="flex items-center pt-site-header-offset">
        <div ref={nameBoxRef} className="flex items-center min-h-site-header-item-min-height-touch breakpoint-desktop:min-h-site-header-item-min-height-compact my-site-header-padding">
          <Link
            href={homeHref}
            onClick={() => toTopIfHere(homeHref)}
            inert={folded}
            aria-hidden={folded || undefined}
            className={cx(
              NAME,
              FOLD,
              "text-site-header-name-font-size-lg origin-right",
              folded && "opacity-[0] motion-safe:scale-(--site-header-fold-scale)",
            )}
          >
            <span className={HIGHLIGHT}>{name}</span>
          </Link>
        </div>
      </div>

      {/* The pill: fixed at the bottom center below breakpoint.desktop, at the top center from it. */}
      <div className="fixed inset-x-[0] bottom-site-header-safe breakpoint-desktop:bottom-auto breakpoint-desktop:top-site-header-offset flex justify-center pointer-events-none">
        {/* Below breakpoint.desktop the nav holds two pills: Menu (it widens into the links) and the reading switch. */}
        <nav
          ref={navRef}
          aria-label="Main"
          className="pointer-events-auto flex items-center"
          onKeyDown={(event) => {
            if (panelOpen && event.key === "Escape") {
              event.preventDefault();
              closeMenu(true);
            }
          }}
          onBlur={(event) => {
            // Focus moved to an element outside the nav (e.g. Tab past the last link): close without taking focus back.
            const next = event.relatedTarget;
            if (panelOpen && next && !event.currentTarget.contains(next)) closeMenu(false);
          }}
        >
          {links.length > 0 ? (
            <div className={cx(PILL_SURFACE, "breakpoint-desktop:hidden")}>
              <div className="p-site-header-padding">
                <button
                  ref={menuButtonRef}
                  type="button"
                  aria-expanded={panelOpen}
                  aria-controls={panelId}
                  aria-label={panelOpen ? "Close menu" : "Menu"}
                  className={cx(ITEM_BASE, "justify-center min-w-site-header-item-min-height-touch")}
                  onClick={() => (panelOpen ? closeMenu(true) : setMenuOpen(true))}
                >
                  {panelOpen ? <CloseIcon /> : <MenuIcon />}
                </button>
              </div>
              <div
                ref={menuLinksRef}
                id={panelId}
                inert={!panelOpen}
                className={cx("overflow-hidden", MENU_MOTION, panelOpen ? "max-w-site-header-menu-links-max-width opacity-[100%]" : "max-w-[0] opacity-[0]")}
              >
                <ul className="flex items-center list-none m-[0] p-site-header-padding">
                  {[{ href: homeHref, label: "Home" }, ...links].map((link) => {
                    const current = isCurrent(link.href, path);
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={current ? "page" : undefined}
                          className={cx(ITEM, current && "bg-site-header-item-background-current")}
                          onClick={() => {
                            toTopIfHere(link.href);
                            closeMenu(false);
                          }}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ) : null}

          {/* The main pill. Below breakpoint.desktop it holds only the reading switch and gives way to the open Menu. */}
          <div
            inert={panelOpen}
            className={cx(
              "flex overflow-hidden breakpoint-desktop:overflow-visible breakpoint-desktop:max-w-none breakpoint-desktop:opacity-[100%]",
              MENU_MOTION,
              links.length > 0 && "breakpoint-desktop:ml-[0]",
              panelOpen
                ? "max-w-[0] opacity-[0] ml-[0]"
                : cx("max-w-site-header-menu-links-max-width opacity-[100%]", links.length > 0 && "ml-site-header-pills-gap"),
            )}
          >
            <div ref={pillRef} className={cx(PILL, "whitespace-nowrap")}>
              {folded ? (
                <Link
                  ref={shortRef}
                  href={homeHref}
                  onClick={() => toTopIfHere(homeHref)}
                  aria-label={`${name}, home`}
                  className={cx(NAME, "text-site-header-name-font-size-sm px-site-header-item-padding-x min-h-site-header-item-min-height-compact", "transition-opacity duration-(--site-header-fold-duration) ease-site-header-fold-easing starting:opacity-[0]")}
                >
                  <span className={HIGHLIGHT}>{shortName}</span>
                </Link>
              ) : null}
              {links.length > 0 ? (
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
              ) : null}
              {children ? (
                <>
                  {links.length > 0 ? <span aria-hidden="true" className={cx(DIVIDER, "hidden breakpoint-desktop:block")} /> : null}
                  {children}
                </>
              ) : null}
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
