import React from "react";

import { cn } from "@/lib/utils";

export type PassengerTone = "cyan" | "emerald" | "amber" | "rose" | "slate";

const BADGE_TONES: Record<PassengerTone, string> = {
  cyan: "border-dark-primary/35 bg-dark-primary-container/80 text-dark-on-primary-container",
  emerald: "border-emerald/35 bg-emerald-container/70 text-on-emerald-container",
  amber: "border-amber/35 bg-amber-container/80 text-on-amber-container",
  rose: "border-dark-error/35 bg-dark-error-container/80 text-dark-on-error-container",
  slate: "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant",
};

// Shared status pill used across passenger cards, tickets, and support threads.
export function PassengerBadge({
  tone = "slate",
  className,
  children,
}: {
  tone?: PassengerTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-mono-sm whitespace-nowrap",
        BADGE_TONES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

// Shared surface tokens so passenger dashboard panels match the dashboard visual language.
export const passengerPanelClass =
  "rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-5 shadow-[var(--surface-card-shadow)] backdrop-blur-md sm:p-6";

export const passengerPanelTightClass =
  "rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-4 shadow-[var(--surface-card-shadow)] backdrop-blur-md sm:p-5";

export const passengerPrimaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-dark-primary px-4 py-2.5 font-label text-label-md whitespace-nowrap text-dark-on-primary shadow-[0_0_18px_rgba(34,211,238,0.26)] transition-opacity duration-state-change hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";

export const passengerSecondaryButtonClass =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md whitespace-nowrap text-dark-on-surface transition-colors duration-state-change hover:border-dark-primary/60 hover:text-dark-primary disabled:cursor-not-allowed disabled:opacity-50";

export const passengerInputClass =
  "h-10 w-full rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-md text-dark-on-surface placeholder:text-dark-on-surface-variant/70 focus:border-dark-primary/60 focus:outline-none";

export const passengerLabelClass =
  "font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase";
