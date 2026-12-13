"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, ChevronDown, LayoutDashboard, LogOut, Mail, TrainFront } from "lucide-react"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { authClient } from "@/lib/auth-client"
import { showToast } from "@/lib/utils/toast"
import ThemeToggle from "@/components/Sheare/ThemeToggle"

// What: role → chip label + dashboard root. Why: Figma topbar-e role badge
// + profile menu "Dashboard" link. How: DB role (passengers/operators/admin)
// same value-e route match kore — security/consistency.
const ROLE_MAP: Record<string, { label: string; href: string }> = {
    passengers: { label: "Passenger", href: "/dashboard/passengers" },
    operators: { label: "Operator", href: "/dashboard/operators" },
    admin: { label: "Admin", href: "/dashboard/admin" },
}

export function DashboardTopbar() {
    const router = useRouter()
    const { data: session } = authClient.useSession()
    const user = session?.user

    const [menuOpen, setMenuOpen] = useState(false)
    const [isSigningOut, setIsSigningOut] = useState(false)

    const roleKey = String(user?.role || "").toLowerCase()
    const role = ROLE_MAP[roleKey]
    const name = user?.name?.trim() || "User"
    const initial = name.charAt(0).toUpperCase()

    // What: session sign-out + home redirect (topbar profile menu).
    async function handleSignOut() {
        if (isSigningOut) return
        setIsSigningOut(true)
        try {
            const { error } = await authClient.signOut()
            if (error) {
                showToast.error("Could not log out. Please try again.")
                return
            }
            setMenuOpen(false)
            showToast.success("Logged out successfully.")
            router.push("/")
            router.refresh()
        } catch {
            showToast.error("Something went wrong while logging out.")
        } finally {
            setIsSigningOut(false)
        }
    }

    return (
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#14181d]/75">
            {/* Figma signature gradient strip */}
            <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-500/20 dark:from-cyan-400 dark:via-emerald-400 dark:to-cyan-400/20" />

            <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6">
                {/* LEFT: trigger + logo + brand + role chip */}
                <div className="flex min-w-0 items-center gap-3">
                    <SidebarTrigger className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:border-cyan-500/60 hover:text-cyan-600 sm:size-10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-cyan-400/60 dark:hover:text-cyan-400" />

                    <Link href="/" className="flex min-w-0 items-center gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-cyan-500/50 bg-gradient-to-br from-cyan-500/25 to-emerald-500/15 text-cyan-600 shadow-[0_0_20px_rgba(34,211,238,0.28)] dark:text-cyan-400">
                            <TrainFront className="size-5" aria-hidden="true" />
                        </span>
                        <span className="hidden truncate font-title text-title-md font-bold tracking-tight text-slate-900 sm:block dark:text-slate-100">
                            World Railway
                        </span>
                        {role && (
                            <span className="hidden inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-700 lg:inline-flex dark:border-cyan-400/30 dark:bg-cyan-400/10 dark:text-cyan-300">
                                <span className="size-1.5 rounded-full bg-emerald-500" />
                                {role.label}
                            </span>
                        )}
                    </Link>
                </div>

                {/* RIGHT: Figma icon actions + theme + profile dropdown */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        aria-label="Notifications"
                        className="group relative hidden size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:border-cyan-500/60 hover:text-cyan-600 hover:shadow-[0_0_14px_rgba(34,211,238,0.18)] min-[380px]:grid dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-cyan-400/60 dark:hover:text-cyan-400"
                    >
                        <Bell className="size-4 transition-transform duration-200 group-hover:scale-110" />
                        <span className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#14181d]" />
                    </button>

                    <button
                        type="button"
                        aria-label="Messages"
                        className="group relative hidden size-10 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-all duration-200 hover:border-cyan-500/60 hover:text-cyan-600 hover:shadow-[0_0_14px_rgba(34,211,238,0.18)] min-[440px]:grid dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-400 dark:hover:border-cyan-400/60 dark:hover:text-cyan-400"
                    >
                        <Mail className="size-4 transition-transform duration-200 group-hover:scale-110" />
                        <span className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-[#14181d]" />
                    </button>

                    <span className="hidden h-6 w-px bg-slate-200 sm:block dark:bg-white/10" />

                    <ThemeToggle />

                    {/* Profile dropdown */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((v) => !v)}
                            aria-expanded={menuOpen}
                            aria-haspopup="menu"
                            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pr-2 pl-1.5 transition-all duration-200 hover:border-cyan-500/50 sm:gap-2.5 dark:border-white/[0.08] dark:bg-white/[0.04]"
                        >
                            <span className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-lg bg-gradient-to-br from-cyan-500 to-emerald-500 text-sm font-extrabold text-white sm:size-9">
                                {user?.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={user.image} alt={name} className="size-full object-cover object-top" />
                                ) : (
                                    initial
                                )}
                            </span>
                            <span className="hidden max-w-28 truncate text-left text-sm font-bold text-slate-900 md:block dark:text-slate-100">
                                {name}
                            </span>
                            <ChevronDown
                                className={`size-3.5 text-slate-400 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
                            />
                        </button>

                        {menuOpen && (
                            <>
                                {/* Backdrop — outside click hole menu bondho */}
                                <button
                                    type="button"
                                    aria-hidden="true"
                                    tabIndex={-1}
                                    onClick={() => setMenuOpen(false)}
                                    className="fixed inset-0 z-40 cursor-default"
                                />
                                <div
                                    role="menu"
                                    className="absolute right-0 top-full z-50 mt-2 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-white/[0.1] dark:bg-[#14181d]"
                                >
                                    <div className="border-b border-slate-100 px-3 py-2 dark:border-white/[0.07]">
                                        <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">{name}</p>
                                        <p className="truncate text-[11px] font-medium text-cyan-600 dark:text-cyan-400">
                                            {user?.email}
                                        </p>
                                    </div>

                                    <Link
                                        href={role?.href || "/"}
                                        onClick={() => setMenuOpen(false)}
                                        role="menuitem"
                                        className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                                    >
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={handleSignOut}
                                        disabled={isSigningOut}
                                        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:text-rose-300 dark:hover:bg-rose-400/[0.08]"
                                    >
                                        <LogOut className="size-4" />
                                        {isSigningOut ? "Signing out..." : "Sign out"}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}
