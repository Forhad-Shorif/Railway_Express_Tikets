"use client"

import React, { createContext, useCallback, useContext, useState } from "react"
import { useRouter } from "next/navigation"
import { Loader2, LogOut, ShieldAlert } from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { authClient } from "@/lib/auth-client"
import { showToast } from "@/lib/utils/toast"
import { cn } from "@/lib/utils"

// What: kon page theke "Sign out" trigger holo — tar jonno ekta chhoto context.
// Why: Confirm dialog ek jaygay (root layout) mount thake, tai navbar, topbar,
//      sidebar — sob jagay same dialog reuse hoy, duplicate markup chara.
// How: requestSignOut() call korle provider er state true hoy → centered dialog khole.
type SignOutContextValue = { requestSignOut: () => void }

const SignOutContext = createContext<SignOutContextValue | null>(null)

// What: App-wide sign-out dialog host.
// Why: Accidental click theke bachate confirm lage; ek i dialog sob page-e.
// How: Root layout-e ekbar mount; signOut logic + redirect ekhanei thake.
export function SignOutProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)

  const requestSignOut = useCallback(() => setOpen(true), [])

  // What: Confirm e click korle asol sign-out hoy.
  // Why: Better Auth call + toast + home redirect — ek jaygay rakha.
  // How: Error hole generic toast, success hole "/" e pathay ar refresh kore.
  const confirmSignOut = useCallback(async () => {
    if (isSigningOut) return
    setIsSigningOut(true)
    try {
      const { error } = await authClient.signOut()
      if (error) {
        showToast.error("Could not log out. Please try again.")
        return
      }
      setOpen(false)
      showToast.success("Signed out successfully.")
      router.push("/")
      router.refresh()
    } catch {
      showToast.error("Something went wrong while logging out.")
    } finally {
      setIsSigningOut(false)
    }
  }, [isSigningOut, router])

  return (
    <SignOutContext.Provider value={{ requestSignOut }}>
      {children}

      <Dialog
        open={open}
        onOpenChange={(next) => {
          // Sign out চলাকালে accidental close hole confusing hoy — block.
          if (!isSigningOut) setOpen(next)
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="max-w-[calc(100%-2rem)] gap-0 rounded-2xl border border-slate-200 p-5 sm:max-w-sm dark:border-white/10"
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="grid size-11 place-items-center rounded-full bg-rose-500/10 text-rose-600 dark:bg-rose-400/10 dark:text-rose-300">
              <ShieldAlert className="size-5" />
            </span>
            <DialogTitle className="font-title text-title-md font-bold text-slate-900 dark:text-slate-100">
              Sign out of World Railway?
            </DialogTitle>
            <DialogDescription className="text-pretty text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Your seat holds and unsaved passenger details will be released.
              You can sign back in anytime.
            </DialogDescription>
          </div>

          <div className="mt-5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={isSigningOut}
              className="h-10 flex-1 rounded-xl border border-slate-300 bg-white text-[13px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.1]"
            >
              Stay signed in
            </button>
            <button
              type="button"
              onClick={confirmSignOut}
              disabled={isSigningOut}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600 text-[13px] font-bold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-rose-500 dark:hover:bg-rose-600"
            >
              {isSigningOut ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4" />
              )}
              {isSigningOut ? "Signing out..." : "Yes, sign out"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </SignOutContext.Provider>
  )
}

// What: je kono page theke confirm dialog kholer hook.
// Why: Menu row, sidebar button — sob jaygay same call, tine style alada hole o.
// How: Provider er context theke requestSignOut() return kore.
export function useSignOutConfirm() {
  const context = useContext(SignOutContext)
  if (!context) {
    throw new Error("useSignOutConfirm must be used inside <SignOutProvider>")
  }
  return context
}

type SignOutButtonProps = React.ComponentProps<"button"> & {
  // Dialog kholer age parent menu bondho korar jonno (navbar/topbar dropdowne).
  onRequested?: () => void
}

// What: Ready-made sign-out button — click e centered confirm dialog.
// Why: Dropdown menu row hisebe straightforward use kora jay, extra state chara.
// How: onClick e onRequested() + requestSignOut(); confirm panel provider dekhay.
export function SignOutButton({
  className,
  children,
  onRequested,
  onClick,
  ...props
}: SignOutButtonProps) {
  const { requestSignOut } = useSignOutConfirm()

  return (
    <button
      type="button"
      onClick={(event) => {
        onClick?.(event)
        onRequested?.()
        requestSignOut()
      }}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-400/[0.08]",
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
