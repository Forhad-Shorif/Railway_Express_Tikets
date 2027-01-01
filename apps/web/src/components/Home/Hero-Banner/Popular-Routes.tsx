import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Demo corridor data — replace with schedules API when available.
const CORRIDORS = [
  {
    id: "dhaka-chattogram",
    train: "TRAIN 701",
    from: "Dhaka",
    to: "Chattogram",
    service: "Subarna Express · Non-Stop · 5h 15m",
    departure: "07:00",
    arrival: "12:15",
    fare: "855",
    image: "/Image/route_visual_chattogram_coast/screen.jpeg",
    alt: "Intercity train curving along coastal hills near Chattogram at dusk",
  },
  {
    id: "dhaka-sylhet",
    train: "TRAIN 709",
    from: "Dhaka",
    to: "Sylhet",
    service: "Parabat Express · Scenic Valley · 6h 40m",
    departure: "06:20",
    arrival: "13:00",
    fare: "740",
    image: "/Image/route_visual_sylhet_tea_valley/screen.jpeg",
    alt: "Passenger train passing through misty emerald tea gardens in Sylhet",
  },
  {
    id: "dhaka-khulna",
    train: "TRAIN 725",
    from: "Dhaka",
    to: "Khulna",
    service: "Sundarban Express · Via Padma Bridge",
    departure: "08:15",
    arrival: "14:40",
    fare: "890",
    image: "/Image/route_visual_khulna_rail_bridge/screen.jpeg",
    alt: "Steel truss railway bridge illuminated over a southern Bangladesh river at dusk",
  },
  {
    id: "dhaka-rajshahi",
    train: "TRAIN 759",
    from: "Dhaka",
    to: "Rajshahi",
    service: "Padma Express · Via Padma Bridge · 5h 40m",
    departure: "07:45",
    arrival: "13:25",
    fare: "940",
    image: "/destination_rajshahi.jpeg",
    alt: "Terracotta temples and boats along the Padma riverfront in Rajshahi",
  },
] as const;

// Popular corridor cards: 2-up on mobile/tablet, 4-up on desktop within the shared max width.
export default function PopularRoutes() {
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
              Direct non-stop and express services with live coach availability.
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

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {CORRIDORS.map((corridor) => (
            <article
              key={corridor.id}
              className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-dark-outline-variant/90 bg-gradient-to-b from-dark-surface to-dark-surface-container-low shadow-[var(--surface-card-shadow)] backdrop-blur-md transition-all duration-surface-enter hover:-translate-y-0.5 hover:border-dark-primary/60 hover:shadow-[var(--surface-card-shadow-hover)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-dark-primary/55 to-transparent"
              />
              <div className="relative aspect-video overflow-hidden bg-dark-surface-container-high">
                <Image
                  src={corridor.image}
                  alt={corridor.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-background/40 via-transparent to-transparent"
                />
                <span className="absolute top-2 left-2 rounded-full border border-dark-outline-variant bg-dark-background/80 px-2 py-0.5 font-mono text-[10px] text-dark-primary tabular-nums backdrop-blur-md sm:top-2.5 sm:left-2.5 sm:px-2.5 sm:py-1 sm:text-mono-sm">
                  {corridor.train}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:p-4">
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md leading-snug text-dark-on-surface">
                    {corridor.from} → {corridor.to}
                  </h3>
                  <p className="font-body text-body-sm leading-snug text-dark-on-surface-variant">
                    {corridor.service}
                  </p>
                </div>

                <div className="flex flex-col gap-2 border-t border-dark-outline-variant pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <div>
                    <p className="font-mono text-mono-sm text-dark-on-surface tabular-nums sm:text-mono-md">
                      {corridor.departure} → {corridor.arrival}
                    </p>
                    <p className="font-mono text-mono-sm text-emerald tabular-nums">
                      From ৳ {corridor.fare}
                    </p>
                  </div>

                  <Link
                    href="/#train-search"
                    className="w-full rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1.5 text-center font-label text-label-md text-dark-on-surface transition-colors duration-state-change hover:border-dark-primary/70 hover:bg-dark-primary-container/40 hover:text-dark-primary sm:w-auto"
                  >
                    Select seats
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
