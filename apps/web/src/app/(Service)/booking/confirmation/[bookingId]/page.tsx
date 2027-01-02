import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  ShieldCheck,
  Ticket,
  TrainFront,
  TriangleAlert,
  XCircle,
} from "lucide-react";

import PageHeader from "@/components/Public/PageHeader";
import { getServerBooking } from "@/lib/railway-api";
import type { BookingRecord } from "@/lib/railway-types";
import {
  arrivalSuffix,
  formatCurrency,
  formatDhakaDateTime,
  formatDuration,
  formatJourneyDate,
} from "@/lib/railway-utils";
import { getDashboardPath, getRole, getServerUser } from "@/lib/server-auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Booking Confirmation | World Railway",
  description: "Your confirmed pilot ticket, booking reference, and passenger details.",
};

type PageProps = {
  params: Promise<{ bookingId: string }>;
};

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;
const panelClass =
  "overflow-hidden rounded-2xl border border-dark-outline-variant/90 bg-gradient-to-b from-dark-surface to-dark-surface-container-low shadow-[var(--surface-card-shadow)]";

function statusLabel(status: BookingRecord["status"]): string {
  if (status === "CONFIRMED") return "CONFIRMED";
  if (status === "CANCELLED") return "CANCELLED";
  if (status === "PENDING_PAYMENT") return "PENDING PAYMENT";
  return status;
}

function statusTone(status: BookingRecord["status"]): string {
  if (status === "CONFIRMED") {
    return "border-emerald/40 bg-emerald-container/60 text-on-emerald-container";
  }
  if (status === "PENDING_PAYMENT") {
    return "border-amber/35 bg-amber-container/60 text-on-amber-container";
  }
  return "border-dark-error/40 bg-dark-error-container/60 text-dark-on-error-container";
}

function StateCard({
  title,
  message,
  backHref,
  backLabel,
  dashboardHref,
}: {
  title: string;
  message: string;
  backHref: string;
  backLabel: string;
  dashboardHref?: string;
}) {
  return (
    <div className="rounded-2xl border border-dark-outline-variant bg-dark-surface/80 p-6 shadow-[var(--surface-card-shadow)]">
      <TriangleAlert className="h-6 w-6 text-dark-primary" aria-hidden="true" />
      <h2 className="mt-3 font-title text-title-lg text-dark-on-surface">{title}</h2>
      <p className="mt-1 max-w-xl font-body text-body-md text-dark-on-surface-variant">{message}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Link>
        {dashboardHref ? (
          <Link
            href={dashboardHref}
            className="inline-flex items-center gap-1.5 rounded-lg bg-dark-primary px-3.5 py-2 font-label text-label-md text-dark-on-primary transition-opacity hover:opacity-90"
          >
            Go to dashboard
          </Link>
        ) : null}
      </div>
    </div>
  );
}

// Auth-gated confirmation page; ticket details come only from the owned server booking.
export default async function BookingConfirmationPage({ params }: PageProps) {
  const { bookingId } = await params;
  const user = await getServerUser();
  if (!user) {
    const callbackUrl = `/booking/confirmation/${encodeURIComponent(bookingId)}`;
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const header = (
    <PageHeader
      eyebrow="BOOKING CONFIRMATION · PILOT"
      title="Booking confirmation"
      description="Your server-confirmed booking details and ticket reference."
    />
  );

  if (getRole(user.role) !== "passengers") {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {header}
        <StateCard
          title="Passenger account required"
          message="Booking confirmations are only visible from the passenger account that created the booking."
          backHref="/"
          backLabel="Back to home"
          dashboardHref={getDashboardPath(user.role)}
        />
      </div>
    );
  }

  if (!OBJECT_ID_PATTERN.test(bookingId)) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {header}
        <StateCard
          title="Booking not found"
          message="This booking reference is not valid. Open My Bookings to see trips saved to your account."
          backHref="/dashboard/passengers/bookings"
          backLabel="My bookings"
        />
      </div>
    );
  }

  const result = await getServerBooking(bookingId);
  if (!result.ok || !result.data) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {header}
        <StateCard
          title="Booking not found"
          message={
            result.error ||
            "We could not load this booking. It may not exist or may belong to another account."
          }
          backHref="/dashboard/passengers/bookings"
          backLabel="My bookings"
        />
      </div>
    );
  }

  const booking = result.data;
  const isConfirmed = booking.status === "CONFIRMED";
  const isCancelled = booking.status === "CANCELLED";
  const passengerCount = booking.passengers.length;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
      {header}

      {isCancelled ? (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-dark-error/40 bg-dark-error-container/45 px-4 py-3 font-body text-body-sm text-dark-on-error-container"
        >
          <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            This booking was cancelled, its seats were released, and the ticket is no longer
            valid for travel.
          </p>
        </div>
      ) : (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl border border-amber/35 bg-amber-container/40 px-4 py-3 font-body text-body-sm text-on-amber-container"
        >
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            No payment was collected. Online payment is not connected yet, so this booking is
            recorded with payment status <strong>{booking.paymentStatus}</strong>.
          </p>
        </div>
      )}

      <article className={panelClass}>
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-dark-outline-variant px-4 py-4 sm:px-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-mono-sm text-dark-primary">
              {isConfirmed ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <XCircle className="h-4 w-4" aria-hidden="true" />
              )}
              PILOT E-TICKET · NOT AN OFFICIAL RAILWAY TICKET
            </div>
            <h2 className="mt-1.5 font-title text-title-xl text-dark-on-surface">
              {isConfirmed
                ? "Booking confirmed"
                : isCancelled
                  ? "Booking cancelled"
                  : `Booking ${statusLabel(booking.status).toLowerCase()}`}
            </h2>
            <p className="mt-1 font-mono text-mono-sm text-dark-on-surface-variant">
              Booking ref <span className="text-dark-on-surface">{booking.bookingCode}</span>
              {booking.ticket ? (
                <>
                  {" "}
                  · Ticket{" "}
                  <span className="text-dark-on-surface">{booking.ticket.ticketNumber}</span>
                </>
              ) : null}
            </p>
          </div>
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-mono-sm",
              statusTone(booking.status),
            )}
          >
            {statusLabel(booking.status)}
          </span>
        </div>

        <div className="flex flex-col gap-5 px-4 py-5 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-dark-primary/30 bg-dark-primary-container/50 text-dark-primary">
                <TrainFront className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-title text-title-lg text-dark-on-surface">
                  {booking.train.nameEn}
                </h3>
                <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                  TRAIN {booking.train.number} · {booking.coachLabel}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-2.5 py-1 font-mono text-mono-sm text-dark-primary">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {formatJourneyDate(booking.journeyDate)}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/70 p-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div>
              <p className="font-mono text-title-lg text-dark-on-surface tabular-nums">
                {booking.departureTime || "—"}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant">
                <MapPin className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
                {booking.fromStation.nameEn} ({booking.fromStation.code})
              </p>
            </div>
            <div className="flex items-center gap-2 sm:flex-col sm:gap-1">
              <span className="h-px flex-1 bg-dark-outline-variant sm:w-20 sm:flex-none" />
              <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-dark-primary">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {booking.durationMinutes > 0
                  ? formatDuration(booking.durationMinutes)
                  : "—"}
              </span>
              <span className="h-px flex-1 bg-dark-outline-variant sm:w-20 sm:flex-none" />
            </div>
            <div className="sm:text-right">
              <p className="font-mono text-title-lg text-dark-on-surface tabular-nums">
                {booking.arrivalTime || "—"}
                {booking.arrivalTime ? (
                  <span className="ml-1 font-mono text-mono-sm text-dark-primary">
                    {arrivalSuffix(booking.arrivalDayOffset)}
                  </span>
                ) : null}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-body text-body-sm text-dark-on-surface-variant sm:justify-end">
                <MapPin className="h-3.5 w-3.5 text-emerald" aria-hidden="true" />
                {booking.toStation.nameEn} ({booking.toStation.code})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/60 p-3.5">
              <p className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                Booking reference
              </p>
              <p className="mt-1 font-mono text-mono-md break-all text-dark-primary">
                {booking.bookingCode}
              </p>
            </div>
            <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/60 p-3.5">
              <p className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                Ticket number
              </p>
              <p className="mt-1 font-mono text-mono-md break-all text-dark-on-surface">
                {booking.ticket?.ticketNumber ?? "—"}
              </p>
              <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                {booking.ticket
                  ? `Issued ${formatDhakaDateTime(booking.ticket.issuedAt)}`
                  : "Not issued"}
              </p>
            </div>
            <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/60 p-3.5">
              <p className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                Seats
              </p>
              <p className="mt-1 font-mono text-mono-md break-words text-dark-on-surface">
                {booking.seats.length > 0 ? booking.seats.join(", ") : "—"}
              </p>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                Auto-assigned references
              </p>
            </div>
          </div>

          <section aria-label="Passengers" className="flex flex-col gap-2.5">
            <h3 className="font-title text-title-md text-dark-on-surface">Passengers</h3>
            <ul className="flex flex-col gap-2">
              {booking.passengers.map((passenger) => (
                <li
                  key={passenger.sequence}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low/60 px-3.5 py-2.5"
                >
                  <span className="font-body text-body-md text-dark-on-surface">
                    {passenger.fullName}
                    <span className="ml-2 font-mono text-mono-sm text-dark-on-surface-variant">
                      · {passenger.passengerType}
                      {passenger.age !== null ? ` · ${passenger.age}y` : ""}
                      {passenger.gender ? ` · ${passenger.gender}` : ""}
                    </span>
                  </span>
                  <span className="font-mono text-mono-sm text-dark-primary">
                    Seat {passenger.seatNumber || "—"}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="Fare summary"
            className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low/60 p-4"
          >
            <div className="flex items-center justify-between gap-3 font-body text-body-sm">
              <span className="text-dark-on-surface-variant">
                {formatCurrency(booking.farePerPassenger)} × {passengerCount} passenger
                {passengerCount === 1 ? "" : "s"}
              </span>
              <span className="font-mono text-mono-md text-dark-on-surface">
                {formatCurrency(booking.amount)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between gap-3 border-t border-dark-outline-variant pt-2.5">
              <span className="font-title text-title-md text-dark-on-surface">Total fare</span>
              <span className="font-mono text-title-md text-dark-on-surface">
                {formatCurrency(booking.amount)}
              </span>
            </div>
            <p className="mt-2 font-mono text-mono-sm text-dark-on-surface-variant">
              Payment status: {booking.paymentStatus} · No payment collected
            </p>
          </section>

          <p className="flex items-start gap-2 font-body text-body-sm text-dark-on-surface-variant">
            <QrCode className="mt-0.5 h-4 w-4 shrink-0 text-dark-primary" aria-hidden="true" />
            This is a pilot booking record stored in the app. It is not valid for boarding and
            does not replace an official Bangladesh Railway ticket.
          </p>
        </div>
      </article>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/dashboard/passengers/bookings"
          className="inline-flex items-center gap-2 rounded-xl bg-dark-primary px-4 py-2.5 font-label text-label-md text-dark-on-primary shadow-[0_0_18px_rgba(34,211,238,0.26)] transition-opacity hover:opacity-90"
        >
          <Ticket className="h-4 w-4" aria-hidden="true" />
          View my bookings
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-4 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Book another journey
        </Link>
      </div>
    </div>
  );
}
