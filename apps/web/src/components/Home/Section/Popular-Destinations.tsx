import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { DESTINATIONS } from "@/lib/public-data";

// Compact destination grid: full card is clickable, 2-up mobile/tablet, 4-up desktop.
export default function PopularDestinations() {
  return (
    <section
      id="destinations"
      aria-labelledby="destinations-heading"
      className="border-t border-dark-outline-variant bg-dark-surface-container-low/40 py-8 sm:py-10"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div className="flex flex-col gap-1.5">
            <h2
              id="destinations-heading"
              className="font-headline text-headline-md text-dark-on-surface sm:text-headline-lg"
            >
              Popular destinations in Bangladesh
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant sm:text-body-md">
              Travel across coastal horizons, misty tea valleys, and historic river cities by rail.
            </p>
          </div>

          <Link
            href="/routes"
            className="inline-flex h-9 w-fit shrink-0 items-center gap-1.5 rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-3 font-label text-label-md text-dark-primary transition-colors duration-state-change hover:border-dark-primary/60"
          >
            All destinations
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {DESTINATIONS.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              className="group flex min-w-0 flex-col overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md transition-colors duration-state-change hover:border-dark-primary/50"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-dark-surface-container-high">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-background/90 via-dark-background/25 to-transparent"
                />
                <span className="absolute top-2 left-2 rounded-full border border-dark-outline-variant bg-dark-background/70 px-2 py-0.5 font-mono text-[10px] text-dark-primary backdrop-blur-md sm:top-2.5 sm:left-2.5 sm:text-mono-sm">
                  {item.hubCode}
                </span>
                <h3 className="absolute inset-x-3 bottom-2.5 truncate font-title text-title-md text-white sm:bottom-3 sm:text-title-lg">
                  {item.title}
                </h3>
              </div>

              <div className="flex flex-1 flex-col gap-2 p-3 sm:p-4">
                <p className="line-clamp-2 font-body text-body-sm text-dark-on-surface-variant">
                  {item.description}
                </p>
                <span className="mt-auto inline-flex items-center gap-1 pt-1 font-label text-label-md text-dark-primary">
                  Explore routes
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-state-change group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
