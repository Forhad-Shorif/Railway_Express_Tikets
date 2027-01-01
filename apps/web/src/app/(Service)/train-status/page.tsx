import type { Metadata } from "next";
import Link from "next/link";
import { Bell } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import StatusBoard from "@/components/Public/StatusBoard";
import { LIVE_TRAINS } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Live Train Status | World Railway",
  description: "Preview the train running status interface with clearly labeled demo telemetry.",
};

export default function TrainStatusPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="DEMO TELEMETRY · LIVE FEED UNAVAILABLE"
        title="Live train running status"
        description="Preview how locomotive speed, signal blocks, coach consists, and station ETAs will appear once a verified telemetry feed is connected."
        tone="amber"
        actions={
          <Link
            href="/notices"
            className="inline-flex items-center gap-2 rounded-lg bg-dark-primary px-3.5 py-2 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            View service notices
          </Link>
        }
      />

      <DemoBanner>
        Live train tracking is not connected. Every speed, signal block, and ETA below is sample
        data shown only to demonstrate the interface.
      </DemoBanner>

      <StatusBoard trains={LIVE_TRAINS} />
    </div>
  );
}
