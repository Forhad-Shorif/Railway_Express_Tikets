"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, TrainFront } from "lucide-react";

interface RailwayRouteItem {
  id: string;
  from: string;
  to: string;
  corridor: string;
  durationText: string;
  fareText: string;
  href: string;
}

const RAILWAY_ROUTES: RailwayRouteItem[] = [
  {
    id: "dhaka-chattogram",
    from: "Dhaka",
    to: "Chattogram",
    corridor: "Eastern Corridor",
    durationText: "Duration: Timetable pending",
    fareText: "Fare: Live check",
    href: "/trains?from=Dhaka&to=Chattogram",
  },
  {
    id: "dhaka-sylhet",
    from: "Dhaka",
    to: "Sylhet",
    corridor: "Tea Valley Line",
    durationText: "Duration: Timetable pending",
    fareText: "Fare: Live check",
    href: "/trains?from=Dhaka&to=Sylhet",
  },
  {
    id: "dhaka-rajshahi",
    from: "Dhaka",
    to: "Rajshahi",
    corridor: "Western Jamuna Line",
    durationText: "Duration: Timetable pending",
    fareText: "Fare: Live check",
    href: "/trains?from=Dhaka&to=Rajshahi",
  },
  {
    id: "dhaka-khulna",
    from: "Dhaka",
    to: "Khulna",
    corridor: "Southwestern Link",
    durationText: "Duration: Timetable pending",
    fareText: "Fare: Live check",
    href: "/trains?from=Dhaka&to=Khulna",
  },
  {
    id: "dhaka-coxs-bazar",
    from: "Dhaka",
    to: "Cox's Bazar",
    corridor: "Coastal Express",
    durationText: "Duration: Timetable pending",
    fareText: "Fare: Live check",
    href: "/trains?from=Dhaka&to=Cox's Bazar",
  },
  {
    id: "chattogram-sylhet",
    from: "Chattogram",
    to: "Sylhet",
    corridor: "Hill & Valley Link",
    durationText: "Duration: Timetable pending",
    fareText: "Fare: Live check",
    href: "/trains?from=Chattogram&to=Sylhet",
  },
];

// What: Renders railway corridor cards where text wraps naturally onto new lines without clamping
// Why: Keeps route names, schedule notes, and corridor labels completely visible on narrow columns
// How: Removes line-clamp and truncate so text wraps cleanly onto subsequent lines inside each card
export default function PopularRoutes() {
  return (
    <section
      id="railway-routes"
      className="w-full bg-slate-100/80 px-3 py-10 transition-colors duration-300 sm:px-6 sm:py-14 lg:px-8
      dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 max-w-2xl sm:mb-8">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Popular Railway Routes
          </h2>
          <p className="mt-1.5 text-xs text-slate-600 sm:mt-2 sm:text-base dark:text-slate-400">
            Key intercity corridors across Bangladesh. Select a route to check live schedules and verified fares.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {RAILWAY_ROUTES.map((route) => (
            <article
              key={route.id}
              className="group flex min-w-0 flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-xs transition-all duration-300 sm:p-6
              hover:-translate-y-1 hover:border-emerald-600/45 hover:shadow-lg
              dark:border-emerald-500/25 dark:bg-slate-900/90 dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]
              dark:hover:-translate-y-1.5 dark:hover:border-emerald-400/80 dark:hover:shadow-[0_14px_36px_rgba(0,0,0,0.7),0_0_24px_rgba(16,185,129,0.28)]"
            >
              <div className="min-w-0">
                <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2.5">
                  <div className="min-w-0">
                    <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-slate-500 sm:hidden dark:bg-slate-800 dark:text-slate-400">
                      From
                    </span>
                    <h3 className="break-words font-serif text-sm font-bold text-slate-900 sm:text-xl dark:text-white">
                      {route.from}
                    </h3>
                  </div>

                  <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 transition-all duration-300 group-hover:border-emerald-500/50 sm:px-2.5 sm:py-1 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:group-hover:shadow-[0_0_14px_rgba(16,185,129,0.35)]">
                    <TrainFront className="h-3 w-3 shrink-0 text-emerald-700 sm:h-3.5 sm:w-3.5 dark:text-emerald-300" />
                    <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5" />
                    <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      To
                    </span>
                  </span>

                  <div className="min-w-0 sm:text-right">
                    <h3 className="break-words font-serif text-sm font-bold text-emerald-800 sm:text-xl sm:text-slate-900 dark:text-emerald-300 sm:dark:text-white">
                      {route.to}
                    </h3>
                  </div>
                </div>

                <p className="mt-2.5 break-words text-[11px] leading-snug text-slate-500 sm:mt-4 sm:text-sm sm:leading-relaxed dark:text-slate-400">
                  {route.durationText} · {route.fareText}
                </p>
              </div>

              <div className="mt-3.5 flex flex-col gap-1.5 border-t border-slate-100 pt-2.5 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3 sm:pt-3.5 dark:border-emerald-500/15">
                <span className="break-words text-[10.5px] font-medium leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
                  {route.corridor}
                </span>

                <Link
                  href={route.href}
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-emerald-700 transition-all duration-300 sm:text-sm
                  group-hover:gap-1.5 hover:text-emerald-800
                  dark:text-emerald-400 dark:group-hover:text-emerald-300 dark:group-hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.55)]"
                >
                  <span>View Trains</span>
                  <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}