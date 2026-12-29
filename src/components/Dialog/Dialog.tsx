"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { cx } from "../cx";
import { CloseIcon } from "../icons";

export type DialogProps = {
  /** Whether the dialog is open. */
  open: boolean;
  /** Called on the close button, a click on the scrim, or Escape. Set `open` to false in it. */
  onClose: () => void;
  /** Title, also the dialog's accessible name. */
  title: string;
  /** One line under the title, also the dialog's accessible description. */
  description?: string;
  /** Accessible label of the close button. Default: "Close". */
  closeLabel?: string;
  /** Content. Mark the element that should get focus on open with `data-autofocus`; otherwise the close button gets it. */
  children?: ReactNode;
  /** Extra classes for the dialog box (layout only). */
  className?: string;
  /** The element the dialog grows out of when it opens and shrinks back into when it closes, e.g. the Ask bar. Default: none (no animation). */
  origin?: DialogOrigin;
  /** Keep one height (`dialog.height`, capped by the viewport) however much content there is, e.g. a conversation that scrolls inside. Default: false (as tall as its content). */
  fixedHeight?: boolean;
  /** Decoration right under the title, hidden from assistive technology, e.g. a short ribbon line (the Ask dialog). Its box is `dialog.title-accent.height` tall and up to `max-width` long, in em of the title size. Default: none. */
  titleAccent?: ReactNode;
  /** Outline of the box. `rounded`: rounded corners (the bottom sheet's top corners). `scalloped`: round arches along the top edge, and the bottom edge too on the desktop modal (owner, Ask redesign). Default: "rounded". */
  shape?: DialogShape;
};

/** Outline of the dialog box. */
export type DialogShape = "rounded" | "scalloped";

/** The element a dialog grows out of, or a function read on open and again on close, for an origin that changes meanwhile (the AskBar folds back into its pill while the dialog is open). */
export type DialogOrigin = HTMLElement | null | (() => HTMLElement | null);
const resolve = (origin: DialogOrigin | undefined) => (typeof origin === "function" ? origin() : (origin ?? null));

/** Motion values from the tokens (dialog.morph.*), read when a morph starts. */
function morphTiming(phase: "open" | "close") {
  const style = getComputedStyle(document.documentElement);
  const raw = style.getPropertyValue(`--dialog-morph-${phase}-duration`).trim();
  const duration = raw.endsWith("ms") ? parseFloat(raw) : parseFloat(raw) * 1000;
  return { duration: Number.isFinite(duration) ? duration : 0, easing: style.getPropertyValue(`--dialog-morph-${phase}-easing`).trim() || "ease" };
}

/**
 * Grows the dialog out of `from` (open) or shrinks it back into it (close): the box starts on the origin, clipped to
 * the origin's size with its corners, and moves to its place while the clip opens to the whole box (never scaled, so
 * the content is never squeezed). The scrim fades; the content fades in after the box and out before it.
 * Returns the running animations, or none when there is no origin or reduced motion is on.
 */
function morph(dialog: HTMLDialogElement, content: HTMLElement | null, from: HTMLElement | null | undefined, phase: "open" | "close"): Animation[] {
  if (!from || !from.isConnected || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return [];
  const a = from.getBoundingClientRect();
  const b = dialog.getBoundingClientRect();
  if (a.width === 0 || a.height === 0 || b.width === 0) return [];
  const { duration, easing } = morphTiming(phase);
  if (duration <= 0) return [];
  const box = getComputedStyle(dialog);
  const corners = [box.borderTopLeftRadius, box.borderTopRightRadius, box.borderBottomRightRadius, box.borderBottomLeftRadius].join(" ");
  // A pill's radius is huge (9999px): cap it at half its height, or the box turns round long before it is small.
  const round = `${Math.min(parseFloat(getComputedStyle(from).borderTopLeftRadius) || 0, a.height / 2, a.width / 2)}px`;
  const dx = a.left + a.width / 2 - (b.left + b.width / 2);
  const dy = a.top + a.height / 2 - (b.top + b.height / 2);
  const insetX = Math.max((b.width - a.width) / 2, 0);
  const insetY = Math.max((b.height - a.height) / 2, 0);
  const small = { clipPath: `inset(${insetY}px ${insetX}px round ${round})`, transform: `translate(${dx}px, ${dy}px)` };
  const full = { clipPath: `inset(0 round ${corners})`, transform: "none" };
  const fade = phase === "open" ? [0, 1] : [1, 0];
  const animations = [dialog.animate(phase === "open" ? [small, full] : [full, small], { duration, easing, fill: "both" })];
  try {
    animations.push(dialog.animate({ opacity: fade }, { duration, easing: "linear", pseudoElement: "::backdrop", fill: "both" }));
  } catch {
    // ::backdrop animation not supported: the scrim just appears.
  }
  if (content) {
    const [start, end] = phase === "open" ? [0.5, 1] : [0, 0.5];
    animations.push(
      content.animate(
        [
          { opacity: fade[0], offset: 0 },
          { opacity: fade[0], offset: start },
          { opacity: fade[1], offset: end },
          { opacity: fade[1], offset: 1 },
        ],
        { duration, easing: "linear", fill: "both" },
      ),
    );
  }
  return animations;
}

// Tailwind classes from tokens/component/dialog.json (docs/tokens.md → Tailwind).
const BOX = cx(
  "flex-col max-h-[100%] w-full max-w-[100%] overflow-hidden overscroll-contain text-dialog-text-primary",
  "backdrop:bg-dialog-scrim open:flex",
  // Preflight sets margin: 0, so the native centering (margin: auto) is set again here.
  // Mobile: bottom sheet (full width, at the bottom). Desktop: centered modal.
  "mx-auto mt-auto mb-[0] breakpoint-desktop:my-auto breakpoint-desktop:max-w-dialog-max-width",
);
// The outline per shape. Rounded: the surface, hairline and corners are on the dialog itself (rounded top on the
// sheet). Scalloped: the dialog is see-through and the inner surface carries the arches (Dialog.css); no hairline,
// since a border can't follow a mask.
const SHAPE: Record<DialogShape, { box: string; surface: string }> = {
  rounded: {
    box: "bg-dialog-background border-solid border-(length:--dialog-border-width) border-dialog-border-color border-b-[0] rounded-t-dialog-radius breakpoint-desktop:border-b-(length:--dialog-border-width) breakpoint-desktop:rounded-dialog-radius",
    surface: "",
  },
  scalloped: {
    box: "dialog-scalloped",
    surface: "bg-dialog-background mask-dialog-scalloped",
  },
};
// While open, the page behind doesn't scroll on touch screens (a drag on the sheet moved the page). Only below the
// breakpoint, where scrollbars float over the page: hiding a desktop scrollbar would shift the layout.
const PAGE_LOCK = "max-breakpoint-desktop:overflow-hidden";
const CLOSE =
  "inline-flex items-center justify-center flex-none size-size-control-min-height-md rounded-radius-control cursor-pointer text-dialog-text-primary " +
  "hover:bg-color-background-subtle transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing " +
  "outline-color-focus-ring focus-visible:outline-solid focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-(--focus-ring-offset)";

/**
 * A modal dialog on top of the page: centered with a scrim on wide screens, a bottom sheet below
 * `breakpoint.desktop`. Built on the native `<dialog>` (`showModal()`), so the page behind is inert and
 * focus stays inside. On open, focus moves to the element marked `data-autofocus` (or the close button);
 * on close it returns to the element that opened it. Closes with the × button, a click on the scrim
 * and Escape. With `origin` it grows out of that element and shrinks back into it; under reduced motion, and
 * without `origin`, it opens and closes instantly.
 *
 * **Use when** a short, focused task must interrupt the page, e.g. asking a question (Ask about me).
 *
 * **Don't use when** the content belongs in the page flow, or for non-blocking panels such as the
 * reading controller.
 *
 * @import import { Dialog } from "@/components/Dialog";
 */
export function Dialog({ open, onClose, title, description, closeLabel = "Close", children, className, origin, fixedHeight = false, shape = "rounded", titleAccent }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const running = useRef<Animation[]>([]);
  const closing = useRef(false);
  // The origin it opened from, so it shrinks back into the same element.
  const openedFrom = useRef<DialogOrigin>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const stop = () => {
      running.current.forEach((a) => a.cancel());
      running.current = [];
      closing.current = false;
    };
    if (open && (!dialog.open || closing.current)) {
      // Opening, or reopening while it is still shrinking away.
      const reopening = dialog.open;
      stop();
      if (!reopening) {
        opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        openedFrom.current = origin ?? null;
        dialog.showModal();
        document.documentElement.classList.add(PAGE_LOCK);
      }
      running.current = morph(dialog, contentRef.current, resolve(openedFrom.current), "open");
      const first = dialog.querySelector<HTMLElement>("[data-autofocus]") ?? dialog.querySelector<HTMLElement>("button");
      first?.focus();
    } else if (!open && dialog.open && !closing.current) {
      stop(); // Closing while it is still growing: shrink from where it is.
      const shrink = morph(dialog, contentRef.current, resolve(openedFrom.current), "close");
      if (shrink.length === 0) {
        dialog.close();
        return;
      }
      running.current = shrink;
      closing.current = true;
      shrink[0].finished.then(
        () => {
          stop();
          dialog.close();
        },
        () => {}, // Cancelled: reopened before it finished.
      );
    }
    // origin is read when it opens; a later change doesn't restart it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // However the dialog was closed: return focus to the opener and tell the parent (keeps `open` in sync).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const closed = () => {
      document.documentElement.classList.remove(PAGE_LOCK);
      // The opener may be gone (a suggestion chip of a bar that has folded back) or never focused (Safari doesn't
      // focus buttons on click): then focus the origin.
      const o = opener.current;
      const back = o?.isConnected && o !== document.body ? o : (resolve(openedFrom.current) ?? o);
      back?.focus();
      opener.current = null;
      onCloseRef.current();
    };
    dialog.addEventListener("close", closed);
    return () => {
      dialog.removeEventListener("close", closed);
      document.documentElement.classList.remove(PAGE_LOCK);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cx(BOX, SHAPE[shape].box, fixedHeight && "h-dialog-height", className)}
      onKeyDown={(event) => {
        // Escape is handled here (not only by the native cancel), so it behaves the same for every keyboard source.
        if (event.key === "Escape") {
          event.preventDefault();
          onClose();
        }
      }}
      onCancel={(event) => {
        // Escape: let the parent decide (it sets open to false), so state and the element stay in sync.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A click on the dialog element itself (not its content) is a click on the scrim.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={cx("flex flex-col flex-1 min-h-[0]", SHAPE[shape].surface)}>
        {/* Fixed height: the content (e.g. AskChat's thread) scrolls itself, so this box doesn't add a second scrollbar. */}
        <div ref={contentRef} className={cx("flex flex-col flex-1 gap-dialog-gap p-dialog-padding min-h-[0]", fixedHeight ? "overflow-hidden" : "overflow-y-auto overscroll-contain")}>
          <div className="flex items-start gap-dialog-gap">
            <div className="flex flex-col flex-1">
              <h2 id={titleId} className="m-[0] font-dialog-title-font-family font-dialog-title-font-weight text-dialog-title-font-size leading-dialog-title-line-height">
                {title}
              </h2>
              {titleAccent ? (
                <div aria-hidden="true" className="mt-dialog-title-accent-gap w-full h-dialog-title-accent-height text-dialog-title-font-size max-w-dialog-title-accent-max-width">
                  {titleAccent}
                </div>
              ) : null}
              {description ? (
                <p id={descriptionId} className="m-[0] text-font-size-body-sm text-dialog-text-secondary">
                  {description}
                </p>
              ) : null}
            </div>
            <button type="button" className={CLOSE} aria-label={closeLabel} onClick={onClose}>
              <CloseIcon />
            </button>
          </div>
          {children}
        </div>
      </div>
    </dialog>
  );
}
