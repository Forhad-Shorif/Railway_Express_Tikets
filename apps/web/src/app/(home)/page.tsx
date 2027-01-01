import HeroBanner from "@/components/Home/Hero-Banner/Hero-Banner";
import PopularRoutes from "@/components/Home/Hero-Banner/Popular-Routes";
import SearchForm from "@/components/Home/Hero-Banner/Search-Form";
import HeritageSection from "@/components/Home/Section/Heritage-Section";
import HowBooking from "@/components/Home/Section/How-Browing";
import PopularDestinations from "@/components/Home/Section/Popular-Destinations";

// Home page: search-first flow from hero to routes, destinations, guide, and heritage.
export default function HomePage() {
  return (
    <main className="flex-1 bg-dark-background">
      <HeroBanner />
      <SearchForm />
      <PopularRoutes />
      <PopularDestinations />
      <HowBooking />
      <HeritageSection />
    </main>
  );
}
