"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Download,
  Hourglass,
  QrCode,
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
import {
  PASSENGER_BOOKINGS,
  type PassengerBooking,
  type PassengerBookingStatus,
} from "@/lib/passenger-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type BookingTab = "all" | "upcoming" | "pending" | "history" | "cancelled";

const TABS: { id: BookingTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "upcoming", label: "Upcoming Trips" },
  { id: "pending", label: "Pending Payment" },
  { id: "history", label: "Booking History" },
  { id: "cancelled", label: "Cancelled" },
];

const STATUS_TONE: Record<PassengerBookingStatus, PassengerTone> = {
  confirmed: "emerald",
  pending_payment: "amber",
  completed: "cyan",
  cancelled: "rose",
};

const STATUS_LABEL: Record<PassengerBookingStatus, string> = {
  confirmed: "CONFIRMED",
  pending_payment: "PENDING PAYMENT",
  completed: "COMPLETED",
  cancelled: "CANCELLED",
};

const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

// Local passenger booking wallet with filters, ticket pass preview, and demo-only actions.
export default function BookingsManager() {
  const [bookings, setBookings] = useState<PassengerBooking[]>(PASSENGER_BOOKINGS);
  const [tab, setTab] = useState<BookingTab>("all");
  const [query, setQuery] = useState("");
  const [ticketRef, setTicketRef] = useState<string | null>(null);
  const [cancelRef, setCancelRef] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: bookings.length,
      upcoming: bookings.filter(
        (booking) => booking.status === "confirmed" || booking.status === "pending_payment"
      ).length,
      pending: bookings.filter((booking) => booking.status === "pending_payment").length,
      history: bookings.filter((booking) => booking.status === "completed").length,
      cancelled: bookings.filter((booking) => booking.status === "cancelled").length,
    }),
    [bookings]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const tabMatch =
        tab === "all"
          ? true
          : tab === "upcoming"
            ? booking.status === "confirmed" || booking.status === "pending_payment"
            : tab === "pending"
              ? booking.status === "pending_payment"
              : tab === "history"
                ? booking.status === "completed"
                : booking.status === "cancelled";

      const queryMatch =
        !needle ||
        [
          booking.ref,
          booking.trainName,
          booking.trainNumber,
          booking.fromCity,
          booking.toCity,
          booking.coachClass,
          booking.seats.join(" "),
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);

      return tabMatch && queryMatch;
    });
  }, [bookings, tab, query]);

  const ticketBooking = bookings.find((booking) => booking.ref === ticketRef) ?? null;
  const cancelBooking = bookings.find((booking) => booking.ref === cancelRef) ?? null;

  // Cancels a booking in local state only; no refund or API request is triggered.
  const confirmCancellation = () => {
    if (!cancelBooking) return;
    setBookings((prev) =>
      prev.map((booking) =>
        booking.ref === cancelBooking.ref
          ? { ...booking, status: "cancelled", cancellationEligibleUntil: undefined }
          : booking
      )
    );
    setCancelRef(null);
    showToast.success(
      `${cancelBooking.ref} cancelled in local demo state. Refund was not processed.`
    );
  };

  const showPaymentUnavailable = (booking: PassengerBooking) => {
    showToast.info(
      `${booking.ref} payment gateway is not connected. Booking remains pending in this demo.`
    );
  };

  const showDownloadUnavailable = () => {
    showToast.info("Demo ticket pass — PDF download and print are not connected.");
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            DIGITAL TICKET WALLET · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">My bookings</h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Track upcoming journeys, complete pending payments, or open any ticket pass.
          </p>
        </div>
        <PassengerBadge tone="cyan">{bookings.length} SAMPLE BOOKINGS</PassengerBadge>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo booking wallet — bookings, tickets, and cancellation actions stay in this browser tab.
        No live reservation, payment gateway, or ticket delivery is connected.
      </div>

      {/* Filters and search */}
      <section
        className={cn(
          passengerPanelTightClass,
          "flex flex-wrap items-center justify-between gap-3"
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
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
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
            placeholder="Search PNR, train, route…"
            className={cn(passengerInputClass, "pl-9")}
          />
        </label>
      </section>

      {filtered.length === 0 ? (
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
            const isConfirmed = booking.status === "confirmed";
            const isPending = booking.status === "pending_payment";
            const canCancel = isConfirmed || isPending;

            return (
              <article
                key={booking.ref}
                className={cn(
                  passengerPanelTightClass,
                  "flex flex-col gap-3 transition-colors duration-state-change hover:border-dark-primary/35"
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                      PNR: <span className="text-dark-primary">{booking.ref}</span>
                    </p>
                    <h2 className="mt-1 font-title text-title-md text-dark-on-surface">
                      {booking.trainName}{" "}
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                        ({booking.trainNumber})
                      </span>
                    </h2>
                  </div>
                  <PassengerBadge tone={STATUS_TONE[booking.status]}>
                    {STATUS_LABEL[booking.status]}
                  </PassengerBadge>
                </div>

                <p className="flex flex-wrap items-center gap-1.5 font-body text-body-md text-dark-on-surface">
                  {booking.fromCity} ({booking.fromCode})
                  <TrainFront className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                  {booking.toCity} ({booking.toCode})
                </p>

                <div className="grid grid-cols-1 gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3 font-mono text-mono-sm text-dark-on-surface-variant sm:grid-cols-2">
                  <span>
                    {booking.date} · {booking.departure} → {booking.arrival} ({booking.duration}
                    )
                  </span>
                  <span className="sm:text-right">
                    {booking.coachCode} · {booking.coachClass}
                  </span>
                  <span>Seats {booking.seats.join(", ")}</span>
                  <span className="text-dark-primary sm:text-right">
                    ৳ {formatNumber(booking.fare)}
                  </span>
                </div>

                {isConfirmed && booking.cancellationEligibleUntil ? (
                  <p className="font-mono text-mono-sm text-emerald">
                    Cancellation eligible until {booking.cancellationEligibleUntil}
                  </p>
                ) : null}

                {isPending ? (
                  <p className="rounded-lg bg-amber-container/35 px-3 py-2 font-body text-body-sm text-on-amber-container">
                    Payment pending — seats are not confirmed until payment succeeds (demo only).
                  </p>
                ) : null}

                <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-dark-outline-variant/60 pt-3">
                  <button
                    type="button"
                    onClick={() => setTicketRef(booking.ref)}
                    className={
                      isConfirmed
                        ? passengerPrimaryButtonClass
                        : passengerSecondaryButtonClass
                    }
                  >
                    {isConfirmed ? (
                      <QrCode className="h-4 w-4" aria-hidden="true" />
                    ) : booking.status === "pending_payment" ? (
                      <Hourglass className="h-4 w-4" aria-hidden="true" />
                    ) : booking.status === "cancelled" ? (
                      <XCircle className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    )}
                    View ticket
                  </button>

                  {isPending ? (
                    <button
                      type="button"
                      onClick={() => showPaymentUnavailable(booking)}
                      className={passengerSecondaryButtonClass}
                    >
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                      Complete payment (demo)
                    </button>
                  ) : null}

                  {canCancel ? (
                    <button
                      type="button"
                      onClick={() => setCancelRef(booking.ref)}
                      className={cn(
                        passengerSecondaryButtonClass,
                        "hover:border-dark-error/60 hover:text-dark-error"
                      )}
                    >
                      <X className="h-3.5 w-3.5" aria-hidden="true" />
                      Request cancellation
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Ticket pass dialog */}
      <Dialog
        open={Boolean(ticketBooking)}
        onOpenChange={(open) => {
          if (!open) setTicketRef(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {ticketBooking ? (
            <>
              <DialogHeader>
                <DialogTitle className="font-title text-title-md text-dark-on-surface">
                  Ticket · {ticketBooking.ref}
                </DialogTitle>
                <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
                  {ticketBooking.trainName} ({ticketBooking.trainNumber}) · {ticketBooking.date}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4">
                {ticketBooking.status === "confirmed" ||
                ticketBooking.status === "completed" ? (
                  <div className="overflow-hidden rounded-2xl border border-dark-primary/40 bg-gradient-to-br from-dark-primary/15 via-dark-surface-container-low to-dark-surface-container-low">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-dark-outline-variant px-4 py-3.5">
                      <div>
                        <p className="font-mono text-mono-sm text-dark-primary">
                          DIGITAL RAILWAY PASS · SAMPLE
                        </p>
                        <h3 className="mt-1 font-title text-title-lg text-dark-on-surface">
                          {ticketBooking.trainName} ({ticketBooking.trainNumber})
                        </h3>
                        <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                          PNR: {ticketBooking.ref}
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
                              {ticketBooking.departure}
                            </p>
                            <p className="font-body text-body-sm text-dark-on-surface-variant">
                              {ticketBooking.fromCity} ({ticketBooking.fromCode})
                            </p>
                          </div>
                          <div className="flex flex-1 flex-col items-center px-2">
                            <span className="font-mono text-mono-sm text-dark-primary">
                              {ticketBooking.duration}
                            </span>
                            <span className="my-1 h-px w-full bg-dark-outline-variant" />
                            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                              Platform {ticketBooking.platform}
                            </span>
                          </div>
                          <div className="text-right">
                            <p className="font-mono text-title-md text-dark-on-surface">
                              {ticketBooking.arrival}
                            </p>
                            <p className="font-body text-body-sm text-dark-on-surface-variant">
                              {ticketBooking.toCity} ({ticketBooking.toCode})
                            </p>
                          </div>
                        </div>

                        <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-dark-outline-variant/70 pt-3 font-body text-body-sm">
                          <div>
                            <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                              Coach class
                            </dt>
                            <dd className="mt-0.5 text-dark-on-surface">
                              {ticketBooking.coachCode} · {ticketBooking.coachClass}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                              Allocated seats
                            </dt>
                            <dd className="mt-0.5 text-dark-on-surface">
                              {ticketBooking.seats.join(", ")}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {/* QR placeholder block */}
                      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-dark-outline-variant bg-dark-surface/70 p-3 sm:col-span-4">
                        <div className="grid grid-cols-5 gap-1" aria-hidden="true">
                          {Array.from({ length: 25 }).map((_, index) => (
                            <span
                              key={index}
                              className={cn(
                                "h-2.5 w-2.5 rounded-[1px]",
                                [0, 1, 2, 4, 5, 7, 10, 12, 14, 17, 19, 20, 22, 23, 24].includes(
                                  index
                                )
                                  ? "bg-dark-on-surface"
                                  : "bg-transparent"
                              )}
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[10px] break-all text-dark-on-surface-variant">
                          {ticketBooking.ticketCode}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                          Gate demo · not valid for travel
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-amber/35 bg-amber-container/40 px-4 py-3 font-body text-body-sm text-on-amber-container">
                    No ticket pass is issued for this booking. Current status:{" "}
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
                      Immutable booking snapshot · sample
                    </span>
                  </div>
                  <ul className="mt-2.5 flex flex-col gap-2">
                    {ticketBooking.passengers.map((passenger) => (
                      <li
                        key={`${passenger.seat}-${passenger.name}`}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dark-outline-variant/70 bg-dark-surface/60 px-3 py-2 font-body text-body-sm"
                      >
                        <span className="text-dark-on-surface">
                          {passenger.name}{" "}
                          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                            · {passenger.type}
                          </span>
                        </span>
                        <span className="font-mono text-mono-sm text-dark-primary">
                          Seat {passenger.seat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Payment summary */}
                <section className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                  <h3 className="font-title text-title-md text-dark-on-surface">
                    Payment summary
                  </h3>
                  <dl className="mt-2 flex flex-col gap-1.5 font-body text-body-sm">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-dark-on-surface-variant">Base fare</dt>
                      <dd className="font-mono text-dark-on-surface">
                        ৳ {formatNumber(ticketBooking.breakdown.base)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-dark-on-surface-variant">VAT</dt>
                      <dd className="font-mono text-dark-on-surface">
                        ৳ {formatNumber(ticketBooking.breakdown.vat)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-dark-on-surface-variant">Railway levy</dt>
                      <dd className="font-mono text-dark-on-surface">
                        ৳ {formatNumber(ticketBooking.breakdown.levy)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-dark-on-surface-variant">Platform fee</dt>
                      <dd className="font-mono text-dark-on-surface">
                        ৳ {formatNumber(ticketBooking.breakdown.fee)}
                      </dd>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 border-t border-dark-outline-variant pt-2">
                      <dt className="font-title text-title-md text-dark-on-surface">Total</dt>
                      <dd className="font-mono text-title-md text-dark-on-surface">
                        ৳ {formatNumber(ticketBooking.fare)}
                      </dd>
                    </div>
                    <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
                      {ticketBooking.paymentMethod}
                      {ticketBooking.issuedAt
                        ? ` · Issued ${ticketBooking.issuedAt}`
                        : " · Not issued"}
                    </p>
                  </dl>
                </section>
              </div>

              <DialogFooter>
                <button
                  type="button"
                  onClick={() => setTicketRef(null)}
                  className={passengerSecondaryButtonClass}
                >
                  Close
                </button>
                {ticketBooking.status === "confirmed" ||
                ticketBooking.status === "completed" ? (
                  <button
                    type="button"
                    onClick={showDownloadUnavailable}
                    className={passengerPrimaryButtonClass}
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    Download ticket (demo)
                  </button>
                ) : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Cancellation confirmation dialog */}
      <Dialog
        open={Boolean(cancelBooking)}
        onOpenChange={(open) => {
          if (!open) setCancelRef(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              Request cancellation?
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              {cancelBooking
                ? `${cancelBooking.ref} · ${cancelBooking.trainName} (${cancelBooking.trainNumber}) on ${cancelBooking.date}.`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <p className="rounded-xl border border-amber/35 bg-amber-container/40 px-3.5 py-2.5 font-body text-body-sm text-on-amber-container">
            Demo action only — the booking is marked cancelled in this browser tab. No refund is
            calculated and no API or payment channel is contacted.
          </p>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setCancelRef(null)}
              className={passengerSecondaryButtonClass}
            >
              Keep booking
            </button>
            <button
              type="button"
              onClick={confirmCancellation}
              className={passengerPrimaryButtonClass}
            >
              Cancel booking (demo)
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
