import type { Metadata } from "next";

import SecurityContent from "@/components/Public/SecurityContent";

export const metadata: Metadata = {
  title: "Security & Trust | World Railway",
  description: "Overview of MVP access-control, seat-locking, and payment-verification design.",
  alternates: { canonical: "/securtiy" },
};

export default function SecurityAliasPage() {
  return <SecurityContent />;
}
