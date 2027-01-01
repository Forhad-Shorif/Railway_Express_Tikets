"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowDown01Icon,
  DashboardSquare01Icon,
  Logout01Icon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";

import { authClient } from "@/lib/auth-client";
import { SignOutButton } from "@/components/Authentication/Sign-Out";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const getInitials = (name: string) => {
  const parts = name.trim().split(" ").filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "U"
  );
};

type UserRole = "passengers" | "operators" | "admin";

const getRole = (role?: string): UserRole | null => {
  const value = String(role || "").toLowerCase();
  if (value === "passengers" || value === "passenger") return "passengers";
  if (value === "operators" || value === "operator") return "operators";
  if (value === "admin") return "admin";
  return null;
};

const ROLE_LABEL: Record<UserRole, string> = {
  passengers: "Passenger",
  operators: "Operator",
  admin: "Admin",
};

const getDashboardHref = (role?: string) => {
  const normalized = getRole(role);
  return normalized ? `/dashboard/${normalized}` : "/";
};

// Guest auth actions: desktop text link + primary pill, compact mobile dropdown.
const GuestAuthNav = () => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the mobile auth dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative flex items-center gap-2">
      <div className="hidden items-center gap-2 sm:flex">
        <Link
          href="/sign-in"
          className="px-3 py-2 font-label text-label-lg text-dark-on-surface-variant transition-colors duration-state-change hover:text-dark-primary"
        >
          Sign In
        </Link>
        <Link
          href="/sign-up"
          className="inline-flex items-center justify-center rounded-full bg-dark-primary px-4 py-2 font-label text-label-lg text-dark-on-primary shadow-[0_0_16px_rgba(34,211,238,0.28)] transition-opacity duration-state-change hover:opacity-90"
        >
          Sign Up
        </Link>
      </div>

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-1 rounded-full bg-dark-primary px-3.5 py-1.5 font-label text-label-md text-dark-on-primary transition-opacity hover:opacity-90 sm:hidden"
      >
        <span>Sign</span>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          strokeWidth={2}
          className={`transition-transform duration-150 ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute top-full right-0 z-50 mt-2 w-40 rounded-lg border border-dark-outline-variant bg-dark-surface p-1.5 shadow-2xl sm:hidden">
          <Link
            href="/sign-in"
            onClick={() => setOpen(false)}
            className="block rounded-md px-3 py-2 font-label text-label-md text-dark-on-surface-variant transition-colors hover:bg-dark-surface-container-low hover:text-dark-primary"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            onClick={() => setOpen(false)}
            className="mt-1 block rounded-full bg-dark-primary px-3 py-2 text-center font-label text-label-md text-dark-on-primary transition-opacity hover:opacity-90"
          >
            Sign Up
          </Link>
        </div>
      )}
    </div>
  );
};

const ProfileMenu = () => {
  const { data: session, isPending } = authClient.useSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const user = session?.user as
    | { name?: string; email?: string; role?: string; image?: string | null }
    | undefined;

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="h-9 w-9 animate-pulse rounded-full bg-dark-surface-container-high sm:h-10 sm:w-36"
      />
    );
  }

  if (!user) return <GuestAuthNav />;

  const name = user.name || "User";
  const normalizedRole = getRole(user.role);
  const roleLabel = normalizedRole ? ROLE_LABEL[normalizedRole] : "Member";
  const dashboardHref = getDashboardHref(user.role);

  return (
    <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Open profile menu"
            className="flex items-center gap-2 rounded-full border border-dark-outline-variant bg-dark-surface-container-low py-1 pr-2.5 pl-1 transition-colors duration-state-change hover:border-dark-primary/60 sm:gap-2.5 sm:py-1.5 sm:pr-3 sm:pl-1.5"
          />
        }
      >
        <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-dark-primary text-dark-on-primary">
          {user.image ? (
            <img src={user.image} alt={name} className="h-full w-full object-cover object-top" />
          ) : (
            <span className="grid h-full w-full place-items-center text-xs font-extrabold">
              {getInitials(name)}
            </span>
          )}
        </span>

        <span className="hidden text-left sm:block">
          <span className="block max-w-28 truncate font-label text-label-md text-dark-on-surface">
            {name}
          </span>
          <span className="block text-[11px] font-medium text-dark-primary">{roleLabel}</span>
        </span>

        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={15}
          strokeWidth={2}
          className="text-dark-on-surface-variant"
        />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-52 max-w-[calc(100vw-1.5rem)] rounded-lg border border-dark-outline-variant bg-dark-surface p-1.5 text-dark-on-surface shadow-2xl sm:w-56"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 py-1.5">
            <span className="block truncate font-label text-label-md text-dark-on-surface">
              {name}
            </span>
            <span className="block truncate font-body text-body-sm text-dark-on-surface-variant">
              {user.email}
            </span>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="bg-dark-outline-variant" />

          <DropdownMenuItem
            render={<Link href="/profile" />}
            onClick={() => setMenuOpen(false)}
            className="rounded-md px-2.5 py-2 font-label text-label-md text-dark-on-surface focus:bg-dark-surface-container-high focus:text-dark-primary"
          >
            <HugeiconsIcon icon={UserCircleIcon} size={17} strokeWidth={1.8} />
            Profile
          </DropdownMenuItem>

          <DropdownMenuItem
            render={<Link href={dashboardHref} />}
            onClick={() => setMenuOpen(false)}
            className="rounded-md px-2.5 py-2 font-label text-label-md text-dark-on-surface focus:bg-dark-surface-container-high focus:text-dark-primary"
          >
            <HugeiconsIcon icon={DashboardSquare01Icon} size={17} strokeWidth={1.8} />
            Dashboard
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="bg-dark-outline-variant" />

        <SignOutButton
          onRequested={() => setMenuOpen(false)}
          className="rounded-md px-2.5 py-2 font-label text-label-md text-dark-error hover:bg-dark-error-container/60"
        >
          <HugeiconsIcon icon={Logout01Icon} size={17} strokeWidth={1.8} />
          Sign Out
        </SignOutButton>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ProfileMenu;
