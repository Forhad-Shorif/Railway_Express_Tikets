import React from "react";
import Image from "next/image";

const HERO_STATS = [
  { value: "42+", label: "Intercity Routes", tone: "text-dark-primary" },
  { value: "Live", label: "Seat Maps", tone: "text-emerald" },
  { value: "QR Pass", label: "Instant Boarding", tone: "text-dark-on-surface" },
] as const;

// Compact hero: copy and highlights on the left, 16:10 visual on the right from tablet up.
export default function HeroBanner() {
  return (
    <section
      aria-label="Hero Banner"
      className="relative overflow-hidden border-b border-dark-outline-variant bg-dark-background py-8 sm:py-10 lg:py-12"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 sm:px-6 md:grid-cols-2 md:gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col gap-4 sm:gap-5 lg:col-span-6">
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-emerald/40 bg-emerald-container/70 px-3 py-1 font-label text-label-md text-on-emerald-container">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald" aria-hidden="true" />
            Live Bangladesh Intercity Booking
          </span>

          <div className="flex flex-col gap-2.5">
            <h1 className="text-balance font-headline text-headline-lg text-dark-on-surface">
              Next-generation intercity rail across Bangladesh
            </h1>
            <p className="max-w-prose text-pretty font-body text-body-md text-dark-on-surface-variant sm:text-body-lg">
              Search live schedules, pick your exact coach seat on interactive car maps,
              and board with verified QR e-tickets.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 border-t border-dark-outline-variant pt-4">
            {HERO_STATS.map((stat) => (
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
