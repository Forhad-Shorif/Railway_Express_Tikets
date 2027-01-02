"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Hourglass,
  QrCode,
  RefreshCw,
  Search,
  Ticket,
  TrainFront,
  X,
  XCircle,
} from "lucide-react";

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
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
  type PassengerTone,
} from "@/components/Dashboards/Passenger/PassengerUi";
import { cancelBookingRequest, listBookingsRequest } from "@/lib/railway-client";
import type { BookingRecord, BookingStatus } from "@/lib/railway-types";
import {
  arrivalSuffix,
  formatCurrency,
  formatDhakaDateTime,
  formatDuration,
  formatJourneyDate,
} from "@/lib/railway-utils";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type BookingTab = "all" | "upcoming" | "cancelled" | "history";

const TABS: { id: BookingTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming" },
  { id: "cancelled", label: "Cancelled" },
  { id: "history", label: "History" },
];

const STATUS_TONE: Record<BookingStatus, PassengerTone> = {
  CONFIRMED: "emerald",
  PENDING_PAYMENT: "amber",
  CANCELLED: "rose",
  EXPIRED: "slate",
  FAILED: "rose",
};

const STATUS_LABEL: Record<BookingStatus, string> = {
  CONFIRMED: "CONFIRMED",
  PENDING_PAYMENT: "PENDING PAYMENT",
  CANCELLED: "CANCELLED",
  EXPIRED: "EXPIRED",
  FAILED: "FAILED",
};

const panelNoteClass =
  "rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container";

// Live passenger booking wallet: loads owned bookings, opens real ticket data, and cancels via API.
export default function BookingsManager() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [authRequired, setAuthRequired] = useState(false);
  const [tab, setTab] = useState<BookingTab>("all");
  const [query, setQuery] = useState("");
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState("");

  // Fetches only the signed-in passenger's bookings from the live API.
  const loadBookings = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    setAuthRequired(false);

    const result = await listBookingsRequest();
    if (result.ok && result.data) {
      setBookings(result.data);
    } else {
      if (result.status === 401) setAuthRequired(true);
      setLoadError(result.error || "Could not load your bookings.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      upcoming: bookings.filter(
        (booking) =>
          booking.status === "CONFIRMED" || booking.status === "PENDING_PAYMENT",
      ).length,
      cancelled: bookings.filter((booking) => booking.status === "CANCELLED").length,
      history: bookings.filter(
        (booking) => booking.status === "EXPIRED" || booking.status === "FAILED",
      ).length,
    }),
    [bookings],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const tabMatch =
        tab === "all"
          ? true
          : tab === "upcoming"
            ? booking.status === "CONFIRMED" || booking.status === "PENDING_PAYMENT"
            : tab === "cancelled"
              ? booking.status === "CANCELLED"
              : booking.status === "EXPIRED" || booking.status === "FAILED";

      const queryMatch =
        !needle ||
        [
          booking.bookingCode,
          booking.train.nameEn,
          booking.train.number,
          booking.fromStation.nameEn,
          booking.fromStation.code,
          booking.toStation.nameEn,
          booking.toStation.code,
          booking.coachLabel,
          booking.seats.join(" "),
          booking.ticket?.ticketNumber ?? "",
          booking.passengers.map((passenger) => passenger.fullName).join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);

      return tabMatch && queryMatch;
    });
  }, [bookings, tab, query]);

  const ticketBooking = bookings.find((booking) => booking.id === ticketId) ?? null;
  const cancelBookingRecord = bookings.find((booking) => booking.id === cancelId) ?? null;

  const openCancelDialog = (bookingId: string) => {
    setCancelError("");
    setCancelId(bookingId);
  };

  // Cancels the booking on the server, releases seats, and replaces the local record with the response.
  const confirmCancellation = async () => {
    if (!cancelBookingRecord || canceling) return;
    setCanceling(true);
    setCancelError("");

    const result = await cancelBookingRequest(cancelBookingRecord.id);
    if (result.ok && result.data) {
      const updated = result.data;
      setBookings((prev) =>
        prev.map((booking) => (booking.id === updated.id ? updated : booking)),
      );
      setCancelId(null);
      showToast.success(
        `${updated.bookingCode} cancelled. Reserved seats were released and no payment was collected.`,
      );
    } else {
      const message = result.error || "Could not cancel this booking. Please try again.";
      setCancelError(message);
      showToast.error(message);
    }
    setCanceling(false);
  };

  const totalCount = bookings.length;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            LIVE TICKET WALLET · PILOT BOOKING
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">My bookings</h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            View your live bookings, open the ticket record, or cancel an active booking to
            release its seats.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PassengerBadge tone="cyan">
            {totalCount} {totalCount === 1 ? "BOOKING" : "BOOKINGS"}
          </PassengerBadge>
          <button
            type="button"
            onClick={() => void loadBookings()}
            disabled={loading}
            className={passengerSecondaryButtonClass}
          >
            <RefreshCw
              className={cn("h-4 w-4", loading && "animate-spin")}
              aria-hidden="true"
            />
            Refresh
          </button>
        </div>
      </div>

      <div role="note" className={panelNoteClass}>
        These bookings are loaded live from your passenger account. Online payment is not
        connected yet, so confirmed bookings collect no payment (recorded as NOT_REQUIRED).
      </div>

      {/* Filters and search */}
      <section
        className={cn(
          passengerPanelTightClass,
          "flex flex-wrap items-center justify-between gap-3",
        )}
      >
        <div
          className="flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter bookings"
        >
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                  active
                    ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface",
                )}
              >
                {item.label}
                <span className="font-mono text-mono-sm opacity-80">{counts[item.id]}</span>
              </button>
            );
          })}
        </div>

        <label className="relative w-full sm:w-64">
          <span className="sr-only">Search bookings</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search ref, train, route, ticket…"
            className={cn(passengerInputClass, "pl-9")}
          />
        </label>
      </section>

      {loading && bookings.length === 0 ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2" aria-label="Loading bookings">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className={cn(passengerPanelTightClass, "flex flex-col gap-3")}
            >
              <div className="h-3 w-28 animate-pulse rounded bg-dark-surface-container-high" />
              <div className="h-5 w-48 animate-pulse rounded bg-dark-surface-container-high" />
              <div className="h-16 w-full animate-pulse rounded-xl bg-dark-surface-container-high" />
              <div className="h-9 w-32 animate-pulse rounded-xl bg-dark-surface-container-high" />
            </div>
          ))}
        </div>
      ) : authRequired ? (
        <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <Ticket className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant" aria-hidden="true" />
          <p className="font-title text-title-md text-dark-on-surface">Sign in to see your bookings</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            {loadError || "Your session is missing or expired."}
          </p>
          <Link
            href={`/sign-in?callbackUrl=${encodeURIComponent("/dashboard/passengers/bookings")}`}
            className={cn(passengerPrimaryButtonClass, "mt-4")}
          >
            Sign in
          </Link>
        </div>
      ) : loadError && bookings.length === 0 ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-3 rounded-2xl border border-dark-error/40 bg-dark-error-container/40 px-4 py-8 text-center"
        >
          <p className="font-title text-title-md text-dark-on-error-container">
            Could not load your bookings
          </p>
          <p className="font-body text-body-sm text-dark-on-error-container">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadBookings()}
            className={passengerSecondaryButtonClass}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <Ticket className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant" aria-hidden="true" />
          <p className="font-title text-title-md text-dark-on-surface">No bookings yet</p>
          <p className="mx-auto mt-1 max-w-md font-body text-body-sm text-dark-on-surface-variant">
            Search direct intercity trains and confirm a booking with your passenger account.
            Online payment is not connected yet.
          </p>
          <Link href="/" className={cn(passengerPrimaryButtonClass, "mt-4")}>
            <Search className="h-4 w-4" aria-hidden="true" />
            Search trains
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <Ticket className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant" aria-hidden="true" />
          <p className="font-title text-title-md text-dark-on-surface">No bookings found</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Try another search or switch the booking tab.
          </p>
          <button
            type="button"
            onClick={() => {
              setTab("all");
              setQuery("");
            }}
            className={cn(passengerSecondaryButtonClass, "mt-4")}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filtered.map((booking) => {
            const canCancel =
              booking.status === "CONFIRMED" || booking.status === "PENDING_PAYMENT";
            const isPending = booking.status === "PENDING_PAYMENT";

            return (
              <article
                key={booking.id}
                className={cn(
                  passengerPanelTightClass,
                  "flex flex-col gap-3 transition-colors duration-state-change hover:border-dark-primary/35",
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                      Booking ref:{" "}
                      <span className="text-dark-primary">{booking.bookingCode}</span>
                    </p>
                    <h2 className="mt-1 font-title text-title-md text-dark-on-surface">
                      {booking.train.nameEn}{" "}
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                        ({booking.train.number})
                      </span>
                    </h2>
                  </div>
                  <PassengerBadge tone={STATUS_TONE[booking.status]}>
                    {STATUS_LABEL[booking.status]}
                  </PassengerBadge>
                </div>

                <p className="flex flex-wrap items-center gap-1.5 font-body text-body-md text-dark-on-surface">
                  {booking.fromStation.nameEn} ({booking.fromStation.code})
                  <TrainFront className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                  {booking.toStation.nameEn} ({booking.toStation.code})
                </p>

                <div className="grid grid-cols-1 gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3 font-mono text-mono-sm text-dark-on-surface-variant sm:grid-cols-2">
                  <span>
                    {formatJourneyDate(booking.journeyDate)} · {booking.departureTime || "—"} →{" "}
                    {booking.arrivalTime || "—"}
                    {arrivalSuffix(booking.arrivalDayOffset)}
                  </span>
                  <span className="sm:text-right">{booking.coachLabel}</span>
                  <span>
                    Seats {booking.seats.length > 0 ? booking.seats.join(", ") : "—"}
                  </span>
                  <span className="text-dark-primary sm:text-right">
                    {formatCurrency(booking.amount)}
                  </span>
                  <span className="sm:col-span-2">
                    {formatDuration(booking.durationMinutes)} ·{" "}
                    {booking.passengers.length} passenger
                    {booking.passengers.length === 1 ? "" : "s"}
                    {booking.ticket ? ` · Ticket ${booking.ticket.ticketNumber}` : ""}
                  </span>
                </div>

                {isPending ? (
                  <p className="rounded-lg bg-amber-container/35 px-3 py-2 font-body text-body-sm text-on-amber-container">
                    Payment pending — online payment is not connected in this pilot.
                  </p>
                ) : booking.status === "CONFIRMED" ? (
                  <p className="font-mono text-mono-sm text-emerald">
                    Confirmed · No payment collected ({booking.paymentStatus})
                  </p>
                ) : booking.status === "CANCELLED" ? (
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                    Cancelled · Reserved seats released · No payment was collected
                  </p>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/60 pt-3">
                  <button
                    type="button"
                    onClick={() => setTicketId(booking.id)}
                    className={
                      booking.status === "CONFIRMED"
                        ? passengerPrimaryButtonClass
                        : passengerSecondaryButtonClass
                    }
                  >
                    {booking.status === "CONFIRMED" ? (
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                    ) : booking.status === "PENDING_PAYMENT" ? (
                      <Hourglass className="h-4 w-4" aria-hidden="true" />
                    ) : booking.status === "CANCELLED" ? (
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    View ticket
                  </button>

                  {canCancel ? (
                    <button
                      type="button"
                      onClick={() => openCancelDialog(booking.id)}
                      className={cn(
                        passengerSecondaryButtonClass,
                        "hover:border-dark-error/60 hover:text-dark-error",
                      )}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Cancel booking
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Ticket dialog */}
      <Dialog
        open={Boolean(ticketBooking)}
        onOpenChange={(open) => {
          if (!open) setTicketId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {ticketBooking ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-title text-title-md text-dark-on-surface">
                  Ticket · {ticketBooking.bookingCode}
                </DialogTitle>
                <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
                  {ticketBooking.train.nameEn} ({ticketBooking.train.number}) ·{" "}
                  {formatJourneyDate(ticketBooking.journeyDate)}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4">
                {ticketBooking.status === "CONFIRMED" && ticketBooking.ticket ? (
                  <div className="overflow-hidden rounded-2xl border border-dark-primary/40 bg-gradient-to-br from-dark-primary/15 via-dark-surface-container-low to-dark-surface-container-low">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-dark-outline-variant px-4 py-3.5">
                      <div>
                        <p className="font-mono text-mono-sm text-dark-primary">
                          PILOT E-TICKET · NO PAYMENT COLLECTED
                        </p>
                        <h3 className="mt-1 font-title text-title-lg text-dark-on-surface">
                          {ticketBooking.train.nameEn} ({ticketBooking.train.number})
                        </h3>
                        <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                          Booking ref: {ticketBooking.bookingCode}
                        </p>
                      </div>
                      <PassengerBadge tone={STATUS_TONE[ticketBooking.status]}>
                        {STATUS_LABEL[ticketBooking.status]}
                      </PassengerBadge>
                    </div>

                    <div className="grid grid-cols-1 gap-4 px-4 py-4 sm:grid-cols-12">
                      <div className="flex min-w-0 flex-col justify-center gap-1 sm:col-span-8">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-mono text-title-md text-dark-on-surface">
                              {ticketBooking.departureTime || "—"}
                            </p>
                            <p className="font-body text-body-sm text-dark-on-surface-variant">
                              {ticketBooking.fromStation.nameEn} (
                              {ticketBooking.fromStation.code})
                            </p>
                          </div>
                          <div className="flex flex-1 flex-col items-center px-2">
                            <span className="font-mono text-mono-sm text-dark-primary">
                              {formatDuration(ticketBooking.durationMinutes)}
                            </span>
                            <span className="my-1 h-px w-full bg-dark-outline-variant" />
                            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                              {formatJourneyDate(ticketBooking.journeyDate)}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-title-md text-dark-on-surface">
                              {ticketBooking.arrivalTime || "—"}
                              {arrivalSuffix(ticketBooking.arrivalDayOffset)}
                            </p>
                            <p className="font-body text-body-sm text-dark-on-surface-variant">
                              {ticketBooking.toStation.nameEn} ({ticketBooking.toStation.code})
                            </p>
                          </div>
                        </div>

                        <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-dark-outline-variant/70 pt-3 font-body text-body-sm">
                          <div>
                            <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                              Class
                            </dt>
                            <dd className="mt-0.5 text-dark-on-surface">
                              {ticketBooking.coachLabel}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                              Allocated seats
                            </dt>
                            <dd className="mt-0.5 text-dark-on-surface">
                              {ticketBooking.seats.length > 0
                                ? ticketBooking.seats.join(", ")
                                : "—"}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* Honest ticket stub — reference only, not a scannable pass */}
                      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-dark-outline-variant bg-dark-surface/70 p-3 text-center sm:col-span-4">
                        <Ticket className="h-7 w-7 text-dark-primary" aria-hidden="true" />
                        <span className="font-mono text-[10px] break-all text-dark-on-surface-variant">
                          {ticketBooking.ticket.ticketNumber}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                          Pilot reference only
                        </span>
                        <span className="font-body text-body-sm text-dark-on-surface-variant">
                          Not a scannable boarding pass
                        </span>
                      </div>
                    </div>
                  </div>
                ) : ticketBooking.status === "CANCELLED" ? (
                  <div className="rounded-xl border border-dark-error/40 bg-dark-error-container/40 px-4 py-3 font-body text-body-sm text-dark-on-error-container">
                    This booking was cancelled and its reserved seats were released. Ticket
                    status: {ticketBooking.ticket?.status ?? "CANCELLED"}. No payment was
                    collected.
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber/35 bg-amber-container/40 px-4 py-3 font-body text-body-sm text-on-amber-container">
                    No active ticket pass is available for this booking. Current status:{" "}
                    {STATUS_LABEL[ticketBooking.status]}.
                  </div>
                )}

                {/* Passenger snapshot */}
                <section className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-dark-on-surface">
                      Passenger details
                    </h3>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      Server-issued booking snapshot
                    </span>
                  </div>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {ticketBooking.passengers.map((passenger) => (
                      <li
                        key={`${passenger.sequence}-${passenger.fullName}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dark-outline-variant/70 bg-dark-surface/60 px-3 py-2 font-body text-body-sm"
                      >
                        <span className="text-dark-on-surface">
                          {passenger.fullName}{" "}
                          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                            · {passenger.passengerType}
                            {passenger.age !== null ? ` · ${passenger.age}y` : ""}
                          </span>
                        </span>
                        <span className="font-mono text-mono-sm text-dark-primary">
                          Seat {passenger.seatNumber || "—"}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Fare and payment summary */}
                <section className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    Fare & payment
                  </h3>
                  <dl className="mt-2 flex flex-col gap-1.5 font-body text-body-sm">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-dark-on-surface-variant">
                        Fare per passenger
                      </dt>
                      <dd className="font-mono text-dark-on-surface">
                        {formatCurrency(ticketBooking.farePerPassenger)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-dark-on-surface-variant">
                        Passengers
                      </dt>
                      <dd className="font-mono text-dark-on-surface">
                        × {ticketBooking.passengers.length}
                      </dd>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 border-t border-dark-outline-variant pt-2">
                      <dt className="font-title text-title-md text-dark-on-surface">Total fare</dt>
                      <dd className="font-mono text-title-md text-dark-on-surface">
                        {formatCurrency(ticketBooking.amount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <dt className="text-dark-on-surface-variant">Payment status</dt>
                      <dd className="font-mono text-mono-sm text-dark-on-surface">
                        {ticketBooking.paymentStatus === "NOT_REQUIRED"
                          ? "NOT_REQUIRED · No payment collected"
                          : ticketBooking.paymentStatus}
                      </dd>
                    </div>
                    <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
                      Booked {formatDhakaDateTime(ticketBooking.createdAt)}
                      {ticketBooking.ticket
                        ? ` · Ticket issued ${formatDhakaDateTime(ticketBooking.ticket.issuedAt)}`
                        : ""}
                    </p>
                  </dl>
                </section>
              </div>

              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setTicketId(null)}
                  className={passengerSecondaryButtonClass}
                >
                  Close
                </button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Cancellation confirmation dialog */}
      <Dialog
        open={Boolean(cancelBookingRecord)}
        onOpenChange={(open) => {
          if (!open && !canceling) setCancelId(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              Cancel this booking?
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              {cancelBookingRecord
                ? `${cancelBookingRecord.bookingCode} · ${cancelBookingRecord.train.nameEn} (${cancelBookingRecord.train.number}) on ${formatJourneyDate(cancelBookingRecord.journeyDate)}.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-xl border border-amber/35 bg-amber-container/40 px-3.5 py-2.5 font-body text-body-sm text-on-amber-container">
            This cancels the booking on the server immediately, releases the reserved seats,
            and marks the ticket cancelled. No payment was collected, so no refund is needed.
          </p>
          {cancelError ? (
            <p
              role="alert"
              className="rounded-xl border border-dark-error/40 bg-dark-error-container/40 px-3.5 py-2.5 font-body text-body-sm text-dark-on-error-container"
            >
              {cancelError}
            </p>
          ) : null}
          <DialogFooter>
            <button
              type="button"
              onClick={() => setCancelId(null)}
              disabled={canceling}
              className={passengerSecondaryButtonClass}
            >
              Keep booking
            </button>
            <button
              type="button"
              onClick={() => void confirmCancellation()}
              disabled={canceling}
              className={passengerPrimaryButtonClass}
            >
              {canceling ? (
                <>
                  <Clock className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Cancelling…
                </>
              ) : (
                <>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Cancel booking
                </>
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
