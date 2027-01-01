"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search, TrainFront } from "lucide-react";

import { cn } from "@/lib/utils";
import type { FleetStatus, FleetTrain } from "@/lib/public-data";

const STATUS_TABS: { id: "all" | FleetStatus; label: string }[] = [
  { id: "all", label: "All trains" },
  { id: "active", label: "Active" },
  { id: "maintenance", label: "Maintenance" },
];

// Search and status filter for the read-only public fleet directory.
export default function FleetDirectory({ trains }: { trains: FleetTrain[] }) {
  const [status, setStatus] = useState<"all" | FleetStatus>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return trains.filter((train) => {
      const matchesStatus = status === "all" || train.status === status;
      const searchable = `${train.name} ${train.number} ${train.fromCity} ${train.toCity} ${train.classes.join(" ")}`.toLowerCase();
      return matchesStatus && (!term || searchable.includes(term));
    });
  }, [trains, status, query]);

  const resetFilters = () => {
    setStatus("all");
    setQuery("");
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter fleet status">
          {STATUS_TABS.map((tab) => {
            const active = status === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatus(tab.id)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                  active
                    ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center sm:w-64">
          <Search
            className="pointer-events-none absolute left-3 h-4 w-4 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search trains, numbers, routes..."
            aria-label="Search fleet"
            className="h-9 w-full rounded-lg border border-dark-outline-variant bg-dark-surface-container-low pr-3 pl-9 font-body text-body-sm text-dark-on-surface outline-none placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary focus:ring-1 focus:ring-dark-primary"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <TrainFront className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant" aria-hidden="true" />
          <p className="font-title text-title-md text-dark-on-surface">No trains match your search</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Try a different train name, number, or status filter.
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
          {filtered.map((train) => {
            const expanded = expandedId === train.id;
            const active = train.status === "active";
            return (
              <article
                key={train.id}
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
                          {train.name} ({train.number})
                        </h2>
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 font-mono text-[10px]",
                            active
                              ? "border-emerald/30 bg-emerald-container/60 text-on-emerald-container"
                              : "border-amber/35 bg-amber-container/70 text-on-amber-container"
                          )}
                        >
                          {active ? "ACTIVE" : "MAINTENANCE"}
                        </span>
                      </div>
                      <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                        {train.fromCity} → {train.toCity}
                      </p>
                      <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
                        {train.departure} → {train.arrival}
                        {train.arrivalNextDay ? " (+1d)" : ""} · {train.duration}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 lg:justify-end">
                    <div>
                      <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                        Capacity
                      </p>
                      <p className="font-body text-body-sm text-dark-on-surface">
                        {train.coaches} coaches · {train.seats} seats
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                        Starting fare
                      </p>
                      <p className="font-mono text-mono-md text-dark-primary tabular-nums">
                        ৳{train.fareFrom}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/70 px-4 py-3 sm:px-5">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedId(expanded ? null : train.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
                  >
                    <ChevronDown
                      className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")}
                      aria-hidden="true"
                    />
                    {expanded ? "Hide details" : "View details"}
                  </button>
                  <Link
                    href="/schedules"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-dark-primary px-3 py-1.5 font-label text-label-md text-dark-on-primary shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
                  >
                    View timetable
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <span className="ml-auto font-mono text-mono-sm text-dark-on-surface-variant">
                    {train.statusNote}
                  </span>
                </div>

                {expanded && (
                  <div className="border-t border-dark-outline-variant/70 bg-dark-surface-container-low/50 px-4 py-3 sm:px-5">
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                      Coach classes
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {train.classes.map((coachClass) => (
                        <span
                          key={coachClass}
                          className="rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-2 py-0.5 font-mono text-mono-sm text-dark-on-surface"
                        >
                          {coachClass}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 font-body text-body-sm text-dark-on-surface-variant">
                      Classes, coach counts, and seat totals are sample values and may change once
                      live fleet data is connected.
                    </p>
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
