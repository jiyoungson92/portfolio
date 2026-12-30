"use client";

import { useEffect, useRef } from "react";
import { ArrowDownIcon, ArrowRightIcon } from "@/components/icons";

/**
 * The site's pointer cursor (owner, work polish): a small dot that shows a negative of what is under it (difference
 * blend), and a label in a dark frosted tone (ink at 72% with blur) that opens out of a vermilion dot in its place. Place it inside an element marked `data-cursor-area`. Over an element in that area marked
 * `data-cursor-label="…"` the pointer becomes that label, opening to the right of the pointer, with an arrow when the
 * element also has `data-cursor-icon="right" | "down"`. With `dot`, the pointer is a small round dot everywhere else in
 * the area (the whole site: AppShell); without it the native pointer stays there. Text fields and the modal dialog
 * always keep the native pointer.
 *
 * Mouse only (fine pointer that can hover): the area gets `data-cursor-ready="true"` once this has mounted, and the area
 * hides the native pointer with that (`cursor-none` classes on the area), so without JavaScript, on touch and for
 * keyboard users nothing changes. One element per area, moved with a unitless matrix() (pixels) so it follows the
 * pointer exactly; it only fades, so nothing changes under prefers-reduced-motion. Decorative: the element under it
 * carries the name.
 */
// What counts as clickable for the dot's hover size.
const CLICKABLE = 'a[href], button:not(:disabled), [role="button"], summary, label[for], select';

export function PointerCursor({ dot = false }: { dot?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const dotEl = dotRef.current;
    const labelEl = labelRef.current;
    const text = textRef.current;
    // The area it sits in (its DOM parent; on screen it is fixed to the viewport).
    const zone = el?.closest<HTMLElement>("[data-cursor-area]");
    if (!el || !dotEl || !labelEl || !text || !zone) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const ready = () => {
      zone.dataset.cursorReady = fine.matches ? "true" : "false";
    };
    ready();
    fine.addEventListener("change", ready);
    let x = 0;
    let y = 0;
    let mouse = false;
    const update = () => {
      const under = mouse && fine.matches ? document.elementFromPoint(x, y) : null;
      // Text fields and the modal dialog (drawn in the top layer, above this cursor) keep the native pointer.
      const native = !!under?.closest("dialog, input, textarea, select");
      const inZone = !!under && zone.contains(under) && !native;
      const target = inZone ? under.closest<HTMLElement>("[data-cursor-label]") : null;
      if (target) {
        text.textContent = target.dataset.cursorLabel ?? "";
        el.dataset.icon = target.dataset.cursorIcon ?? "none";
      }
      // Over something clickable (that has no label) the dot grows a little (owner: 40%, motion.cursor.scale).
      const clickable = inZone && !target && !!under.closest(CLICKABLE);
      el.dataset.state = target ? "label" : !inZone || !dot ? "off" : clickable ? "hover" : "dot";
      const move = `matrix(1, 0, 0, 1, ${x}, ${y})`;
      dotEl.style.transform = move;
      labelEl.style.transform = move;
    };
    const onMove = (e: PointerEvent) => {
      mouse = e.pointerType === "mouse";
      x = e.clientX;
      y = e.clientY;
      update();
    };
    // Scrolling moves the page under a still pointer: check again what is under it.
    const onScroll = () => update();
    const onLeave = () => {
      el.dataset.state = "off";
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      fine.removeEventListener("change", ready);
      delete zone.dataset.cursorReady;
      document.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, [dot]);
  const fade = "transition-opacity duration-(--motion-interaction-duration) ease-motion-interaction-easing opacity-[0]";
  const frosted = "bg-color-background-inverse-translucent backdrop-blur-blur-translucent";
  // Each part is fixed to the viewport and moved by the effect; display: contents keeps the state on one element.
  const fixed = "fixed left-[0] top-[0] z-40 w-[0] h-[0] pointer-events-none";
  return (
    <span ref={ref} aria-hidden="true" data-state="off" data-icon="none" className="group/cursor contents">
      {/* The dot: a negative of what is under it (owner, like the earlier portfolio): a disc in difference blend whose color
          (background.cursor) makes the page show vermilion inside it (owner), and ink teal. Grows over something clickable. */}
      <span ref={dotRef} className={`${fixed} flex items-center justify-center mix-blend-difference`}>
        <span
          className={`flex-none size-size-cursor rounded-radius-control bg-color-background-cursor opacity-[0] transition duration-(--motion-interaction-duration) ease-motion-interaction-easing group-data-[state=dot]/cursor:opacity-[100%] group-data-[state=hover]/cursor:opacity-[100%] motion-safe:group-data-[state=hover]/cursor:scale-(--motion-cursor-scale)`}
        />
      </span>
      {/* The label (owner, work polish): the dot becomes its head. A solid vermilion dot sits where the cursor dot was
          (same place and size, and on the page the same color), and the dark frosted label opens out to its right, with
          the dot inside its left end. Under reduced motion it only fades. */}
      <span ref={labelRef} className={`${fixed} flex items-center justify-center`}>
        <span
          className={`relative flex-none size-size-cursor rounded-radius-control bg-shape-color-2 ${fade} group-data-[state=label]/cursor:opacity-[100%]`}
        >
          <span
            className={`absolute -z-1 -left-space-inline-sm top-1/2 -translate-y-1/2 inline-flex items-center whitespace-nowrap gap-space-inline-sm rounded-radius-label py-space-control-padding-y-sm pl-space-inline-sm pr-space-control-padding-x-sm text-color-text-on-interactive font-text-font-family font-text-font-weight text-text-size-sm leading-text-line-height-sm tracking-font-letter-spacing-body ${fade} group-data-[state=label]/cursor:opacity-[100%]`}
          >
            {/* Only the background opens out of the dot (the text would slide under the dot if the whole label scaled). */}
            <span
              className={`absolute inset-[0] -z-1 rounded-radius-label ${frosted} origin-left transition duration-(--motion-interaction-duration) ease-motion-interaction-easing motion-safe:scale-x-(--motion-fold-scale) motion-safe:group-data-[state=label]/cursor:scale-x-[100%]`}
            />
            {/* Room for the head, which is drawn over this spot. */}
            <span className="flex-none size-size-cursor" />
            <span ref={textRef} />
            <span className="hidden group-data-[icon=right]/cursor:flex">
              <ArrowRightIcon />
            </span>
            <span className="hidden group-data-[icon=down]/cursor:flex">
              <ArrowDownIcon />
            </span>
          </span>
        </span>
      </span>
    </span>
  );
}
