import type { Metadata } from "next";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import TrustShell from "@/components/Public/TrustShell";

export const metadata: Metadata = {
  title: "Terms of Service | World Railway",
  description: "Sample terms covering bookings, seat holds, server pricing, and refunds for this demo.",
};

const SECTIONS = [
  {
    number: "01",
    title: "Booking contract & passenger snapshots",
    body: "Authenticated passengers may book 1 to 8 seats per transaction. Each passenger receives exactly one seat allocation on the selected schedule and route segment. Passenger details are copied into booking snapshots at confirmation so later profile edits do not alter issued tickets.",
  },
  {
    number: "02",
    title: "Coach selection & seat hold window",
    body: "In single-coach mode, a coach is selectable only if it holds enough available seats for the exact route segment. Multi-coach splits require explicit selection. Selected seats are held for 10 minutes pending server-verified payment.",
  },
  {
    number: "03",
    title: "Authoritative server pricing",
    body: "Base fare, passenger fare, service fee, discounts, and final BDT total are calculated on the server. Client-submitted price previews are never treated as authoritative.",
  },
  {
    number: "04",
    title: "Cancellations & separate refund ledger",
    body: "Eligible cancellations release seat allocations for the booked segment and record refunds in a separate refund ledger to be settled back to the original payment channel. The Refunds & Claims page shows a sample estimate and payout preview.",
  },
  {
    number: "05",
    title: "Demo scope & no official affiliation",
    body: "World Railway is a learning/demo project and is not affiliated with or endorsed by Bangladesh Railway. Live booking, payment, and refund processing are not connected yet. Static schedules, statuses, fares, and notices shown on public pages are sample data.",
  },
];

export default function TermsPage() {
  return (
    <TrustShell active="terms" badge="LEGAL">
      <PageHeader
        eyebrow="SAMPLE POLICY · ASIA/DHAKA"
        title="Terms of Service"
        description="Sample terms covering railway bookings, seat holds, authoritative fares, and refunds for this demo application."
        actions={
          <span className="rounded-full border border-dark-outline-variant bg-dark-surface-container-low px-3 py-1.5 font-mono text-mono-sm text-dark-on-surface-variant">
            DEMO v1.0
          </span>
        }
      />

      <DemoBanner>
        Demo policy — not an official Bangladesh Railway document and not legal advice. These terms
        should be reviewed before any real launch.
      </DemoBanner>

      <div className="flex flex-col gap-3">
        {SECTIONS.map((section) => (
          <article
            key={section.number}
            className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md"
          >
            <div className="flex items-start gap-3">
              <span className="rounded-md bg-dark-surface-container-high px-2 py-1 font-mono text-mono-sm text-dark-primary">
                {section.number}
              </span>
              <div className="min-w-0">
                <h2 className="font-title text-title-lg text-dark-on-surface">{section.title}</h2>
                <p className="mt-1.5 font-body text-body-sm text-dark-on-surface-variant text-pretty">
                  {section.body}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>

      <p className="font-mono text-mono-sm text-dark-on-surface-variant">
        Last updated: 01 Jan 2027 · Version demo-1.0 · Asia/Dhaka
      </p>
    </TrustShell>
  );
}
