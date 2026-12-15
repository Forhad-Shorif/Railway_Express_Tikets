import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, TrainFront, Sparkles } from "lucide-react";

interface DestinationCardData {
  id: string;
  title: string;
  hubCode: string;
  description: string;
  href: string;
  image: string;
  alt: string;
}

// Public/ er real photo — age gradient block chilo, ekhon asol chhobi.
const DESTINATIONS: DestinationCardData[] = [
  {
    id: "coxs-bazar",
    title: "Cox's Bazar",
    hubCode: "CXB",
    description:
      "Direct rail access to the world's longest natural sea beach and coastal hills.",
    href: "/routes?to=coxs-bazar",
    image: "/destination_cox_s_bazar.jpeg",
    alt: "Railway station architecture at Cox's Bazar at sunset",
  },
  {
    id: "sylhet",
    title: "Sylhet",
    hubCode: "ZYL",
    description:
      "Emerald tea gardens, haor wetlands, and serene northeastern valleys.",
    href: "/routes?to=sylhet",
    image: "/Image/route_visual_sylhet_tea_valley/screen.jpeg",
    alt: "Passenger train crossing misty emerald tea gardens in Sylhet",
  },
  {
    id: "chattogram",
    title: "Chattogram",
    hubCode: "CGP",
    description:
      "Bangladesh's vibrant port city surrounded by lush hills and Patenga coast.",
    href: "/routes?to=chattogram",
    image: "/Image/route_visual_chattogram_coast/screen.jpeg",
    alt: "Intercity train curving along coastal hills near Chattogram at dusk",
  },
  {
    id: "rajshahi",
    title: "Rajshahi",
    hubCode: "RJH",
    description:
      "Historic Padma riverfront, silk heritage, and ancient terracotta temples.",
    href: "/routes?to=rajshahi",
    image: "/destination_rajshahi.jpeg",
    alt: "Terracotta temples and boats on the Padma riverfront in Rajshahi",
  },
  {
    id: "khulna",
    title: "Khulna",
    hubCode: "KHL",
    description:
      "Gateway to the Sundarbans mangrove forest and Bagerhat's historic mosques.",
    href: "/routes?to=khulna",
    image: "/destination_khulna.jpeg",
    alt: "Steel truss railway bridge over a southern Bangladesh river at sunset",
  },
  {
    id: "rangpur",
    title: "Rangpur",
    hubCode: "RDP",
    description:
      "Northern cultural hub home to Tajhat Palace and expansive green plains.",
    href: "/routes?to=rangpur",
    image: "/bangladesh_train.jpeg",
    alt: "Train crossing green plains at sunrise in northern Bangladesh",
  },
  {
    id: "mymensingh",
    title: "Mymensingh",
    hubCode: "MJA",
    description:
      "Scenic Brahmaputra riverbanks, Shashi Lodge, and historic university town.",
    href: "/routes?to=mymensingh",
    image: "/Image/forgot_password_visual_signal_viaduct/screen.jpeg",
    alt: "Railway viaduct glowing across the river at night near Mymensingh",
  },
  {
    id: "srimangal",
    title: "Srimangal",
    hubCode: "SRM",
    description:
      "Bangladesh's tea capital bordering Lawachara National Park's rainforest.",
    href: "/routes?to=srimangal",
    image: "/destination_srimangal.jpeg",
    alt: "Train passing through tea gardens in Srimangal",
  },
];

// What: Popular destination cards — photo banner + hub code + description.
// Why: Figma hero/corridor er moto image-first card, fake gradient er bodole
//      asol destination photo.
// How: Server component; 2-col mobile, 4-col desktop grid. Photo `fill` +
//      bottom gradient (text readable), tarpor description + Explore link.
export default function PopularDestinations() {
  return (
    <section
      id="destinations"
      className="w-full bg-slate-50/75 px-3 py-10 transition-colors duration-300 sm:px-6 sm:py-16 lg:px-8 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:mb-8 sm:flex-row sm:items-end sm:gap-4">
          <div>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[#071938] sm:text-4xl dark:text-white">
              Popular Destinations in Bangladesh
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 sm:mt-2 sm:text-base dark:text-slate-400">
              Travel across coastal horizons, misty tea valleys, and historic
              river cities by rail.
            </p>
          </div>

          <Link
            href="/routes"
            className="group inline-flex w-fit shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#071938] shadow-xs transition-all duration-300 sm:px-4 sm:py-2.5 sm:text-sm
            hover:border-emerald-600/40 hover:text-emerald-700
            dark:border-emerald-500/35 dark:bg-slate-900 dark:text-emerald-300
            dark:hover:-translate-y-0.5 dark:hover:border-emerald-400 dark:hover:shadow-[0_0_22px_rgba(16,185,129,0.4)]"
          >
            <span>All Destinations</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {DESTINATIONS.map((item) => (
            <article
              key={item.id}
              className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-all duration-300
              hover:-translate-y-1 hover:border-emerald-600/40 hover:shadow-xl
              dark:border-emerald-500/25 dark:bg-slate-900/90 dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]
              dark:hover:-translate-y-1.5 dark:hover:border-emerald-400/80 dark:hover:shadow-[0_14px_38px_rgba(0,0,0,0.7),0_0_26px_rgba(16,185,129,0.3)]"
            >
              <div className="min-w-0">
                {/* Photo banner */}
                <div className="relative h-32 w-full overflow-hidden bg-slate-900 sm:h-52">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/45 to-slate-950/10"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-3 text-white sm:p-4">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/35 px-2 py-0.5 text-[10px] font-medium tracking-wide text-emerald-200 backdrop-blur-xs sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[11px] dark:border-emerald-400/35 dark:text-emerald-300">
                        <TrainFront className="h-3 w-3 shrink-0 text-emerald-300 sm:h-3.5 sm:w-3.5" />
                        <span>{item.hubCode}</span>
                      </span>
                      <Sparkles className="hidden h-4 w-4 shrink-0 text-white/60 transition-transform duration-300 group-hover:rotate-12 group-hover:text-emerald-300 sm:block" />
                    </div>

                    <div className="min-w-0">
                      <span className="text-[9.5px] font-semibold tracking-wider text-white/75 uppercase sm:text-[11px]">
                        Rail Hub
                      </span>
                      <h3 className="truncate font-serif text-base font-bold tracking-tight text-white transition-transform duration-300 group-hover:translate-x-0.5 sm:text-2xl">
                        {item.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <div className="p-3 pb-1.5 sm:p-4 sm:pb-2">
                  <p className="line-clamp-2 text-xs leading-snug text-slate-600 sm:line-clamp-none sm:text-sm sm:leading-relaxed dark:text-slate-300/90">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="px-3 pt-1.5 pb-3 sm:px-4 sm:pt-2 sm:pb-4">
                <div className="border-t border-slate-100 pt-2 sm:pt-3 dark:border-emerald-500/15">
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 transition-all duration-300 sm:gap-1.5 sm:text-sm
                    group-hover:gap-2 hover:text-emerald-800
                    dark:text-emerald-400 dark:group-hover:text-emerald-300 dark:group-hover:drop-shadow-[0_0_10px_rgba(52,211,153,0.55)]"
                  >
                    <span>Explore Routes</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 sm:h-4 sm:w-4" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
