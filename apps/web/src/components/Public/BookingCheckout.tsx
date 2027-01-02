"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  ShieldCheck,
  Ticket,
  TrainFront,
  TriangleAlert,
  Trash2,
  UsersRound,
} from "lucide-react";

import { createBookingRequest, fetchScheduleAvailability } from "@/lib/railway-client";
import type {
  BookingPassengerInput,
  ScheduleAvailability,
  TrainClassOption,
} from "@/lib/railway-types";
import {
  arrivalSuffix,
  formatCurrency,
  formatDuration,
  formatJourneyDate,
} from "@/lib/railway-utils";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type PassengerType = BookingPassengerInput["passengerType"];

interface PassengerDraft {
  id: string;
  fullName: string;
  passengerType: PassengerType;
  age: string;
  gender: string;
}

interface PassengerErrors {
  fullName?: string;
  age?: string;
}

interface BookingCheckoutProps {
  availability: ScheduleAvailability;
  initialCoachType?: string | null;
  account: { name: string; email: string };
}

const MAX_PASSENGERS = 8;
const PASSENGER_TYPES: { value: PassengerType; label: string }[] = [
  { value: "ADULT", label: "Adult" },
  { value: "CHILD", label: "Child" },
  { value: "SENIOR", label: "Senior" },
  { value: "STUDENT", label: "Student" },
];
const GENDER_OPTIONS = ["", "Male", "Female", "Other"];

const panelClass =
  "rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-4 shadow-[var(--surface-card-shadow)] backdrop-blur-md sm:p-5";
const inputClass =
  "h-10 w-full rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-md text-dark-on-surface outline-none transition-colors placeholder:text-dark-on-surface-variant/60 focus:border-dark-primary focus:ring-2 focus:ring-dark-primary-container dark:[color-scheme:dark]";
const labelClass = "font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase";

// Creates a fresh idempotency key so retried submissions cannot double-book seats.
function createIdempotencyKey(): string {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
  return `web-${random}`;
}

// Builds an empty passenger row; id is only for React keys and never sent to the API.
function createPassenger(id: string): PassengerDraft {
  return { id, fullName: "", passengerType: "ADULT", age: "", gender: "" };
}

// Validates passenger inputs before any booking request is sent.
function validatePassengers(passengers: PassengerDraft[]) {
  const errors: Record<string, PassengerErrors> = {};
  for (const passenger of passengers) {
    const passengerErrors: PassengerErrors = {};
    if (passenger.fullName.trim().length < 2) {
      passengerErrors.fullName = "Enter the passenger's full name (min 2 characters).";
    }
    if (passenger.age.trim() !== "") {
      const age = Number(passenger.age);
      if (!Number.isInteger(age) || age < 0 || age > 120) {
        passengerErrors.age = "Enter an age between 0 and 120, or leave blank.";
      }
    }
    if (Object.keys(passengerErrors).length > 0) {
      errors[passenger.id] = passengerErrors;
    }
  }
  return errors;
}

// Interactive checkout: passenger details, server availability/fare refresh and retry-safe booking submit.
export default function BookingCheckout({
  availability: initialAvailability,
  initialCoachType,
  account,
}: BookingCheckoutProps) {
  const router = useRouter();
  const [availability, setAvailability] = useState(initialAvailability);
  const [selectedCoach, setSelectedCoach] = useState(() => {
    if (
      initialCoachType &&
      initialAvailability.classes.some((item) => item.coachType === initialCoachType)
    ) {
      return initialCoachType;
    }
    return (
      initialAvailability.classes.find((item) => item.bookable)?.coachType ??
      initialAvailability.classes[0]?.coachType ??
      ""
    );
  });
  const [passengers, setPassengers] = useState<PassengerDraft[]>(() =>
    Array.from({ length: initialAvailability.passengers }, (_, index) =>
      createPassenger(`p-${index + 1}`),
    ),
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, PassengerErrors>>({});
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(createIdempotencyKey);

  const nextPassengerId = useRef(initialAvailability.passengers + 1);
  const availabilityRequestId = useRef(0);

  const selectedClass: TrainClassOption | null =
    availability.classes.find((item) => item.coachType === selectedCoach) ?? null;

  // Fetches server availability when the passenger count changes so fares and seats stay authoritative.
  async function refreshAvailability(count: number) {
    const requestId = availabilityRequestId.current + 1;
    availabilityRequestId.current = requestId;
    setAvailabilityLoading(true);
    setAvailabilityError("");

    const result = await fetchScheduleAvailability(availability.scheduleId, {
      fromStationId: availability.fromStation.id,
      toStationId: availability.toStation.id,
      passengers: count,
    });

    if (requestId !== availabilityRequestId.current) return;

    if (result.ok && result.data) {
      const fresh = result.data;
      setAvailability(fresh);
      setSelectedCoach((previous) => {
        if (fresh.classes.some((item) => item.coachType === previous)) return previous;
        return (
          fresh.classes.find((item) => item.bookable)?.coachType ??
          fresh.classes[0]?.coachType ??
          ""
        );
      });
    } else {
      setAvailabilityError(
        result.error || "Could not refresh seat availability. Please try again.",
      );
    }
    setAvailabilityLoading(false);
  }

  function renewIdempotencyKey() {
    setIdempotencyKey(createIdempotencyKey());
  }

  function updatePassenger(id: string, patch: Partial<PassengerDraft>) {
    setPassengers((prev) =>
      prev.map((passenger) => (passenger.id === id ? { ...passenger, ...patch } : passenger)),
    );
    setFieldErrors((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }

  function handleAddPassenger() {
    if (passengers.length >= MAX_PASSENGERS || availabilityLoading) return;
    const next = [
      ...passengers,
      createPassenger(`p-${nextPassengerId.current}`),
    ];
    nextPassengerId.current += 1;
    setPassengers(next);
    renewIdempotencyKey();
    setSubmitError("");
    void refreshAvailability(next.length);
  }

  function handleRemovePassenger(id: string) {
    if (passengers.length <= 1 || availabilityLoading) return;
    const next = passengers.filter((passenger) => passenger.id !== id);
    setPassengers(next);
    setFieldErrors((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
    renewIdempotencyKey();
    setSubmitError("");
    void refreshAvailability(next.length);
  }

  function handleSelectCoach(coachType: string) {
    setSelectedCoach(coachType);
    setSubmitError("");
    renewIdempotencyKey();
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (submitting || availabilityLoading) return;
    setSubmitError("");

    if (!selectedClass) {
      setSubmitError("Select a coach class before confirming.");
      return;
    }
    if (!availability.bookable || !selectedClass.bookable) {
      setSubmitError(
        "This class is no longer bookable for the selected passenger count. Update seats or choose another class.",
      );
      return;
    }

    const errors = validatePassengers(passengers);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setSubmitError("Please fix the highlighted passenger details before confirming.");
      return;
    }

    const payloadPassengers: BookingPassengerInput[] = passengers.map((passenger) => {
      const item: BookingPassengerInput = {
        fullName: passenger.fullName.trim(),
        passengerType: passenger.passengerType,
      };
      if (passenger.age.trim() !== "") item.age = Number(passenger.age);
      if (passenger.gender) item.gender = passenger.gender;
      return item;
    });

    setSubmitting(true);
    try {
      const result = await createBookingRequest({
        scheduleId: availability.scheduleId,
        fromStationId: availability.fromStation.id,
        toStationId: availability.toStation.id,
        coachType: selectedClass.coachType,
        passengers: payloadPassengers,
        idempotencyKey,
      });

      if (result.ok && result.data) {
        showToast.success("Booking confirmed — ticket issued.");
        router.push(`/booking/confirmation/${result.data.id}`);
        router.refresh();
        return;
      }

      if (result.status === 401) {
        const callbackPath = `${window.location.pathname}${window.location.search}`;
        window.location.href = `/sign-in?callbackUrl=${encodeURIComponent(callbackPath)}`;
        return;
      }

      const message = result.error || "Booking could not be completed. Please try again.";
      setSubmitError(message);
      showToast.error(message);

      if (result.status === 409) {
        renewIdempotencyKey();
        void refreshAvailability(passengers.length);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const canConfirm = Boolean(
    selectedClass &&
      availability.bookable &&
      selectedClass.bookable &&
      !availabilityLoading &&
      !submitting &&
      passengers.length === availability.passengers,
  );

  return (
    <form
      id="booking-checkout-form"
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 gap-5 lg:grid-cols-12"
    >
      <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
        {/* Journey summary */}
        <section className={cn(panelClass, "flex flex-col gap-4")} aria-label="Journey summary">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dark-primary/30 bg-dark-primary-container/50 text-dark-primary">
                <TrainFront className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="font-title text-title-lg text-dark-on-surface">
                  {availability.train.nameEn}
                </h2>
                <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                  TRAIN {availability.train.number} · {availability.train.type}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1 font-mono text-mono-sm text-dark-primary">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatJourneyDate(availability.journeyDate)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/70 p-3.5 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div>
              <p className="font-mono text-title-lg text-dark-on-surface tabular-nums">
                {availability.departureTime}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                <MapPin className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
                {availability.fromStation.nameEn} ({availability.fromStation.code})
              </p>
            </div>
            <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
              <span className="h-px flex-1 bg-dark-outline-variant sm:w-20 sm:flex-none" />
              <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-dark-primary">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDuration(availability.durationMinutes)}
              </span>
              <span className="h-px flex-1 bg-dark-outline-variant sm:w-20 sm:flex-none" />
            </div>
            <div className="sm:text-right">
              <p className="font-mono text-title-lg text-dark-on-surface tabular-nums">
                {availability.arrivalTime}
                <span className="ml-1 font-mono text-mono-sm text-dark-primary">
                  {arrivalSuffix(availability.arrivalDayOffset)}
                </span>
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant sm:justify-end">
                <MapPin className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                {availability.toStation.nameEn} ({availability.toStation.code})
              </p>
            </div>
          </div>

          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-mono-sm text-dark-on-surface-variant">
            <span className="text-dark-primary">Route:</span>
            {availability.stops.map((stop, index) => (
              <span key={stop.stationId} className="inline-flex items-center gap-1">
                {index > 0 ? <span aria-hidden="true">→</span> : null}
                <span
                  className={cn(
                    stop.isOrigin || stop.isDestination
                      ? "text-dark-on-surface"
                      : "text-dark-on-surface-variant",
                  )}
                >
                  {stop.code}
                </span>
              </span>
            ))}
          </p>
        </section>

        {/* Coach class */}
        <section className={cn(panelClass, "flex flex-col gap-3")} aria-label="Coach class">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-md text-dark-on-surface">Choose class</h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Fares and seat counts are calculated by the server for {passengers.length}{" "}
                passenger{passengers.length === 1 ? "" : "s"}.
              </p>
            </div>
            {availabilityLoading ? (
              <span className="font-mono text-mono-sm text-dark-primary">
                Updating availability…
              </span>
            ) : null}
          </div>

          {availabilityError ? (
            <p
              role="alert"
              className="rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              {availabilityError}
            </p>
          ) : null}

          {availability.classes.length === 0 ? (
            <p className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface-container-low px-3 py-4 font-body text-body-sm text-dark-on-surface-variant">
              No inventory is configured for this schedule.
            </p>
          ) : (
            <div
              className={cn(
                "grid grid-cols-1 gap-2.5 sm:grid-cols-2",
                availabilityLoading && "opacity-70",
              )}
            >
              {availability.classes.map((coach) => {
                const active = coach.coachType === selectedCoach;
                return (
                  <button
                    key={coach.coachType}
                    type="button"
                    disabled={!coach.bookable || availabilityLoading}
                    aria-pressed={active}
                    onClick={() => handleSelectCoach(coach.coachType)}
                    className={cn(
                      "flex cursor-pointer flex-col gap-1 rounded-xl border px-3.5 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-55",
                      active
                        ? "border-dark-primary/60 bg-dark-primary-container/40 ring-1 ring-dark-primary/25"
                        : "border-dark-outline-variant bg-dark-surface-container-low/60 hover:border-dark-primary/40",
                    )}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-lg text-dark-on-surface">
                        {coach.coachLabel}
                      </span>
                      <span className="font-mono text-mono-sm text-dark-on-surface tabular-nums">
                        {formatCurrency(coach.farePerPassenger)}
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center justify-between gap-2 font-mono text-mono-sm text-dark-on-surface-variant">
                      <span>
                        Total {formatCurrency(coach.totalFare)} · {passengers.length} pax
                      </span>
                      <span
                        className={cn(
                          coach.availableSeats > 0 ? "text-emerald" : "text-dark-error",
                        )}
                      >
                        {coach.availableSeats > 0
                          ? `${coach.availableSeats} seats left`
                          : "Sold out"}
                      </span>
                    </span>
                    {!coach.bookable && coach.availableSeats > 0 ? (
                      <span className="font-body text-body-sm text-on-amber-container">
                        Not enough seats for {passengers.length} passengers.
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Passenger details */}
        <section className={cn(panelClass, "flex flex-col gap-4")} aria-label="Passenger details">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-title text-title-md text-dark-on-surface">
                Passenger details
              </h2>
              <p className="font-body text-body-sm text-dark-on-surface-variant">
                Enter 1–8 passengers. Seat references are auto-assigned when the booking
                confirms.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddPassenger}
              disabled={passengers.length >= MAX_PASSENGERS || availabilityLoading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add passenger
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {passengers.map((passenger, index) => {
              const errors = fieldErrors[passenger.id];
              return (
                <fieldset
                  key={passenger.id}
                  className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/60 p-3.5"
                >
                  <legend className="px-1 font-mono text-mono-sm text-dark-primary">
                    Passenger {index + 1}
                  </legend>

                  <div className="mt-1 grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <label className="flex flex-col gap-1 sm:col-span-6">
                      <span className={labelClass}>Full name</span>
                      <input
                        type="text"
                        autoComplete="off"
                        value={passenger.fullName}
                        aria-invalid={Boolean(errors?.fullName)}
                        onChange={(event) =>
                          updatePassenger(passenger.id, { fullName: event.target.value })
                        }
                        placeholder="As printed on ID"
                        className={cn(
                          inputClass,
                          errors?.fullName && "border-dark-error focus:border-dark-error",
                        )}
                      />
                      {errors?.fullName ? (
                        <span role="alert" className="font-body text-body-sm text-dark-error">
                          {errors.fullName}
                        </span>
                      ) : null}
                    </label>

                    <label className="flex flex-col gap-1 sm:col-span-3">
                      <span className={labelClass}>Type</span>
                      <select
                        value={passenger.passengerType}
                        onChange={(event) =>
                          updatePassenger(passenger.id, {
                            passengerType: event.target.value as PassengerType,
                          })
                        }
                        className={cn(inputClass, "cursor-pointer")}
                      >
                        {PASSENGER_TYPES.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1 sm:col-span-3">
                      <span className={labelClass}>Age (optional)</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={120}
                        value={passenger.age}
                        aria-invalid={Boolean(errors?.age)}
                        onChange={(event) =>
                          updatePassenger(passenger.id, { age: event.target.value })
                        }
                        placeholder="e.g. 28"
                        className={cn(
                          inputClass,
                          "font-mono tabular-nums",
                          errors?.age && "border-dark-error focus:border-dark-error",
                        )}
                      />
                      {errors?.age ? (
                        <span role="alert" className="font-body text-body-sm text-dark-error">
                          {errors.age}
                        </span>
                      ) : null}
                    </label>

                    <label className="flex flex-col gap-1 sm:col-span-4">
                      <span className={labelClass}>Gender (optional)</span>
                      <select
                        value={passenger.gender}
                        onChange={(event) =>
                          updatePassenger(passenger.id, { gender: event.target.value })
                        }
                        className={cn(inputClass, "cursor-pointer")}
                      >
                        {GENDER_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option || "Prefer not to say"}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {passengers.length > 1 ? (
                    <div className="mt-3 flex justify-end border-t border-dark-outline-variant/60 pt-2.5">
                      <button
                        type="button"
                        onClick={() => handleRemovePassenger(passenger.id)}
                        disabled={availabilityLoading}
                        className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-error transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove passenger
                      </button>
                    </div>
                  ) : null}
                </fieldset>
              );
            })}
          </div>

          <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/60 px-3.5 py-3 font-body text-body-sm text-dark-on-surface-variant">
            <p className="flex items-start gap-2">
              <UsersRound className="mt-0.5 h-4 w-4 shrink-0 text-dark-primary" aria-hidden="true" />
              <span>
                Booking contact: <span className="text-dark-on-surface">{account.name}</span> ·{" "}
                <span className="font-mono text-mono-sm text-dark-on-surface">{account.email}</span>
                . The ticket is saved to My Bookings; email/SMS delivery is not connected yet.
              </span>
            </p>
          </div>
        </section>
      </div>

      {/* Summary / confirm rail */}
      <aside className="lg:col-span-4">
        <div className={cn(panelClass, "flex flex-col gap-4 lg:sticky lg:top-24")}>
          <div>
            <p className="font-mono text-mono-sm tracking-wider text-dark-primary uppercase">
              Review & confirm
            </p>
            <h2 className="mt-1 font-title text-title-lg text-dark-on-surface">
              Booking summary
            </h2>
          </div>

          <dl className="flex flex-col gap-2.5 font-body text-body-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-dark-on-surface-variant">Journey</dt>
              <dd className="text-right text-dark-on-surface">
                {availability.fromStation.code} → {availability.toStation.code}
                <span className="block font-mono text-mono-sm text-dark-on-surface-variant">
                  {formatJourneyDate(availability.journeyDate)} · {availability.departureTime}
                </span>
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-dark-on-surface-variant">Class</dt>
              <dd className="text-right text-dark-on-surface">
                {selectedClass?.coachLabel ?? "Not selected"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-dark-on-surface-variant">Passengers</dt>
              <dd className="font-mono text-dark-on-surface">{passengers.length}</dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="text-dark-on-surface-variant">Fare per passenger</dt>
              <dd className="font-mono text-dark-on-surface">
                {selectedClass ? formatCurrency(selectedClass.farePerPassenger) : "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-dark-outline-variant pt-3">
              <dt className="font-title text-title-md text-dark-on-surface">Total fare</dt>
              <dd className="font-mono text-title-md text-dark-on-surface">
                {selectedClass ? formatCurrency(selectedClass.totalFare) : "—"}
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-amber/35 bg-amber-container/35 px-3.5 py-3 font-body text-body-sm text-on-amber-container">
            <p className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Online payment is not connected yet. Confirming creates a real booking and
                ticket in this pilot with <strong>no payment collected</strong> (recorded as
                NOT_REQUIRED).
              </span>
            </p>
          </div>

          {!availability.bookable && !availabilityLoading ? (
            <p
              role="alert"
              className="rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              This schedule is no longer open for booking. Search again for an upcoming train.
            </p>
          ) : selectedClass && !selectedClass.bookable && !availabilityLoading ? (
            <p
              role="alert"
              className="rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              {selectedClass.availableSeats > 0
                ? `Only ${selectedClass.availableSeats} seat(s) left in ${selectedClass.coachLabel}. Remove passengers or choose another class.`
                : `${selectedClass.coachLabel} is sold out for this journey.`}
            </p>
          ) : null}

          {submitError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-dark-error/40 bg-dark-error-container/45 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {submitError}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={!canConfirm}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-dark-primary px-4 py-3 font-label text-label-lg text-dark-on-primary shadow-[0_0_18px_rgba(34,211,238,0.26)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              "Confirming booking…"
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Confirm booking (no payment)
              </>
            )}
          </button>

          <p className="flex items-start gap-2 font-body text-body-sm text-dark-on-surface-variant">
            <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-dark-primary" aria-hidden="true" />
            Your booking reference and ticket number appear immediately after confirmation.
            You can cancel from My Bookings to release the seats.
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dark-outline-variant pt-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-on-surface-variant transition-colors hover:text-dark-primary"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to search
            </Link>
            <Link
              href="/dashboard/passengers/bookings"
              className="font-label text-label-md text-dark-primary hover:opacity-80"
            >
              My bookings
            </Link>
          </div>
        </div>
      </aside>
    </form>
  );
}
