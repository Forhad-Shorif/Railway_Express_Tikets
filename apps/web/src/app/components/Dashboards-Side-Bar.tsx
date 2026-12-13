"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import type { LucideIcon } from "lucide-react"
import {
    BarChart3,
    Bookmark,
    Building2,
    CalendarClock,
    FileText,
    LayoutDashboard,
    LifeBuoy,
    LogOut,
    Settings,
    Ticket,
    TrainFront,
    UsersRound,
    Wallet,
} from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"

import { authClient } from "@/lib/auth-client"
import { showToast } from "@/lib/utils/toast"
import { cn } from "@/lib/utils"

type UserRole = "passengers" | "operators" | "admin"

// What: unknown role hole null — kono bhul fallback nei (security).
const getRole = (role?: string): UserRole | null => {
    const value = String(role || "").toLowerCase()
    if (value === "passengers") return "passengers"
    if (value === "operators") return "operators"
    if (value === "admin") return "admin"
    return null
}

type NavItem = { label: string; href: string; icon: LucideIcon }
type NavSection = { label: string; items: NavItem[] }

// What: role-wise Figma sidebar menu (section + link). Why: Figma design-e
// admin/operator/passenger sob ek structure — section label + nav btn.
// How: link gulo live dashboard routes-e i jay (page create hole automatically).
const SECTIONS_BY_ROLE: Record<UserRole, NavSection[]> = {
    passengers: [
        {
            label: "Journeys",
            items: [
                { label: "Overview", href: "/dashboard/passengers", icon: LayoutDashboard },
                { label: "Bookings", href: "/dashboard/passengers/bookings", icon: Ticket },
                { label: "Invoices", href: "/dashboard/passengers/invoices", icon: FileText },
            ],
        },
        {
            label: "Workspace",
            items: [
                { label: "Saved routes", href: "/dashboard/passengers/saved", icon: Bookmark },
                { label: "Support", href: "/dashboard/passengers/support", icon: LifeBuoy },
            ],
        },
    ],
    operators: [
        {
            label: "Fleet & Dispatch",
            items: [
                { label: "Overview", href: "/dashboard/operators", icon: LayoutDashboard },
                { label: "Trains", href: "/dashboard/operators/trains", icon: TrainFront },
                { label: "Schedules", href: "/dashboard/operators/schedules", icon: CalendarClock },
            ],
        },
        {
            label: "Passenger Ops",
            items: [
                { label: "Bookings", href: "/dashboard/operators/bookings", icon: Ticket },
                { label: "Passengers", href: "/dashboard/operators/passengers", icon: UsersRound },
                { label: "Support", href: "/dashboard/operators/support", icon: LifeBuoy },
            ],
        },
    ],
    admin: [
        {
            label: "Core",
            items: [
                { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
                { label: "Users", href: "/dashboard/admin/users", icon: UsersRound },
                { label: "Operators", href: "/dashboard/admin/operators", icon: Building2 },
            ],
        },
        {
            label: "Operations",
            items: [
                { label: "Trains", href: "/dashboard/admin/trains", icon: TrainFront },
                { label: "Bookings", href: "/dashboard/admin/bookings", icon: Ticket },
            ],
        },
        {
            label: "Finance & System",
            items: [
                { label: "Finance", href: "/dashboard/admin/finance", icon: Wallet },
                { label: "Reports", href: "/dashboard/admin/reports", icon: BarChart3 },
                { label: "Settings", href: "/dashboard/admin/settings", icon: Settings },
            ],
        },
    ],
}

export function DashboardSidebar() {
    const pathname = usePathname()
    const router = useRouter()
    const { isMobile, setOpenMobile } = useSidebar()

    const { data: session } = authClient.useSession()
    const [isSigningOut, setIsSigningOut] = useState(false)

    const role = getRole(session?.user?.role)
    const sections = role ? SECTIONS_BY_ROLE[role] : []
    const dashboardRoot = role ? `/dashboard/${role}` : "/dashboard"

    // Hint: route change hole mobile sidebar auto-close.
    useEffect(() => {
        if (isMobile) setOpenMobile(false)
    }, [pathname, isMobile, setOpenMobile])

    const closeOnMobile = () => {
        if (isMobile) setOpenMobile(false)
    }

    // What: session sign-out + home redirect. Why: footer "Sign out" button.
    // How: Better Auth signOut → toast → redirect; error generic toast.
    async function handleSignOut() {
        if (isSigningOut) return
        setIsSigningOut(true)
        try {
            const { error } = await authClient.signOut()
            if (error) {
                showToast.error("Could not log out. Please try again.")
                return
            }
            closeOnMobile()
            showToast.success("Logged out successfully.")
            router.push("/")
            router.refresh()
        } catch {
            showToast.error("Something went wrong while logging out.")
        } finally {
            setIsSigningOut(false)
        }
    }

    // What: Figma nav btn — active = cyan gradient + inset bar + glow.
    const renderNavItem = (item: NavItem) => {
        const Icon = item.icon
        const isActive =
            pathname === item.href ||
            (item.href !== dashboardRoot && pathname.startsWith(`${item.href}/`))

        return (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    tooltip={item.label}
                    render={<Link href={item.href} onClick={closeOnMobile} />}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                        "h-10 rounded-xl border px-3 transition-all duration-200 md:h-11",
                        "gap-2.5 font-label text-[13px] font-medium whitespace-nowrap",
                        "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
                        // Inactive — hover glass (Figma side-nav-btn)
                        "border-transparent text-slate-600 hover:border-slate-200 hover:bg-slate-100 hover:text-slate-900",
                        "dark:text-slate-400 dark:hover:border-white/10 dark:hover:bg-white/[0.06] dark:hover:text-slate-100",
                        // Active — Figma gradient + inset cyan bar + glow
                        isActive && [
                            "border-cyan-500/40 bg-gradient-to-r from-cyan-500/15 via-cyan-500/8 to-transparent text-slate-900 shadow-[inset_3px_0_0_0_#0891b2]",
                            "dark:border-cyan-400/45 dark:from-cyan-400/20 dark:via-cyan-400/10 dark:text-slate-100 dark:shadow-[inset_3px_0_0_0_#22d3ee,0_0_20px_rgba(34,211,238,0.12)]",
                        ],
                    )}
                >
                    <Icon className="size-4 shrink-0" />
                    <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden">
                        {item.label}
                    </span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )
    }

    return (
        <Sidebar
            collapsible="icon"
            className={cn(
                "border-r border-slate-200 bg-white",
                "[&_[data-slot=sidebar-inner]]:bg-white",
                "dark:border-white/[0.08] dark:bg-[#14181d]",
                "[&_[data-slot=sidebar-inner]]:dark:bg-[#14181d]",
            )}
        >
            {/* ───────── Figma header: TRAVEL PORTAL | WORLD RAILWAY (mono strip) ───────── */}
            <SidebarHeader className="border-b border-slate-200/80 px-3 py-3 group-data-[collapsible=icon]:px-2 dark:border-white/[0.07]">
                <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 dark:bg-white/[0.03]">
                    <span className="font-mono text-[10px] font-semibold tracking-wider text-cyan-600 dark:text-cyan-400">
                        TRAVEL PORTAL
                    </span>
                    <span className="font-mono text-[10px] tracking-wider text-slate-400 group-data-[collapsible=icon]:hidden dark:text-slate-500">
                        WORLD RAILWAY
                    </span>
                </div>
            </SidebarHeader>

            {/* ───────── Nav: role-wise Figma sections ───────── */}
            <SidebarContent className="px-3 pt-1 group-data-[collapsible=icon]:px-2">
                {sections.map((section) => (
                    <div key={section.label}>
                        <p className="px-2.5 pt-3 pb-1 font-mono text-[10px] tracking-wider text-slate-400 uppercase group-data-[collapsible=icon]:hidden dark:text-slate-500">
                            {section.label}
                        </p>
                        <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
                            {section.items.map(renderNavItem)}
                        </SidebarMenu>
                    </div>
                ))}
            </SidebarContent>

            {/* ───────── Footer: Sign out (Figma) ───────── */}
            <SidebarFooter className="mt-auto border-t border-slate-200/80 px-3 pb-3 pt-2.5 group-data-[collapsible=icon]:px-2 dark:border-white/[0.07]">
                <SidebarMenu className="group-data-[collapsible=icon]:items-center">
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            type="button"
                            tooltip="Sign out"
                            disabled={isSigningOut}
                            onClick={handleSignOut}
                            className={cn(
                                "h-10 rounded-xl border border-transparent px-3 md:h-11",
                                "gap-2.5 font-label text-[13px] font-medium",
                                "group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0",
                                "text-slate-500 transition-all duration-200",
                                "hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600",
                                "dark:text-slate-400 dark:hover:border-rose-400/25 dark:hover:bg-rose-400/[0.07] dark:hover:text-rose-300",
                                "disabled:cursor-not-allowed disabled:opacity-60",
                            )}
                        >
                            <LogOut className="size-4 shrink-0" />
                            <span className="min-w-0 flex-1 truncate group-data-[collapsible=icon]:hidden">
                                {isSigningOut ? "Signing out..." : "Sign out"}
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    )
}
