import React from "react";
import Image from "next/image";

// What: Renders the compact railway hero banner with cover image slot
// Why: Keeps Hero clean and server-renderable with smooth anchor navigation to search
// How: Displays headline, subtitle, image slot, contrast overlay, and anchor CTA link
export default function HeroBanner() {
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-b from-[#2f4863] via-[#365373] to-[#243952] px-4 py-9 text-white transition-colors duration-300 sm:px-6 sm:py-11 lg:px-8
      dark:from-slate-950 dark:via-[#071938] dark:to-slate-950"
    >
      <Image
        src="/hero_banner_bangladesh_train.jpeg"
        alt="Bangladesh Train"
        fill
        priority
        sizes="100vw"
        className="pointer-events-none object-cover opacity-45 dark:opacity-35"
      />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/25 to-slate-950/25 dark:from-slate-950/80 dark:via-slate-950/45 dark:to-slate-950/40" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="max-w-3xl">
          <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[46px]">
            Explore Bangladesh,
            <br />
            One Journey at a Time.
          </h1>
          <p className="mt-2.5 text-sm text-slate-200/95 sm:text-base dark:text-slate-300">
            Discover trains, explore routes and book your next railway journey with ease.
          </p>

          <div className="mt-4">
            <a
              href="#train-search"
              className="inline-block rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-xs transition-all duration-300 sm:text-sm
              hover:bg-white/20 active:scale-95
              dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-300
              dark:hover:-translate-y-0.5 dark:hover:border-emerald-300 dark:hover:shadow-[0_0_22px_rgba(16,185,129,0.45)]"
            >
              Search Trains ↓
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}