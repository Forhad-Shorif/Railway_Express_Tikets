import React from "react";
import Link from "next/link";
import { FileText, LifeBuoy, Lock, Megaphone, RefreshCcw, ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

export type TrustKey = "support" | "notices" | "refunds" | "terms" | "privacy" | "security";

const TRUST_LINKS = [
  { key: "support", label: "Help & Support", href: "/support", icon: LifeBuoy },
  { key: "notices", label: "Service Notices", href: "/notices", icon: Megaphone },
  { key: "refunds", label: "Refunds & Claims", href: "/refunds", icon: RefreshCcw },
  { key: "terms", label: "Terms of Service", href: "/terms", icon: FileText },
  { key: "privacy", label: "Privacy Center", href: "/privacy", icon: Lock },
  { key: "security", label: "Security & Trust", href: "/securtiy", icon: ShieldCheck },
] as const;

interface TrustShellProps {
  active: TrustKey;
  badge: string;
  children: React.ReactNode;
}

// Shared two-column layout for support, notices, legal, privacy, and security pages.
export default function TrustShell({ active, badge, children }: TrustShellProps) {
  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12 lg:items-start">
      <aside aria-label="Trust and legal navigation" className="lg:sticky lg:top-20 lg:col-span-3">
        <div className="overflow-hidden rounded-2xl border border-dark-outline-variant/80 bg-gradient-to-b from-dark-surface/95 to-dark-surface-container-low/90 shadow-[0_16px_48px_rgba(0,0,0,0.25)] backdrop-blur-xl">
          <div className="hidden items-center justify-between border-b border-dark-outline-variant/60 bg-dark-surface-container-low/60 px-4 py-3 lg:flex">
            <span className="font-mono text-mono-sm tracking-wider text-dark-primary uppercase">
              Support &amp; Trust
            </span>
            <span className="font-mono text-mono-sm text-emerald">{badge}</span>
          </div>

          <nav className="flex flex-row gap-1 overflow-x-auto p-2.5 lg:flex-col">
            {TRUST_LINKS.map((item) => {
              const isActive = active === item.key;
              const Icon = item.icon;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 font-label text-label-md whitespace-nowrap transition-all duration-state-change",
                    isActive
                      ? "border-dark-primary/45 bg-gradient-to-r from-dark-primary/20 via-dark-primary/10 to-transparent text-dark-on-surface"
                      : "border-transparent text-dark-on-surface-variant hover:border-dark-outline-variant/60 hover:bg-dark-surface-container-low/80 hover:text-dark-on-surface"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-dark-surface-container-low",
                      isActive ? "text-dark-primary" : "text-dark-on-surface-variant"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col gap-6 lg:col-span-9">{children}</div>
    </div>
  );
}
