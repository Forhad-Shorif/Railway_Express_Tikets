import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MapPin, TrainFront } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import { DESTINATIONS, SCHEDULE_SERVICES } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Routes & Destinations | World Railway",
  description: "Explore sample intercity rail corridors and destinations across Bangladesh.",
};

const chipClass = (active: boolean) =>
  active
    ? "rounded-lg border border-dark-primary/40 bg-dark-primary-container px-3 py-1.5 font-label text-label-md text-dark-on-primary-container"
    : "rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface-variant transition-colors hover:text-dark-primary";

export default async function RoutesPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}) {
  const params = await searchParams;
  const toParam = Array.isArray(params.to) ? params.to[0] : params.to;
  const selected = DESTINATIONS.find((destination) => destination.id === toParam) ?? null;
  const otherDestinations = selected
    ? DESTINATIONS.filter((destination) => destination.id !== selected.id)
    : DESTINATIONS;
  const relatedServices = selected
    ? SCHEDULE_SERVICES.filter((service) => selected.relatedScheduleIds.includes(service.id))
    : [];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="ROUTE GUIDE · DEMO DATA"
        title="Routes & destinations"
        description="Explore intercity rail corridors across Bangladesh. Select a destination to preview related sample services."
      />

      <DemoBanner>
        Demo route guide — destination cards and sample services use static data until route and
        schedule APIs are connected.
      </DemoBanner>

      <nav aria-label="Filter routes by destination" className="flex flex-wrap gap-2">
        <Link href="/routes" aria-current={!selected ? "page" : undefined} className={chipClass(!selected)}>
          All routes
        </Link>
        {DESTINATIONS.map((destination) => (
          <Link
            key={destination.id}
            href={destination.href}
            aria-current={selected?.id === destination.id ? "page" : undefined}
            className={chipClass(selected?.id === destination.id)}
          >
            {destination.title}
          </Link>
        ))}
      </nav>

      {selected ? (
        <>
          <article className="grid grid-cols-1 overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md lg:grid-cols-12">
            <div className="relative min-h-56 lg:col-span-5 lg:min-h-full">
              <Image
                src={selected.image}
                alt={selected.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
                priority
              />
              <span className="absolute top-3 left-3 rounded-full border border-dark-outline-variant bg-dark-background/80 px-2.5 py-1 font-mono text-mono-sm text-dark-primary backdrop-blur-md">
                {selected.hubCode}
              </span>
            </div>

            <div className="flex flex-col gap-4 p-5 sm:p-6 lg:col-span-7">
              <div>
                <p className="font-mono text-mono-sm text-dark-primary uppercase">Selected destination</p>
                <h2 className="mt-1 font-headline text-headline-md text-dark-on-surface">
                  {selected.title}
                </h2>
                <p className="mt-2 font-body text-body-md text-dark-on-surface-variant text-pretty">
                  {selected.description}
                </p>
              </div>

              <ul className="flex flex-wrap gap-2">
                {selected.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="inline-flex items-center gap-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1 font-body text-body-sm text-dark-on-surface"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                    {highlight}
                  </li>
                ))}
              </ul>

              <p className="font-body text-body-sm text-dark-on-surface-variant">{selected.railNote}</p>

              <div className="border-t border-dark-outline-variant/70 pt-4">
                <h3 className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                  Sample services ({relatedServices.length})
                </h3>
                {relatedServices.length === 0 ? (
                  <p className="mt-2 font-body text-body-sm text-dark-on-surface-variant">
                    No sample services are loaded for this destination yet. Browse the full
                    timetable for available demo corridors.
                  </p>
                ) : (
                  <ul className="mt-2 flex flex-col gap-2">
                    {relatedServices.map((service) => (
                      <li key={service.id}>
                        <Link
                          href="/schedules"
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low/70 px-3 py-2.5 transition-colors hover:border-dark-primary/50"
                        >
                          <span className="flex items-center gap-2 font-label text-label-md text-dark-on-surface">
                            <TrainFront className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                            {service.name} ({service.number})
                          </span>
                          <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                            {service.departure} → {service.arrival} · From ৳{service.fareFrom}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/schedules"
                  className="inline-flex items-center gap-2 rounded-lg bg-dark-primary px-3.5 py-2 font-label text-label-md text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-90"
                >
                  View full timetable
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/trains"
                  className="inline-flex items-center gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
                >
                  Explore fleet
                </Link>
                <Link
                  href="/#train-search"
                  className="inline-flex items-center gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
                >
                  <MapPin className="h-4 w-4 text-emerald" aria-hidden="true" />
                  Search trains
                </Link>
              </div>
            </div>
          </article>

          <section aria-labelledby="other-destinations-heading" className="flex flex-col gap-3">
            <h2 id="other-destinations-heading" className="font-title text-title-lg text-dark-on-surface">
              Other destinations
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {otherDestinations.map((destination) => (
                <Link
                  key={destination.id}
                  href={destination.href}
                  className="group rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md transition-colors hover:border-dark-primary/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-title-md text-dark-on-surface">
                      {destination.title}
                    </span>
                    <span className="rounded-md bg-dark-surface-container-high px-2 py-0.5 font-mono text-mono-sm text-dark-primary">
                      {destination.hubCode}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 font-body text-body-sm text-dark-on-surface-variant">
                    {destination.description}
                  </p>
                  <span className="mt-2 inline-flex items-center gap-1 font-label text-label-md text-dark-primary">
                    View destination
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {otherDestinations.map((destination) => (
            <Link
              key={destination.id}
              href={destination.href}
              className="group flex flex-col overflow-hidden rounded-lg border border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md transition-colors hover:border-dark-primary/50"
            >
              <div className="relative aspect-video overflow-hidden bg-dark-surface-container-high">
                <Image
                  src={destination.image}
                  alt={destination.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-dark-background/90 via-dark-background/20 to-transparent"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full border border-dark-outline-variant/80 bg-dark-background/70 px-2 py-0.5 font-mono text-mono-sm text-dark-primary backdrop-blur-md">
                  {destination.hubCode}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="font-title text-title-lg text-dark-on-surface">{destination.title}</h2>
                <p className="mt-1.5 line-clamp-3 flex-1 font-body text-body-sm text-dark-on-surface-variant">
                  {destination.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 font-label text-label-md text-dark-primary">
                  Explore routes
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
