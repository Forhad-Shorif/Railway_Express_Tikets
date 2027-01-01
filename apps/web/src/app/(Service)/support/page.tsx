import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import SupportCenter from "@/components/Public/SupportCenter";
import TrustShell from "@/components/Public/TrustShell";

export const metadata: Metadata = {
  title: "Help & Support | World Railway",
  description: "Help topics, FAQs, and a demo support ticket form for World Railway.",
};

export default function SupportPage() {
  return (
    <TrustShell active="support" badge="HELP">
      <PageHeader
        eyebrow="SUPPORT CENTER · DEMO INBOX"
        title="Help & Support Center"
        description="Instant answers for seat holds, refunds, schedule changes, and how to reach support."
        actions={
          <Link
            href="#ticket-form"
            className="inline-flex items-center gap-2 rounded-xl bg-dark-primary px-4 py-2.5 font-label text-label-md text-dark-on-primary shadow-[0_0_20px_rgba(34,211,238,0.3)] transition-opacity hover:opacity-90"
          >
            <LifeBuoy className="h-4 w-4" aria-hidden="true" />
            Open support ticket
          </Link>
        }
      />

      <DemoBanner>
        Demo support center — help articles are static guidance and the ticket form does not send
        messages yet. For urgent help, use the contact details in the footer.
      </DemoBanner>

      <SupportCenter />
    </TrustShell>
  );
}
