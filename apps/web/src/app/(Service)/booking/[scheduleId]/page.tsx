import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ShieldAlert, TriangleAlert } from "lucide-react";

import BookingCheckout from "@/components/Public/BookingCheckout";
import PageHeader from "@/components/Public/PageHeader";
import { getScheduleAvailability } from "@/lib/railway-api";
import { getDashboardPath, getRole, getServerUser } from "@/lib/server-auth";

export const metadata: Metadata = {
  title: "Complete Booking | World Railway",
  description:
    "Review your journey, enter passenger details, and confirm a pilot booking with no payment collected.",
};

type RouteParams = Promise<{ scheduleId: string }>;
type QueryParams = Promise<Record<string, string | string[] | undefined>>;

const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

// Shared shell for blocking states (role restriction, invalid query, API errors).
function BookingStateCard({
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
      <ShieldAlert className="h-6 w-6 text-dark-primary" aria-hidden="true" />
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

// Auth-gated checkout page; availability and fares come from the public schedule API.
export default async function BookingPage({
  params,
  searchParams,
}: {
  params: RouteParams;
  searchParams: QueryParams;
}) {
  const [{ scheduleId }, queryParams] = await Promise.all([params, searchParams]);

  const fromStationId = firstParam(queryParams.fromStationId) ?? "";
  const toStationId = firstParam(queryParams.toStationId) ?? "";
  const dateParam = firstParam(queryParams.date) ?? "";
  const passengersRaw = firstParam(queryParams.passengers) ?? "1";
  const coachParam = (firstParam(queryParams.coachType) ?? "").trim().toUpperCase();
  const passengers = /^[1-8]$/.test(passengersRaw) ? Number(passengersRaw) : 1;

  const callbackSearch = new URLSearchParams();
  if (fromStationId) callbackSearch.set("fromStationId", fromStationId);
  if (toStationId) callbackSearch.set("toStationId", toStationId);
  if (DATE_PATTERN.test(dateParam)) callbackSearch.set("date", dateParam);
  callbackSearch.set("passengers", String(passengers));
  if (coachParam) callbackSearch.set("coachType", coachParam);

  const callbackUrl = `/booking/${encodeURIComponent(scheduleId)}${
    callbackSearch.size > 0 ? `?${callbackSearch.toString()}` : ""
  }`;

  const user = await getServerUser();
  if (!user) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  const backSearch = new URLSearchParams();
  if (fromStationId) backSearch.set("fromStationId", fromStationId);
  if (toStationId) backSearch.set("toStationId", toStationId);
  if (DATE_PATTERN.test(dateParam)) backSearch.set("date", dateParam);
  backSearch.set("passengers", String(passengers));
  if (coachParam) backSearch.set("coachType", coachParam);
  const backHref = `/search?${backSearch.toString()}`;

  const pageHeader = (
    <PageHeader
      eyebrow="PASSENGER CHECKOUT · PILOT BOOKING"
      title="Complete your booking"
      description="Review your journey, add passenger details, and confirm. The server calculates fare, seat availability, and ticket status."
    />
  );

  if (getRole(user.role) !== "passengers") {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {pageHeader}
        <BookingStateCard
          title="Passenger account required"
          message="Bookings can only be created from a passenger account. Sign in with your passenger account or return to your own dashboard."
          backHref="/"
          backLabel="Back to home"
          dashboardHref={getDashboardPath(user.role)}
        />
      </div>
    );
  }

  if (
    !OBJECT_ID_PATTERN.test(scheduleId) ||
    !OBJECT_ID_PATTERN.test(fromStationId) ||
    !OBJECT_ID_PATTERN.test(toStationId) ||
    fromStationId === toStationId
  ) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {pageHeader}
        <BookingStateCard
          title="Invalid journey selection"
          message="This booking link is missing a valid schedule, origin, or destination station. Search again and choose a train class to book."
          backHref="/"
          backLabel="Search trains"
        />
      </div>
    );
  }

  const result = await getScheduleAvailability(scheduleId, {
    fromStationId,
    toStationId,
    passengers,
  });

  if (!result.ok || !result.data) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {pageHeader}
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-dark-error/40 bg-dark-error-container/45 p-5 font-body text-body-md text-dark-on-error-container"
        >
          <p className="flex items-start gap-2.5">
            <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {result.error || "This schedule could not be loaded for booking."}
          </p>
          <Link
            href={backHref}
            className="inline-flex w-fit items-center gap-1.5 rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors hover:border-dark-primary/60 hover:text-dark-primary"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to search results
          </Link>
        </div>
      </div>
    );
  }

  const availability = result.data;

  if (!availability.bookable) {
    return (
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
        {pageHeader}
        <BookingStateCard
          title="This schedule is not open for booking"
          message="The departure may have passed or the schedule is no longer active. Search again for an upcoming direct train."
          backHref={backHref}
          backLabel="Back to search results"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 sm:px-6 sm:py-10">
      {pageHeader}
      <BookingCheckout
        availability={availability}
        initialCoachType={coachParam || null}
        account={{ name: user.name || "Passenger", email: user.email }}
      />
    </div>
  );
}
