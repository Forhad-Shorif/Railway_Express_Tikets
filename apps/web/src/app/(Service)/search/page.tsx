import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, SearchX, TriangleAlert } from "lucide-react";

import SearchForm from "@/components/Home/Hero-Banner/Search-Form";
import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import SearchResults from "@/components/Public/SearchResults";
import { getPublicCatalog, searchTrains } from "@/lib/railway-api";
import type { TrainSearchResponse } from "@/lib/railway-types";
import { formatJourneyDate } from "@/lib/railway-utils";

export const metadata: Metadata = {
  title: "Search Trains | World Railway",
  description:
    "Search direct intercity trains with server-calculated fares and live class seat availability.",
};

type SearchPageParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// Server-rendered direct train search; all filters stay in the URL for safe sign-in return.
export default async function SearchPage({
  searchParams,
}: {
  searchParams: SearchPageParams;
}) {
  const [params, catalogResult] = await Promise.all([
    searchParams,
    getPublicCatalog(),
  ]);
  const catalog = catalogResult.data;

  if (!catalogResult.ok || !catalog) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        <PageHeader
          eyebrow="DIRECT TRAIN SEARCH · PILOT TIMETABLE"
          title="Search trains"
          description="Search direct intercity trains using seeded pilot timetable data."
        />
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-4 py-3 font-body text-body-sm text-dark-on-error-container"
        >
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            {catalogResult.error ||
              "Station catalog is unavailable right now. Please try again shortly."}
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-1.5 font-label text-label-md text-dark-primary hover:opacity-80"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    );
  }

  const { stations, coachClasses, popularRoutes } = catalog;
  const stationById = new Map(stations.map((station) => [station.id, station]));
  const fromStation = stationById.get(firstParam(params.fromStationId) ?? "") ?? null;
  const toStation = stationById.get(firstParam(params.toStationId) ?? "") ?? null;
  const journeyDate = firstParam(params.date) ?? "";
  const passengerParam = firstParam(params.passengers) ?? "";
  const passengers = /^[1-8]$/.test(passengerParam) ? Number(passengerParam) : 1;
  const classParam = (firstParam(params.coachType) ?? "").toUpperCase();
  const coachType = coachClasses.some((item) => item.code === classParam)
    ? classParam
    : undefined;

  const hasRequiredFilters = Boolean(fromStation && toStation && journeyDate);
  const sameStation = Boolean(fromStation && toStation && fromStation.id === toStation.id);
  const canSearch = hasRequiredFilters && !sameStation;

  let searchData: TrainSearchResponse | null = null;
  let searchError: string | null = null;

  if (canSearch && fromStation && toStation) {
    const result = await searchTrains({
      fromStationId: fromStation.id,
      toStationId: toStation.id,
      date: journeyDate,
      passengers,
      coachType,
    });
    if (result.ok && result.data) {
      searchData = result.data;
    } else {
      searchError = result.error || "Search could not be completed.";
    }
  }

  const searchForm = (
    <SearchForm
      key={`${fromStation?.id ?? "none"}-${toStation?.id ?? "none"}-${journeyDate}-${passengers}-${coachType ?? "ALL"}`}
      stations={stations}
      coachClasses={coachClasses}
      quickRoutes={popularRoutes}
      embedded
      title="Refine your search"
      initialValues={{
        fromStation: fromStation?.id,
        toStation: toStation?.id,
        journeyDate: journeyDate || undefined,
        passengers: String(passengers),
        travelClass: coachType ?? "ALL",
      }}
    />
  );

  let body: ReactNode;

  if (!hasRequiredFilters || sameStation) {
    body = (
      <div className="rounded-xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
        <p className="font-title text-title-md text-dark-on-surface">
          {sameStation
            ? "Origin and destination stations must differ"
            : "Choose your journey to see direct trains"}
        </p>
        <p className="mx-auto mt-1 max-w-lg font-body text-body-sm text-dark-on-surface-variant">
          {sameStation
            ? "Update the from/to stations above and run the search again."
            : "Pick an origin, destination and journey date above. We only show direct trains that actually serve your route — no invented connections."}
        </p>
      </div>
    );
  } else if (searchError) {
    body = (
      <div
        role="alert"
        className="flex flex-col gap-3 rounded-xl border border-dark-error/40 bg-dark-error-container/45 p-4 font-body text-body-sm text-dark-on-error-container"
      >
        <p className="flex items-start gap-2.5">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {searchError}
        </p>
        <p className="text-dark-on-error-container/90">
          Check your stations, date and passenger count above, then search again.
        </p>
      </div>
    );
  } else if (searchData && searchData.results.length === 0) {
    body = (
      <div className="rounded-xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
        <SearchX
          className="mx-auto mb-2 h-7 w-7 text-dark-on-surface-variant"
          aria-hidden="true"
        />
        <p className="font-title text-title-md text-dark-on-surface">
          No direct trains found
        </p>
        <p className="mx-auto mt-1 max-w-lg font-body text-body-sm text-dark-on-surface-variant">
          Nothing matches {searchData.query.fromStation.nameEn} →{" "}
          {searchData.query.toStation.nameEn} on{" "}
          {formatJourneyDate(searchData.query.journeyDate)}
          {searchData.query.coachType
            ? ` in ${searchData.query.coachType} class`
            : ""}{" "}
          for {searchData.query.passengers} passenger
          {searchData.query.passengers === 1 ? "" : "s"}. Try another date, a different
          station pair, or remove the class filter.
        </p>
        <a
          href="#train-search"
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
        >
          Change filters
        </a>
      </div>
    );
  } else if (searchData) {
    body = <SearchResults results={searchData.results} query={searchData.query} />;
  } else {
    body = null;
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
      <PageHeader
        eyebrow="DIRECT TRAIN SEARCH · PILOT TIMETABLE"
        title="Search trains"
        description="Compare seeded intercity schedules, server-calculated fares, and class availability. Only direct routes are shown."
      />

      <DemoBanner>
        Seeded pilot timetable data — not official Bangladesh Railway schedules or fares.
        Availability and prices are calculated live by the booking API.
      </DemoBanner>

      {searchForm}

      {body}
    </div>
  );
}
