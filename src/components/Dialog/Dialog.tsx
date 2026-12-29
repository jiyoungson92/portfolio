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
};

// Tailwind classes from tokens/component/dialog.json (docs/tokens.md → Tailwind).
const BOX = cx(
  "flex-col max-h-[100%] w-full max-w-[100%] bg-dialog-background text-dialog-text-primary border-solid border-(length:--dialog-border-width) border-dialog-border-color",
  "backdrop:bg-dialog-scrim open:flex",
  // Preflight sets margin: 0, so the native centering (margin: auto) is set again here.
  // Mobile: bottom sheet (full width, at the bottom, rounded top). Desktop: centered modal.
  "mx-auto mt-auto mb-[0] border-b-[0] rounded-t-dialog-radius",
  "breakpoint-desktop:my-auto breakpoint-desktop:max-w-dialog-max-width breakpoint-desktop:border-b-(length:--dialog-border-width) breakpoint-desktop:rounded-dialog-radius",
);
const CLOSE =
  "inline-flex items-center justify-center flex-none size-size-control-min-height-md rounded-radius-control cursor-pointer text-dialog-text-primary " +
  "hover:bg-color-background-subtle transition-colors duration-(--motion-interaction-duration) ease-motion-interaction-easing " +
  "outline-color-focus-ring focus-visible:outline-solid focus-visible:outline-(length:--focus-ring-width) focus-visible:outline-offset-(--focus-ring-offset)";

/**
 * A modal dialog on top of the page: centered with a scrim on wide screens, a bottom sheet below
 * `breakpoint.desktop`. Built on the native `<dialog>` (`showModal()`), so the page behind is inert and
 * focus stays inside. On open, focus moves to the element marked `data-autofocus` (or the close button);
 * on close it returns to the element that opened it. Closes with the × button, a click on the scrim
 * and Escape. No open/close animation.
 *
 * **Use when** a short, focused task must interrupt the page, e.g. asking a question (Ask about me).
 *
 * **Don't use when** the content belongs in the page flow, or for non-blocking panels such as the
 * reading controller.
 *
 * @import import { Dialog } from "@/components/Dialog";
 */
export function Dialog({ open, onClose, title, description, closeLabel = "Close", children, className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      dialog.showModal();
      const first = dialog.querySelector<HTMLElement>("[data-autofocus]") ?? dialog.querySelector<HTMLElement>("button");
      first?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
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
      opener.current?.focus();
      opener.current = null;
      onCloseRef.current();
    };
    dialog.addEventListener("close", closed);
    return () => dialog.removeEventListener("close", closed);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cx(BOX, className)}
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
      <div className="flex flex-col gap-dialog-gap p-dialog-padding min-h-[0] overflow-y-auto">
        <div className="flex items-start gap-dialog-gap">
          <div className="flex flex-col flex-1">
            <h2 id={titleId} className="m-[0] font-dialog-title-font-family font-dialog-title-font-weight text-dialog-title-font-size leading-dialog-title-line-height">
              {title}
            </h2>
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
    </dialog>
  );
}
