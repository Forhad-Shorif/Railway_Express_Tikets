"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CustomerService01Icon,
  DashboardSquare01Icon,
  Menu01Icon,
  Train01Icon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import ThemeToggle from "./ThemeToggle";
import ProfileMenu from "./Profile-Menu";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Search Trains", href: "/#train-search" },
  { label: "Schedules", href: "/schedules" },
  { label: "My Bookings", href: "/dashboard/passengers/bookings" },
  { label: "Support", href: "/support" },
];

const getDashboardHref = (role?: string) => {
  const value = String(role || "").toLowerCase();
  if (value === "passenger" || value === "passengers") return "/dashboard/passengers";
  if (value === "operator" || value === "operators") return "/dashboard/operators";
  if (value === "admin") return "/dashboard/admin";
  return "/";
};

const isActiveLink = (pathname: string, href: string) => {
  if (href.startsWith("/#")) return false;
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
};

const Navbar = () => {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const { data: session } = authClient.useSession();
  const dashboardHref = getDashboardHref(session?.user?.role);
  const isDashboardActive = pathname.startsWith("/dashboard");

  // Close the mobile drawer on outside click, Escape, or route change.
  useEffect(() => {
    if (!mobileOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMobileOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [mobileOpen]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 border-b border-dark-outline-variant bg-dark-surface/80 backdrop-blur-md"
      >
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 text-dark-on-surface">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-dark-primary text-dark-on-primary shadow-[0_0_12px_rgba(34,211,238,0.28)]">
              <HugeiconsIcon icon={Train01Icon} size={18} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="font-title text-title-md whitespace-nowrap">World Railway</span>
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => {
              const active = isActiveLink(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "border-b-2 py-5 font-label text-label-lg whitespace-nowrap transition-colors duration-state-change",
                    active
                      ? "border-dark-primary text-dark-primary"
                      : "border-transparent text-dark-on-surface-variant hover:text-dark-primary"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <ThemeToggle />
            </div>

            {session && (
              <Link
                href={dashboardHref}
                aria-label="Go to dashboard"
                title="Dashboard"
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 font-label text-label-md transition-colors duration-state-change sm:h-10 sm:px-3",
                  isDashboardActive
                    ? "border-dark-primary bg-dark-primary text-dark-on-primary"
                    : "border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface hover:border-dark-primary/60 hover:text-dark-primary"
                )}
              >
                <HugeiconsIcon icon={DashboardSquare01Icon} size={17} strokeWidth={1.85} />
                <span className="hidden xl:inline">Dashboard</span>
              </Link>
            )}

            <ProfileMenu />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-dark-outline-variant bg-dark-surface-container-low text-dark-on-surface transition-colors duration-state-change hover:border-dark-primary/60 hover:text-dark-primary lg:hidden"
            >
              <HugeiconsIcon icon={Menu01Icon} size={18} strokeWidth={2} />
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="mobile-drawer"
            className="border-t border-dark-outline-variant bg-dark-surface/95 px-4 py-4 backdrop-blur-md lg:hidden"
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {session && (
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2 py-2.5 font-label text-label-lg transition-colors",
                    isDashboardActive
                      ? "bg-dark-primary/15 text-dark-primary"
                      : "text-dark-on-surface-variant hover:text-dark-primary"
                  )}
                >
                  <HugeiconsIcon icon={DashboardSquare01Icon} size={17} strokeWidth={1.85} />
                  Dashboard
                </Link>
              )}

              {navLinks.map((link) => {
                const active = isActiveLink(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-lg px-2 py-2.5 font-label text-label-lg transition-colors",
                      active
                        ? "text-dark-primary"
                        : "text-dark-on-surface-variant hover:text-dark-primary"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 flex items-center justify-between border-t border-dark-outline-variant pt-3 sm:hidden">
              <span className="font-mono text-mono-sm text-dark-on-surface-variant uppercase">
                Appearance
              </span>
              <ThemeToggle />
            </div>
          </div>
        )}
      </header>

      <Link
        href="/support"
        aria-label="Contact support"
        className="fixed right-4 bottom-4 z-40 inline-flex items-center gap-2 rounded-full border border-dark-primary/40 bg-dark-surface/90 px-4 py-2.5 font-label text-label-md text-dark-primary shadow-[0_14px_34px_-14px_rgba(0,0,0,0.7)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-dark-primary active:scale-95 sm:right-6 sm:bottom-6"
      >
        <HugeiconsIcon icon={CustomerService01Icon} size={18} strokeWidth={1.9} />
        <span>Support</span>
      </Link>
    </>
  );
};

export default Navbar;
