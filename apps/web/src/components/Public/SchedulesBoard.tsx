"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Clock, Search, TrainFront } from "lucide-react";

import type { PublicSchedule, PublicScheduleStop } from "@/lib/railway-types";
import { formatCurrency, formatDuration } from "@/lib/railway-utils";
import { cn } from "@/lib/utils";

const DEPARTURE_WINDOWS = [
  { id: "all", label: "All Day" },
  { id: "morning", label: "Morning" },
  { id: "afternoon", label: "Afternoon" },
  { id: "night", label: "Night" },
] as const;

type DepartureWindowId = (typeof DEPARTURE_WINDOWS)[number]["id"];

// Buckets a departure time into the board's day-part filters.
function getDepartureWindow(time: string): Exclude<DepartureWindowId, "all"> {
  const hour = Number(time.slice(0, 2));
  if (!Number.isFinite(hour)) return "night";
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  return "night";
}

// Formats a stop timing as HH:mm with an optional merged day-offset suffix.
function stopTime(time: string | null, dayOffset: number): string {
  if (!time) return "—";
  return dayOffset > 0 ? `${time} +${dayOffset}d` : time;
}

// Builds the booking URL for the full seeded route with one default passenger.
function buildBookingHref(service: PublicSchedule): string {
  const params = new URLSearchParams({
    fromStationId: service.fromStation.id,
    toStationId: service.toStation.id,
    passengers: "1",
  });
  return `/booking/${encodeURIComponent(service.scheduleId)}?${params.toString()}`;
}

interface SchedulesBoardProps {
  services: PublicSchedule[];
  emptyMessage?: string;
}

// Corridor + departure-window filters and expandable stops for the live timetable.
export default function SchedulesBoard({ services, emptyMessage }: SchedulesBoardProps) {
  const corridorLabels = useMemo(() => {
    const labels = services.map(
      (service) => `${service.fromStation.nameEn} → ${service.toStation.nameEn}`,
    );
    return ["All Corridors", ...Array.from(new Set(labels))];
  }, [services]);

  const [corridor, setCorridor] = useState<string>("All Corridors");
  const [windowId, setWindowId] = useState<DepartureWindowId>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const activeCorridor = corridorLabels.includes(corridor) ? corridor : "All Corridors";

  const filtered = useMemo(
    () =>
      services.filter((service) => {
        const label = `${service.fromStation.nameEn} → ${service.toStation.nameEn}`;
        const corridorMatch = activeCorridor === "All Corridors" || label === activeCorridor;
        const windowMatch =
          windowId === "all" || getDepartureWindow(service.departureTime) === windowId;
        return corridorMatch && windowMatch;
      }),
    [services, activeCorridor, windowId],
  );

  const resetFilters = () => {
    setCorridor("All Corridors");
    setWindowId("all");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by corridor">
          {corridorLabels.map((item) => {
            const active = activeCorridor === item;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCorridor(item)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                  active
                    ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface",
                )}
              >
                {item}
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-dark-outline-variant/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
              Departure window
            </span>
            {DEPARTURE_WINDOWS.map((item) => {
              const active = windowId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setWindowId(item.id)}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 font-label text-label-md transition-colors duration-state-change",
                    active
                      ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                      : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
            Showing {filtered.length} of {services.length} services
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <TrainFront className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant" aria-hidden="true" />
          <p className="font-title text-title-md text-dark-on-surface">
            {services.length === 0
              ? "No scheduled services for this date"
              : "No services match these filters"}
          </p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            {services.length === 0
              ? emptyMessage || "Pick another date to view the seeded pilot timetable."
              : "Try another corridor or departure window."}
          </p>
          {services.length > 0 ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((service) => {
            const expanded = expandedId === service.scheduleId;
            const delayed = service.status === "DELAYED";
            const bookingHref = buildBookingHref(service);

            return (
              <article
                key={service.scheduleId}
                className="overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md transition-colors duration-state-change hover:border-dark-primary/50"
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-dark-surface-container-high text-dark-primary">
                      <TrainFront className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-md text-dark-on-surface">
                          {service.train.nameEn}
                        </h2>
                        <span className="rounded-md bg-dark-surface-container-high px-2 py-0.5 font-mono text-mono-sm text-dark-primary">
                          #{service.train.number}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {delayed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-container/70 px-2 py-0.5 font-mono text-mono-sm text-on-amber-container">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            DELAYED
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-container/60 px-2 py-0.5 font-mono text-mono-sm text-on-emerald-container">
                            SCHEDULED
                          </span>
                        )}
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 font-mono text-mono-sm",
                            service.bookable
                              ? "border-dark-primary/35 bg-dark-primary-container/50 text-dark-primary"
                              : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant",
                          )}
                        >
                          {service.bookable ? "BOOKABLE" : "NOT BOOKABLE"}
                        </span>
                        <span className="font-body text-body-sm text-dark-on-surface-variant">
                          {formatDuration(service.durationMinutes)} · {service.stops.length} stops
                          {service.fullRouteDistanceKm > 0
                            ? ` · ${service.fullRouteDistanceKm} km`
                            : ""}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <div className="shrink-0 text-left">
                      <p className="font-mono text-mono-lg text-dark-primary tabular-nums">
                        {service.departureTime}
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {service.fromStation.code} · {service.fromStation.nameEn}
                      </p>
                    </div>

                    <div className="flex min-w-24 flex-1 flex-col items-center gap-1">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                        {formatDuration(service.durationMinutes)}
                      </span>
                      <span className="relative flex w-full items-center" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-dark-primary" />
                        <span className="h-px flex-1 bg-dark-outline-variant" />
                        <ArrowRight className="h-3.5 w-3.5 text-dark-on-surface-variant" />
                      </span>
                    </div>

                    <div className="shrink-0 text-left">
                      <p className="font-mono text-mono-lg text-emerald tabular-nums">
                        {service.arrivalTime}
                        {service.arrivalDayOffset > 0 ? (
                          <span className="text-mono-sm"> +{service.arrivalDayOffset}d</span>
                        ) : null}
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {service.toStation.code} · {service.toStation.nameEn}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-1.5 sm:items-end">
                      <div className="flex flex-wrap gap-1">
                        {service.classes.map((coachClass) => (
                          <span
                            key={coachClass.coachType}
                            title={`${coachClass.availableSeats} of ${coachClass.totalSeats} seats available`}
                            className={cn(
                              "rounded-md border px-1.5 py-0.5 font-mono text-[10px]",
                              coachClass.bookable
                                ? "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant"
                                : "border-dark-outline-variant/60 bg-dark-surface-container-low/50 text-dark-on-surface-variant/60",
                            )}
                          >
                            {coachClass.coachLabel} · {formatCurrency(coachClass.farePerPassenger)} ·{" "}
                            {coachClass.availableSeats > 0
                              ? `${coachClass.availableSeats} seats`
                              : "sold out"}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/70 px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedId(expanded ? null : service.scheduleId)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
                  >
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")}
                      aria-hidden="true"
                    />
                    {expanded ? "Hide stops" : "View stops"}
                  </button>

                  {service.bookable ? (
                    <Link
                      href={bookingHref}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-dark-primary px-3 py-1.5 font-label text-label-md text-dark-on-primary shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      Book seats
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface-variant">
                      Not bookable
                    </span>
                  )}
                </div>

                {expanded && (
                  <div className="border-t border-dark-outline-variant/70 bg-dark-surface-container-low/50 px-4 py-3 sm:px-5">
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                      Route stops
                    </p>
                    <ol className="mt-2 flex flex-col gap-2">
                      {service.stops.map((stop: PublicScheduleStop, index: number) => (
                        <li
                          key={`${stop.stationId}-${stop.stopOrder}`}
                          className="flex flex-wrap items-center gap-2"
                        >
                          <span className="font-body text-body-sm text-dark-on-surface">
                            {stop.nameEn}{" "}
                            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                              ({stop.code})
                            </span>
                          </span>
                          <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                            {index === 0
                              ? stopTime(
                                  stop.departureTime ?? stop.arrivalTime,
                                  stop.dayOffset,
                                )
                              : index === service.stops.length - 1
                                ? stopTime(stop.arrivalTime ?? stop.departureTime, stop.dayOffset)
                                : stopTime(stop.arrivalTime, stop.dayOffset)}
                          </span>
                          {index < service.stops.length - 1 && (
                            <ArrowRight
                              className="h-3 w-3 text-dark-on-surface-variant"
                              aria-hidden="true"
                            />
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
