"use client";

import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";
import { HandwrittenIcon } from "./handwritten-icon";
import { Modal } from "./modal";
import { Button } from "./raw/button";

export type DocumentConfig = {
  title: string;
  hideTitle?: boolean;
  previewSrc?: string;
  /** PDF URL for the iframe viewer. Falls back to downloadHref when omitted. */
  pdfSrc?: string;
  downloadHref?: string;
  downloadLabel?: string;
  openLabel?: string;
};

type PdfModalProps = {
  closeLabel: string;
  config: DocumentConfig;
  isOpen: boolean;
  onClose: () => void;
};

type ButtonKeyEvent = Parameters<NonNullable<ComponentProps<typeof Button>["onKeyDown"]>>[0];

function keepAnchorSpace(event: ButtonKeyEvent) {
  if (event.key === " " && event.currentTarget.tagName === "A" && event.currentTarget.hasAttribute("href")) {
    event.preventBaseUIHandler();
  }
}

function AnchorButton({
  ariaLabel,
  children,
  download,
  href,
  rel,
  target,
}: {
  ariaLabel?: string;
  children: ReactNode;
  download?: boolean;
  href: string;
  rel?: string;
  target?: string;
}) {
  const anchor = download ? (
    <a aria-label={ariaLabel} download href={href} rel={rel} target={target} />
  ) : (
    <a aria-label={ariaLabel} href={href} rel={rel} target={target} />
  );

  return (
    <Button
      nativeButton={false}
      render={anchor}
      role="link"
      size="sm"
      variant="outline"
      onKeyDown={keepAnchorSpace}
      onKeyUp={keepAnchorSpace}
    >
      {children}
    </Button>
  );
}

export function PdfModal({ closeLabel, config, isOpen, onClose }: PdfModalProps) {
  const { title, hideTitle, previewSrc, pdfSrc, downloadHref, downloadLabel, openLabel } = config;

  const iframeSrc = pdfSrc ?? downloadHref;

  const headerActions = downloadHref ? (
    <div className="flex shrink-0 flex-wrap items-center gap-2">
      <AnchorButton ariaLabel={downloadLabel} download href={downloadHref}>
        <HandwrittenIcon className="size-4 shrink-0" icon="download" />
        {downloadLabel}
      </AnchorButton>
      {openLabel ? (
        <AnchorButton ariaLabel={openLabel} href={downloadHref} rel="noreferrer" target="_blank">
          {openLabel}
          <HandwrittenIcon className="size-4 shrink-0" icon="request" />
        </AnchorButton>
      ) : null}
    </div>
  ) : undefined;

  return (
    <Modal closeLabel={closeLabel} headerActions={headerActions} hideTitle={hideTitle} isOpen={isOpen} onClose={onClose} size="xl" title={title}>
      <div className="overflow-hidden rounded-2xl border border-border bg-surface">
        {previewSrc ? (
          <div aria-hidden="true" className="relative md:hidden">
            <Image alt={title} className="h-auto w-full object-contain" height={900} src={previewSrc} width={700} />
          </div>
        ) : null}
        {iframeSrc ? (
          <iframe className={`h-[72vh] w-full ${previewSrc ? "hidden md:block" : ""}`} src={iframeSrc} title={title} />
        ) : null}
      </div>
    </Modal>
  );
}
