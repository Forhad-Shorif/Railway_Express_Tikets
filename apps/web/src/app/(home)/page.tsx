import HeroBanner from "@/components/Home/Hero-Banner/Hero-Banner";
import PopularRoutes from "@/components/Home/Hero-Banner/Popular-Routes";
import SearchForm, { TrainSearchValues } from "@/components/Home/Hero-Banner/Search-Form";
import HeritageSection from "@/components/Home/Section/Heritage-Section";
import HowBooking from "@/components/Home/Section/How-Browing";
import PopularDestinations from "@/components/Home/Section/Popular-Destinations";

// Home page — A1 placeholder: project name + search panel stub (real search A6 te).
export default function HomePage() {
   return (
      <div>
         <HeroBanner />
         <SearchForm />
         <PopularDestinations />
         <PopularRoutes />
         <HowBooking />
         <HeritageSection />

      </div>
   );
}
