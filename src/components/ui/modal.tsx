"use client";

import { useRef } from "react";
import { HandwrittenIcon } from "./handwritten-icon";
import { Button } from "./raw/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "./raw/dialog";

type ModalProps = {
  children: React.ReactNode;
  closeLabel?: string;
  footer?: React.ReactNode;
  /** Extra controls rendered to the left of the close button in the modal header. */
  headerActions?: React.ReactNode;
  /** When true the title is rendered as sr-only (visually hidden). */
  hideTitle?: boolean;
  initialFocus?: "dialog" | "heading" | "first-interactive";
  isOpen: boolean;
  onClose: () => void;
  restoreFocus?: boolean;
  size?: "md" | "lg" | "xl";
  title: string;
};

const FIRST_INTERACTIVE = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled])';

export function Modal({
  children,
  closeLabel = "Close modal",
  footer,
  headerActions,
  hideTitle,
  initialFocus = "dialog",
  isOpen,
  onClose,
  restoreFocus = true,
  size = "md",
  title,
}: ModalProps) {
  const popupRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog
      modal
      open={isOpen}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        ref={popupRef}
        className="portfolio-dialog"
        data-size={size}
        finalFocus={() => (restoreFocus ? true : false)}
        initialFocus={() => {
          const popup = popupRef.current;
          if (!popup) return true;
          if (initialFocus === "heading") return popup.querySelector("h2");
          if (initialFocus === "first-interactive") return popup.querySelector<HTMLElement>(FIRST_INTERACTIVE);
          return popup;
        }}
        showCloseButton={false}
      >
        <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-4 border-b border-border pb-4">
          <DialogTitle className={hideTitle ? "sr-only" : undefined} tabIndex={-1}>
            {title}
          </DialogTitle>
          <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2">
            {headerActions ?? null}
            <DialogClose
              render={<Button aria-label={closeLabel} size="icon-sm" type="button" variant="ghost" />}
            >
              <HandwrittenIcon className="size-4" icon="close" />
            </DialogClose>
          </div>
        </DialogHeader>
        <div className="modal-scroll-area min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain">
          {children}
        </div>
        {footer ? <DialogFooter className="shrink-0 border-t border-border pt-4">{footer}</DialogFooter> : null}
      </DialogContent>
    </Dialog>
  );
}
