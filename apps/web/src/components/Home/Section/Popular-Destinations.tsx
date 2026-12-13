"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, TrainFront, Sparkles } from "lucide-react";

interface DestinationCardData {
  id: string;
  title: string;
  hubCode: string;
  description: string;
  href: string;
  lightGradient: string;
  darkAccent: string;
}

const DESTINATIONS: DestinationCardData[] = [
  {
    id: "coxs-bazar",
    title: "Cox's Bazar",
    hubCode: "CXB",
    description:
      "Direct rail access to the world's longest natural sea beach and coastal hills.",
    href: "/routes?to=coxs-bazar",
    lightGradient: "from-sky-900 via-teal-800 to-emerald-900",
    darkAccent: "dark:from-emerald-950 dark:via-teal-950/90 dark:to-slate-900",
  },
  {
    id: "sylhet",
    title: "Sylhet",
    hubCode: "ZYL",
    description:
      "Emerald tea gardens, haor wetlands, and serene northeastern valleys.",
    href: "/routes?to=sylhet",
    lightGradient: "from-emerald-900 via-green-800 to-teal-900",
    darkAccent: "dark:from-emerald-950 dark:via-green-950/90 dark:to-slate-900",
  },
  {
    id: "chattogram",
    title: "Chattogram",
    hubCode: "CGP",
    description:
      "Bangladesh's vibrant port city surrounded by lush hills and Patenga coast.",
    href: "/routes?to=chattogram",
    lightGradient: "from-[#071938] via-blue-900 to-emerald-900",
    darkAccent: "dark:from-slate-950 dark:via-emerald-950/80 dark:to-slate-900",
  },
  {
    id: "rajshahi",
    title: "Rajshahi",
    hubCode: "RJH",
    description:
      "Historic Padma riverfront, silk heritage, and ancient terracotta temples.",
    href: "/routes?to=rajshahi",
    lightGradient: "from-amber-950 via-stone-800 to-emerald-950",
    darkAccent: "dark:from-slate-950 dark:via-amber-950/40 dark:to-slate-900",
  },
  {
    id: "khulna",
    title: "Khulna",
    hubCode: "KHL",
    description:
      "Gateway to the Sundarbans mangrove forest and Bagerhat's historic mosques.",
    href: "/routes?to=khulna",
    lightGradient: "from-teal-950 via-emerald-900 to-slate-900",
    darkAccent: "dark:from-emerald-950 dark:via-teal-950/85 dark:to-slate-900",
  },
  {
    id: "rangpur",
    title: "Rangpur",
    hubCode: "RDP",
    description:
      "Northern cultural hub home to Tajhat Palace and expansive green plains.",
    href: "/routes?to=rangpur",
    lightGradient: "from-indigo-950 via-slate-800 to-emerald-900",
    darkAccent: "dark:from-slate-950 dark:via-emerald-950/75 dark:to-slate-900",
  },
  {
    id: "mymensingh",
    title: "Mymensingh",
    hubCode: "MJA",
    description:
      "Scenic Brahmaputra riverbanks, Shashi Lodge, and historic university town.",
    href: "/routes?to=mymensingh",
    lightGradient: "from-cyan-950 via-emerald-900 to-slate-900",
    darkAccent: "dark:from-teal-950 dark:via-emerald-950/80 dark:to-slate-900",
  },
  {
    id: "srimangal",
    title: "Srimangal",
    hubCode: "SRM",
    description:
      "Bangladesh's tea capital bordering Lawachara National Park's rainforest.",
    href: "/routes?to=srimangal",
    lightGradient: "from-emerald-950 via-lime-900 to-slate-900",
    darkAccent: "dark:from-emerald-950 dark:via-lime-950/50 dark:to-slate-900",
  },
];

// What: Renders destination cards in 2-column rows on mobile and 4-column grid on desktop
// Why: Keeps mobile scrolling short and scannable without crowded text or broken images
// How: Uses grid-cols-2 with compact visual banner height, 2-line description clamp, and hover lighting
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
              Travel across coastal horizons, misty tea valleys, and historic river cities by rail.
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
                <div
                  className={`relative flex h-32 w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${item.lightGradient} ${item.darkAccent} p-3 text-white sm:h-52 sm:p-4`}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-15"
                    style={{
                      backgroundImage:
                        "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.65) 1px, transparent 0)",
                      backgroundSize: "18px 18px",
                    }}
                  />

                  <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-400/20 blur-2xl transition-all duration-500 group-hover:scale-125 group-hover:bg-emerald-400/35 sm:h-32 sm:w-32" />

                  <div className="relative z-10 flex items-center justify-between gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-slate-950/35 px-2 py-0.5 text-[10px] font-medium tracking-wide text-emerald-200 backdrop-blur-xs sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[11px] dark:border-emerald-400/35 dark:text-emerald-300">
                      <TrainFront className="h-3 w-3 shrink-0 text-emerald-300 sm:h-3.5 sm:w-3.5" />
                      <span>{item.hubCode}</span>
                    </span>
                    <Sparkles className="hidden h-4 w-4 shrink-0 text-white/60 transition-transform duration-300 group-hover:rotate-12 group-hover:text-emerald-300 sm:block" />
                  </div>

                  <div className="relative z-10 min-w-0">
                    <span className="text-[9.5px] font-semibold uppercase tracking-wider text-white/75 sm:text-[11px]">
                      Rail Hub
                    </span>
                    <h3 className="truncate font-serif text-base font-bold tracking-tight text-white transition-transform duration-300 group-hover:translate-x-0.5 sm:text-2xl">
                      {item.title}
                    </h3>
                  </div>
                </div>

                <div className="p-3 pb-1.5 sm:p-4 sm:pb-2">
                  <p className="line-clamp-2 text-xs leading-snug text-slate-600 sm:line-clamp-none sm:text-sm sm:leading-relaxed dark:text-slate-300/90">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="px-3 pb-3 pt-1.5 sm:px-4 sm:pb-4 sm:pt-2">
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