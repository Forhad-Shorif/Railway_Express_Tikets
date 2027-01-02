"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Bookmark, Plus, Search, Trash2, X } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PassengerBadge,
  passengerInputClass,
  passengerLabelClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
} from "@/components/Dashboards/Passenger/PassengerUi";
import {
  PASSENGER_SAVED_ROUTES,
  type SavedRoute,
} from "@/lib/passenger-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

const CLASS_OPTIONS = [
  "Snigdha (AC Chair)",
  "AC Seat (AC_S)",
  "AC Berth (AC_B)",
  "Shovon Chair (S_CHAIR)",
  "First Berth (F_BERTH)",
];

const CITY_CODES: Record<string, string> = {
  dhaka: "DAC",
  chattogram: "CGP",
  sylhet: "SYL",
  rajshahi: "RJ",
  khulna: "KHL",
  barishal: "BRL",
  rangpur: "RNG",
  mymensingh: "MYM",
  coxsbazar: "CXB",
};

const getCityCode = (city: string) =>
  CITY_CODES[city.trim().toLowerCase()] ?? city.trim().slice(0, 3).toUpperCase();

// Local saved-route bookmarks with a validated add dialog and removable demo cards.
export default function SavedRoutesManager() {
  const [routes, setRoutes] = useState<SavedRoute[]>(PASSENGER_SAVED_ROUTES);
  const [addOpen, setAddOpen] = useState(false);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    fromCity: "",
    toCity: "",
    preferredClass: CLASS_OPTIONS[0],
    note: "",
  });
  const [formError, setFormError] = useState("");

  const removeRoute = routes.find((route) => route.id === removeId) ?? null;

  const openAddDialog = () => {
    setDraft({
      fromCity: "",
      toCity: "",
      preferredClass: CLASS_OPTIONS[0],
      note: "",
    });
    setFormError("");
    setAddOpen(true);
  };

  // Validates and appends a locally saved route; no server request is made.
  const handleSaveRoute = (event: React.FormEvent) => {
    event.preventDefault();
    const fromCity = draft.fromCity.trim();
    const toCity = draft.toCity.trim();
    const note = draft.note.trim();

    if (fromCity.length < 2 || toCity.length < 2) {
      setFormError("Enter both origin and destination city names.");
      return;
    }
    if (fromCity.toLowerCase() === toCity.toLowerCase()) {
      setFormError("Origin and destination must be different.");
      return;
    }
    const duplicate = routes.some(
      (route) =>
        route.fromCity.toLowerCase() === fromCity.toLowerCase() &&
        route.toCity.toLowerCase() === toCity.toLowerCase()
    );
    if (duplicate) {
      setFormError("This route is already saved.");
      return;
    }
    if (note.length > 140) {
      setFormError("Note must be 140 characters or fewer.");
      return;
    }

    const newRoute: SavedRoute = {
      id: `SR-${Date.now()}`,
      fromCity,
      fromCode: getCityCode(fromCity),
      toCity,
      toCode: getCityCode(toCity),
      preferredClass: draft.preferredClass,
      note: note || "No note added.",
      savedAt: "Just now",
    };
    setRoutes((prev) => [newRoute, ...prev]);
    setAddOpen(false);
    showToast.success(`${fromCity} → ${toCity} saved locally (demo only).`);
  };

  const confirmRemove = () => {
    if (!removeRoute) return;
    const label = `${removeRoute.fromCity} → ${removeRoute.toCity}`;
    setRoutes((prev) => prev.filter((route) => route.id !== removeRoute.id));
    setRemoveId(null);
    showToast.info(`${label} removed locally (demo only).`);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            SAVED JOURNEYS · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">Saved routes</h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Keep preferred routes handy for planning. Bookmarks never hold seats or create bookings.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <PassengerBadge tone="cyan">{routes.length} SAVED</PassengerBadge>
          <button type="button" onClick={openAddDialog} className={passengerPrimaryButtonClass}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add saved route
          </button>
        </div>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo saved routes — bookmarks stay in this browser tab. They do not reserve seats, hold
        fares, or sync to an account API.
      </div>

      {routes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-12 text-center">
          <Bookmark
            className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <p className="font-title text-title-md text-dark-on-surface">No saved routes yet</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Add a preferred origin and destination to keep it here.
          </p>
          <button
            type="button"
            onClick={openAddDialog}
            className={cn(passengerPrimaryButtonClass, "mt-4")}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add saved route
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {routes.map((route) => (
            <article
              key={route.id}
              className={cn(
                passengerPanelTightClass,
                "flex flex-col gap-3 transition-colors duration-state-change hover:border-dark-primary/35"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {route.fromCode} → {route.toCode}
                  </p>
                  <h2 className="mt-1 flex flex-wrap items-center gap-2 font-title text-title-md text-dark-on-surface">
                    {route.fromCity}
                    <ArrowRight className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                    {route.toCity}
                  </h2>
                </div>
                <PassengerBadge tone="slate">SAVED {route.savedAt}</PassengerBadge>
              </div>

              <p className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 py-2 font-body text-body-sm text-dark-on-surface">
                Preferred class:{" "}
                <span className="text-dark-primary">{route.preferredClass}</span>
              </p>
              <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                {route.note}
              </p>

              <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/60 pt-3">
                <Link href="/trains" className={passengerPrimaryButtonClass}>
                  <Search className="h-4 w-4" aria-hidden="true" />
                  Search trains
                </Link>
                <button
                  type="button"
                  onClick={() => setRemoveId(route.id)}
                  className={cn(
                    passengerSecondaryButtonClass,
                    "hover:border-dark-error/60 hover:text-dark-error"
                  )}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add route dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              Add saved route
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              Save a preferred route locally for faster planning. No seats are reserved.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveRoute} noValidate className="flex flex-col gap-3">
            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
              >
                {formError}
              </p>
            ) : null}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="saved-from" className={passengerLabelClass}>
                  From city
                </label>
                <input
                  id="saved-from"
                  value={draft.fromCity}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, fromCity: event.target.value }))
                  }
                  placeholder="e.g. Dhaka"
                  className={passengerInputClass}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="saved-to" className={passengerLabelClass}>
                  To city
                </label>
                <input
                  id="saved-to"
                  value={draft.toCity}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, toCity: event.target.value }))
                  }
                  placeholder="e.g. Khulna"
                  className={passengerInputClass}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="saved-class" className={passengerLabelClass}>
                Preferred class
              </label>
              <select
                id="saved-class"
                value={draft.preferredClass}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, preferredClass: event.target.value }))
                }
                className={passengerInputClass}
              >
                {CLASS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="saved-note" className={passengerLabelClass}>
                Note (optional)
              </label>
              <textarea
                id="saved-note"
                value={draft.note}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, note: event.target.value }))
                }
                rows={2}
                maxLength={140}
                placeholder="Window seat preferred, morning departure…"
                className={cn(passengerInputClass, "h-auto py-2.5")}
              />
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className={passengerSecondaryButtonClass}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button type="submit" className={passengerPrimaryButtonClass}>
                Save route
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Remove confirmation dialog */}
      <Dialog
        open={Boolean(removeRoute)}
        onOpenChange={(open) => {
          if (!open) setRemoveId(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              Remove saved route?
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              {removeRoute
                ? `${removeRoute.fromCity} (${removeRoute.fromCode}) → ${removeRoute.toCity} (${removeRoute.toCode})`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            This only removes the local demo bookmark and does not affect any booking.
          </p>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setRemoveId(null)}
              className={passengerSecondaryButtonClass}
            >
              Keep route
            </button>
            <button
              type="button"
              onClick={confirmRemove}
              className={passengerPrimaryButtonClass}
            >
              Remove route
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
