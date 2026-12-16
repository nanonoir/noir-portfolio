"use client";

import { Icon } from "@/components/ui/icon";
import { Toaster } from "@/components/ui/raw/sonner";

/** One toaster for the document. Meetings do not emit toasts. */
export function PortfolioToaster() {
  return (
    <Toaster
      icons={{
        success: <Icon className="size-4" icon="check" />,
        error: <Icon className="size-4" icon="networkError" />,
        warning: <Icon className="size-4" icon="warning" />,
      }}
    />
  );
}
