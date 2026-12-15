import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";

interface HeritageImage {
  id: string;
  src: string;
  alt: string;
  tag: string;
  isMain?: boolean;
}

// Real heritage photos (public/) — age broken /images/heritage/*.jpg path er bodole.
const HERITAGE_IMAGES: HeritageImage[] = [
  {
    id: "hardinge-bridge",
    src: "/experience_hardinge_bridge.jpeg",
    alt: "Historic Hardinge Railway Bridge spanning a wide river in Bangladesh at sunset",
    tag: "Hardinge Bridge · River Span",
    isMain: true,
  },
  {
    id: "srimangal-tea-train",
    src: "/destination_srimangal.jpeg",
    alt: "Scenic train passing through Srimangal tea estates",
    tag: "Srimangal · Tea Estates",
  },
  {
    id: "padma-bridge",
    src: "/Image/padma_bridge_hero_visual_world_railway/screen.jpeg",
    alt: "Padma Bridge illuminated at night across the river",
    tag: "Padma Bridge · Southern Link",
  },
];

// What: Rail heritage collage — 1 large bridge photo + 2 smaller scenic photos.
// Why: Figma hero image style follow kore, kintu asol chhobi diye section ta
//      visual banano (age 3 ta broken image path chilo).
// How: Server component; 12-col grid e collage left (7) + text/CTA right (5).
//      Mobile e text age, collage niche.
export default function HeritageSection() {
  return (
    <section
      id="rail-heritage"
      aria-labelledby="rail-heritage-heading"
      className="w-full bg-slate-100/80 px-4 py-12 transition-colors duration-300 sm:px-6 sm:py-16 lg:px-8 dark:bg-slate-950"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 md:grid-cols-12 lg:gap-10">
        {/* Image collage — mobile e text er niche */}
        <div className="order-2 grid min-w-0 grid-cols-2 gap-3.5 sm:gap-4 md:order-1 md:col-span-7">
          {HERITAGE_IMAGES.map((img) => (
            <figure
              key={img.id}
              className={`group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-900 shadow-xs transition-all duration-300
              hover:border-emerald-600/45 hover:shadow-lg
              dark:border-emerald-500/25 dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]
              dark:hover:border-emerald-400/80 dark:hover:shadow-[0_14px_36px_rgba(0,0,0,0.7),0_0_24px_rgba(16,185,129,0.25)]
              ${img.isMain ? "col-span-2 h-52 sm:h-72 lg:h-80" : "col-span-1 h-32 sm:h-44 lg:h-48"}`}
            >
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes={
                  img.isMain
                    ? "(max-width: 768px) 100vw, 58vw"
                    : "(max-width: 768px) 50vw, 29vw"
                }
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />

              {/* Text legibility er jonno niche dark gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"
              />

              <figcaption className="absolute inset-x-0 bottom-0 z-10 px-3 py-2 text-[11px] font-medium text-white sm:text-xs">
                {img.tag}
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Text + CTAs */}
        <div className="order-1 min-w-0 md:order-2 md:col-span-5">
          <p className="text-xs font-bold tracking-[0.14em] text-emerald-700 uppercase sm:text-sm dark:text-emerald-400">
            BANGLADESH RAIL HERITAGE
          </p>

          <h2
            id="rail-heritage-heading"
            className="mt-2.5 font-serif text-3xl leading-[1.15] font-bold tracking-tight break-words text-slate-900 sm:text-4xl lg:text-[42px] dark:text-white"
          >
            Across Iconic River Bridges and Emerald Plains.
          </h2>

          <p className="mt-4 text-sm leading-relaxed break-words text-slate-600 sm:text-base dark:text-slate-300/90">
            From the historic steel spans of Hardinge Bridge to the coastal
            tracks reaching Cox&apos;s Bazar, rail travel connects every region
            of Bangladesh with comfort and scenic rhythm.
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
