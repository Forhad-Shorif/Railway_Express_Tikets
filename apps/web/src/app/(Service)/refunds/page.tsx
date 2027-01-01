import type { Metadata } from "next";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import RefundCenter from "@/components/Public/RefundCenter";
import TrustShell from "@/components/Public/TrustShell";

export const metadata: Metadata = {
  title: "Refunds & Claims | World Railway",
  description: "Estimate cancellation refunds and preview the sample refund claims ledger.",
};

const REFUND_HIGHLIGHTS = [
  { label: "Cancellation policy", value: "100%", note: "Sample rule for train cancelled / delayed > 3h" },
  { label: "MFS settlement target", value: "< 15 min", note: "Illustrative only — not live" },
  { label: "Sample ledger", value: "4 claims", note: "Demo payout tracking" },
];

export default function RefundsPage() {
  return (
    <TrustShell active="refunds" badge="REFUNDS">
      <PageHeader
        eyebrow="AUTOMATED REFUND & CLAIM PREVIEW"
        title="Refunds & Claims Center"
        description="Estimate a cancellation refund, preview a duplicate-charge or delay claim, and review sample payout tracking across bKash, Nagad, and card rails."
      />

      <DemoBanner>
        Demo calculator and sample ledger — no refund or payment API is connected, and submitted
        claims are not sent or stored.
      </DemoBanner>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {REFUND_HIGHLIGHTS.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md"
          >
            <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
              {item.label}
            </p>
            <p className="mt-1 font-title text-title-lg text-dark-primary">{item.value}</p>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">{item.note}</p>
          </div>
        ))}
      </div>

      <RefundCenter />
    </TrustShell>
  );
}
