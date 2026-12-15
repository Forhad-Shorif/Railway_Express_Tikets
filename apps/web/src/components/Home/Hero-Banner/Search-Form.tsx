"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  MapPin,
  Search,
  TrainFront,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

// ---------------------------------------------------------------------------
// ডেমো ডেটা — আপাতত hardcoded। পরে API থেকে আসবে (stations/schedules module)।
// ---------------------------------------------------------------------------
const STATIONS = [
  { code: "DAC", name: "Dhaka" },
  { code: "DA", name: "Airport" },
  { code: "CGP", name: "Chattogram" },
  { code: "SYL", name: "Sylhet" },
  { code: "KHL", name: "Khulna" },
  { code: "RJH", name: "Rajshahi" },
  { code: "CXB", name: "Cox's Bazar" },
] as const;

const COACH_CLASSES = [
  "All classes",
  "Snigdha",
  "AC Seat",
  "AC Berth",
  "Shovon Chair",
  "First Class",
] as const;

const SEAT_OPTIONS = ["1", "2", "3", "4", "5", "6", "7", "8"] as const;

// Figma home page er "Quick routes" chips — click korle From/To auto set hoy.
const QUICK_ROUTES = [
  { from: "DAC", to: "CGP" },
  { from: "DAC", to: "SYL" },
  { from: "DAC", to: "KHL" },
  { from: "DAC", to: "RJH" },
] as const;

// Form er data shape — page theke reuse korar jonno export kora (future API call).
export interface TrainSearchValues {
  fromStation: string;
  toStation: string;
  journeyDate: string;
  passengers: string;
  travelClass: string;
}

const INITIAL_SEARCH: TrainSearchValues = {
  fromStation: "DAC",
  toStation: "CGP",
  journeyDate: "2026-12-18",
  passengers: "2",
  travelClass: "All classes",
};

// Code ("DAC") ke display label ("Dhaka (DAC)") e convert kore.
const getStationLabel = (code: string) => {
  const station = STATIONS.find((item) => item.code === code);
  return station ? `${station.name} (${station.code})` : code;
};

// Shared field style — Figma token (dark-*) use koreche, tai light/dark dutotai match kore.
const labelClass =
  "font-label text-label-md text-dark-on-surface-variant";
const controlClass =
  "w-full rounded border border-dark-outline-variant bg-dark-surface-container-low py-2.5 pl-9 pr-9 font-body text-body-md text-dark-on-surface outline-none transition-colors duration-state-change focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]";

export default function SearchForm() {
  // Demo values diye form ready — user chaile pore API data diye replace hobe.
  const [form, setForm] = useState<TrainSearchValues>(INITIAL_SEARCH);
  const [directOnly, setDirectOnly] = useState(true);

  // Ek station eke arek station select korle Figma er moto warning dekhai.
  const sameStation = form.fromStation === form.toStation;

  // What: Ek field update kore baki value gula ager moto rakhe.
  // Why: Single state object — field ekta change korle onno gula hariye jay na.
  // How: Prev state spread kore shudhu target field er value overwrite kore.
  const updateField = (field: keyof TrainSearchValues, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // What: From ar To station porospor bodol kore.
  // Why: Return trip e abar station select korte na hoy.
  // How: Ek setState-e dutoi value swap — alada setter dile ekta purono value dhore rakhto.
  const handleSwap = () => {
    setForm((prev) => ({
      ...prev,
      fromStation: prev.toStation,
      toStation: prev.fromStation,
    }));
  };

  // What: Quick route chip click e From/To set kore.
  // Why: Common corridor ek click e select — typing lage na.
  const handleQuickRoute = (from: string, to: string) => {
    setForm((prev) => ({ ...prev, fromStation: from, toStation: to }));
  };

  // What: Form submit handle kore.
  // Why: Ekhono search API nei, tai demo confirmation dekhai.
  // How: Same station hole error state already visible, tai return kore dei.
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (sameStation) return;

    showToast.info(
      `Demo search: ${getStationLabel(form.fromStation)} → ${getStationLabel(form.toStation)}`
    );
  };

  return (
    <section
      id="train-search"
      aria-label="Search Trains"
      className="scroll-mt-24 border-b border-dark-outline-variant bg-dark-surface-container-low/40 py-8 sm:py-10"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 shadow-2xl backdrop-blur-md sm:p-6"
        >
          {/* Card header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrainFront className="h-5 w-5 text-dark-primary" />
              <h2 className="font-title text-title-md text-dark-on-surface">
                Find your train
              </h2>
            </div>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
              Asia/Dhaka (GMT+6) · Segment-verified seats
            </span>
          </div>

          {/* Validation — duita station same hole */}
          {sameStation && (
            <p
              role="alert"
              className="rounded border border-dark-error/60 bg-dark-error-container/60 px-4 py-2.5 font-body text-body-sm text-dark-on-error-container"
            >
              Origin and destination stations must differ.
            </p>
          )}

          {/* Main search fields */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end">
            {/* From station */}
            <label className="flex flex-col gap-1.5 md:col-span-3">
              <span className={labelClass}>From station</span>
              <span className="relative flex items-center">
                <TrainFront className="pointer-events-none absolute left-3 h-4 w-4 text-dark-primary" />
                <select
                  value={form.fromStation}
                  onChange={(event) =>
                    updateField("fromStation", event.target.value)
                  }
                  className={cn(
                    controlClass,
                    "cursor-pointer appearance-none pr-9"
                  )}
                >
                  {STATIONS.map((station) => (
                    <option key={station.code} value={station.code}>
                      {getStationLabel(station.code)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-dark-on-surface-variant" />
              </span>
            </label>

            {/* Swap stations */}
            <div className="md:col-span-1">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap origin and destination"
                className="grid h-[42px] w-full place-items-center rounded border border-dark-outline-variant bg-dark-surface-container-low text-dark-primary transition-colors duration-state-change hover:border-dark-primary hover:bg-dark-primary-container/40 md:w-10"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            {/* To station */}
            <label className="flex flex-col gap-1.5 md:col-span-3">
              <span className={labelClass}>To station</span>
              <span className="relative flex items-center">
                <MapPin className="pointer-events-none absolute left-3 h-4 w-4 text-emerald" />
                <select
                  value={form.toStation}
                  onChange={(event) =>
                    updateField("toStation", event.target.value)
                  }
                  className={cn(
                    controlClass,
                    "cursor-pointer appearance-none pr-9"
                  )}
                >
                  {STATIONS.map((station) => (
                    <option key={station.code} value={station.code}>
                      {getStationLabel(station.code)}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 h-4 w-4 text-dark-on-surface-variant" />
              </span>
            </label>

            {/* Journey date */}
            <label className="flex flex-col gap-1.5 md:col-span-2">
              <span className={labelClass}>Journey date</span>
              <span className="relative flex items-center">
                <input
                  type="date"
                  value={form.journeyDate}
                  onChange={(event) =>
                    updateField("journeyDate", event.target.value)
                  }
                  className={cn(
                    controlClass,
                    "pr-2 pl-3 font-mono text-mono-md tabular-nums"
                  )}
                />
              </span>
            </label>

            {/* Seats */}
            <label className="flex flex-col gap-1.5 md:col-span-1">
              <span className={labelClass}>Seats</span>
              <span className="relative flex items-center">
                <select
                  value={form.passengers}
                  onChange={(event) =>
                    updateField("passengers", event.target.value)
                  }
                  className={cn(
                    controlClass,
                    "cursor-pointer appearance-none pr-6 pl-3 text-center font-mono text-mono-md tabular-nums"
                  )}
                >
                  {SEAT_OPTIONS.map((seat) => (
                    <option key={seat} value={seat}>
                      {seat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 h-4 w-4 text-dark-on-surface-variant" />
              </span>
            </label>

            {/* Submit */}
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={sameStation}
                className="inline-flex w-full items-center justify-center gap-2 rounded bg-dark-primary px-4 py-2.5 font-label text-label-lg whitespace-nowrap text-dark-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:shadow-[0_0_16px_rgba(34,211,238,0.28)]"
              >
                <Search className="h-4 w-4" />
                Search Trains
              </button>
            </div>

            {/* Secondary row — coach class, direct only, quick routes */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dark-outline-variant pt-4 md:col-span-12">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-2">
                  <span className={labelClass}>Coach class:</span>
                  <span className="relative flex items-center">
                    <select
                      value={form.travelClass}
                      onChange={(event) =>
                        updateField("travelClass", event.target.value)
                      }
                      className="cursor-pointer appearance-none rounded border border-dark-outline-variant bg-dark-surface-container-low py-1.5 pr-8 pl-3 font-body text-body-sm text-dark-on-surface outline-none transition-colors duration-state-change focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]"
                    >
                      {COACH_CLASSES.map((coachClass) => (
                        <option key={coachClass} value={coachClass}>
                          {coachClass}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-dark-on-surface-variant" />
                  </span>
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={directOnly}
                    onChange={(event) => setDirectOnly(event.target.checked)}
                    className="h-4 w-4 rounded border-dark-outline-variant accent-dark-primary"
                  />
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    Direct routes only
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-body text-body-sm text-dark-on-surface-variant">
                  Quick routes:
                </span>
                {QUICK_ROUTES.map((route) => {
                  const active =
                    form.fromStation === route.from &&
                    form.toStation === route.to;

                  return (
                    <button
                      key={`${route.from}-${route.to}`}
                      type="button"
                      onClick={() => handleQuickRoute(route.from, route.to)}
                      className={cn(
                        "rounded-full border px-2.5 py-1 font-mono text-mono-sm transition-colors duration-state-change",
                        active
                          ? "border-dark-primary bg-dark-primary-container/60 text-dark-on-primary-container"
                          : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:border-dark-primary hover:text-dark-primary"
                      )}
                    >
                      {route.from} → {route.to}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
