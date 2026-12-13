"use client";

import React from "react";
import { ArrowRight, TrainFront } from "lucide-react";

interface PopularRoute {
  from: string;
  to: string;
  fare: number;
  trains: number;
}

interface PopularRoutesProps {
  onSelect?: (from: string, to: string) => void;
}

const POPULAR_ROUTES: PopularRoute[] = [
  {
    from: "Dhaka",
    to: "Chattogram",
    fare: 405,
    trains: 6,
  },
  {
    from: "Dhaka",
    to: "Sylhet",
    fare: 375,
    trains: 4,
  },
  {
    from: "Dhaka",
    to: "Rajshahi",
    fare: 390,
    trains: 5,
  },
  {
    from: "Dhaka",
    to: "Cox's Bazar",
    fare: 695,
    trains: 2,
  },
];

// What: Renders route cards where text wraps naturally onto new lines instead of clamping or truncating
// Why: Ensures station names, fares, and train counts never cut off on narrower mobile or tablet columns
// How: Removes line-clamp and truncate in favor of natural flex wrapping and word wrapping with hover lift + glow
export default function PopularRoutes({ onSelect }: PopularRoutesProps) {
  return (
    <section
      aria-label="Popular Routes"
      className="mt-6 min-w-0 sm:mt-8"
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 sm:mb-4 sm:gap-3">
        <h2 className="text-lg font-bold tracking-tight text-gray-900 dark:text-white sm:text-2xl">
          Popular Routes
        </h2>

        <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
          Tap to pre-fill search
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
        {POPULAR_ROUTES.map((route) => (
          <button
            key={`${route.from}-${route.to}`}
            type="button"
            onClick={() => onSelect?.(route.from, route.to)}
            aria-label={`Search trains from ${route.from} to ${route.to}`}
            className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/90 bg-white/95 p-3.5 text-left shadow-xs transition-all duration-300
            hover:-translate-y-1 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-900/5
            focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20
            sm:p-5
            dark:border-emerald-500/20 dark:bg-slate-900/85
            dark:hover:-translate-y-1.5 dark:hover:border-emerald-400/80 dark:hover:shadow-[0_12px_30px_rgba(0,0,0,0.65),0_0_22px_rgba(16,185,129,0.28)]
            motion-reduce:transform-none"
          >
            {/* Mobile: stacked From -> Train -> To | sm+: side-by-side From -> Train -> To */}
            <div className="flex min-w-0 flex-col gap-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
              <span className="break-words text-xs font-bold text-gray-900 sm:text-base dark:text-white">
                {route.from}
              </span>
            
              <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full border border-emerald-600/25 bg-emerald-50/90 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 transition-all duration-300 group-hover:border-emerald-500/50 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:group-hover:shadow-[0_0_12px_rgba(16,185,129,0.35)]">
                <TrainFront className="h-3 w-3 shrink-0 text-emerald-700 dark:text-emerald-300" />
                <ArrowRight className="h-3 w-3 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5" />
                <span className="inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                      To
                    </span>
              </span>

              <h3 className="break-words text-xs font-bold text-emerald-800 sm:text-base sm:text-gray-900 dark:text-emerald-300 sm:dark:text-white">
                {route.to}
              </h3>
            </div>

            <div className="mt-3.5 sm:mt-4">
              <p className="text-base font-bold text-emerald-700 sm:text-xl dark:text-emerald-400">
                ৳{route.fare}
              </p>

              <p className="mt-0.5 break-words text-[11px] leading-snug text-gray-500 sm:mt-1 sm:text-sm sm:leading-normal dark:text-slate-400">
                {route.trains} daily express trains
              </p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}