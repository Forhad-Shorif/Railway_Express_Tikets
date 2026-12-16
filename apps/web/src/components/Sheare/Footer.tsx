"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, TrainFront } from "lucide-react";

// Figma-Design/global_footer er content, group kore rakha — markup repeat hobe na.
const FOOTER_GROUPS = [
  {
    title: "Services",
    links: [
      { label: "Search Trains", href: "/#train-search" },
      { label: "Train Schedules", href: "/schedules" },
      { label: "Live Train Status", href: "/train-status" },
      { label: "My Bookings", href: "/dashboard/passengers/bookings" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help & Support", href: "/support" },
      { label: "Service Notices", href: "/notices" },
      { label: "Refunds & Claims", href: "/refunds" },
    ],
  },
  {
    title: "Trust & Legal",
    links: [
      { label: "Security & Trust", href: "/securtiy" },
      { label: "Privacy Center", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
    ],
  },
] as const;

const PAYMENT_PARTNERS = [
  "bKash",
  "Nagad",
  "Visa",
  "Mastercard",
  "SSLCommerz",
] as const;

// What: Global footer — brand, link groups, route alert form, payments bar.
// Why: Mobile e footer jeno khub lomba na hoy (kom scroll), ar tablet/desktop e
//      Figma-র horizontal layout e ফেরে।
// How: Client component (subscribe form state). Responsive map:
//      mobile  = 1 col + link groups 2 col
//      tablet  = link groups 3 col, alerts full width
//      desktop = Figma 12-col (brand 4 + 3 groups × 2 + alerts 2)
export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  // What: Route alert subscribe handle kore.
  // Why: Ekhono API nei — demo confirmation dekhai.
  // How: Empty email hole kichu kore na; valid hole success message + input clear.
  const handleSubscribe = (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="border-t border-dark-outline-variant/80 bg-dark-surface/90 backdrop-blur-xl">
      {/* Top luminous accent line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-dark-primary via-emerald to-dark-primary/20" />

      {/* pb-16 — floating Support button jate bottom bar er upor na pore */}
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 pt-6 pb-16 sm:gap-10 sm:px-6 sm:pt-12 sm:pb-24 md:gap-8">
        <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-12">
          {/* Brand + contact */}
          <div className="flex flex-col gap-3.5 md:col-span-7 lg:col-span-4">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2.5 text-dark-on-surface sm:gap-3"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-dark-primary/50 bg-gradient-to-br from-dark-primary/25 to-emerald/15 text-dark-primary shadow-[0_0_20px_rgba(34,211,238,0.28)] sm:h-10 sm:w-10">
                <TrainFront className="h-4 w-4 sm:h-5 sm:w-5" />
              </span>
              <span>
                <span className="block font-title text-title-md tracking-tight text-dark-on-surface sm:text-title-lg">
                  World Railway
                </span>
                <span className="font-mono text-[10px] text-dark-primary sm:text-mono-sm">
                  RAILPULSE TRANSIT NETWORK
                </span>
              </span>
            </Link>

            <p className="hidden max-w-md text-pretty font-body text-body-sm text-dark-on-surface-variant sm:block sm:text-body-md lg:max-w-sm">
              Real-time intercity &amp; commuter rail ticketing, single-coach
              seat selection, and live corridor telemetry across Bangladesh.
            </p>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald/40 bg-emerald-container/45 px-2.5 py-1 font-mono text-[10px] text-on-emerald-container sm:text-mono-sm">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald sm:h-2 sm:w-2"
                />
                SYSTEMS OPERATIONAL · 99.98%
              </span>
              <a
                href="tel:131"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-dark-on-surface-variant transition-colors hover:text-dark-primary sm:text-mono-sm"
              >
                <Phone className="h-3.5 w-3.5 text-dark-primary" />
                Helpline: 131
              </a>
              <a
                href="mailto:support@worldrailway.com.bd"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] break-all text-dark-on-surface-variant transition-colors hover:text-dark-primary sm:text-mono-sm"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-dark-primary" />
                support@worldrailway.com.bd
              </a>
            </div>
          </div>

          {/* Link groups — mobile 2 col, tablet 3 col, desktop Figma 6 col */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 sm:gap-y-6 md:order-3 md:col-span-12 lg:order-none lg:contents">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title} className="flex flex-col gap-2 lg:col-span-2">
                <h3 className="font-mono text-[11px] tracking-wider text-dark-on-surface uppercase sm:text-mono-sm">
                  {group.title}
                </h3>
                <ul className="flex flex-col gap-1.5 sm:gap-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="font-body text-body-sm text-dark-on-surface-variant transition-colors hover:text-dark-primary sm:text-body-md"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Route alerts */}
          <div className="flex flex-col gap-2.5 md:order-2 md:col-span-5 md:justify-center lg:order-none lg:col-span-2 lg:justify-start">
            <h3 className="font-mono text-[11px] tracking-wider text-dark-on-surface uppercase sm:text-mono-sm">
              Route Alerts
            </h3>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Get Eid special &amp; corridor delay alerts.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="flex w-full flex-row gap-2 lg:flex-col"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSubscribed(false);
                }}
                placeholder="passenger@email.com"
                aria-label="Email for route alerts"
                className="h-9 min-w-0 flex-1 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 font-body text-body-sm text-dark-on-surface outline-none placeholder:text-dark-on-surface-variant/60 focus:border-dark-primary focus:ring-1 focus:ring-dark-primary sm:h-10"
              />
              <button
                type="submit"
                className="h-9 shrink-0 rounded-xl bg-dark-primary px-3.5 font-label text-label-md text-dark-on-primary shadow-[0_0_14px_rgba(34,211,238,0.25)] transition-opacity hover:opacity-95 sm:h-10"
              >
                Subscribe
              </button>
            </form>
            {subscribed && (
              <p role="status" className="font-mono text-mono-sm text-emerald">
                Subscribed — alerts are on the way.
              </p>
            )}
          </div>
        </div>

        {/* Payments + bottom bar */}
        <div className="flex flex-col items-start justify-between gap-2.5 border-t border-dark-outline-variant/80 pt-3.5 sm:gap-3 sm:pt-6 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            <span className="mr-1 hidden font-mono text-[10px] text-dark-on-surface-variant sm:inline sm:text-mono-sm">
              PAYMENTS:
            </span>
            {PAYMENT_PARTNERS.map((partner) => (
              <span
                key={partner}
                className="rounded-lg border border-dark-outline-variant bg-dark-surface-container-low px-2 py-0.5 font-mono text-[10px] text-dark-on-surface sm:px-2.5 sm:py-1 sm:text-mono-sm"
              >
                {partner}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] text-dark-on-surface-variant sm:gap-x-3 sm:text-mono-sm">
            <span>© 2026 World Railway</span>
            <span className="sm:before:mr-2 sm:before:content-['·']">
              Asia/Dhaka (BST)
            </span>
            <span className="text-dark-primary sm:before:mr-2 sm:before:content-['·']">
              RailPulse v2.4
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
