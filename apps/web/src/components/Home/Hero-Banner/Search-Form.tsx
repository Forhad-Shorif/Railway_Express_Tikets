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

// Demo stations/classes — replace with API data when search APIs land.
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

const QUICK_ROUTES = [
  { from: "DAC", to: "CGP" },
  { from: "DAC", to: "SYL" },
  { from: "DAC", to: "KHL" },
  { from: "DAC", to: "RJH" },
] as const;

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

const getStationLabel = (code: string) => {
  const station = STATIONS.find((item) => item.code === code);
  return station ? `${station.name} (${station.code})` : code;
};

const labelClass = "font-label text-label-md text-dark-on-surface-variant";
const controlClass =
  "h-11 w-full rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-md text-dark-on-surface outline-none transition-colors duration-state-change placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]";

// Journey search form with station swap, validation, and quick route chips.
export default function SearchForm() {
  const [form, setForm] = useState<TrainSearchValues>(INITIAL_SEARCH);
  const [directOnly, setDirectOnly] = useState(true);

  const sameStation = form.fromStation === form.toStation;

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

  const handleQuickRoute = (from: string, to: string) => {
    setForm((prev) => ({ ...prev, fromStation: from, toStation: to }));
  };

  // Search APIs are not connected yet, so submit shows a demo confirmation.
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
      className="scroll-mt-20 border-b border-dark-outline-variant bg-dark-surface-container-low/40 py-6 sm:py-8"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 shadow-xl backdrop-blur-md sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrainFront className="h-4.5 w-4.5 text-dark-primary" aria-hidden="true" />
              <h2 className="font-title text-title-md text-dark-on-surface">
                Find your train
              </h2>
            </div>
            <span className="hidden font-mono text-mono-sm text-dark-on-surface-variant sm:inline">
              Asia/Dhaka (GMT+6) · Segment-verified seats
            </span>
          </div>

          {sameStation && (
            <p
              role="alert"
              className="rounded-md border border-dark-error/60 bg-dark-error-container/60 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              Origin and destination stations must differ.
            </p>
          )}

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
                    className={cn(controlClass, "cursor-pointer appearance-none pr-9 pl-9")}
                  >
                    {STATIONS.map((station) => (
                      <option key={station.code} value={station.code}>
                        {getStationLabel(station.code)}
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
                aria-label="Swap origin and destination"
                className="grid h-9 w-9 justify-self-center rounded-md border border-dark-outline-variant bg-dark-surface-container-low text-dark-primary transition-colors duration-state-change hover:border-dark-primary hover:bg-dark-primary-container/40 sm:h-11 sm:w-10"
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
                    className={cn(controlClass, "cursor-pointer appearance-none pr-9 pl-9")}
                  >
                    {STATIONS.map((station) => (
                      <option key={station.code} value={station.code}>
                        {getStationLabel(station.code)}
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
                onChange={(event) => updateField("journeyDate", event.target.value)}
                className={cn(controlClass, "font-mono text-mono-sm tabular-nums sm:text-mono-md")}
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
                    "cursor-pointer appearance-none pr-7 pl-3 text-center font-mono text-mono-md tabular-nums"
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
              disabled={sameStation}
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
                      {COACH_CLASSES.map((coachClass) => (
                        <option key={coachClass} value={coachClass}>
                          {coachClass}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-dark-on-surface-variant"
                      aria-hidden="true"
                    />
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

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-body text-body-sm text-dark-on-surface-variant">
                  Quick routes
                </span>
                {QUICK_ROUTES.map((route) => {
                  const active =
                    form.fromStation === route.from && form.toStation === route.to;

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
