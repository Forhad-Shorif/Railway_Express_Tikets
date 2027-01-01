import type { Metadata } from "next";

import SecurityContent from "@/components/Public/SecurityContent";

export const metadata: Metadata = {
  title: "Security & Trust | World Railway",
  description: "Overview of MVP access-control, seat-locking, and payment-verification design.",
};

export default function SecurityPage() {
  return <SecurityContent />;
}
