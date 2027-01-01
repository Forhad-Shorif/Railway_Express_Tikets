import type { Metadata } from "next";
import Link from "next/link";
import { Activity, Bell, Clock, TrainFront } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import SchedulesBoard from "@/components/Public/SchedulesBoard";
import { SCHEDULE_SERVICES } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Train Schedules | World Railway",
  description: "Browse sample intercity train schedules, station stops, and off-day timetables.",
};

const SUMMARY_STATS = [
  { label: "Active services", value: "6 Intercity", note: "4 major corridors" },
  { label: "On-time rate", value: "96.4%", note: "Sample network metric" },
  { label: "Next departure", value: "06:35 · #709", note: "Parabat · Platform 3" },
  { label: "Active advisories", value: "1 Route delay", note: "Sylhet corridor +15m" },
];

export default function SchedulesPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="ASIA/DHAKA (GMT+6) · INTERCITY TIMETABLE"
        title="Intercity train schedules"
        description="Departure, arrival, station stops, and off-day timetable across sample Bangladesh corridors."
        actions={
          <>
            <Link
              href="/train-status"
              className="inline-flex items-center gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
            >
              <Activity className="h-4 w-4 text-dark-primary" aria-hidden="true" />
              Live status
            </Link>
            <Link
              href="/notices"
              className="inline-flex items-center gap-2 rounded-lg bg-dark-primary px-3.5 py-2 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              Service notices (2)
            </Link>
          </>
        }
      />

      <DemoBanner>
        Demo timetable — these services, fares, and station times are static sample data. A live
        schedules API is not connected yet.
      </DemoBanner>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {SUMMARY_STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md"
          >
            <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
              {stat.label}
            </p>
            <p className="mt-1.5 font-title text-title-lg text-dark-on-surface">{stat.value}</p>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">{stat.note}</p>
          </div>
        ))}
      </div>

      <SchedulesBoard services={SCHEDULE_SERVICES} />

      <p className="flex items-center gap-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
        <Clock className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
        All times shown in Asia/Dhaka (GMT+6).
        <TrainFront className="ml-2 h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
        Sample schedule data.
      </p>
    </div>
  );
}
