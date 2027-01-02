import type { Metadata } from "next";
import Link from "next/link";
import { Activity, CalendarDays, Clock, Search, TrainFront, TriangleAlert } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import SchedulesBoard from "@/components/Public/SchedulesBoard";
import { getPublicSchedules } from "@/lib/railway-api";
import { formatJourneyDate, getDhakaDateString } from "@/lib/railway-utils";

export const metadata: Metadata = {
  title: "Train Schedules | World Railway",
  description:
    "Browse seeded pilot intercity train schedules, station stops, fares and class availability.",
};

type SchedulesPageParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// Server-rendered timetable board backed by the seeded catalog schedules API.
export default async function SchedulesPage({
  searchParams,
}: {
  searchParams: SchedulesPageParams;
}) {
  const params = await searchParams;
  const today = getDhakaDateString();
  const requestedDate = firstParam(params.date)?.trim() ?? "";
  const selectedDate = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : today;
  const result = await getPublicSchedules(selectedDate);
  const data = result.ok ? result.data : undefined;

  const stats = data
    ? [
        {
          label: "Scheduled services",
          value: String(data.summary.schedules),
          note: formatJourneyDate(data.date),
        },
        {
          label: "Trains",
          value: String(data.summary.trains),
          note: "Active seeded fleet",
        },
        {
          label: "Corridors",
          value: String(data.summary.routes),
          note: "Direct full routes",
        },
        {
          label: "Bookable now",
          value: String(data.summary.bookable),
          note: "Departing later today",
        },
      ]
    : [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="ASIA/DHAKA (GMT+6) · PILOT TIMETABLE"
        title="Intercity train schedules"
        description="Browse seeded pilot intercity schedules, station stops, class fares and live seat availability for a selected date."
        actions={
          <>
            <Link
              href="/train-status"
              className="inline-flex items-center gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
            >
              <Activity className="h-4 w-4 text-dark-primary" aria-hidden="true" />
              Status (demo)
            </Link>
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-lg bg-dark-primary px-3.5 py-2 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search trains
            </Link>
          </>
        }
      />

      <DemoBanner>
        Seeded pilot timetable — these services, fares, and station times are demo data, not official
        Bangladesh Railway schedules. Availability is read live from the booking API.
      </DemoBanner>

      <div className="flex flex-col gap-3 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md sm:flex-row sm:items-end sm:justify-between">
        <form action="/schedules" method="get" className="flex flex-wrap items-end gap-2">
          <label className="flex flex-col gap-1">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
              Journey date
            </span>
            <input
              type="date"
              name="date"
              defaultValue={selectedDate}
              min={today}
              className="h-10 rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-sm text-dark-on-surface outline-none focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]"
            />
          </label>
          <button
            type="submit"
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-dark-primary px-3.5 font-label text-label-md text-dark-on-primary transition-opacity hover:opacity-90"
          >
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            View schedule
          </button>
          {selectedDate !== today ? (
            <Link
              href="/schedules"
              className="inline-flex h-10 items-center rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-3.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
            >
              Today
            </Link>
          ) : null}
        </form>
        <p className="font-mono text-mono-sm text-dark-on-surface-variant">
          Showing {formatJourneyDate(selectedDate)} · Asia/Dhaka
        </p>
      </div>

      {!result.ok || !data ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-4 py-3 font-body text-body-sm text-dark-on-error-container"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>{result.error || "Schedules could not be loaded right now. Please try again shortly."}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md"
              >
                <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                  {stat.label}
                </p>
                <p className="mt-1.5 font-title text-title-lg text-dark-on-surface">{stat.value}</p>
                <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                  {stat.note}
                </p>
              </div>
            ))}
          </div>

          <SchedulesBoard
            services={data.schedules}
            emptyMessage="No pilot schedules are seeded for this date. Try today or another date within the 46-day seeded window."
          />
        </>
      )}

      <p className="flex flex-wrap items-center gap-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
        <Clock className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
        All times shown in Asia/Dhaka (GMT+6).
        <TrainFront className="ml-2 h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
        Seeded pilot timetable.
      </p>
    </div>
  );
}
