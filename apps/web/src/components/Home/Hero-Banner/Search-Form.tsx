"use client";

import React, { useState } from "react";
import {
  TrainFront,
  MapPin,
  Calendar,
  Users,
  Armchair,
  Search,
  ArrowLeftRight,
} from "lucide-react";

const HUBS = [
  "Dhaka",
  "Dhaka Airport",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Cox's Bazar",
] as const;

const PASSENGER_OPTIONS = [
  "1 Adult",
  "2 Adults",
  "3 Adults",
  "4 Passengers",
] as const;

const CLASS_OPTIONS = [
  "Snigdha (AC Chair)",
  "AC Berth",
  "AC Seat",
  "Shovon Chair",
  "First Class",
] as const;

// What: সার্চ ফর্মের data shape — parent component এটা ধরে রাখে যাতে popular route click করলে From/To prefill হয়।
// Why: controlled component হলে ফর্ম আর route cards একই state থেকে চলে, আলাদা duplicate state রাখতে হয় না।
// How: value prop থেকে পাঁচটা field আসে; নিচের setXxx helper গুলো JSX-এর পুরনো নাম হুবহু রেখে শুধু source বদলায়।
export interface TrainSearchValues {
  fromStation: string;
  toStation: string;
  journeyDate: string;
  passengers: string;
  travelClass: string;
}

interface TrainSearchFormProps {
  value: TrainSearchValues;
  onChange: (value: TrainSearchValues) => void;
}

export default function SearchForm() {
  // const { fromStation, toStation, journeyDate, passengers, travelClass } = value;

  // What: প্রতিটি input-এর জন্য ছোট setter — input/hub/summary সব কোড অপরিবর্তিত থাকে।
  // Why: একটাই state source (parent) সত্য; প্রতিটি setter বাকি সব key spread করে শুধু নিজের key আপডেট করে।
  // How: onChange-এ নতুন object পাঠানো হয়, parent সেটা state-এ বসায়।
  // const setFromStation = (v: string) => onChange({ ...value, fromStation: v });
  // const setToStation = (v: string) => onChange({ ...value, toStation: v });
  // const setJourneyDate = (v: string) => onChange({ ...value, journeyDate: v });
  // const setPassengers = (v: string) => onChange({ ...value, passengers: v });
  // const setTravelClass = (v: string) => onChange({ ...value, travelClass: v });
  const [summary, setSummary] = useState({
    from: "Chattogram",
    to: "Cox's Bazar",
    date: "2026-12-18",
    passengers: "2 Adults",
    travelClass: "Snigdha",
  });

  // What: Swaps From and To stations across any screen size
  // Why: Makes reversing routes fast without re-typing station names
  // How: Exchanges fromStation and toStation state values
  const handleSwap = () => {
    // একটাই onChange — দুই setter করলে দ্বিতীয়টা পুরনো value নিয়ে প্রথমটার আপডেট মুছে দিত
    // onChange({ ...value, fromStation: toStation, toStation: fromStation });
  };

  // What: Applies a quick hub station when clicked
  // Why: Speeds up selecting major railway hubs
  // How: Updates fromStation or toStation state on hub button click
  // const handleHubSelect = (hub: string) => {
    // if (fromStation !== hub) {
  //     setFromStation(hub);
  //   } else {
  //     setToStation(hub === "Dhaka" ? "Chattogram" : "Dhaka");
  //   }
  // };

  // What: Updates summary text when search form is submitted
  // Why: Confirms selected stations, date, passenger count, and class
  // How: Prevents page reload and stores active search details
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // setSummary({
    //   from: fromStation,
    //   to: toStation,
    //   date: journeyDate,
    //   passengers,
    //   travelClass: travelClass.split(" (")[0] as string,
    // });
  };

  const fieldClass =
    "h-11 w-full min-w-0 rounded-xl border border-slate-300/90 bg-slate-50/75 pl-10 pr-3 text-sm font-medium text-slate-900 outline-none transition-all duration-300 focus:border-emerald-600 focus:bg-white dark:border-emerald-500/40 dark:bg-slate-950/90 dark:text-slate-100 dark:hover:border-emerald-400 dark:hover:shadow-[0_0_18px_rgba(16,185,129,0.28)] dark:focus:border-emerald-300 dark:focus:ring-2 dark:focus:ring-emerald-400/25 dark:focus:shadow-[0_0_28px_rgba(16,185,129,0.5)]";

  return (
    <div
      className="w-full rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_20px_50px_rgba(7,25,56,0.18)] transition-all duration-300 sm:p-5 lg:p-6
      dark:border-emerald-500/35 dark:bg-slate-900/90 dark:shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_28px_rgba(16,185,129,0.14)]"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Top Row: Journey Date + Passengers */}
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-4">
          <div className="hidden lg:col-span-6 lg:block" />

          {/* Journey Date */}
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="journey-date"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Journey Date
            </label>
            <div className="group relative rounded-xl transition-all duration-300 dark:focus-within:-translate-y-0.5">
              <Calendar className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors duration-300 group-focus-within:text-emerald-400 dark:text-emerald-400" />
              <input
                id="journey-date"
                type="date"
                // value={journeyDate}
                // onChange={(e) => setJourneyDate(e.target.value)}
                className={fieldClass}
              />
            </div>
          </div>

          {/* Passengers */}
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="passengers"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Passengers
            </label>
            <div className="group relative rounded-xl transition-all duration-300 dark:focus-within:-translate-y-0.5">
              <Users className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500 transition-colors duration-300 group-focus-within:text-emerald-400 dark:text-emerald-400" />
              <select
                id="passengers"
                // value={passengers}
                // onChange={(e) => setPassengers(e.target.value)}
                className={`${fieldClass} cursor-pointer appearance-none pr-9 dark:text-emerald-100`}
              >
                {PASSENGER_OPTIONS.map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {opt}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 transition-transform duration-200 group-focus-within:rotate-180 dark:text-emerald-400">
                ▾
              </span>
            </div>
          </div>
        </div>

        {/* Main Row: Clean 2-col on sm, balanced 12-col on lg+ */}
        <div className="grid grid-cols-1 items-end gap-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-3">
          {/* From Station + Swap together on sm so swap never leaves awkward blank space */}
          <div className="min-w-0 sm:col-span-2 lg:col-span-7">
            <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_auto_1fr] lg:grid-cols-[1fr_auto_1fr]">
              {/* From Station */}
              <div className="min-w-0">
                <label
                  htmlFor="from-station"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  From Station
                </label>
                <div className="group relative rounded-xl transition-all duration-300 dark:focus-within:-translate-y-0.5">
                  <TrainFront className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 transition-colors duration-300 group-focus-within:text-emerald-400 dark:text-emerald-400" />
                  <input
                    id="from-station"
                    type="text"
                    // value={fromStation}
                    // onChange={(e) => setFromStation(e.target.value)}
                    placeholder="Departure station"
                    className={fieldClass}
                  />
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-center sm:pb-0.5">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap stations"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-white text-emerald-700 shadow-sm transition-all duration-300
                  hover:scale-105 hover:border-emerald-600 hover:bg-emerald-50 active:scale-90
                  dark:border-emerald-500/45 dark:bg-slate-900 dark:text-emerald-400
                  dark:hover:rotate-180 dark:hover:border-emerald-300 dark:hover:shadow-[0_0_24px_rgba(16,185,129,0.55)]"
                >
                  <ArrowLeftRight className="h-4 w-4" />
                </button>
              </div>

              {/* To Station */}
              <div className="min-w-0">
                <label
                  htmlFor="to-station"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  To Station
                </label>
                <div className="group relative rounded-xl transition-all duration-300 dark:focus-within:-translate-y-0.5">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-700 transition-colors duration-300 group-focus-within:text-emerald-400 dark:text-emerald-400" />
                  <input
                    id="to-station"
                    type="text"
                    // value={toStation}
                    // onChange={(e) => setToStation(e.target.value)}
                    placeholder="Destination station"
                    className={fieldClass}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Travel Class */}
          <div className="min-w-0 sm:col-span-1 lg:col-span-3">
            <label
              htmlFor="travel-class"
              className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Travel Class
            </label>
            <div className="group relative rounded-xl transition-all duration-300 dark:focus-within:-translate-y-0.5">
              <Armchair className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-600 transition-colors duration-300 group-focus-within:text-emerald-400 dark:text-emerald-400" />
              <select
                id="travel-class"
                // value={travelClass}
                // onChange={(e) => setTravelClass(e.target.value)}
                className={`${fieldClass} cursor-pointer appearance-none pr-9 dark:text-emerald-100`}
              >
                {CLASS_OPTIONS.map((cls) => (
                  <option
                    key={cls}
                    value={cls}
                    className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                  >
                    {cls}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 transition-transform duration-200 group-focus-within:rotate-180 dark:text-emerald-400">
                ▾
              </span>
            </div>
          </div>

          {/* Search Button */}
          <div className="min-w-0 sm:col-span-1 lg:col-span-2">
            <button
              type="submit"
              className="group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-[#0b5d3b] px-4 text-sm font-semibold text-white shadow-md transition-all duration-300
              hover:bg-[#08492e] active:scale-[0.98]
              dark:border dark:border-emerald-300/80 dark:bg-gradient-to-r dark:from-emerald-600 dark:to-teal-600 dark:text-white
              dark:hover:-translate-y-0.5 dark:hover:border-emerald-200 dark:hover:shadow-[0_0_30px_rgba(16,185,129,0.7)]"
            >
              <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <Search className="relative h-4 w-4 shrink-0 transition-transform duration-300 group-hover:scale-110" />
              <span className="relative whitespace-nowrap">Search Trains</span>
            </button>
          </div>
        </div>

        {/* Popular Hubs */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Popular hubs:
          </span>
          {HUBS.map((hub) => {
            // const active = fromStation === hub || toStation === hub;
            return (
              <button
                key={hub}
                type="button"
                // onClick={() => handleHubSelect(hub)}
                // className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200
                //   ${
                //     active
                //       ? "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:border-emerald-400/75 dark:bg-emerald-500/20 dark:text-emerald-300 dark:shadow-[0_0_16px_rgba(16,185,129,0.35)]"
                //       : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:-translate-y-0.5 dark:hover:border-emerald-400/60 dark:hover:text-emerald-300 dark:hover:shadow-[0_0_14px_rgba(16,185,129,0.24)]"
                //   }`}
              >
                {hub}
              </button>
            );
          })}
        </div>

        {/* Summary Bar */}
        <div className="flex flex-col justify-between gap-2 border-t border-slate-200/80 pt-3 text-xs text-slate-600 sm:flex-row sm:items-center dark:border-emerald-500/20 dark:text-slate-400">
          <p>
            Searching trains:{" "}
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              {summary.from} → {summary.to}
            </span>{" "}
            on{" "}
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {summary.date}
            </span>{" "}
            · {summary.passengers} ·{" "}
            <span className="font-medium text-slate-700 dark:text-emerald-300">
              {summary.travelClass}
            </span>
          </p>
          <a
            href="#routes"
            className="font-semibold text-emerald-700 underline-offset-4 hover:underline dark:text-emerald-400 dark:hover:text-emerald-300 dark:hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.6)]"
          >
            View matching routes
          </a>
        </div>
      </form>
    </div>
  );
}