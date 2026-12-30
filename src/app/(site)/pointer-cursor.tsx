"use client";

import { useEffect, useRef } from "react";
import { ArrowDownIcon, ArrowRightIcon } from "@/components/icons";

/**
 * A pointer cursor in a dark frosted tone (owner, work polish): ink at 72% with blur, so what is under it shows through,
 * blurred. Place it inside an element marked `data-cursor-area`. Over an element in that area marked
 * `data-cursor-label="…"` the pointer becomes that label, just below and right of the pointer, with an arrow when the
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
export function PointerCursor({ dot = false }: { dot?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const text = textRef.current;
    // The area it sits in (its DOM parent; on screen it is fixed to the viewport).
    const zone = el?.closest<HTMLElement>("[data-cursor-area]");
    if (!el || !text || !zone) return;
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
      el.dataset.state = target ? "label" : inZone && dot ? "dot" : "off";
      el.style.transform = `matrix(1, 0, 0, 1, ${x}, ${y})`;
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
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-state="off"
      data-icon="none"
      className="group/cursor fixed left-[0] top-[0] z-40 w-[0] h-[0] flex items-center justify-center pointer-events-none"
    >
      <span className={`flex-none size-size-cursor rounded-radius-control ${frosted} ${fade} group-data-[state=dot]/cursor:opacity-[100%]`} />
      <span
        className={`absolute left-layout-timeline-cursor-offset top-layout-timeline-cursor-offset inline-flex items-center whitespace-nowrap gap-space-inline-sm rounded-radius-label py-space-control-padding-y-sm px-space-control-padding-x-sm ${frosted} text-color-text-on-interactive font-text-font-family font-text-font-weight text-text-size-sm leading-text-line-height-sm tracking-font-letter-spacing-body ${fade} group-data-[state=label]/cursor:opacity-[100%]`}
      >
        <span ref={textRef} />
        <span className="hidden group-data-[icon=right]/cursor:flex">
          <ArrowRightIcon />
        </span>
        <span className="hidden group-data-[icon=down]/cursor:flex">
          <ArrowDownIcon />
        </span>
      </span>
    </span>
  );
}
