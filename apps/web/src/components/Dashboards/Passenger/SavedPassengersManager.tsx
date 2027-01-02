"use client";

import React, { useMemo, useState } from "react";
import { Archive, RotateCcw, ShieldCheck, UserPlus, UsersRound } from "lucide-react";

import {
  PassengerBadge,
  passengerInputClass,
  passengerLabelClass,
  passengerPanelClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
  type PassengerTone,
} from "@/components/Dashboards/Passenger/PassengerUi";
import DemoBanner from "@/components/Public/DemoBanner";
import { authClient } from "@/lib/auth-client";
import {
  PASSENGER_SAVED_PASSENGERS,
  SAVED_PASSENGER_GENDERS,
  SAVED_PASSENGER_TYPES,
  type SavedPassengerRecord,
  type SavedPassengerType,
} from "@/lib/passenger-data";
import { isValidBdPhone, normalizePhone } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type PassengerTab = "active" | "archived";

const TYPE_TONE: Record<SavedPassengerType, PassengerTone> = {
  ADULT: "cyan",
  CHILD: "emerald",
  SENIOR: "amber",
  STUDENT: "slate",
};

const AVATAR_TONE: Record<SavedPassengerType, string> = {
  ADULT: "border-dark-primary/40 bg-dark-primary-container/70 text-dark-primary",
  CHILD: "border-emerald/40 bg-emerald-container/70 text-on-emerald-container",
  SENIOR: "border-amber/40 bg-amber-container/80 text-on-amber-container",
  STUDENT: "border-dark-outline-variant bg-dark-surface-container-high text-dark-on-surface-variant",
};

const getInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
};

// Local saved-passenger address book with add form plus archive/restore demo controls.
export default function SavedPassengersManager() {
  const { data: session } = authClient.useSession();
  const displayUserId = session?.user?.id
    ? `usr_${session.user.id.slice(-8)}`
    : "usr_demo_passenger";

  const [passengers, setPassengers] = useState<SavedPassengerRecord[]>(
    PASSENGER_SAVED_PASSENGERS
  );
  const [tab, setTab] = useState<PassengerTab>("active");
  const [draft, setDraft] = useState({
    fullName: "",
    type: "ADULT" as SavedPassengerType,
    age: "",
    gender: SAVED_PASSENGER_GENDERS[0],
    phone: "",
  });
  const [formError, setFormError] = useState("");

  const counts = useMemo(
    () => ({
      active: passengers.filter((passenger) => !passenger.archived).length,
      archived: passengers.filter((passenger) => passenger.archived).length,
    }),
    [passengers]
  );

  const visiblePassengers = useMemo(
    () => passengers.filter((passenger) => (tab === "active" ? !passenger.archived : passenger.archived)),
    [passengers, tab]
  );

  // Validates the add form and prepends a new active local record.
  const handleAddPassenger = (event: React.FormEvent) => {
    event.preventDefault();

    const fullName = draft.fullName.trim();
    const ageText = draft.age.trim();
    const phone = normalizePhone(draft.phone);

    if (fullName.length < 2 || fullName.length > 80) {
      setFormError("Full name must be 2 to 80 characters.");
      return;
    }
    if (!SAVED_PASSENGER_TYPES.includes(draft.type)) {
      setFormError("Choose a valid passenger type.");
      return;
    }

    let age: number | undefined;
    if (ageText) {
      const parsedAge = Number(ageText);
      if (!/^\d{1,3}$/.test(ageText) || !Number.isInteger(parsedAge) || parsedAge > 120) {
        setFormError("Age must be a whole number between 0 and 120.");
        return;
      }
      age = parsedAge;
    } else if (draft.type === "CHILD") {
      setFormError("Age is required for child fare records.");
      return;
    }

    if (!SAVED_PASSENGER_GENDERS.includes(draft.gender)) {
      setFormError("Choose a valid gender option.");
      return;
    }
    if (phone && !isValidBdPhone(phone)) {
      setFormError("Enter a valid 11-digit Bangladeshi phone number or leave it blank.");
      return;
    }

    const duplicate = passengers.some(
      (passenger) =>
        !passenger.archived &&
        passenger.fullName.toLowerCase() === fullName.toLowerCase() &&
        passenger.type === draft.type
    );
    if (duplicate) {
      setFormError("An active saved passenger with this name and type already exists.");
      return;
    }

    const newPassenger: SavedPassengerRecord = {
      id: `SP-${Date.now()}`,
      fullName,
      type: draft.type,
      age,
      gender: draft.gender,
      phone: phone || undefined,
      archived: false,
      updatedAt: "Just now",
    };

    setPassengers((prev) => [newPassenger, ...prev]);
    setDraft({
      fullName: "",
      type: "ADULT",
      age: "",
      gender: SAVED_PASSENGER_GENDERS[0],
      phone: "",
    });
    setFormError("");
    setTab("active");
    showToast.success(`${fullName} saved locally (demo only).`);
  };

  // Archives or restores a local record without touching any booking.
  const toggleArchived = (record: SavedPassengerRecord) => {
    const nextArchived = !record.archived;
    setPassengers((prev) =>
      prev.map((passenger) =>
        passenger.id === record.id
          ? { ...passenger, archived: nextArchived, updatedAt: "Just now" }
          : passenger
      )
    );
    if (nextArchived) {
      showToast.info(`${record.fullName} archived locally (demo only).`);
    } else {
      showToast.success(`${record.fullName} restored locally (demo only).`);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      {/* Page heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            PASSENGERPROFILES · OPTIONAL SAVED RECORDS
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Saved passengers
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Reusable companion records owned by your account for faster checkout. NID and passport
            numbers are not collected by default.
          </p>
        </div>
        <PassengerBadge tone="slate">userId: {displayUserId}</PassengerBadge>
      </div>

      <DemoBanner>
        Sample companion records — saved passengers, archive/restore, and new entries stay in this
        browser tab only. No profile API is connected and identity documents are not collected.
      </DemoBanner>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Saved passenger list */}
        <div className="flex min-w-0 flex-col gap-3.5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Filter saved passengers"
            >
              {(
                [
                  { id: "active" as const, label: "Active" },
                  { id: "archived" as const, label: "Archived" },
                ]
              ).map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(item.id)}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-label text-label-md transition-colors duration-state-change",
                      active
                        ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                        : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
                    )}
                  >
                    {item.label}
                    <span className="font-mono text-mono-sm opacity-80">{counts[item.id]}</span>
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
              Sorted by recently updated
            </span>
          </div>

          {visiblePassengers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-12 text-center">
              <UsersRound
                className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-title text-title-md text-dark-on-surface">
                {tab === "active" ? "No active saved passengers" : "No archived passengers"}
              </p>
              <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                {tab === "active"
                  ? "Add a companion record using the form to reuse it later."
                  : "Archived records will appear here and can be restored."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {visiblePassengers.map((passenger) => {
                const meta = [
                  passenger.age !== undefined ? `Age ${passenger.age}` : null,
                  passenger.gender,
                  passenger.phone || null,
                ]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <article
                    key={passenger.id}
                    className={cn(
                      passengerPanelTightClass,
                      "flex flex-col gap-3 transition-colors duration-state-change hover:border-dark-primary/35"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                        <span
                          className={cn(
                            "grid size-11 shrink-0 place-items-center rounded-full border font-title text-title-md",
                            AVATAR_TONE[passenger.type]
                          )}
                          aria-hidden="true"
                        >
                          {getInitials(passenger.fullName)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-title text-title-md text-dark-on-surface">
                              {passenger.fullName}
                            </h2>
                            <PassengerBadge tone={TYPE_TONE[passenger.type]}>
                              {passenger.type}
                            </PassengerBadge>
                          </div>
                          <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                            {meta}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleArchived(passenger)}
                        className={passengerSecondaryButtonClass}
                      >
                        {passenger.archived ? (
                          <>
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            Restore
                          </>
                        ) : (
                          <>
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                            Archive
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dark-outline-variant/60 pt-2.5 font-mono text-mono-sm text-dark-on-surface-variant">
                      <span className="min-w-0 break-words">
                        contact: {passenger.contactEmail || "none (uses account)"}
                      </span>
                      <span>Updated {passenger.updatedAt}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Add passenger form */}
        <div className="min-w-0 lg:col-span-5">
          <section className={cn(passengerPanelClass, "flex flex-col gap-4 lg:sticky lg:top-24")}>
            <div>
              <h2 className="flex items-center gap-2 font-title text-title-lg text-dark-on-surface">
                <UserPlus className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Add passenger
              </h2>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                Save a convenience record to{" "}
                <span className="font-mono text-mono-sm text-dark-primary">passengerProfiles</span>.
              </p>
            </div>

            <form onSubmit={handleAddPassenger} noValidate className="flex flex-col gap-3.5">
              {formError ? (
                <p
                  role="alert"
                  className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
                >
                  {formError}
                </p>
              ) : null}

              <div className="flex flex-col gap-1.5">
                <label htmlFor="saved-full-name" className={passengerLabelClass}>
                  Full name
                </label>
                <input
                  id="saved-full-name"
                  value={draft.fullName}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, fullName: event.target.value }))
                  }
                  maxLength={80}
                  placeholder="e.g. Ayesha Rahman"
                  className={passengerInputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="saved-type" className={passengerLabelClass}>
                    Passenger type
                  </label>
                  <select
                    id="saved-type"
                    value={draft.type}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        type: event.target.value as SavedPassengerType,
                      }))
                    }
                    className={passengerInputClass}
                  >
                    {SAVED_PASSENGER_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="saved-age" className={passengerLabelClass}>
                    Age (if fare policy requires)
                  </label>
                  <input
                    id="saved-age"
                    value={draft.age}
                    onChange={(event) =>
                      setDraft((prev) => ({
                        ...prev,
                        age: event.target.value.replace(/\D/g, "").slice(0, 3),
                      }))
                    }
                    inputMode="numeric"
                    placeholder="Optional"
                    className={passengerInputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="saved-gender" className={passengerLabelClass}>
                    Gender (optional)
                  </label>
                  <select
                    id="saved-gender"
                    value={draft.gender}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, gender: event.target.value }))
                    }
                    className={passengerInputClass}
                  >
                    {SAVED_PASSENGER_GENDERS.map((gender) => (
                      <option key={gender} value={gender}>
                        {gender}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="saved-phone" className={passengerLabelClass}>
                    Contact phone (optional)
                  </label>
                  <input
                    id="saved-phone"
                    value={draft.phone}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, phone: event.target.value }))
                    }
                    inputMode="tel"
                    maxLength={15}
                    placeholder="01712345678"
                    className={passengerInputClass}
                  />
                </div>
              </div>

              <p className="flex items-start gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 py-2.5 font-body text-body-sm text-dark-on-surface-variant">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-dark-primary"
                  aria-hidden="true"
                />
                NID and passport numbers are not default fields. Identity documents are only
                requested via a separate encrypted module if legally required.
              </p>

              <button type="submit" className={cn(passengerPrimaryButtonClass, "w-full")}>
                Save passenger profile
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
