import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import FleetDirectory from "@/components/Public/FleetDirectory";
import PageHeader from "@/components/Public/PageHeader";
import { FLEET_TRAINS } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "All Trains | World Railway",
  description: "Browse the sample intercity fleet directory with coaches, classes, and fares.",
};

export default function TrainsPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="FLEET DIRECTORY · DEMO DATA"
        title="All trains"
        description="Browse sample intercity trains, routes, coach counts, classes, and starting fares."
        actions={
          <Link
            href="/schedules"
            className="inline-flex items-center gap-2 rounded-lg bg-dark-primary px-3.5 py-2 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
          >
            View timetable
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <DemoBanner>
        Demo fleet directory — train details below are sample data. Fleet records are managed from
        the admin dashboard once the trains API is connected.
      </DemoBanner>

      <FleetDirectory trains={FLEET_TRAINS} />
    </div>
  );
}
