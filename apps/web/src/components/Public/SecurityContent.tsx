import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Receipt,
  Server,
  ShieldCheck,
} from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import TrustShell from "@/components/Public/TrustShell";

const SUMMARY_STATS = [
  { label: "Access policy", value: "Default deny", note: "Passenger · Operator · Admin roles" },
  { label: "Seat locking", value: "Atomic hold design", note: "Segment-safe TTL planned" },
  { label: "Payment verify", value: "Server-side", note: "No live gateway connected yet" },
];

const CONTROLS = [
  {
    title: "Role & ownership enforcement",
    status: "PARTIAL · ADMIN APIS ENFORCED",
    tone: "amber",
    icon: ShieldCheck,
    description:
      "Admin master-data endpoints require an authenticated session with the admin role. Other modules must apply the same default-deny role and ownership checks as they are built.",
  },
  {
    title: "Concurrency-safe seat holds",
    status: "DESIGNED · BOOKING PENDING",
    tone: "amber",
    icon: Lock,
    description:
      "The booking model reserves selected seats for a short checkout window. Atomic segment-aware locking still needs to be implemented and tested before live bookings.",
  },
  {
    title: "Server-side payment verification",
    status: "NOT CONNECTED",
    tone: "error",
    icon: Receipt,
    description:
      "Tickets should only be issued after a trusted gateway signature check and server-computed fare reconciliation. No payment gateway is connected in this demo.",
  },
  {
    title: "Transport & input hygiene",
    status: "IMPLEMENTED",
    tone: "emerald",
    icon: Server,
    description:
      "The web app sets security headers, admin APIs use strict validation with bounded pagination, and Better Auth manages sessions and auth collections.",
  },
];

const TONE_BADGE: Record<string, string> = {
  amber: "border-amber/35 bg-amber-container/70 text-on-amber-container",
  error: "border-dark-error/40 bg-dark-error-container/80 text-dark-on-error-container",
  emerald: "border-emerald/30 bg-emerald-container/60 text-on-emerald-container",
};

const TONE_ICON: Record<string, string> = {
  amber: "bg-amber/15 text-amber",
  error: "bg-dark-error-container/60 text-dark-error",
  emerald: "bg-emerald/15 text-emerald",
};

// Shared content rendered by both /securtiy and the /security alias.
export default function SecurityContent() {
  return (
    <TrustShell active="security" badge="SECURITY">
      <PageHeader
        eyebrow="MVP PLATFORM CONTROLS · NOT AUDITED"
        title="Security & trust"
        description="An overview of the access-control, seat-locking, and payment-verification design for this demo platform."
      />

      <DemoBanner>
        Demo overview — this page lists repository controls and intended design. It is not a
        third-party audit, certification, or guarantee of production security.
      </DemoBanner>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SUMMARY_STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md"
          >
            <p className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">{stat.label}</p>
            <p className="mt-1 font-title text-title-lg text-dark-primary">{stat.value}</p>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">{stat.note}</p>
          </div>
        ))}
      </div>

      <section aria-labelledby="security-controls-heading" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="security-controls-heading" className="font-title text-title-lg text-dark-on-surface">
            Core security controls
          </h2>
          <span className="inline-flex items-center gap-1.5 font-mono text-mono-sm text-amber">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            STATUS LABELS SHOW ACTUAL COVERAGE
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CONTROLS.map((control) => {
            const Icon = control.icon;
            return (
              <article
                key={control.title}
                className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${TONE_ICON[control.tone]}`}>
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-mono-sm ${TONE_BADGE[control.tone]}`}
                  >
                    {control.status}
                  </span>
                </div>
                <h3 className="mt-3 font-title text-title-md text-dark-on-surface">{control.title}</h3>
                <p className="mt-1.5 font-body text-body-sm text-dark-on-surface-variant text-pretty">
                  {control.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      <section
        aria-labelledby="implemented-heading"
        className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md"
      >
        <h2 id="implemented-heading" className="font-title text-title-lg text-dark-on-surface">
          What is implemented in this repository
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {[
            "Better Auth manages sessions, accounts, and verification records.",
            "Admin master-data APIs require an authenticated admin session and record audit log entries.",
            "API inputs are validated with strict schemas, ObjectId checks, and pagination limits.",
            "Security headers and environment validation are configured in the web and API apps.",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 font-body text-body-sm text-dark-on-surface-variant">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 font-body text-body-sm text-dark-on-surface-variant">
          Related policies:{" "}
          <Link href="/privacy" className="font-label text-dark-primary hover:opacity-80">
            Privacy Center
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="font-label text-dark-primary hover:opacity-80">
            Terms of Service
          </Link>{" "}
          ·{" "}
          <Link href="/support" className="font-label text-dark-primary hover:opacity-80">
            Help &amp; Support
          </Link>
        </p>
      </section>
    </TrustShell>
  );
}
