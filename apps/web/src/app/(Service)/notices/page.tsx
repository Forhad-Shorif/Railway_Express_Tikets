import type { Metadata } from "next";
import Link from "next/link";
import { Activity } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import NoticesBoard from "@/components/Public/NoticesBoard";
import PageHeader from "@/components/Public/PageHeader";
import TrustShell from "@/components/Public/TrustShell";
import { SERVICE_NOTICES } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Service Notices & Route Alerts | World Railway",
  description: "Sample service notices covering cancellations, schedule offsets, and corridor updates.",
};

export default function NoticesPage() {
  const activeAlertCount = SERVICE_NOTICES.filter((notice) => notice.category !== "normal").length;

  return (
    <TrustShell active="notices" badge="ALERTS">
      <PageHeader
        eyebrow="NETWORK OPERATIONS FEED · DEMO DATA"
        title="Service notices & route alerts"
        description="Sample advisories for route closures, maintenance blocks, delays, and refund guidance."
        tone="amber"
        actions={
          <>
            <span className="rounded-full border border-amber/30 bg-amber-container px-3 py-1.5 font-mono text-mono-sm text-on-amber-container">
              {activeAlertCount} ACTIVE ALERTS
            </span>
            <Link
              href="/train-status"
              className="inline-flex items-center gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
            >
              <Activity className="h-4 w-4 text-dark-primary" aria-hidden="true" />
              Live status board
            </Link>
          </>
        }
      />

      <DemoBanner>
        Demo feed — these notices are sample advisories. Real service alerts will appear here once a
        notices backend is connected.
      </DemoBanner>

      <NoticesBoard notices={SERVICE_NOTICES} />
    </TrustShell>
  );
}
