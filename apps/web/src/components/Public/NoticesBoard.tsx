"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, XCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ServiceNotice } from "@/lib/public-data";

type Category = "all" | ServiceNotice["category"];

const FILTERS: { id: Category; label: string }[] = [
  { id: "all", label: "All Alerts" },
  { id: "cancelled", label: "Cancelled" },
  { id: "offset", label: "Schedule Offset" },
  { id: "normal", label: "Normal" },
];

const TONE = {
  cancelled: {
    badge: "border-dark-error/40 bg-dark-error-container/80 text-dark-on-error-container",
    icon: XCircle,
    iconColor: "text-dark-error",
  },
  offset: {
    badge: "border-amber/35 bg-amber-container/70 text-on-amber-container",
    icon: Clock,
    iconColor: "text-amber",
  },
  normal: {
    badge: "border-emerald/35 bg-emerald-container/60 text-on-emerald-container",
    icon: CheckCircle2,
    iconColor: "text-emerald",
  },
} as const;

// Category filter for the sample service notices feed.
export default function NoticesBoard({ notices }: { notices: ServiceNotice[] }) {
  const [category, setCategory] = useState<Category>("all");

  const filtered = useMemo(
    () => notices.filter((notice) => category === "all" || notice.category === category),
    [notices, category]
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter notices">
        {FILTERS.map((item) => {
          const active = category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(item.id)}
              className={cn(
                "rounded-lg border px-3 py-1.5 font-label text-label-md transition-colors duration-state-change",
                active
                  ? "border-dark-primary/40 bg-dark-primary-container text-dark-on-primary-container"
                  : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface-variant hover:text-dark-on-surface"
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-dark-outline-variant bg-dark-surface/60 px-4 py-10 text-center">
          <p className="font-title text-title-md text-dark-on-surface">No notices in this category</p>
          <p className="mt-1 font-body text-body-sm text-dark-on-surface-variant">
            Switch to All Alerts to see the full sample feed.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((notice) => {
            const tone = TONE[notice.category];
            const Icon = tone.icon;
            return (
              <article
                key={notice.id}
                className="rounded-lg border border-dark-outline-variant bg-dark-surface/80 p-4 backdrop-blur-md sm:p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-mono-sm",
                      tone.badge
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {notice.badge}
                  </span>
                  <span className="font-mono text-mono-sm text-dark-primary">{notice.trainRef}</span>
                  <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                    · {notice.date}
                  </span>
                </div>

                <h2 className="mt-3 font-title text-title-lg text-dark-on-surface">{notice.title}</h2>
                <p className="mt-1.5 max-w-3xl font-body text-body-sm text-dark-on-surface-variant text-pretty">
                  {notice.body}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3">
                  {notice.actions.map((action) => (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-dark-primary transition-opacity hover:opacity-80"
                    >
                      {action.label}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
