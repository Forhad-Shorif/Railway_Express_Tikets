"use client";

import React, { useState } from "react";

import { cn } from "@/lib/utils";

const PREFERENCE_OPTIONS = [
  { id: "reminders24", label: "24h Email Reminders", defaultOn: true },
  { id: "alerts4", label: "4h Departure Alerts", defaultOn: true },
  { id: "savedSearches", label: "Save Route Searches", defaultOn: false },
] as const;

// Local-only preview switches; no preference data leaves the browser.
export default function PrivacyPreferences() {
  const [prefs, setPrefs] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(PREFERENCE_OPTIONS.map((option) => [option.id, option.defaultOn]))
  );

  const toggle = (id: string) => {
    setPrefs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-labelledby="privacy-prefs-heading"
      className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="privacy-prefs-heading" className="font-title text-title-md text-dark-on-surface">
            Privacy preferences preview
          </h2>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Preview how reminder and saved-search controls will look. Changes stay in this tab only.
          </p>
        </div>
        <span className="rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
          LOCAL PREVIEW
        </span>
      </div>

      <ul className="mt-4 flex flex-col divide-y divide-dark-outline-variant/70">
        {PREFERENCE_OPTIONS.map((option) => {
          const enabled = Boolean(prefs[option.id]);
          return (
            <li key={option.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <span className="font-body text-body-md text-dark-on-surface">{option.label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                aria-label={option.label}
                onClick={() => toggle(option.id)}
                className={cn(
                  "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dark-primary",
                  enabled
                    ? "border-dark-primary/50 bg-dark-primary"
                    : "border-dark-outline-variant bg-dark-surface-container-high"
                )}
              >
                <span
                  className={cn(
                    "inline-block h-4 w-4 rounded-full bg-dark-on-primary transition-transform duration-state-change",
                    enabled ? "translate-x-6" : "translate-x-1"
                  )}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
