import type { Metadata } from "next";
import { BellOff, Bookmark, EyeOff, Lock } from "lucide-react";

import DemoBanner from "@/components/Public/DemoBanner";
import PageHeader from "@/components/Public/PageHeader";
import PrivacyPreferences from "@/components/Public/PrivacyPreferences";
import TrustShell from "@/components/Public/TrustShell";

export const metadata: Metadata = {
  title: "Privacy Center | World Railway",
  description: "How passenger data, saved preferences, and booking snapshots are designed to be handled.",
};

const PRIVACY_CARDS = [
  {
    tag: "ZERO DATA SHARING",
    title: "Scoped access",
    description:
      "Operators only see booking-linked passenger fields required for boarding verification on assigned trains, never unrelated account history.",
    icon: EyeOff,
    tone: "bg-dark-primary/15 text-dark-primary",
  },
  {
    tag: "PRIVATE VAULT",
    title: "Saved travel separation",
    description:
      "Wishlists, saved searches, and travel plans stay private to your account and are never exposed to third parties.",
    icon: Bookmark,
    tone: "bg-emerald/15 text-emerald",
  },
  {
    tag: "POINT-IN-TIME",
    title: "Immutable ticket snapshots",
    description:
      "Confirmed booking records store a point-in-time snapshot so later profile edits never alter issued railway tickets.",
    icon: Lock,
    tone: "bg-dark-primary/15 text-dark-primary",
  },
  {
    tag: "USER CONTROL",
    title: "Notification preferences",
    description:
      "Journey reminder and email delivery settings are designed to be controlled from the passenger profile.",
    icon: BellOff,
    tone: "bg-amber/15 text-amber",
  },
];

const DATA_ROWS = [
  {
    category: "Account & auth",
    examples: "Name, email, session records",
    purpose: "Sign-in and account security",
    access: "Account owner + auth provider",
  },
  {
    category: "Booking records",
    examples: "Passenger details, train/seat, fare snapshot",
    purpose: "Ticket issuance and boarding checks",
    access: "Booking owner, assigned operator, admin",
  },
  {
    category: "Saved travel tools",
    examples: "Saved searches, wishlists, travel plans",
    purpose: "Planning convenience",
    access: "Account owner only",
  },
  {
    category: "Operational logs",
    examples: "Admin audit entries",
    purpose: "Accountability and troubleshooting",
    access: "Admin only",
  },
];

export default function PrivacyPage() {
  return (
    <TrustShell active="privacy" badge="PRIVATE">
      <PageHeader
        eyebrow="LEAST PRIVILEGE · DATA MINIMIZATION"
        title="Privacy Center"
        description="How passenger data, saved preferences, and operational manifests are designed to be protected in this demo platform."
      />

      <DemoBanner>
        Demo policy — this page describes the MVP data-handling design and is not legal advice.
        Review with a qualified professional before any real launch.
      </DemoBanner>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PRIVACY_CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.tone}`}>
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span className="font-mono text-mono-sm text-dark-primary">{card.tag}</span>
              </div>
              <h2 className="mt-3 font-title text-title-md text-dark-on-surface">{card.title}</h2>
              <p className="mt-1.5 font-body text-body-sm text-dark-on-surface-variant text-pretty">
                {card.description}
              </p>
            </article>
          );
        })}
      </div>

      <PrivacyPreferences />

      <section
        aria-labelledby="data-map-heading"
        className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-5 backdrop-blur-md"
      >
        <h2 id="data-map-heading" className="font-title text-title-lg text-dark-on-surface">
          Data handling overview
        </h2>
        <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
          Only fields needed for the stated purpose should be collected; retention periods need legal
          review before launch.
        </p>
        <div className="mt-4 overflow-x-auto rounded-lg border border-dark-outline-variant/80">
          <table className="w-full min-w-[640px] text-left">
            <thead className="border-b border-dark-outline-variant/80 bg-dark-surface-container-low/60">
              <tr className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                <th scope="col" className="px-4 py-2.5 font-medium">Category</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Examples</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Purpose</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-outline-variant/70 font-body text-body-sm">
              {DATA_ROWS.map((row) => (
                <tr key={row.category}>
                  <td className="px-4 py-3 font-label text-label-md text-dark-on-surface">{row.category}</td>
                  <td className="px-4 py-3 text-dark-on-surface-variant">{row.examples}</td>
                  <td className="px-4 py-3 text-dark-on-surface-variant">{row.purpose}</td>
                  <td className="px-4 py-3 text-dark-on-surface-variant">{row.access}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </TrustShell>
  );
}
