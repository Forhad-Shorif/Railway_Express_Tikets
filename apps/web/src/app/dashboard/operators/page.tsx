import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  Plus,
  Ticket,
  TrainFront,
  TrendingUp,
  UsersRound,
} from "lucide-react";

import { OperatorBadge, operatorPanelTightClass } from "@/components/Dashboards/Operator/OperatorUi";
import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import {
  OPERATOR_BOOKINGS,
  OPERATOR_SCHEDULES,
  OPERATOR_SUMMARY,
  OPERATOR_TRAINS,
} from "@/lib/operator-data";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Operator Overview | World Railway",
  description: "Sample operator overview for fleet, schedules, bookings, and passenger operations.",
};

const formatNumber = (value: number) => new Intl.NumberFormat("en-US").format(value);

// Builds the six top-level overview metrics from the sample operator summary.
const buildMetrics = () => {
  const s = OPERATOR_SUMMARY;
  return [
    {
      label: "Total bookings",
      value: formatNumber(s.totalBookings),
      note: s.totalDelta,
      noteTone: "text-emerald",
      icon: Ticket,
      iconClass: "bg-dark-surface-container-high text-dark-primary",
      valueClass: "text-dark-on-surface",
    },
    {
      label: "Today's bookings",
      value: formatNumber(s.todayBookings),
      note: "Sample shift counter",
      noteTone: "text-dark-on-surface-variant",
      icon: TrendingUp,
      iconClass: "bg-dark-primary-container/60 text-dark-primary",
      valueClass: "text-dark-primary",
    },
    {
      label: "Upcoming trains",
      value: formatNumber(s.upcomingTrains),
      note: "Assigned fleet",
      noteTone: "text-dark-on-surface-variant",
      icon: TrainFront,
      iconClass: "bg-dark-surface-container-high text-dark-on-surface",
      valueClass: "text-dark-on-surface",
    },
    {
      label: "Active schedules",
      value: formatNumber(s.activeSchedules),
      note: `${s.onTimeRate} on-time`,
      noteTone: "text-emerald",
      icon: CalendarClock,
      iconClass: "bg-emerald-container/60 text-emerald",
      valueClass: "text-emerald",
    },
    {
      label: "Available seats",
      value: formatNumber(s.availableSeats),
      note: "Across 4 corridors",
      noteTone: "text-dark-on-surface-variant",
      icon: UsersRound,
      iconClass: "bg-dark-primary-container/60 text-dark-primary",
      valueClass: "text-dark-primary",
    },
    {
      label: "Pending tasks",
      value: String(s.pendingTasks),
      note: "2 high priority",
      noteTone: "text-amber",
      icon: ClipboardCheck,
      iconClass: "bg-amber-container/60 text-amber",
      valueClass: "text-amber",
    },
  ];
};

export default function OperatorOverviewPage() {
  const metrics = buildMetrics();
  const focusTrain = OPERATOR_TRAINS[0];
  const pendingBooking = OPERATOR_BOOKINGS.find((booking) => booking.status === "pending_review");
  const pendingSchedule = OPERATOR_SCHEDULES.find((schedule) => schedule.status === "pending_approval");
  const paidBooking = OPERATOR_BOOKINGS.find(
    (booking) => booking.payment.status === "paid" && booking.status === "confirmed"
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-5">
      <PageHeader
        eyebrow="OPS TELEMETRY · ASIA/DHAKA · SAMPLE DATA"
        title="Operations overview"
        description="Fleet dispatch, coach availability, and operator task queue for the assigned sample fleet."
        actions={
          <Link
            href="/dashboard/operators/schedules"
            className="inline-flex items-center gap-2 rounded-xl bg-dark-primary px-4 py-2.5 font-label text-label-md text-dark-on-primary shadow-[0_0_18px_rgba(34,211,238,0.26)] transition-opacity hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New schedule
          </Link>
        }
      />

      <DemoBanner>
        Demo operator workspace — overview numbers, trains, schedules, bookings, and tasks are static
        sample data. No operator API is connected yet.
      </DemoBanner>

      {/* Six summary metrics from the sample operator summary. */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article
              key={metric.label}
              className={cn(
                operatorPanelTightClass,
                "flex items-center justify-between gap-3 transition-colors duration-state-change hover:border-dark-primary/40"
              )}
            >
              <div className="flex min-w-0 flex-col gap-1">
                <span className="font-mono text-mono-sm tracking-wide text-dark-on-surface-variant uppercase">
                  {metric.label}
                </span>
                <span
                  className={cn(
                    "font-headline text-headline-lg tabular-nums",
                    metric.valueClass
                  )}
                >
                  {metric.value}
                </span>
                <span className={cn("font-body text-body-sm", metric.noteTone)}>
                  {metric.note}
                </span>
              </div>
              <span
                className={cn(
                  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-dark-outline-variant",
                  metric.iconClass
                )}
                aria-hidden="true"
              >
                <Icon className="h-5 w-5" />
              </span>
            </article>
          );
        })}
      </div>

      {/* Coach-wise availability for the primary assigned train. */}
      <section className="rounded-2xl border border-dark-outline-variant/80 bg-dark-surface/80 p-5 shadow-[var(--surface-card-shadow)] backdrop-blur-md sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dark-outline-variant/80 pb-3">
          <div className="min-w-0">
            <h2 className="font-title text-title-md text-dark-on-surface">
              Coach &amp; route-segment availability
            </h2>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              {focusTrain.name} ({focusTrain.number}) · Segment [1, 4) {focusTrain.fromCity} →{" "}
              {focusTrain.toCity}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <OperatorBadge tone="emerald">BOOKABLE</OperatorBadge>
            <Link
              href="/dashboard/operators/trains"
              className="rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-label text-label-md text-dark-primary transition-colors hover:border-dark-primary"
            >
              Manage fleet
            </Link>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {focusTrain.coaches.map((coach) => {
            const bookedPercent = Math.round((coach.booked / coach.seats) * 100);
            const free = coach.seats - coach.booked;
            const occupied = bookedPercent >= 90 ? "amber" : bookedPercent >= 70 ? "cyan" : "emerald";
            const barColor =
              occupied === "amber"
                ? "bg-amber"
                : occupied === "cyan"
                  ? "bg-dark-primary"
                  : "bg-emerald";
            const textColor =
              occupied === "amber"
                ? "text-amber"
                : occupied === "cyan"
                  ? "text-dark-primary"
                  : "text-emerald";

            return (
              <div
                key={coach.code}
                className="flex flex-col gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-mono-sm text-dark-on-surface-variant">
                    Coach {coach.code} · {coach.label}
                  </span>
                  <span className={cn("shrink-0 font-mono text-mono-sm", textColor)}>
                    {bookedPercent}% booked
                  </span>
                </div>
                <span className={cn("font-mono text-mono-lg tabular-nums", textColor)}>
                  {free} / {coach.seats} free
                </span>
                <div className="h-1.5 overflow-hidden rounded-full bg-dark-surface">
                  <div
                    className={cn("h-full rounded-full", barColor)}
                    style={{ width: `${bookedPercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Pending review items pulled from sample bookings and schedules. */}
        <section className={cn(operatorPanelTightClass, "flex flex-col gap-3")}>
          <div className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-2">
            <h3 className="font-title text-title-md text-dark-on-surface">Pending tasks</h3>
            <Link
              href="/dashboard/operators/bookings"
              className="font-label text-label-md text-dark-primary hover:underline"
            >
              Review queue
            </Link>
          </div>

          <div className="flex flex-col">
            {pendingBooking ? (
              <Link
                href="/dashboard/operators/bookings"
                className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 py-2.5 transition-colors hover:text-dark-primary"
              >
                <div className="min-w-0">
                  <p className="truncate font-body text-body-md text-dark-on-surface">
                    Cancellation request · {pendingBooking.ref}
                  </p>
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                    {pendingBooking.passengerCount} seats · Segment {pendingBooking.segment}
                  </p>
                </div>
                <OperatorBadge tone="amber">REVIEW</OperatorBadge>
              </Link>
            ) : null}

            {pendingSchedule ? (
              <Link
                href="/dashboard/operators/schedules"
                className="flex items-center justify-between gap-2 py-2.5 transition-colors hover:text-dark-primary"
              >
                <div className="min-w-0">
                  <p className="truncate font-body text-body-md text-dark-on-surface">
                    Schedule departure offset · Train {pendingSchedule.trainNumber}
                  </p>
                  <p className="font-mono text-mono-sm text-dark-on-surface-variant">
                    +{pendingSchedule.delayMinutes}m operational notice
                  </p>
                </div>
                <OperatorBadge tone="cyan">APPROVE</OperatorBadge>
              </Link>
            ) : null}
          </div>
        </section>

        {/* Sample payment verification panel gated by permission. */}
        <section className={cn(operatorPanelTightClass, "flex flex-col gap-3")}>
          <div className="flex items-center justify-between gap-2 border-b border-dark-outline-variant/60 pb-2">
            <h3 className="font-title text-title-md text-dark-on-surface">
              Authorized payment verification
            </h3>
            <OperatorBadge tone="slate">PERMISSIONED</OperatorBadge>
          </div>
          <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
            Visible only where payment-verification permission is explicitly granted. Audited
            manual confirmation only.
          </p>
          {paidBooking ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dark-outline-variant/60 pt-2">
              <span className="font-mono text-mono-sm text-dark-on-surface">
                {paidBooking.payment.transactionId} · {paidBooking.ref}
              </span>
              <OperatorBadge tone="emerald">
                PAID · ৳ {formatNumber(paidBooking.fare)}
              </OperatorBadge>
            </div>
          ) : null}
          <Link
            href="/dashboard/operators/bookings"
            className="mt-auto inline-flex items-center gap-1.5 font-label text-label-md text-dark-primary hover:underline"
          >
            Open booking queue
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
