"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  TrainFront,
} from "lucide-react";

import type { TrainSearchResponse } from "@/lib/railway-types";
import {
  arrivalSuffix,
  formatCurrency,
  formatJourneyDate,
} from "@/lib/railway-utils";
import { cn } from "@/lib/utils";

type SortKey = "departure" | "arrival" | "duration" | "fare";

interface SearchResultsProps {
  results: TrainSearchResponse["results"];
  query: TrainSearchResponse["query"];
}

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "departure", label: "Earliest departure" },
  { value: "arrival", label: "Earliest arrival" },
  { value: "duration", label: "Shortest duration" },
  { value: "fare", label: "Lowest fare" },
];

// Renders direct search results with client-side sorting and per-class booking links.
export default function SearchResults({ results, query }: SearchResultsProps) {
  const [sortBy, setSortBy] = useState<SortKey>("departure");

  const sortedResults = useMemo(() => {
    const list = [...results];
    list.sort((a, b) => {
      if (sortBy === "arrival") return a.arrivalAt.localeCompare(b.arrivalAt);
      if (sortBy === "duration") return a.durationMinutes - b.durationMinutes;
      if (sortBy === "fare") {
        return Math.min(...a.classes.map((c) => c.farePerPassenger)) -
          Math.min(...b.classes.map((c) => c.farePerPassenger));
      }
      return a.departureAt.localeCompare(b.departureAt);
    });
    return list;
  }, [results, sortBy]);

  return (
    <section aria-label="Search results" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-mono-sm text-dark-primary uppercase">
            {query.fromStation.nameEn} ({query.fromStation.code}) →{" "}
            {query.toStation.nameEn} ({query.toStation.code})
          </p>
          <h2 className="mt-1 font-headline text-headline-md text-dark-on-surface">
            {results.length} direct {results.length === 1 ? "train" : "trains"} found
          </h2>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            {formatJourneyDate(query.journeyDate)} · {query.passengers} passenger
            {query.passengers === 1 ? "" : "s"}
            {query.coachType ? ` · ${query.coachType} class` : " · all classes"}
          </p>
        </div>

        <label className="flex items-center gap-2">
          <span className="font-body text-body-sm text-dark-on-surface-variant">Sort by</span>
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value as SortKey)}
            className="h-9 cursor-pointer rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-sm text-dark-on-surface outline-none focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-col gap-4">
        {sortedResults.map((result) => {
          return (
            <article
              key={result.scheduleId}
              className="overflow-hidden rounded-xl border border-dark-outline-variant/90 bg-gradient-to-b from-dark-surface to-dark-surface-container-low shadow-[var(--surface-card-shadow)]"
            >
              <div className="flex flex-col gap-4 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dark-primary/30 bg-dark-primary-container/50 text-dark-primary">
                      <TrainFront className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-title text-title-lg text-dark-on-surface">
                        {result.train.nameEn}
                      </h3>
                      <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                        TRAIN {result.train.number} · {result.train.type}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/35 bg-emerald-container/45 px-2.5 py-1 font-mono text-mono-sm text-on-emerald-container">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {Math.floor(result.durationMinutes / 60)}h{" "}
                    {result.durationMinutes % 60}m
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low/70 p-3.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
                  <div>
                    <p className="font-mono text-title-lg text-dark-on-surface tabular-nums">
                      {result.departureTime}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                      <MapPin className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
                      {result.fromStation.nameEn} ({result.fromStation.code})
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
                    <span className="h-px flex-1 bg-dark-outline-variant sm:w-20 sm:flex-none" />
                    <span className="font-mono text-mono-sm text-dark-primary">
                      {formatJourneyDate(result.journeyDate)}
                    </span>
                    <span className="h-px flex-1 bg-dark-outline-variant sm:w-20 sm:flex-none" />
                  </div>
                  <div className="sm:text-right">
                    <p className="font-mono text-title-lg text-dark-on-surface tabular-nums">
                      {result.arrivalTime}
                      <span className="ml-1 font-mono text-mono-sm text-dark-primary">
                        {arrivalSuffix(result.arrivalDayOffset)}
                      </span>
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant sm:justify-end">
                      <MapPin className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                      {result.toStation.nameEn} ({result.toStation.code})
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  {result.classes.map((trainClass) => {
                    const bookingQuery = new URLSearchParams({
                      fromStationId: result.fromStation.id,
                      toStationId: result.toStation.id,
                      date: result.journeyDate,
                      passengers: String(query.passengers),
                      coachType: trainClass.coachType,
                    });
                    const bookingHref = `/booking/${result.scheduleId}?${bookingQuery.toString()}`;

                    return (
                      <div
                        key={trainClass.coachType}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dark-outline-variant/80 bg-dark-surface-container-low/50 px-3.5 py-3"
                      >
                        <div className="min-w-0">
                          <p className="font-label text-label-lg text-dark-on-surface">
                            {trainClass.coachLabel}
                          </p>
                          <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                            {formatCurrency(trainClass.farePerPassenger)} / passenger ·{" "}
                            <span className="text-dark-primary">
                              {formatCurrency(trainClass.totalFare)} total
                            </span>
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={cn(
                              "font-mono text-mono-sm",
                              trainClass.availableSeats > 10
                                ? "text-emerald"
                                : trainClass.availableSeats > 0
                                  ? "text-on-amber-container"
                                  : "text-dark-error",
                            )}
                          >
                            {trainClass.availableSeats > 0
                              ? `${trainClass.availableSeats} seats left`
                              : "Sold out"}
                          </span>
                          {trainClass.bookable ? (
                            <Link
                              href={bookingHref}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-dark-primary px-3 py-1.5 font-label text-label-md text-dark-on-primary shadow-[0_0_14px_rgba(34,211,238,0.22)] transition-opacity hover:opacity-90"
                            >
                              Book
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          ) : (
                            <span className="rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface-variant">
                              {trainClass.availableSeats > 0
                                ? `Only ${trainClass.availableSeats} left`
                                : "Unavailable"}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {result.stops.length > 2 ? (
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-mono-sm text-dark-on-surface-variant">
                    <span className="text-dark-primary">Stops:</span>
                    {result.stops.map((stop, index) => (
                      <span key={stop.stationId} className="inline-flex items-center gap-1">
                        {index > 0 ? <span aria-hidden="true">→</span> : null}
                        {stop.code}
                        {stop.arrivalTime ? ` ${stop.arrivalTime}` : ""}
                      </span>
                    ))}
                  </p>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
