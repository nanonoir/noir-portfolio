import type { LocalizedString } from "@/lib/i18n";
import type { ServiceFormId } from "../lib/schemas";

/**
 * Shape the meeting flow still imports from this module (`origin: "service"`).
 * The modal that constructed these targets is gone. The type stays here so
 * that import path does not move.
 */
export type ServiceRequestTarget = {
  description: LocalizedString;
  features: LocalizedString[];
  id: ServiceFormId;
  title: LocalizedString;
};
