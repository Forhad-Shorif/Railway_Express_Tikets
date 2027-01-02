import React from "react";
import Image from "next/image";

interface HeroBannerProps {
  summary: { stations: number; trains: number; routes: number };
}

// Compact hero: live catalog counts on the left, 16:10 terminal visual on the right.
export default function HeroBanner({ summary }: HeroBannerProps) {
  const stats = [
    { value: String(summary.routes), label: "Direct routes", tone: "text-dark-primary" },
    { value: String(summary.stations), label: "Stations", tone: "text-emerald" },
    { value: String(summary.trains), label: "Trains", tone: "text-dark-on-surface" },
  ] as const;
  return (
    <section
      aria-label="Hero Banner"
      className="relative overflow-hidden border-b border-dark-outline-variant bg-dark-background py-8 sm:py-10 lg:py-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 sm:px-6 md:grid-cols-2 md:gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-6">
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-emerald/40 bg-emerald-container/70 px-3 py-1 font-label text-label-md text-on-emerald-container">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden="true" />
            Intercity booking pilot
          </span>

          <div className="flex flex-col gap-2.5">
            <h1 className="text-balance font-headline text-headline-lg text-dark-on-surface">
              Book intercity rail journeys across Bangladesh
            </h1>
            <p className="max-w-prose text-pretty font-body text-body-md text-dark-on-surface-variant sm:text-body-lg">
              Search seeded intercity schedules, compare class fares with live seat counts,
              and confirm a ticket with your passenger account. Online payment is not connected yet.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-dark-outline-variant pt-4">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className={`font-mono text-mono-md tabular-nums sm:text-mono-lg ${stat.tone}`}>
                  {stat.value}
                </p>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface-container-low shadow-xl">
            <Image
              src="/Image/home_hero_dhaka_terminal/screen.jpeg"
              alt="World Railway modern intercity train at illuminated Dhaka terminal at night"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
