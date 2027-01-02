"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  PencilLine,
  Search,
  ShieldCheck,
  Ticket,
  X,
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
  OperatorBadge,
  operatorInputClass,
  operatorLabelClass,
  operatorPanelTightClass,
  operatorPrimaryButtonClass,
  operatorSecondaryButtonClass,
  type OperatorTone,
} from "@/components/Dashboards/Operator/OperatorUi";
import {
  OPERATOR_BOOKINGS,
  type OperatorBooking,
  type OperatorBookingStatus,
  type OperatorPaymentStatus,
} from "@/lib/operator-data";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

const PAGE_SIZE = 3;

type BookingTab = "all" | "pending_review" | "confirmed" | "cancelled";

const TABS: { id: BookingTab; label: string }[] = [
  { id: "all", label: "All Bookings" },
  { id: "pending_review", label: "Cancellation requests" },
  { id: "confirmed", label: "Confirmed" },
  { id: "cancelled", label: "Cancelled" },
];

const BOOKING_STATUS_TONE: Record<OperatorBookingStatus, OperatorTone> = {
  confirmed: "emerald",
  checked_in: "cyan",
  pending_review: "amber",
  cancelled: "rose",
};

const BOOKING_STATUS_LABEL: Record<OperatorBookingStatus, string> = {
  confirmed: "CONFIRMED",
  checked_in: "CHECKED_IN",
  pending_review: "PENDING_REVIEW",
  cancelled: "CANCELLED",
};

const PAYMENT_STATUS_TONE: Record<OperatorPaymentStatus, OperatorTone> = {
  paid: "emerald",
  refunded: "slate",
  pending: "amber",
};

const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

interface BookingEditDraft {
  status: OperatorBookingStatus;
  coach: string;
  seats: string;
  reason: string;
}

// Scoped sample booking queue with tabs, local pagination, detail panel, and edit dialog.
export default function BookingsManager() {
  const [bookings, setBookings] = useState<OperatorBooking[]>(OPERATOR_BOOKINGS);
  const [tab, setTab] = useState<BookingTab>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [selectedRef, setSelectedRef] = useState(OPERATOR_BOOKINGS[0].ref);
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<BookingEditDraft>({
    status: "confirmed",
    coach: "",
    seats: "",
    reason: "",
  });
  const [editError, setEditError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const selected = bookings.find((booking) => booking.ref === selectedRef) ?? bookings[0];

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending_review: bookings.filter((booking) => booking.status === "pending_review").length,
      confirmed: bookings.filter((booking) => booking.status === "confirmed" || booking.status === "checked_in").length,
      cancelled: bookings.filter((booking) => booking.status === "cancelled").length,
    }),
    [bookings]
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const tabMatch =
        tab === "all" ||
        (tab === "confirmed"
          ? booking.status === "confirmed" || booking.status === "checked_in"
          : booking.status === tab);
      const queryMatch =
        !needle ||
        [
          booking.ref,
          booking.trainName,
          booking.trainNumber,
          booking.fromCity,
          booking.toCity,
          booking.passengerNames.join(" "),
          booking.payment.transactionId,
        ]
          .join(" ")
          .toLowerCase()
          .includes(needle);
      return tabMatch && queryMatch;
    });
  }, [bookings, tab, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const changeTab = (next: BookingTab) => {
    setTab(next);
    setPage(1);
  };

  const changeQuery = (value: string) => {
    setQuery(value);
    setPage(1);
  };

  // Approves a pending cancellation request locally after an operator confirmation click.
  const approveRelease = (booking: OperatorBooking) => {
    setBookings((prev) =>
      prev.map((item) =>
        item.ref === booking.ref
          ? {
              ...item,
              status: "cancelled",
              note: "Cancellation approved in local demo state · refund workflow not connected.",
            }
          : item
      )
    );
    showToast.success(`${booking.ref} release approved locally (demo only).`);
  };

  const openEdit = (booking: OperatorBooking) => {
    setSelectedRef(booking.ref);
    setDraft({
      status: booking.status,
      coach: booking.coach,
      seats: booking.seats.join(", "),
      reason: "",
    });
    setEditError("");
    setEditOpen(true);
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected) return;

    const seats = draft.seats
      .split(",")
      .map((seat) => seat.trim().toUpperCase())
      .filter(Boolean);
    if (seats.length === 0) {
      setEditError("At least one seat ID is required.");
      return;
    }
    if (seats.length !== selected.passengerCount) {
      setEditError(
        `Seat count (${seats.length}) must match passenger count (${selected.passengerCount}).`
      );
      return;
    }
    const changed =
      draft.status !== selected.status ||
      draft.coach !== selected.coach ||
      seats.join(",") !== selected.seats.join(",");
    if (changed && !draft.reason.trim()) {
      setEditError("A reason is required when changing status or seat allocation.");
      return;
    }
    if (!changed) {
      setEditError("No changes to save.");
      return;
    }

    setIsSaving(true);
    window.setTimeout(() => {
      const reason = draft.reason.trim();
      setBookings((prev) =>
        prev.map((item) =>
          item.ref === selected.ref
            ? {
                ...item,
                status: draft.status,
                coach: draft.coach,
                seats,
                note: `Updated locally · reason: ${reason || "n/a"} · audit simulated.`,
              }
            : item
        )
      );
      setIsSaving(false);
      setEditOpen(false);
      showToast.success("Booking allocation saved in local demo state.");
    }, 300);
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            SCOPED BOOKING QUEUE · SEGMENT-AWARE · SAMPLE DATA
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Booking &amp; cancellation management
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Scoped operational bookings, cancellation requests, and authorized payment checks for
            the assigned sample fleet.
          </p>
        </div>
        <OperatorBadge tone="amber">
          {counts.pending_review} PENDING REVIEW
        </OperatorBadge>
      </div>

      <div
        role="note"
        className="rounded-xl border border-amber/35 bg-amber-container/45 px-4 py-2.5 font-body text-body-sm text-on-amber-container"
      >
        Demo booking queue — approvals and edits stay in this browser tab. Real state changes are
        not sent to an API and no refunds are processed.
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left column: filters + booking list */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-8">
          <div className="rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-4 shadow-[var(--surface-card-shadow)] backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter bookings">
                {TABS.map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => changeTab(item.id)}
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

              <label className="relative w-full sm:w-60">
                <span className="sr-only">Search bookings</span>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-dark-on-surface-variant"
                  aria-hidden="true"
                />
                <input
                  value={query}
                  onChange={(event) => changeQuery(event.target.value)}
                  placeholder="Search ref, passenger, train…"
                  className={cn(operatorInputClass, "pl-9")}
                />
              </label>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
              <Ticket
                className="mx-auto mb-2 h-6 w-6 text-dark-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-title text-title-md text-dark-on-surface">No bookings found</p>
              <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
                Try another search or switch the booking tab.
              </p>
              <button
                type="button"
                onClick={() => {
                  changeTab("all");
                  changeQuery("");
                }}
                className={cn(operatorSecondaryButtonClass, "mt-4")}
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {paged.map((booking) => {
                const isSelected = selected?.ref === booking.ref;
                const isPending = booking.status === "pending_review";
                return (
                  <article
                    key={booking.ref}
                    className={cn(
                      operatorPanelTightClass,
                      "transition-colors duration-state-change",
                      isSelected
                        ? "border-dark-primary/50"
                        : "hover:border-dark-primary/35"
                    )}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-mono-md text-dark-primary">
                            {booking.ref}
                          </p>
                          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                            · {booking.passengerCount} passenger
                            {booking.passengerCount === 1 ? "" : "s"}
                          </span>
                        </div>
                        <p className="mt-1 font-body text-body-md text-dark-on-surface">
                          {booking.trainName} ({booking.trainNumber}) · Coach {booking.coach} ·
                          Seats {booking.seats.join(", ")} · Segment {booking.segment}
                        </p>
                        <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                          {booking.fromCity} ({booking.fromCode}) → {booking.toCity} (
                          {booking.toCode}) · Travel {booking.travelDate}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2">
                        <OperatorBadge tone={BOOKING_STATUS_TONE[booking.status]}>
                          {BOOKING_STATUS_LABEL[booking.status]}
                        </OperatorBadge>
                        <span className="font-mono text-mono-md text-dark-on-surface">
                          ৳ {formatNumber(booking.fare)}
                        </span>
                      </div>
                    </div>

                    {booking.note ? (
                      <p
                        className={cn(
                          "mt-2.5 rounded-lg px-3 py-2 font-body text-body-sm",
                          isPending
                            ? "bg-amber-container/35 text-on-amber-container"
                            : "bg-dark-surface-container-low text-dark-on-surface-variant"
                        )}
                      >
                        {booking.note}
                      </p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dark-outline-variant/60 pt-3">
                      <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                        Booked {booking.bookedAt}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedRef(booking.ref)}
                          className={operatorSecondaryButtonClass}
                        >
                          View details
                        </button>
                        {isPending ? (
                          <button
                            type="button"
                            onClick={() => approveRelease(booking)}
                            className={operatorPrimaryButtonClass}
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Approve release
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => openEdit(booking)}
                          className={operatorSecondaryButtonClass}
                        >
                          <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Local pagination footer */}
              {totalPages > 1 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    Showing {(safePage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} bookings
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      disabled={safePage <= 1}
                      className={operatorSecondaryButtonClass}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Previous
                    </button>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {safePage} / {totalPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={safePage >= totalPages}
                      className={operatorSecondaryButtonClass}
                    >
                      Next
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          )}
        </div>

        {/* Right column: detail + payment verification */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
          {selected ? (
            <section className={cn(operatorPanelTightClass, "flex flex-col gap-3")}>
              <div className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-2">
                <h2 className="font-title text-title-md text-dark-on-surface">Booking detail</h2>
                <OperatorBadge tone={BOOKING_STATUS_TONE[selected.status]}>
                  {BOOKING_STATUS_LABEL[selected.status]}
                </OperatorBadge>
              </div>
              <p className="font-mono text-mono-md text-dark-primary">{selected.ref}</p>
              <dl className="grid grid-cols-2 gap-3 font-body text-body-sm">
                <div>
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">Train</dt>
                  <dd className="mt-0.5 text-dark-on-surface">
                    {selected.trainName} ({selected.trainNumber})
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">Travel date</dt>
                  <dd className="mt-0.5 text-dark-on-surface">{selected.travelDate}</dd>
                </div>
                <div>
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">Allocation</dt>
                  <dd className="mt-0.5 text-dark-on-surface">
                    Coach {selected.coach} · {selected.seats.join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">Segment</dt>
                  <dd className="mt-0.5 text-dark-on-surface">
                    {selected.segment} · {selected.fromCode} → {selected.toCode}
                  </dd>
                </div>
                <div className="col-span-2">
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                    Passengers
                  </dt>
                  <dd className="mt-0.5 text-dark-on-surface">
                    {selected.passengerNames.join(", ")}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">Fare</dt>
                  <dd className="mt-0.5 font-mono text-mono-md text-dark-on-surface">
                    ৳ {formatNumber(selected.fare)}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                    Payment
                  </dt>
                  <dd className="mt-0.5">
                    <OperatorBadge tone={PAYMENT_STATUS_TONE[selected.payment.status]}>
                      {selected.payment.status.toUpperCase()}
                    </OperatorBadge>
                  </dd>
                </div>
              </dl>
              {selected.note ? (
                <p className="rounded-lg bg-dark-surface-container-low px-3 py-2 font-body text-body-sm text-dark-on-surface-variant">
                  {selected.note}
                </p>
              ) : null}
              <button
                type="button"
                onClick={() => openEdit(selected)}
                className={cn(operatorSecondaryButtonClass, "w-full")}
              >
                <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                Edit booking &amp; seats
              </button>
            </section>
          ) : null}

          <section className={cn(operatorPanelTightClass, "flex flex-col gap-3")}>
            <div className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-2">
              <h2 className="flex items-center gap-2 font-title text-title-md text-dark-on-surface">
                <ShieldCheck className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Payment verification
              </h2>
              <OperatorBadge tone="slate">PERMISSIONED</OperatorBadge>
            </div>
            <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
              Accessible only with explicit payment-verification permission. Manual verification is
              audited and not available in this demo.
            </p>
            <ul className="flex flex-col gap-2">
              {OPERATOR_BOOKINGS.map((booking) => (
                <li
                  key={booking.payment.transactionId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3 py-2"
                >
                  <span className="font-mono text-mono-sm text-dark-on-surface">
                    {booking.payment.transactionId} · {booking.ref}
                  </span>
                  <OperatorBadge tone={PAYMENT_STATUS_TONE[booking.payment.status]}>
                    {booking.payment.status.toUpperCase()}
                  </OperatorBadge>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Edit booking dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              Edit booking &amp; seat allocation
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              Update passenger PNR status, coach seat, or boarding check-in. Changes require a
              reason and remain local to this demo session.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} noValidate className="flex flex-col gap-3">
            {editError ? (
              <p
                role="alert"
                className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
              >
                {editError}
              </p>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="booking-ref" className={operatorLabelClass}>
                PNR reference
              </label>
              <input
                id="booking-ref"
                value={selected?.ref ?? ""}
                disabled
                className={cn(operatorInputClass, "font-mono opacity-70")}
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="booking-coach" className={operatorLabelClass}>
                  Coach
                </label>
                <select
                  id="booking-coach"
                  value={draft.coach}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, coach: event.target.value }))
                  }
                  className={operatorInputClass}
                >
                  {["KA", "KHA", "GA"].map((coach) => (
                    <option key={coach} value={coach}>
                      Coach {coach}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="booking-seats" className={operatorLabelClass}>
                  Seat IDs (comma separated)
                </label>
                <input
                  id="booking-seats"
                  value={draft.seats}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, seats: event.target.value }))
                  }
                  placeholder="e.g. B1, B2"
                  className={operatorInputClass}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="booking-status" className={operatorLabelClass}>
                Booking status
              </label>
              <select
                id="booking-status"
                value={draft.status}
                onChange={(event) =>
                  setDraft((prev) => ({
                    ...prev,
                    status: event.target.value as OperatorBookingStatus,
                  }))
                }
                className={operatorInputClass}
              >
                <option value="confirmed">CONFIRMED</option>
                <option value="checked_in">CHECKED_IN</option>
                <option value="pending_review">PENDING_REVIEW</option>
                <option value="cancelled">CANCELLED</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="booking-reason" className={operatorLabelClass}>
                Reason for change
              </label>
              <textarea
                id="booking-reason"
                value={draft.reason}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, reason: event.target.value }))
                }
                rows={2}
                placeholder="Required when status or seat allocation changes"
                className={cn(operatorInputClass, "h-auto py-2.5")}
              />
            </div>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className={operatorSecondaryButtonClass}
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Cancel
              </button>
              <button type="submit" disabled={isSaving} className={operatorPrimaryButtonClass}>
                {isSaving ? "Saving…" : "Save changes"}
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
