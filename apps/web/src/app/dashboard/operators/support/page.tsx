import type { Metadata } from "next";

import SupportManager from "@/components/Dashboards/Operator/SupportManager";

export const metadata: Metadata = {
  title: "Operator Support & Notices | World Railway",
  description: "Sample scoped support queue, ticket replies, and operational advisories.",
};

export default function OperatorSupportPage() {
  return <SupportManager />;
}
