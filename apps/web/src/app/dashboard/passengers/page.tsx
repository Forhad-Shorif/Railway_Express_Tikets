import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  LifeBuoy,
  MapPin,
  QrCode,
  Search,
  ShieldCheck,
  Ticket,
  TrainFront,
  UsersRound,
  XCircle,
} from "lucide-react";

import {
  PassengerBadge,
  passengerPanelClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
  type PassengerTone,
} from "@/components/Dashboards/Passenger/PassengerUi";
import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import {
  PASSENGER_BOOKINGS,
  PASSENGER_TRANSACTIONS,
  type PassengerBookingStatus,
} from "@/lib/passenger-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Passenger Dashboard | World Railway",
  description: "Passenger overview with sample journey widgets and live booking access.",
};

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

// Server-rendered passenger overview using labelled sample booking and payment data.
export default function PassengerOverviewPage() {
  const upcoming = PASSENGER_BOOKINGS.filter(
    (booking) => booking.status === "confirmed" || booking.status === "pending_payment"
  );
  const completed = PASSENGER_BOOKINGS.filter((booking) => booking.status === "completed");
  const cancelled = PASSENGER_BOOKINGS.filter((booking) => booking.status === "cancelled");
  const nextJourney =
    PASSENGER_BOOKINGS.find((booking) => booking.ref === "RP-8942") ?? upcoming[0];
  const latestPayment = PASSENGER_TRANSACTIONS[0];
  const recentBookings = PASSENGER_BOOKINGS.slice(0, 3);

  const stats = [
    {
      label: "Total trips",
      value: PASSENGER_BOOKINGS.length,
      hint: "Sample booking records",
      icon: Ticket,
      tone: "cyan" as const,
    },
    {
      label: "Upcoming",
      value: upcoming.length,
      hint: "Confirmed or payment pending",
      icon: CalendarCheck2,
      tone: "emerald" as const,
    },
    {
      label: "Completed",
      value: completed.length,
      hint: "Past journeys",
      icon: CheckCircle2,
      tone: "cyan" as const,
    },
    {
      label: "Cancelled",
      value: cancelled.length,
      hint: "Refund record sample",
      icon: XCircle,
      tone: "rose" as const,
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <PageHeader
        eyebrow="TRAVEL PORTAL · SAMPLE SNAPSHOT"
        title="Passenger dashboard"
        description="Upcoming journeys, boarding passes, payments, and support in one place — built with labelled sample data."
        actions={
          <>
            <Link href="/dashboard/passengers/bookings" className={passengerPrimaryButtonClass}>
              <Ticket className="h-4 w-4" aria-hidden="true" />
              View bookings
            </Link>
            <Link href="/" className={passengerSecondaryButtonClass}>
              <Search className="h-4 w-4" aria-hidden="true" />
              Book new journey
            </Link>
          </>
        }
      />

      <DemoBanner>
        Overview cards, the next journey, payments, and travel profile below are sample records.
        Live ticket search, booking, tickets, and cancellation are available from My Bookings and
        the home page search.
      </DemoBanner>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className={cn(passengerPanelTightClass, "flex flex-col gap-2")}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                  {stat.label}
                </span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-dark-outline-variant bg-dark-surface-container-low text-dark-primary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <span className="font-headline text-headline-md text-dark-on-surface">
                {stat.value}
              </span>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                {stat.hint}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Next journey + recent bookings */}
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
          {nextJourney ? (
            <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                    NEXT JOURNEY
                  </div>
                  <h2 className="font-title text-title-lg text-dark-on-surface">
                    {nextJourney.trainName} ({nextJourney.trainNumber})
                  </h2>
                  <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                    PNR {nextJourney.ref} · {nextJourney.date} · Platform {nextJourney.platform}
                  </p>
                </div>
                <PassengerBadge tone={STATUS_TONE[nextJourney.status]}>
                  {STATUS_LABEL[nextJourney.status]}
                </PassengerBadge>
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-4 sm:grid-cols-3">
                <div>
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                    From
                  </p>
                  <p className="mt-1 font-mono text-title-md text-dark-on-surface">
                    {nextJourney.departure}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface">
                    {nextJourney.fromCity} ({nextJourney.fromCode})
                  </p>
                </div>
                <div className="flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-mono-sm text-dark-primary">
                    {nextJourney.duration}
                  </span>
                  <span className="my-1 h-px w-full max-w-32 bg-dark-outline-variant" />
                  <span className="inline-flex items-center gap-1 font-mono text-mono-sm text-dark-on-surface-variant">
                    <TrainFront className="h-3.5 w-3.5" aria-hidden="true" />
                    {nextJourney.trainNumber}
                  </span>
                </div>
                <div className="sm:text-right">
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                    To
                  </p>
                  <p className="mt-1 font-mono text-title-md text-dark-on-surface">
                    {nextJourney.arrival}
                  </p>
                  <p className="font-body text-body-sm text-dark-on-surface">
                    {nextJourney.toCity} ({nextJourney.toCode})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                    Allocation
                  </p>
                  <p className="mt-1 font-body text-body-md text-dark-on-surface">
                    Coach {nextJourney.coachCode} · {nextJourney.coachClass}
                  </p>
                  <p className="mt-0.5 font-mono text-mono-sm text-dark-primary">
                    Seats {nextJourney.seats.join(", ")}
                  </p>
                </div>
                <div className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-3.5">
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                    Passengers & fare
                  </p>
                  <p className="mt-1 font-body text-body-md text-dark-on-surface">
                    {nextJourney.passengers.length} passenger
                    {nextJourney.passengers.length === 1 ? "" : "s"} · ৳{" "}
                    {formatNumber(nextJourney.fare)}
                  </p>
                  <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                    {nextJourney.passengers.map((passenger) => passenger.name).join(", ")}
                  </p>
                </div>
              </div>

              {/* Stop timeline */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-dark-outline-variant/60 pt-3">
                {nextJourney.stops.map((stop, index) => (
                  <div key={stop.code} className="flex items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-dark-primary/35 bg-dark-primary-container/60 font-mono text-[10px] text-dark-primary">
                      {index + 1}
                    </span>
                    <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                      {stop.time} · {stop.station}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5 border-t border-dark-outline-variant/60 pt-3">
                <Link href="/dashboard/passengers/bookings" className={passengerPrimaryButtonClass}>
                  <QrCode className="h-4 w-4" aria-hidden="true" />
                  View ticket
                </Link>
                <Link href="/dashboard/passengers/bookings" className={passengerSecondaryButtonClass}>
                  Manage booking
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </section>
          ) : null}

          <section className={cn(passengerPanelClass, "flex flex-col gap-3")}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-dark-on-surface">Recent bookings</h2>
              <Link
                href="/dashboard/passengers/bookings"
                className="inline-flex items-center gap-1 font-label text-label-md text-dark-primary hover:opacity-80"
              >
                All bookings
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="flex flex-col gap-2.5">
              {recentBookings.map((booking) => (
                <article
                  key={booking.ref}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-mono-sm text-dark-primary">
                        {booking.ref}
                      </span>
                      <PassengerBadge tone={STATUS_TONE[booking.status]}>
                        {STATUS_LABEL[booking.status]}
                      </PassengerBadge>
                    </div>
                    <p className="mt-1 font-body text-body-md text-dark-on-surface">
                      {booking.trainName} ({booking.trainNumber}) · {booking.fromCity} →{" "}
                      {booking.toCity}
                    </p>
                    <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                      {booking.date} · {booking.departure} → {booking.arrival} · Seats{" "}
                      {booking.seats.join(", ")}
                    </p>
                  </div>
                  <span className="font-mono text-mono-md text-dark-on-surface">
                    ৳ {formatNumber(booking.fare)}
                  </span>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Right rail: quick actions, latest payment, travel profile */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-span-4">
          <section className={cn(passengerPanelTightClass, "flex flex-col gap-2.5")}>
            <h2 className="font-title text-title-md text-dark-on-surface">Quick actions</h2>
            <Link
              href="/"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Book new journey
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/passengers/bookings"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <Ticket className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                My bookings & tickets
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/passengers/invoices"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Payments & invoices
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/passengers/planner"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <CalendarClock className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Travel planner &amp; wishlist
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/passengers/travelers"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <UsersRound className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Saved travelers
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/passengers/saved"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Saved routes
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/dashboard/passengers/support"
              className="flex items-center justify-between gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2.5 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/50 hover:text-dark-primary"
            >
              <span className="inline-flex items-center gap-2">
                <LifeBuoy className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Support & reviews
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>

          {latestPayment ? (
            <section className={cn(passengerPanelTightClass, "flex flex-col gap-3")}>
              <div className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-2">
                <h2 className="font-title text-title-md text-dark-on-surface">Latest payment</h2>
                <PassengerBadge tone="emerald">PAID</PassengerBadge>
              </div>
              <div>
                <p className="font-mono text-mono-sm text-dark-primary">{latestPayment.id}</p>
                <p className="mt-1 font-body text-body-md text-dark-on-surface">
                  {latestPayment.trainName} ({latestPayment.trainNumber})
                </p>
                <p className="mt-0.5 font-mono text-mono-sm text-dark-on-surface-variant">
                  {latestPayment.bookingRef} · {latestPayment.date}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                  {latestPayment.method}
                </span>
                <span className="font-mono text-title-md text-dark-on-surface">
                  ৳ {formatNumber(latestPayment.amount)}
                </span>
              </div>
              <Link
                href="/dashboard/passengers/invoices"
                className={cn(passengerSecondaryButtonClass, "w-full")}
              >
                Open payment ledger
              </Link>
            </section>
          ) : null}

          <section className={cn(passengerPanelTightClass, "flex flex-col gap-3")}>
            <div className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-2">
              <h2 className="font-title text-title-md text-dark-on-surface">Travel profile</h2>
              <PassengerBadge tone="slate">SAMPLE</PassengerBadge>
            </div>
            <dl className="flex flex-col gap-2 font-body text-body-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-dark-on-surface-variant">Preferred class</dt>
                <dd className="text-dark-on-surface">Snigdha (AC Chair)</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-dark-on-surface-variant">Seat preference</dt>
                <dd className="inline-flex items-center gap-1 text-dark-on-surface">
                  <MapPin className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
                  Window
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-dark-on-surface-variant">E-ticket channel</dt>
                <dd className="inline-flex items-center gap-1 text-dark-on-surface">
                  <Clock className="h-3.5 w-3.5 text-dark-primary" aria-hidden="true" />
                  Email & SMS
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-dark-on-surface-variant">Account security</dt>
                <dd className="inline-flex items-center gap-1 text-emerald">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  Verified sample
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
