import type { Metadata } from "next";

import { RawProbe } from "./raw-probe";

// Temporary Foundation probe (Checkpoint 1): proves RAW on the upgraded
// frameworks and in both themes. Not linked, not indexed; removed in cleanup.
export const metadata: Metadata = {
  title: "RAW probe",
  robots: { index: false, follow: false },
};

export default function RawProbePage() {
  return <RawProbe />;
}
