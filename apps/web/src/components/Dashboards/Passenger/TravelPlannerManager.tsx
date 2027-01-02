"use client";

import React, { useState } from "react";
import {
  Bell,
  BellOff,
  Bookmark,
  CalendarClock,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import {
  PassengerBadge,
  passengerInputClass,
  passengerLabelClass,
  passengerPanelClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
} from "@/components/Dashboards/Passenger/PassengerUi";
import DemoBanner from "@/components/Public/DemoBanner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  PASSENGER_PLANNER_SAVED_SEARCHES,
  PASSENGER_PLANNER_TRAVEL_PLANS,
  PASSENGER_PLANNER_WISHLIST,
  type PlannerTravelPlan,
  type PlannerWishlistItem,
} from "@/lib/passenger-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

// Formats an input type="date" value (YYYY-MM-DD) into a readable label.
function formatPlanDate(value: string): string {
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

// Local travel planner with wishlist favorites, saved searches, and plan reminders.
export default function TravelPlannerManager() {
  const [wishlist, setWishlist] = useState<PlannerWishlistItem[]>(PASSENGER_PLANNER_WISHLIST);
  const [plans, setPlans] = useState<PlannerTravelPlan[]>(PASSENGER_PLANNER_TRAVEL_PLANS);

  const [planOpen, setPlanOpen] = useState(false);
  const [planDraft, setPlanDraft] = useState({
    title: "",
    date: "",
    route: "",
    note: "",
    reminder: true,
  });
  const [planError, setPlanError] = useState("");

  const openPlanDialog = () => {
    setPlanDraft({ title: "", date: "", route: "", note: "", reminder: true });
    setPlanError("");
    setPlanOpen(true);
  };

  const removeWishlistItem = (item: PlannerWishlistItem) => {
    setWishlist((prev) => prev.filter((entry) => entry.id !== item.id));
    showToast.info(`${item.trainName} (${item.trainNumber}) removed from wishlist (demo only).`);
  };

  // Adds a validated local travel plan with optional reminder flag.
  const handleAddPlan = (event: React.FormEvent) => {
    event.preventDefault();

    const title = planDraft.title.trim();
    const route = planDraft.route.trim();
    const note = planDraft.note.trim();

    if (title.length < 2 || title.length > 80) {
      setPlanError("Plan title must be 2 to 80 characters.");
      return;
    }
    if (!planDraft.date || Number.isNaN(new Date(`${planDraft.date}T00:00:00Z`).getTime())) {
      setPlanError("Choose a valid travel date.");
      return;
    }
    if (route.length > 60) {
      setPlanError("Route must be 60 characters or fewer.");
      return;
    }
    if (note.length > 140) {
      setPlanError("Note must be 140 characters or fewer.");
      return;
    }

    const newPlan: PlannerTravelPlan = {
      id: `TP-${Date.now()}`,
      title,
      date: formatPlanDate(planDraft.date),
      route: route || undefined,
      note:
        note ||
        (planDraft.reminder
          ? "Reminder set for 24h & 4h before departure (Asia/Dhaka)"
          : "No reminder set for this plan."),
      reminder: planDraft.reminder,
    };

    setPlans((prev) => [newPlan, ...prev]);
    setPlanOpen(false);
    showToast.success(`${title} added locally (demo only).`);
  };

  const togglePlanReminder = (plan: PlannerTravelPlan) => {
    setPlans((prev) =>
      prev.map((entry) =>
        entry.id === plan.id ? { ...entry, reminder: !entry.reminder } : entry
      )
    );
    showToast.info(
      plan.reminder
        ? `Reminder turned off for ${plan.title} (local only).`
        : `Reminder turned on for ${plan.title} (local only — no notification is sent).`
    );
  };

  const removePlan = (plan: PlannerTravelPlan) => {
    setPlans((prev) => prev.filter((entry) => entry.id !== plan.id));
    showToast.info(`${plan.title} removed locally (demo only).`);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      {/* Page heading */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            ITINERARY VAULT · SAVED ROUTES
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Travel planner, wishlist &amp; saved searches
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Organize itineraries and rerun searches without reserving seats prematurely.
          </p>
        </div>
        <button type="button" onClick={openPlanDialog} className={passengerPrimaryButtonClass}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New travel plan
        </button>
      </div>

      <DemoBanner>
        Sample planner — wishlist favorites, saved searches, and travel plans stay in this browser
        tab only. Nothing reserves seats or proves a booking, and reminders are not sent until a
        notification service exists.
      </DemoBanner>

      {/* Wishlist */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-3">
          <h2 className="font-title text-title-lg text-dark-on-surface">
            Wishlist (Reusable favorites)
          </h2>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
            No date-specific booking promise
          </span>
        </div>

        {wishlist.length === 0 ? (
          <div className="rounded-xl border border-dashed border-dark-outline-variant px-4 py-8 text-center">
            <Bookmark
              className="mx-auto mb-2 h-5 w-5 text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Wishlist is empty. Favorite trains or routes will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {wishlist.map((item) => (
              <article
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-4 py-3.5 transition-colors duration-state-change hover:border-dark-primary/35"
              >
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    {item.trainName}{" "}
                    <span className="font-mono text-mono-md text-dark-on-surface-variant">
                      ({item.trainNumber})
                    </span>
                  </h3>
                  <p className="mt-0.5 font-mono text-mono-sm text-dark-primary">
                    {item.route} · {item.className}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeWishlistItem(item)}
                  aria-label={`Remove ${item.trainName} (${item.trainNumber}) from wishlist`}
                  title="Remove from wishlist (demo)"
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full border border-dark-primary/40 bg-dark-primary-container/60 text-dark-primary transition-colors duration-state-change hover:border-dark-error/50 hover:text-dark-error"
                >
                  <Bookmark className="h-4 w-4 fill-current" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Saved searches */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-3">
          <h2 className="font-title text-title-lg text-dark-on-surface">Saved searches</h2>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
            Does not reserve seats
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          {PASSENGER_PLANNER_SAVED_SEARCHES.map((search) => (
            <article
              key={search.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-4 py-3.5"
            >
              <div className="min-w-0">
                <h3 className="font-title text-title-md text-dark-on-surface">
                  {search.fromCity} ({search.fromCode}) → {search.toCity} ({search.toCode})
                </h3>
                <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                  {search.date} · {search.className} · {search.passengers} passenger
                  {search.passengers === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast.info(
                    `Live search rerun is not connected in this demo — criteria: ${search.fromCity} (${search.fromCode}) → ${search.toCity} (${search.toCode}).`
                  )
                }
                className={passengerPrimaryButtonClass}
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                Rerun search
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Travel plans & reminders */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-3">
          <h2 className="font-title text-title-lg text-dark-on-surface">
            Travel plans &amp; reminders
          </h2>
          <span className="font-mono text-mono-sm text-amber">Not proof of a ticket</span>
        </div>

        {plans.length === 0 ? (
          <div className="rounded-xl border border-dashed border-dark-outline-variant px-4 py-8 text-center">
            <CalendarClock
              className="mx-auto mb-2 h-5 w-5 text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              No travel plans yet. Add an itinerary to keep it handy for planning.
            </p>
            <button
              type="button"
              onClick={openPlanDialog}
              className={cn(passengerPrimaryButtonClass, "mt-3")}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New travel plan
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-4 py-3.5"
              >
                <div className="min-w-0">
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    {plan.title} · {plan.date}
                  </h3>
                  {plan.route ? (
                    <p className="mt-0.5 font-mono text-mono-sm text-dark-primary">{plan.route}</p>
                  ) : null}
                  <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                    {plan.note}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <PassengerBadge tone={plan.reminder ? "amber" : "slate"}>
                    {plan.reminder ? "REMINDER ON" : "NO REMINDER"}
                  </PassengerBadge>
                  <button
                    type="button"
                    onClick={() => togglePlanReminder(plan)}
                    aria-label={
                      plan.reminder
                        ? `Turn off reminder for ${plan.title}`
                        : `Turn on reminder for ${plan.title}`
                    }
                    title={plan.reminder ? "Turn off reminder (demo)" : "Turn on reminder (demo)"}
                    className="grid size-9 cursor-pointer place-items-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant transition-colors duration-state-change hover:border-dark-primary/50 hover:text-dark-primary"
                  >
                    {plan.reminder ? (
                      <Bell className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <BellOff className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => removePlan(plan)}
                    aria-label={`Delete travel plan ${plan.title}`}
                    title="Delete plan (demo)"
                    className="grid size-9 cursor-pointer place-items-center rounded-xl border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant transition-colors duration-state-change hover:border-dark-error/50 hover:text-dark-error"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* New travel plan dialog */}
      <Dialog
        open={planOpen}
        onOpenChange={(open) => {
          if (!open) setPlanOpen(false);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              New travel plan
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              Keep an itinerary with an optional reminder flag. A plan is not proof of a ticket.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddPlan} noValidate className="flex flex-col gap-3">
            {planError ? (
              <p
                role="alert"
                className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
              >
                {planError}
              </p>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="plan-title" className={passengerLabelClass}>
                Plan title
              </label>
              <input
                id="plan-title"
                value={planDraft.title}
                onChange={(event) =>
                  setPlanDraft((prev) => ({ ...prev, title: event.target.value }))
                }
                maxLength={80}
                placeholder="e.g. Sylhet Tea Valley Weekend"
                className={passengerInputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="plan-date" className={passengerLabelClass}>
                  Travel date
                </label>
                <input
                  id="plan-date"
                  type="date"
                  value={planDraft.date}
                  onChange={(event) =>
                    setPlanDraft((prev) => ({ ...prev, date: event.target.value }))
                  }
                  className={passengerInputClass}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="plan-route" className={passengerLabelClass}>
                  Route (optional)
                </label>
                <input
                  id="plan-route"
                  value={planDraft.route}
                  onChange={(event) =>
                    setPlanDraft((prev) => ({ ...prev, route: event.target.value }))
                  }
                  maxLength={60}
                  placeholder="e.g. Dhaka → Sylhet"
                  className={passengerInputClass}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="plan-note" className={passengerLabelClass}>
                Note (optional)
              </label>
              <textarea
                id="plan-note"
                value={planDraft.note}
                onChange={(event) =>
                  setPlanDraft((prev) => ({ ...prev, note: event.target.value }))
                }
                rows={2}
                maxLength={140}
                placeholder="Leave blank to use the default reminder note."
                className={cn(passengerInputClass, "h-auto py-2.5")}
              />
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={planDraft.reminder}
              onClick={() =>
                setPlanDraft((prev) => ({ ...prev, reminder: !prev.reminder }))
              }
              className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 text-left"
            >
              <span>
                <span className="block font-label text-label-md text-dark-on-surface">
                  Reminder preference
                </span>
                <span className="block font-body text-body-sm text-dark-on-surface-variant">
                  24h &amp; 4h before departure (Asia/Dhaka)
                </span>
              </span>
              <span
                className={cn(
                  "inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 font-mono text-mono-sm",
                  planDraft.reminder
                    ? "border-amber/35 bg-amber-container/80 text-on-amber-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant"
                )}
              >
                {planDraft.reminder ? "ON" : "OFF"}
              </span>
            </button>

            <p className="rounded-xl border border-amber/35 bg-amber-container/40 px-3 py-2 font-body text-body-sm text-on-amber-container">
              Demo only — plans and reminder flags stay in this browser tab and no notification is
              sent.
            </p>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setPlanOpen(false)}
                className={passengerSecondaryButtonClass}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button type="submit" className={passengerPrimaryButtonClass}>
                Save plan
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
