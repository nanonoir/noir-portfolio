"use client";

import { HandwrittenIcon } from "@/components/ui/handwritten-icon";
import { Toaster } from "@/components/ui/raw/sonner";

/** One toaster for the document. Meetings do not emit toasts. */
export function PortfolioToaster() {
  return (
    <Toaster
      icons={{
        success: <HandwrittenIcon className="size-4" icon="check" />,
        error: <HandwrittenIcon className="size-4" icon="networkError" />,
        warning: <HandwrittenIcon className="size-4" icon="warning" />,
      }}
    />
  );
}
