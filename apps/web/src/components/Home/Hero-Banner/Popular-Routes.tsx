import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, TriangleAlert } from "lucide-react";

import type { PopularRoute } from "@/lib/railway-types";
import {
  arrivalSuffix,
  formatCurrency,
  formatDuration,
  getDhakaDateString,
} from "@/lib/railway-utils";

const CORRIDOR_IMAGES: Record<
  string,
  { image: string; alt: string }
> = {
  CGP: {
    image: "/Image/route_visual_chattogram_coast/screen.jpeg",
    alt: "Intercity train curving along coastal hills near Chattogram at dusk",
  },
  SYL: {
    image: "/Image/route_visual_sylhet_tea_valley/screen.jpeg",
    alt: "Passenger train passing through misty emerald tea gardens in Sylhet",
  },
  KHL: {
    image: "/Image/route_visual_khulna_rail_bridge/screen.jpeg",
    alt: "Steel truss railway bridge illuminated over a southern Bangladesh river at dusk",
  },
  RJH: {
    image: "/destination_rajshahi.jpeg",
    alt: "Terracotta temples and boats along the Padma riverfront in Rajshahi",
  },
  CXB: {
    image: "/destination_cox_s_bazar.jpeg",
    alt: "Coastal railway journey toward Cox's Bazar",
  },
};

const FALLBACK_IMAGE = {
  image: "/Image/home_hero_dhaka_terminal/screen.jpeg",
  alt: "Intercity train at an illuminated terminal",
};

interface PopularRoutesProps {
  routes: PopularRoute[];
  error?: string | null;
}

// Popular direct corridors from the public API; booking links open real search results.
export default function PopularRoutes({ routes, error }: PopularRoutesProps) {
  const tomorrow = getDhakaDateString(1);

  return (
    <section
      aria-labelledby="corridors-heading"
      className="border-t border-dark-outline-variant bg-gradient-to-b from-dark-surface-container-low/50 via-dark-background to-dark-background py-8 sm:py-10"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <h2
              id="corridors-heading"
              className="font-headline text-headline-md text-dark-on-surface sm:text-headline-lg"
            >
              Popular intercity corridors
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant sm:text-body-md">
              Direct services with server-calculated fares and live class seat counts.
            </p>
          </div>
          <Link
            href="/routes"
            className="inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-3 font-label text-label-md text-dark-primary transition-colors duration-state-change hover:border-dark-primary/60"
          >
            View all routes
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {error ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-4 py-3 font-body text-body-sm text-dark-on-error-container">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <p>{error}</p>
          </div>
        ) : routes.length === 0 ? (
          <div className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-8 text-center font-body text-body-sm text-dark-on-surface-variant">
            No upcoming direct corridors are available right now.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {routes.map((route) => {
              const visual = CORRIDOR_IMAGES[route.toStation.code] ?? FALLBACK_IMAGE;
              const searchHref = `/search?${new URLSearchParams({
                fromStationId: route.fromStation.id,
                toStationId: route.toStation.id,
                date: tomorrow,
                passengers: "1",
              }).toString()}`;

              return (
                <article
                  key={route.id}
                  className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-dark-outline-variant/90 bg-gradient-to-b from-dark-surface to-dark-surface-container-low shadow-[var(--surface-card-shadow)] backdrop-blur-md transition-all duration-surface-enter hover:-translate-y-0.5 hover:border-dark-primary/60 hover:shadow-[var(--surface-card-shadow-hover)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-dark-primary/55 to-transparent"
                  />
                  <div className="relative aspect-video overflow-hidden bg-dark-surface-container-high">
                    <Image
                      src={visual.image}
                      alt={visual.alt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-image-scrim/45 via-image-scrim/5 to-transparent"
                    />
                    <span className="absolute top-2 left-2 rounded-full border border-dark-outline-variant bg-dark-background/80 px-2 py-0.5 font-mono text-[10px] text-dark-primary tabular-nums backdrop-blur-md sm:top-2.5 sm:left-2.5 sm:px-2.5 sm:py-1 sm:text-mono-sm">
                      TRAIN {route.train.number}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
                    <div className="flex flex-col gap-1">
                      <h3 className="font-title text-title-md leading-snug text-dark-on-surface">
                        {route.fromStation.nameEn} → {route.toStation.nameEn}
                      </h3>
                      <p className="line-clamp-2 font-body text-body-sm leading-snug text-dark-on-surface-variant">
                        {route.train.nameEn} · {route.coachLabel} ·{" "}
                        {formatDuration(route.durationMinutes)}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 border-t border-dark-outline-variant pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                      <div>
                        <p className="font-mono text-mono-sm text-dark-on-surface tabular-nums sm:text-mono-md">
                          {route.departureTime} → {route.arrivalTime}
                          {arrivalSuffix(route.arrivalDayOffset)}
                        </p>
                        <p className="font-mono text-mono-sm text-emerald tabular-nums">
                          From {formatCurrency(route.fare)}
                        </p>
                      </div>

                      <Link
                        href={searchHref}
                        className="w-full rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1.5 text-center font-label text-label-md text-dark-on-surface transition-colors duration-state-change hover:border-dark-primary/70 hover:bg-dark-primary-container/40 hover:text-dark-primary sm:w-auto"
                      >
                        View trains
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
