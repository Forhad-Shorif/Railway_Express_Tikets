import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Figma home page er "Popular intercity corridors" — 4 ta route card.
// Time/fare demo data; pore schedules API theke asbe.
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

// What: Popular intercity corridor cards (image + train + time + fare).
// Why: Figma home er moto visual route discovery — user ek nojore timing ar
//      starting fare dekhe seat select e jete pare.
// How: Server component; mobile e 2 column (2 row), lg e 4 column. Card e
//      image (aspect-video) + info + footer e departure → arrival ar fare.
export default function PopularRoutes() {
  return (
    <section
      aria-labelledby="corridors-heading"
      className="border-t border-dark-outline-variant py-9 sm:py-11 lg:py-12"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 sm:gap-5 sm:px-6">
        {/* Section header */}
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end sm:gap-4">
          <div className="flex flex-col gap-1 sm:gap-1.5">
            <h2
              id="corridors-heading"
              className="font-headline text-headline-lg text-dark-on-surface"
            >
              Popular intercity corridors
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant sm:text-body-md">
              Direct non-stop and express services with live coach availability.
            </p>
          </div>
          <Link
            href="/#train-search"
            className="inline-flex w-fit shrink-0 items-center gap-1.5 font-label text-label-md text-dark-primary transition-opacity duration-state-change hover:opacity-80 sm:text-label-lg"
          >
            View all routes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Corridor cards — mobile 2x2, desktop 4 in a row */}
        <div className="grid grid-cols-2 items-stretch gap-3 sm:gap-5 lg:grid-cols-4">
          {CORRIDORS.map((corridor) => (
            <article
              key={corridor.id}
              className="flex h-full flex-col overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md"
            >
              <div className="relative aspect-video overflow-hidden">
                <Image
                  src={corridor.image}
                  alt={corridor.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full border border-dark-outline-variant bg-dark-background/80 px-2 py-0.5 font-mono text-[10px] text-dark-primary tabular-nums backdrop-blur-md sm:top-3 sm:left-3 sm:px-2.5 sm:py-1 sm:text-mono-sm">
                  {corridor.train}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between gap-3 p-3 sm:gap-4 sm:p-5">
                <div className="flex flex-col gap-1 sm:gap-1.5">
                  <h3 className="font-title text-sm leading-snug break-words text-dark-on-surface sm:text-title-lg">
                    {corridor.from} → {corridor.to}
                  </h3>
                  <p className="font-body text-[11px] leading-snug text-dark-on-surface-variant sm:text-body-sm">
                    {corridor.service}
                  </p>
                </div>

                <div className="flex flex-col gap-2 border-t border-dark-outline-variant pt-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-3">
                  <div>
                    <p className="font-mono text-[11px] text-dark-on-surface tabular-nums sm:text-mono-md">
                      {corridor.departure} → {corridor.arrival}
                    </p>
                    <p className="font-mono text-[10px] text-emerald tabular-nums sm:text-mono-sm">
                      From ৳ {corridor.fare}
                    </p>
                  </div>

                  <Link
                    href="/#train-search"
                    className="rounded border border-dark-outline-variant bg-dark-surface-container-low px-2 py-1.5 text-center font-label text-[11px] text-dark-on-surface transition-colors duration-state-change hover:border-dark-primary hover:text-dark-primary sm:px-3.5 sm:py-2 sm:text-label-md"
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
