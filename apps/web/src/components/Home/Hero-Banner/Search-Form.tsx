"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeftRight,
  ChevronDown,
  MapPin,
  Search,
  TrainFront,
} from "lucide-react";

import type {
  CoachClassOption,
  PopularRoute,
  PublicStation,
} from "@/lib/railway-types";
import { getDhakaDateString } from "@/lib/railway-utils";
import { cn } from "@/lib/utils";

const SEAT_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;

export interface TrainSearchValues {
  fromStation: string;
  toStation: string;
  journeyDate: string;
  passengers: string;
  travelClass: string;
}

interface SearchFormProps {
  stations: PublicStation[];
  coachClasses: CoachClassOption[];
  quickRoutes: PopularRoute[];
  initialValues?: Partial<TrainSearchValues>;
  embedded?: boolean;
  title?: string;
}

const labelClass = "font-label text-label-md text-dark-on-surface-variant";
const controlClass =
  "h-11 w-full rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-md text-dark-on-surface outline-none transition-colors duration-state-change placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]";

// Real catalog-driven search form; submitting routes to /search with query params.
export default function SearchForm({
  stations,
  coachClasses,
  quickRoutes,
  initialValues,
  embedded = false,
  title = "Find your train",
}: SearchFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<TrainSearchValues>(() => {
    const stationIds = new Set(stations.map((station) => station.id));
    const fallbackFrom =
      stations.find((station) => station.code === "DAC")?.id ?? stations[0]?.id ?? "";
    const fallbackTo =
      stations.find((station) => station.code === "CGP" && station.id !== fallbackFrom)?.id ??
      stations.find((station) => station.id !== fallbackFrom)?.id ??
      "";

    const requestedFrom =
      initialValues?.fromStation && stationIds.has(initialValues.fromStation)
        ? initialValues.fromStation
        : fallbackFrom;
    const requestedTo =
      initialValues?.toStation &&
      stationIds.has(initialValues.toStation) &&
      initialValues.toStation !== requestedFrom
        ? initialValues.toStation
        : fallbackTo;
    const requestedClass = initialValues?.travelClass;
    const validClass =
      requestedClass === "ALL" ||
      coachClasses.some((item) => item.code === requestedClass);

    return {
      fromStation: requestedFrom,
      toStation: requestedTo,
      journeyDate: initialValues?.journeyDate || getDhakaDateString(1),
      passengers:
        initialValues?.passengers && /^[1-8]$/.test(initialValues.passengers)
          ? initialValues.passengers
          : "2",
      travelClass: validClass && requestedClass ? requestedClass : "ALL",
    };
  });

  const sameStation = form.fromStation === form.toStation;
  const catalogReady = stations.length > 0;

  const updateField = (field: keyof TrainSearchValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSwap = () => {
    setForm((prev) => ({
      ...prev,
      fromStation: prev.toStation,
      toStation: prev.fromStation,
    }));
  };

  const handleQuickRoute = (route: PopularRoute) => {
    setForm((prev) => ({
      ...prev,
      fromStation: route.fromStation.id,
      toStation: route.toStation.id,
    }));
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!catalogReady || sameStation || !form.fromStation || !form.toStation) return;

    const params = new URLSearchParams({
      fromStationId: form.fromStation,
      toStationId: form.toStation,
      date: form.journeyDate,
      passengers: form.passengers,
    });
    if (form.travelClass !== "ALL") params.set("coachType", form.travelClass);
    router.push(`/search?${params.toString()}`);
  };

  return (
    <section
      id="train-search"
      aria-label="Search Trains"
      className={cn(
        "scroll-mt-20 border-b border-dark-outline-variant bg-dark-surface-container-low/40",
        embedded ? "py-0" : "py-6 sm:py-8",
      )}
    >
      <div className={cn("mx-auto max-w-6xl", embedded ? "px-0" : "px-4 sm:px-6")}>
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 shadow-xl backdrop-blur-md sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrainFront className="h-4.5 w-4.5 text-dark-primary" aria-hidden="true" />
              <h2 className="font-title text-title-md text-dark-on-surface">
                {title}
              </h2>
            </div>
            <span className="hidden font-mono text-mono-sm text-dark-on-surface-variant sm:inline">
              Asia/Dhaka (GMT+6) · Direct routes · 1–8 passengers
            </span>
          </div>

          {!catalogReady ? (
            <p
              role="alert"
              className="rounded-md border border-dark-error/60 bg-dark-error-container/60 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              Station list is unavailable right now. Please try again shortly.
            </p>
          ) : null}

          {sameStation && catalogReady ? (
            <p
              role="alert"
              className="rounded-md border border-dark-error/60 bg-dark-error-container/60 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              Origin and destination stations must differ.
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-12 lg:items-end">
            {/* Origin, swap, and destination grouped for clean tablet/desktop rows */}
            <div className="grid grid-cols-1 items-end gap-2 sm:col-span-3 sm:grid-cols-[1fr_auto_1fr] lg:col-span-7">
              <label className="flex flex-col gap-1.5">
                <span className={labelClass}>From station</span>
                <span className="relative flex items-center">
                  <TrainFront
                    className="pointer-events-none absolute left-3 h-4 w-4 text-dark-primary"
                    aria-hidden="true"
                  />
                  <select
                    value={form.fromStation}
                    onChange={(event) => updateField("fromStation", event.target.value)}
                    disabled={!catalogReady}
                    className={cn(
                      controlClass,
                      "cursor-pointer appearance-none pr-9 pl-9 disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    {stations.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.nameEn} ({station.code})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 h-4 w-4 text-dark-on-surface-variant"
                    aria-hidden="true"
                  />
                </span>
              </label>

              <button
                type="button"
                onClick={handleSwap}
                disabled={!catalogReady}
                aria-label="Swap origin and destination"
                className="grid h-9 w-9 justify-self-center rounded-md border border-dark-outline-variant bg-dark-surface-container-low text-dark-primary transition-colors duration-state-change hover:border-dark-primary hover:bg-dark-primary-container/40 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:w-10"
              >
                <ArrowLeftRight className="mx-auto h-4 w-4" aria-hidden="true" />
              </button>

              <label className="flex flex-col gap-1.5">
                <span className={labelClass}>To station</span>
                <span className="relative flex items-center">
                  <MapPin
                    className="pointer-events-none absolute left-3 h-4 w-4 text-emerald"
                    aria-hidden="true"
                  />
                  <select
                    value={form.toStation}
                    onChange={(event) => updateField("toStation", event.target.value)}
                    disabled={!catalogReady}
                    className={cn(
                      controlClass,
                      "cursor-pointer appearance-none pr-9 pl-9 disabled:cursor-not-allowed disabled:opacity-60",
                    )}
                  >
                    {stations.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.nameEn} ({station.code})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    className="pointer-events-none absolute right-3 h-4 w-4 text-dark-on-surface-variant"
                    aria-hidden="true"
                  />
                </span>
              </label>
            </div>

            <label className="flex flex-col gap-1.5 lg:col-span-2">
              <span className={labelClass}>Journey date</span>
              <input
                type="date"
                value={form.journeyDate}
                min={getDhakaDateString(0)}
                onChange={(event) => updateField("journeyDate", event.target.value)}
                className={cn(
                  controlClass,
                  "font-mono text-mono-sm tabular-nums sm:text-mono-md",
                )}
              />
            </label>

            <label className="flex flex-col gap-1.5 lg:col-span-1">
              <span className={labelClass}>Seats</span>
              <span className="relative flex items-center">
                <select
                  value={form.passengers}
                  onChange={(event) => updateField("passengers", event.target.value)}
                  className={cn(
                    controlClass,
                    "cursor-pointer appearance-none pr-7 pl-3 text-center font-mono text-mono-md tabular-nums",
                  )}
                >
                  {SEAT_OPTIONS.map((seat) => (
                    <option key={seat} value={seat}>
                      {seat}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 h-4 w-4 text-dark-on-surface-variant"
                  aria-hidden="true"
                />
              </span>
            </label>

            <button
              type="submit"
              disabled={!catalogReady || sameStation || !form.fromStation || !form.toStation}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-dark-primary px-4 font-label text-label-lg whitespace-nowrap text-dark-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 lg:col-span-2 dark:shadow-[0_0_16px_rgba(34,211,238,0.28)]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Search Trains
            </button>

            <div className="flex flex-col gap-3 border-t border-dark-outline-variant pt-3.5 sm:col-span-3 lg:col-span-12 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <label className="inline-flex items-center gap-2">
                  <span className={labelClass}>Coach class</span>
                  <span className="relative flex items-center">
                    <select
                      value={form.travelClass}
                      onChange={(event) => updateField("travelClass", event.target.value)}
                      className="h-8 cursor-pointer appearance-none rounded-md border border-dark-outline-variant bg-dark-surface-container-low pr-8 pl-2.5 font-body text-body-sm text-dark-on-surface outline-none transition-colors duration-state-change focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]"
                    >
                      <option value="ALL">All classes</option>
                      {coachClasses.map((coachClass) => (
                        <option key={coachClass.code} value={coachClass.code}>
                          {coachClass.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-dark-on-surface-variant"
                      aria-hidden="true"
                    />
                  </span>
                </label>

                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked
                    readOnly
                    disabled
                    className="h-4 w-4 rounded border-dark-outline-variant accent-dark-primary"
                  />
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Direct routes only (MVP)
                  </span>
                </label>
              </div>

              {quickRoutes.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 font-body text-body-sm text-dark-on-surface-variant">
                    Quick routes
                  </span>
                  {quickRoutes.map((route) => {
                    const active =
                      form.fromStation === route.fromStation.id &&
                      form.toStation === route.toStation.id;

                    return (
                      <button
                        key={route.id}
                        type="button"
                        onClick={() => handleQuickRoute(route)}
                        className={cn(
                          "rounded-full border px-2.5 py-1 font-mono text-mono-sm transition-colors duration-state-change",
                          active
                            ? "border-dark-primary bg-dark-primary-container/60 text-dark-on-primary-container"
                            : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:border-dark-primary hover:text-dark-primary",
                        )}
                      >
                        {route.fromStation.code} → {route.toStation.code}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
