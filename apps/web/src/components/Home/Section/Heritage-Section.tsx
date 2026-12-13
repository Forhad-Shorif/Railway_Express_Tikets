"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Compass, TrainFront } from "lucide-react";

interface HeritageImage {
  id: string;
  src: string;
  alt: string;
  tag: string;
  isMain?: boolean;
}

const HERITAGE_IMAGES: HeritageImage[] = [
  {
    id: "hardinge-bridge",
    src: "/images/heritage/hardinge-bridge.jpg",
    alt: "Historic Hardinge Railway Bridge spanning a wide river in Bangladesh at sunset",
    tag: "Hardinge Bridge · River Span",
    isMain: true,
  },
  {
    id: "srimangal-tea-train",
    src: "/images/heritage/srimangal-train.jpg",
    alt: "Scenic train passing through Srimangal tea estates",
    tag: "Srimangal · Tea Estates",
  },
  {
    id: "karnaphuli-rail-bridge",
    src: "/images/heritage/karnaphuli-bridge.jpg",
    alt: "Bangladesh railway bridge over Karnaphuli river",
    tag: "Karnaphuli · Southern Link",
  },
];

// What: Renders the Rail Heritage section with text/buttons on top for mobile/sm and right-aligned for md/lg
// Why: Preserves the 1-large + 2-bottom image collage while placing copy above images on small screens and beside on desktop
// How: Uses order classes and a 12-column responsive grid with fallback gradients and dark emerald hover lighting
export default function HeritageSection() {
  const [failedIds, setFailedIds] = React.useState<Record<string, boolean>>({});

  // What: Marks an image slot as failed so a styled gradient fallback renders cleanly
  // Why: Prevents broken image icons if local image assets are still being placed in public/images/heritage
  // How: Stores the image id in component state when onError fires
  const handleImageError = (id: string) => {
    setFailedIds((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section
      id="rail-heritage"
      aria-labelledby="rail-heritage-heading"
      className="w-full bg-slate-100/80 px-4 py-12 transition-colors duration-300 sm:px-6 sm:py-16 lg:px-8 dark:bg-slate-950"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-10">
        {/* Image Collage: order-2 on mobile/sm (below text & buttons), order-1 md:order-1 on md/lg (left side) */}
        <div className="order-2 grid min-w-0 grid-cols-2 gap-3.5 sm:gap-4 md:order-1 md:col-span-7">
          {HERITAGE_IMAGES.map((img) => {
            const hasFailed = failedIds[img.id];
            return (
              <figure
                key={img.id}
                className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-300
                hover:border-emerald-600/45 hover:shadow-lg
                dark:border-emerald-500/25 dark:bg-slate-900/90 dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]
                dark:hover:border-emerald-400/80 dark:hover:shadow-[0_14px_36px_rgba(0,0,0,0.7),0_0_24px_rgba(16,185,129,0.25)]
                ${img.isMain ? "col-span-2 h-52 sm:h-72 lg:h-80" : "col-span-1 h-32 sm:h-44 lg:h-48"}`}
              >
                {!hasFailed ? (
                  <img
                    src={img.src}
                    alt={img.alt}
                    onError={() => handleImageError(img.id)}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#071938] via-emerald-950 to-slate-900 p-3.5 text-white sm:p-5">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300 sm:text-xs">
                      <TrainFront className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      {img.tag}
                    </span>
                    <p className="break-words text-xs leading-snug text-slate-200 sm:text-sm">
                      {img.alt}
                    </p>
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95"
                />

                <figcaption className="relative z-10 flex items-center justify-between gap-2 px-3 py-2 text-[11px] font-medium text-slate-700 sm:text-xs dark:text-slate-300">
                  <span className="break-words">{img.tag}</span>
                </figcaption>
              </figure>
            );
          })}
        </div>

        {/* Text & Action Buttons: order-1 on mobile/sm (top), order-2 md:order-2 on md/lg (right side) */}
        <div className="order-1 min-w-0 md:order-2 md:col-span-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-emerald-700 sm:text-sm dark:text-emerald-400">
            BANGLADESH RAIL HERITAGE
          </p>

          <h2
            id="rail-heritage-heading"
            className="mt-2.5 break-words font-serif text-3xl font-bold leading-[1.15] tracking-tight text-slate-900 sm:text-4xl lg:text-[42px] dark:text-white"
          >
            Across Iconic River Bridges and Emerald Plains.
          </h2>

          <p className="mt-4 break-words text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300/90">
            From the historic steel spans of Hardinge Bridge to the coastal tracks reaching Cox&apos;s Bazar, rail travel connects every region of Bangladesh with comfort and scenic rhythm.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/trains"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#071938] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-300
              hover:-translate-y-0.5 hover:bg-[#0d2754] hover:shadow-md
              dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400 dark:hover:shadow-[0_0_24px_rgba(16,185,129,0.5)]"
            >
              <span>Plan Your Journey</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/routes"
              className="group inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-all duration-300
              hover:-translate-y-0.5 hover:border-emerald-600/50 hover:text-emerald-700
              dark:border-emerald-500/35 dark:bg-slate-900 dark:text-emerald-300 dark:hover:border-emerald-400 dark:hover:shadow-[0_0_18px_rgba(16,185,129,0.3)]"
            >
              <Compass className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
              <span>Explore Destinations</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}