"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Clock, Search, TrainFront } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  CORRIDORS,
  DEPARTURE_WINDOWS,
  type ScheduleService,
} from "@/lib/public-data";

interface SchedulesBoardProps {
  services: ScheduleService[];
}

// Corridor + departure-window filters and expandable stops for the timetable.
export default function SchedulesBoard({ services }: SchedulesBoardProps) {
  const [corridor, setCorridor] = useState<string>(CORRIDORS[0]);
  const [windowId, setWindowId] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      services.filter((service) => {
        const corridorMatch = corridor === CORRIDORS[0] || service.corridor === corridor;
        const windowMatch = windowId === "all" || service.window === windowId;
        return corridorMatch && windowMatch;
      }),
    [services, corridor, windowId]
  );

  const resetFilters = () => {
    setCorridor(CORRIDORS[0]);
    setWindowId("all");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by corridor">
          {CORRIDORS.map((item) => {
            const active = corridor === item;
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
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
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
                      : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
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
          <p className="font-title text-title-md text-dark-on-surface">No services match these filters</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Try another corridor or departure window.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((service) => {
            const expanded = expandedId === service.id;
            const delayed = service.status === "delayed";

            return (
              <article
                key={service.id}
                className="overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md transition-colors duration-state-change hover:border-dark-primary/50"
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-dark-surface-container-high text-dark-primary">
                      <TrainFront className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-title text-title-md text-dark-on-surface">{service.name}</h2>
                        <span className="rounded-md bg-dark-surface-container-high px-2 py-0.5 font-mono text-mono-sm text-dark-primary">
                          #{service.number}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        {delayed ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-container/70 px-2 py-0.5 font-mono text-mono-sm text-on-amber-container">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            {service.statusNote}
                          </span>
                        ) : (
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 font-mono text-mono-sm",
                              service.status === "non-stop"
                                ? "bg-dark-primary-container/70 text-dark-on-primary-container"
                                : "bg-emerald-container/60 text-on-emerald-container"
                            )}
                          >
                            {service.status === "non-stop" ? "NON-STOP" : "ON TIME"}
                          </span>
                        )}
                        <span className="rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-2 py-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                          Off: {service.offDay}
                        </span>
                        <span className="font-body text-body-sm text-dark-on-surface-variant">
                          {service.summary}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                    <div className="shrink-0 text-left">
                      <p className="font-mono text-mono-lg text-dark-primary tabular-nums">
                        {service.departure}
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {service.fromCode} · {service.fromCity}
                      </p>
                    </div>

                    <div className="flex min-w-24 flex-1 flex-col items-center gap-1">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                        {service.duration}
                      </span>
                      <span className="relative flex w-full items-center" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-dark-primary" />
                        <span className="h-px flex-1 bg-dark-outline-variant" />
                        <ArrowRight className="h-3.5 w-3.5 text-dark-on-surface-variant" />
                      </span>
                    </div>

                    <div className="shrink-0 text-left">
                      <p className="font-mono text-mono-lg text-emerald tabular-nums">
                        {service.arrival}
                        {service.arrivalNextDay ? <span className="text-mono-sm"> +1d</span> : null}
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {service.toCode} · {service.toCity}
                      </p>
                    </div>

                    <div className="flex flex-col items-start gap-1.5 sm:items-end">
                      <div className="flex flex-wrap gap-1">
                        {service.classes.map((coachClass) => (
                          <span
                            key={coachClass}
                            className="rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-1.5 py-0.5 font-mono text-[10px] text-dark-on-surface-variant"
                          >
                            {coachClass}
                          </span>
                        ))}
                      </div>
                      <p className="font-mono text-mono-sm text-dark-on-surface">
                        From ৳{service.fareFrom}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/70 px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedId(expanded ? null : service.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
                  >
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")}
                      aria-hidden="true"
                    />
                    {expanded ? "Hide stops" : "View stops"}
                  </button>

                  {delayed ? (
                    <Link
                      href="/train-status"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-dark-primary px-3 py-1.5 font-label text-label-md text-dark-on-primary shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
                    >
                      Track status
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ) : (
                    <Link
                      href="/#train-search"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-dark-primary px-3 py-1.5 font-label text-label-md text-dark-on-primary shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
                    >
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      Book seats
                    </Link>
                  )}
                </div>

                {expanded && (
                  <div className="border-t border-dark-outline-variant/70 bg-dark-surface-container-low/50 px-4 py-3 sm:px-5">
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                      Route stops
                    </p>
                    <ol className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                      {service.stops.map((stop, index) => (
                        <li key={`${stop.station}-${stop.time}`} className="flex items-center gap-2">
                          <span className="font-body text-body-sm text-dark-on-surface">
                            {stop.station}{" "}
                            <span className="font-mono text-mono-sm text-dark-primary tabular-nums">
                              ({stop.time})
                            </span>
                          </span>
                          {index < service.stops.length - 1 && (
                            <ArrowRight className="h-3 w-3 text-dark-on-surface-variant" aria-hidden="true" />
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
