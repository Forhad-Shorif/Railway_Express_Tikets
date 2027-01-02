"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Search, UsersRound } from "lucide-react";

import {
  OperatorBadge,
  operatorInputClass,
  operatorPanelTightClass,
  operatorPrimaryButtonClass,
  operatorSecondaryButtonClass,
} from "@/components/Dashboards/Operator/OperatorUi";
import {
  OPERATOR_MANIFESTS,
  OPERATOR_PASSENGERS,
  type OperatorPassenger,
} from "@/lib/operator-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

// Client-side passenger manifest with coach filters, search, and local check-in toggles.
export default function PassengersManager() {
  const [manifestId, setManifestId] = useState(OPERATOR_MANIFESTS[0].id);
  const [passengers, setPassengers] = useState<OperatorPassenger[]>(OPERATOR_PASSENGERS);
  const [coach, setCoach] = useState("all");
  const [query, setQuery] = useState("");

  const manifest = OPERATOR_MANIFESTS.find((item) => item.id === manifestId) ?? OPERATOR_MANIFESTS[0];
  const manifestPassengers = useMemo(
    () => passengers.filter((passenger) => passenger.manifestId === manifest.id),
    [passengers, manifest.id]
  );

  const coaches = useMemo(
    () => Array.from(new Set(manifestPassengers.map((passenger) => passenger.coach))).sort(),
    [manifestPassengers]
  );

  const boardedCount = manifestPassengers.filter((passenger) => passenger.boarded).length;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return manifestPassengers.filter((passenger) => {
      const coachMatch = coach === "all" || passenger.coach === coach;
      const queryMatch =
        !needle ||
        [passenger.name, passenger.bookingRef, passenger.seat, passenger.fromCity, passenger.toCity]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return coachMatch && queryMatch;
    });
  }, [manifestPassengers, coach, query]);

  const selectManifest = (nextId: string) => {
    setManifestId(nextId);
    setCoach("all");
    setQuery("");
  };

  const toggleBoarded = (passenger: OperatorPassenger) => {
    setPassengers((prev) =>
      prev.map((item) =>
        item.id === passenger.id ? { ...item, boarded: !item.boarded } : item
      )
    );
    showToast.info(
      `${passenger.name} marked ${passenger.boarded ? "not boarded" : "boarded"} locally (demo only).`
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            LEAST-PRIVILEGE MANIFEST · CHECK-IN · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Booking-linked passengers
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Minimum necessary passenger data for assigned trains and active sample schedules.
          </p>
        </div>
        <OperatorBadge tone="emerald">
          {boardedCount} / {manifestPassengers.length} BOARDED
        </OperatorBadge>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo manifest — passenger records are static sample data and check-in toggles stay in this
        browser tab. Identification and phone numbers are masked.
      </div>

      {/* Manifest selector + filters */}
      <section className="rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-4 shadow-[var(--surface-card-shadow)] backdrop-blur-md sm:p-5">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select train manifest">
            {OPERATOR_MANIFESTS.map((item) => {
              const active = item.id === manifest.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectManifest(item.id)}
                  className={cn(
                    "flex cursor-pointer flex-col items-start gap-0.5 rounded-xl border px-3.5 py-2 text-left transition-colors duration-state-change",
                    active
                      ? "border-dark-primary/45 bg-dark-primary-container/70"
                      : "border-dark-outline-variant bg-dark-surface-container-low hover:border-dark-primary/40"
                  )}
                >
                  <span className="font-label text-label-md text-dark-on-surface">
                    {item.trainName} ({item.trainNumber})
                  </span>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {item.date} · Platform {item.platform}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dark-outline-variant/60 pt-3">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by coach">
              <button
                type="button"
                onClick={() => setCoach("all")}
                aria-pressed={coach === "all"}
                className={cn(
                  "cursor-pointer rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                  coach === "all"
                    ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                )}
              >
                All Coaches
              </button>
              {coaches.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCoach(code)}
                  aria-pressed={coach === code}
                  className={cn(
                    "cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-mono-sm transition-colors duration-state-change",
                    coach === code
                      ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                      : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                  )}
                >
                  Coach {code}
                </button>
              ))}
            </div>

            <label className="relative w-full sm:w-64">
              <span className="sr-only">Search passengers</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search name, booking, seat…"
                className={cn(operatorInputClass, "pl-9")}
              />
            </label>
          </div>
        </div>
      </section>

      {/* Manifest header */}
      <section className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-title text-title-md text-dark-on-surface">
            {manifest.trainName} ({manifest.trainNumber}) · {manifest.date}
          </h2>
          <p className="font-mono text-mono-sm text-dark-on-surface-variant">
            {manifest.route} · Platform {manifest.platform} · Immutable booking snapshot (sample)
          </p>
        </div>
        <OperatorBadge tone="cyan">CHECK-IN READY</OperatorBadge>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <UsersRound
            className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <p className="font-title text-title-md text-dark-on-surface">No passengers match</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Try another coach filter or clear the search.
          </p>
          <button
            type="button"
            onClick={() => {
              setCoach("all");
              setQuery("");
            }}
            className={cn(operatorSecondaryButtonClass, "mt-4")}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filtered.map((passenger) => (
            <article
              key={passenger.id}
              className={cn(
                operatorPanelTightClass,
                "flex flex-wrap items-center justify-between gap-3 transition-colors duration-state-change",
                passenger.boarded ? "border-emerald/35" : "hover:border-dark-primary/35"
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-dark-primary/35 bg-dark-primary-container/50 font-mono text-mono-sm text-dark-primary">
                  {passenger.initials}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-body text-body-md font-medium text-dark-on-surface">
                      {passenger.name}
                    </h3>
                    <OperatorBadge tone="slate">{passenger.type}</OperatorBadge>
                  </div>
                  <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                    Booking {passenger.bookingRef} · Segment {passenger.segment}{" "}
                    {passenger.fromCode} → {passenger.toCode}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="text-right">
                  <p className="font-mono text-mono-sm text-dark-on-surface">
                    Coach {passenger.coach} · Seat {passenger.seat}
                  </p>
                  <p className="font-mono text-[11px] text-dark-on-surface-variant">
                    ID {passenger.idMasked} · {passenger.phoneMasked}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleBoarded(passenger)}
                  aria-pressed={passenger.boarded}
                  className={
                    passenger.boarded ? operatorSecondaryButtonClass : operatorPrimaryButtonClass
                  }
                >
                  {passenger.boarded ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald" aria-hidden="true" />
                      Boarded
                    </>
                  ) : (
                    "Mark boarded"
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
