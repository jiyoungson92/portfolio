"use client";

import { useEffect, useState } from "react";
import { Shape } from "@/components/Shape";
import { focusRing, plainList, timelineRailLine } from "./layout-classes";

// The case page's section nav (owner, 8.4b): every section label at once, no visible title (named "Case sections" for
// screen readers), in a card with the header pill's surface (translucent, blurred, hairline border) that sticks in the left column from
// breakpoint.desktop and moves down the page with the reader, like the home timeline's year labels. The section being
// read gets a subtle pill, semibold text and the timeline's lemon pebble (the others regular weight); its features (`###`) open under it beside a rail
// line, with the feature being read in ink. Every label jumps to its section. The current section (and feature) is the
// last one whose top has passed 30% of the viewport height. Jumps are instant (docs/motion.md: no scroll effects). The nav itself
// fades in quickly (motion.interaction, 150ms; owner, 8.4b: the 350ms fold fade felt slow) once Background starts; until then it is inert.

export type SectionNavItem = {
  id: string;
  label: string;
  subs: { id: string; label: string }[];
};

const READ_LINE = 0.3;
/** The nav fades in once a third of the screen shows the first section, as Background starts (owner, 8.4b). */
const SHOW_LINE = 2 / 3;
/** Section labels: the header pill's type (body font, 16px); only the current one is semibold (owner, 8.4b). */
const LABEL =
  "font-font-family-body text-text-size-md leading-text-line-height-md";
const SMALL =
  "font-text-font-family font-text-font-weight text-text-size-sm leading-text-line-height-sm";
const LINK = `flex items-center gap-space-stack-xs no-underline rounded-radius-control ${focusRing} hover:text-color-interactive-hover`;

/** The last of `ids` whose element's top has passed the read line, or "" when none has. */
function lastPassed(ids: string[]) {
  const line = window.innerHeight * READ_LINE;
  let current = "";
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) current = id;
  }
  return current;
}

export function SectionNav({ items }: { items: SectionNavItem[] }) {
  const [shown, setShown] = useState(false);
  const [current, setCurrent] = useState({
    section: items[0]?.id ?? "",
    sub: "",
  });
  const key = JSON.stringify(items.map((i) => [i.id, i.subs.map((s) => s.id)]));

  useEffect(() => {
    const list: [string, string[]][] = JSON.parse(key);
    if (list.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const section = lastPassed(list.map(([id]) => id)) || list[0][0];
      const subs = list.find(([id]) => id === section)?.[1] ?? [];
      setCurrent({ section, sub: lastPassed(subs) });
      const first = document.getElementById(list[0][0]);
      setShown(
        Boolean(
          first &&
          first.getBoundingClientRect().top <= window.innerHeight * SHOW_LINE,
        ),
      );
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);

  return (
    <nav
      aria-label="Case sections"
      inert={!shown}
      className={`sticky top-layout-split-sticky-top p-space-container-padding rounded-radius-container bg-color-background-translucent backdrop-blur-blur-translucent border-solid border-(length:--border-width-default) border-color-border-hairline transition-opacity duration-(--motion-interaction-duration) ease-motion-interaction-easing ${
        shown ? "" : "opacity-[0]"
      }`}
    >
      <ol className={`${plainList} flex flex-col gap-space-stack-xs`}>
        {items.map((item) => {
          const active = item.id === current.section;
          return (
            <li key={item.id} className="flex flex-col gap-space-stack-xs">
              <a
                href={`#${item.id}`}
                aria-current={active && !current.sub ? "location" : undefined}
                onClick={() => setCurrent({ section: item.id, sub: "" })}
                className={`${LINK} ${LABEL} px-space-stack-md py-space-stack-xs ${
                  active
                    ? "bg-color-background-subtle font-font-weight-body-strong"
                    : "font-text-font-weight"
                } text-color-text-primary`}
              >
                <span
                  aria-hidden="true"
                  className="flex flex-none items-center justify-center size-size-marker-lg"
                >
                  {active && (
                    <Shape
                      name="pebble"
                      color="color.shape.3"
                      className="size-size-marker-lg"
                    />
                  )}
                </span>
                {item.label}
              </a>
              {active && item.subs.length > 0 && (
                <div className="relative ml-space-stack-lg pl-space-stack-md">
                  <span
                    aria-hidden="true"
                    className={`${timelineRailLine} left-[0]`}
                  />
                  <ol
                    className={`${plainList} flex flex-col gap-space-stack-xs`}
                  >
                    {item.subs.map((sub) => (
                      <li key={sub.id}>
                        <a
                          href={`#${sub.id}`}
                          aria-current={
                            sub.id === current.sub ? "location" : undefined
                          }
                          onClick={() =>
                            setCurrent({ section: item.id, sub: sub.id })
                          }
                          className={`${LINK} ${SMALL} py-space-stack-xs ${
                            sub.id === current.sub
                              ? "text-color-text-primary"
                              : "text-color-text-secondary"
                          }`}
                        >
                          {sub.label}
                        </a>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
