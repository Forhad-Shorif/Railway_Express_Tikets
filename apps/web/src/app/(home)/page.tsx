import DemoBanner from "@/components/Public/DemoBanner";
import HeroBanner from "@/components/Home/Hero-Banner/Hero-Banner";
import PopularRoutes from "@/components/Home/Hero-Banner/Popular-Routes";
import SearchForm from "@/components/Home/Hero-Banner/Search-Form";
import HeritageSection from "@/components/Home/Section/Heritage-Section";
import HowBooking from "@/components/Home/Section/How-Browing";
import PopularDestinations from "@/components/Home/Section/Popular-Destinations";
import { getPublicCatalog } from "@/lib/railway-api";

type HomeSearchParams = Promise<Record<string, string | string[] | undefined>>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// Home page: catalog-backed search and popular corridors, then editorial sections.
export default async function HomePage({
  searchParams,
}: {
  searchParams: HomeSearchParams;
}) {
  const [catalogResult, params] = await Promise.all([
    getPublicCatalog(),
    searchParams,
  ]);
  const catalog = catalogResult.data;
  const stations = catalog?.stations ?? [];
  const coachClasses = catalog?.coachClasses ?? [];
  const popularRoutes = catalog?.popularRoutes ?? [];

  return (
    <main className="flex-1 bg-dark-background">
      <HeroBanner
        summary={catalog?.summary ?? { stations: 0, trains: 0, routes: 0 }}
      />
      <SearchForm
        stations={stations}
        coachClasses={coachClasses}
        quickRoutes={popularRoutes}
        initialValues={{
          fromStation: firstParam(params.fromStationId),
          toStation: firstParam(params.toStationId),
          journeyDate: firstParam(params.date),
          passengers: firstParam(params.passengers),
          travelClass: firstParam(params.coachType) ?? "ALL",
        }}
      />
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <DemoBanner>
          Pilot demo data: stations, trains, schedules and fares are seeded sample
          records, not official Bangladesh Railway data. Booking is live in this app;
          online payment is not connected yet.
        </DemoBanner>
      </div>
      <PopularRoutes
        routes={popularRoutes}
        error={catalogResult.ok ? null : catalogResult.error}
      />
      <PopularDestinations />
      <HowBooking />
      <HeritageSection />
    </main>
  );
}
