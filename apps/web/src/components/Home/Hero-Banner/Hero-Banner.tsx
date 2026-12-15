import React from "react";
import Image from "next/image";

// What: Home hero banner — Figma home design onujayi left-e text, right-e image.
// Why: Figma-Design/home_page_world_railway er exact layout (badge + headline +
//      subcopy + 3 stats | 16:10 image card). Figma token class (bg-dark-*,
//      text-headline-lg) use korechi, tai light/dark dui theme-ei thik dekhabe.
// How: Server component; 12-col grid — text 6 col, image 6 col; mobile e stack
//      (image niche), desktop e pashapashi.

// Stats row — Figma home er tin-ti highlight (value + label).
const HERO_STATS = [
  { value: "42+", label: "Intercity Routes", tone: "text-dark-primary" },
  { value: "Live", label: "Seat Maps", tone: "text-emerald" },
  { value: "QR Pass", label: "Instant Boarding", tone: "text-dark-on-surface" },
] as const;

export default function HeroBanner() {
  return (
    <section
      aria-label="Hero Banner"
      className="relative overflow-hidden border-b border-dark-outline-variant bg-dark-background py-12 sm:py-16 lg:py-20"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left: hero text + highlights */}
        <div className="flex flex-col gap-6 lg:col-span-6">
          {/* Live status pill */}
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-emerald/40 bg-emerald-container/70 px-3.5 py-1.5 font-label text-label-md text-on-emerald-container">
            <span className="h-2 w-2 rounded-full bg-emerald" aria-hidden="true" />
            Live Bangladesh Intercity Booking
          </span>

          {/* Headline + subcopy */}
          <div className="flex flex-col gap-3">
            <h1 className="text-balance font-headline text-headline-lg text-dark-on-surface">
              Next-generation intercity rail across Bangladesh
            </h1>
            <p className="max-w-prose text-pretty font-body text-body-lg text-dark-on-surface-variant">
              Search live schedules, pick your exact coach seat on interactive car
              maps, and board with verified QR e-tickets.
            </p>
          </div>

          {/* Quick highlights — top border diye text theke alada */}
          <div className="grid grid-cols-3 gap-4 border-t border-dark-outline-variant pt-4">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <p
                  className={`font-mono text-mono-lg tabular-nums ${stat.tone}`}
                >
                  {stat.value}
                </p>
                <p className="font-body text-body-sm text-dark-on-surface-variant">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right: hero image slot (Dhaka terminal at night) */}
        <div className="lg:col-span-6">
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface-container-low shadow-2xl">
            <Image
              src="/Image/home_hero_dhaka_terminal/screen.jpeg"
              alt="World Railway modern intercity train at illuminated Dhaka terminal at night"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
