"use client";

import React from "react";
import { Compass, Armchair, QrCode, TicketCheck } from "lucide-react";

interface BookingStep {
  stepNumber: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const BOOKING_STEPS: BookingStep[] = [
  {
    stepNumber: "01",
    title: "Search Your Journey",
    description:
      "Pick departure, destination, journey date, and passenger count to find matching trains.",
    icon: Compass,
  },
  {
    stepNumber: "02",
    title: "Select Your Train and Class",
    description:
      "Compare schedules, coach classes like Snigdha or Shovon Chair, and pick seats.",
    icon: Armchair,
  },
  {
    stepNumber: "03",
    title: "Complete Booking and Pay",
    description:
      "Enter passenger details and pay securely via cards or mobile banking with clear fares.",
    icon: TicketCheck,
  },
  {
    stepNumber: "04",
    title: "Get Your Digital Ticket",
    description:
      "Receive instant e-ticket access right away and keep your NID ready at the station.",
    icon: QrCode,
  },
];

// What: Renders compact, scannable 4-step booking cards with step numbers and icon badges
// Why: Removes bulky extra lines and tall mobile cards while keeping clear spacing and natural text wrap
// How: Uses grid-cols-1 on mobile, sm:grid-cols-2 for 2x2 layout, lg:grid-cols-4 on desktop, and dark emerald glow
export default function HowBooking() {
  return (
    <section
      id="how-booking-works"
      aria-labelledby="how-booking-works-heading"
      className="w-full bg-slate-50/75 px-3 py-10 transition-colors duration-300 sm:px-6 sm:py-16 lg:px-8 dark:bg-slate-950"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Header */}
        <div className="mb-5 max-w-2xl sm:mb-8">
          <h2
            id="how-booking-works-heading"
            className="break-words font-serif text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white"
          >
            How Booking Works
          </h2>
          <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-600 sm:mt-2 sm:text-base dark:text-slate-400">
            Four clear steps from searching your route to boarding your train across Bangladesh.
          </p>
        </div>

        {/* Mobile: 1 card | sm & md: 2 cards (2x2) | lg: 4 cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {BOOKING_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.stepNumber}
                className="group relative flex min-w-0 flex-col rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs transition-all duration-300 sm:p-5
                hover:-translate-y-1 hover:border-emerald-600/45 hover:shadow-lg
                dark:border-emerald-500/25 dark:bg-slate-900/90 dark:shadow-[0_10px_30px_rgba(0,0,0,0.45)]
                dark:hover:-translate-y-1.5 dark:hover:border-emerald-400/80 dark:hover:shadow-[0_14px_36px_rgba(0,0,0,0.7),0_0_24px_rgba(16,185,129,0.28)]"
              >
                {/* Top Row: Step Badge + Icon */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold tracking-wider text-emerald-700 dark:text-emerald-400">
                      STEP {item.stepNumber}
                    </span>
                    <span className="h-1 w-1 rounded-full bg-emerald-500/50" />
                  </div>

                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-600/20 bg-emerald-50 text-emerald-800 transition-all duration-300 group-hover:scale-105 group-hover:border-emerald-500/50 sm:h-9 sm:w-9 dark:border-emerald-400/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:group-hover:shadow-[0_0_14px_rgba(16,185,129,0.4)]">
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                {/* Title & Single Crisp Description */}
                <h3 className="mt-3 break-words font-serif text-base font-bold leading-snug text-slate-900 sm:text-lg dark:text-white">
                  {item.title}
                </h3>

                <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-600 sm:text-sm dark:text-slate-300/90">
                  {item.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}