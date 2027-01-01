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

// Rail heritage collage: stacked on mobile, 7/5 split from tablet up.
export default function HeritageSection() {
  return (
    <section
      id="rail-heritage"
      aria-labelledby="rail-heritage-heading"
      className="border-t border-dark-outline-variant bg-dark-surface-container-low/40 py-8 sm:py-10"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-6 px-4 sm:px-6 md:grid-cols-12 lg:gap-8">
        <div className="order-2 grid min-w-0 grid-cols-2 gap-2.5 sm:gap-3 md:order-1 md:col-span-7">
          {HERITAGE_IMAGES.map((img) => (
            <figure
              key={img.id}
              className={`group relative overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface-container-high transition-colors duration-state-change hover:border-dark-primary/50 ${
                img.isMain
                  ? "col-span-2 h-44 sm:h-56 lg:h-64"
                  : "col-span-1 h-24 sm:h-32 lg:h-36"
              }`}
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
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-background/85 via-dark-background/20 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 z-10 px-2.5 py-2 font-body text-body-sm text-white sm:px-3">
                {img.tag}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="order-1 min-w-0 md:order-2 md:col-span-5">
          <p className="font-mono text-mono-sm tracking-wider text-emerald uppercase">
            Bangladesh Rail Heritage
          </p>

          <h2
            id="rail-heritage-heading"
            className="mt-2 font-headline text-headline-md text-dark-on-surface sm:text-headline-lg"
          >
            Across iconic river bridges and emerald plains.
          </h2>

          <p className="mt-3 font-body text-body-sm leading-relaxed text-dark-on-surface-variant sm:text-body-md">
            From the historic steel spans of Hardinge Bridge to the coastal tracks
            reaching Cox&apos;s Bazar, rail travel connects every region of Bangladesh
            with comfort and scenic rhythm.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              href="/trains"
              className="inline-flex h-10 items-center gap-2 rounded-md bg-dark-primary px-4 font-label text-label-lg text-dark-on-primary shadow-sm transition-opacity duration-state-change hover:opacity-90 dark:shadow-[0_0_18px_rgba(34,211,238,0.28)]"
            >
              Plan your journey
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/routes"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-dark-outline-variant bg-dark-surface-container-low px-4 font-label text-label-lg text-dark-on-surface transition-colors duration-state-change hover:border-dark-primary/60 hover:text-dark-primary"
            >
              <Compass className="h-4 w-4 text-dark-primary" aria-hidden="true" />
              Explore destinations
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
