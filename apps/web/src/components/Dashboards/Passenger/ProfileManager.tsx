"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  PencilLine,
  Phone,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { SignOutButton } from "@/components/Authentication/Sign-Out";
import {
  PassengerBadge,
  passengerInputClass,
  passengerLabelClass,
  passengerPanelClass,
  passengerPanelTightClass,
  passengerPrimaryButtonClass,
  passengerSecondaryButtonClass,
} from "@/components/Dashboards/Passenger/PassengerUi";
import DemoBanner from "@/components/Public/DemoBanner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authClient } from "@/lib/auth-client";
import {
  PASSENGER_CLASS_OPTIONS,
  PASSENGER_LOCALE_OPTIONS,
  PASSENGER_PROFILE_DEFAULTS,
  type PassengerProfile,
} from "@/lib/passenger-data";
import { isValidBdPhone, normalizePhone } from "@/lib/validators";
import { cn } from "@/lib/utils";
import { showToast } from "@/lib/utils/toast";

type ProfileDraft = Pick<
  PassengerProfile,
  | "fullName"
  | "phone"
  | "locale"
  | "preferredClass"
  | "emergencyName"
  | "emergencyPhone"
  | "emergencyRelation"
>;

// Builds the editable dialog draft from the current local profile state.
function toDraft(profile: PassengerProfile): ProfileDraft {
  return {
    fullName: profile.fullName,
    phone: profile.phone,
    locale: profile.locale,
    preferredClass: profile.preferredClass,
    emergencyName: profile.emergencyName,
    emergencyPhone: profile.emergencyPhone,
    emergencyRelation: profile.emergencyRelation,
  };
}

// Formats the current local timestamp shown in the "last updated" summary.
function formatLocalTimestamp(): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "P"
  );
}

// Read-only display field used inside the profile summary cards.
function ProfileField({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0">
      <p className={passengerLabelClass}>{label}</p>
      <p
        className={cn(
          "mt-1.5 min-h-10 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3 py-2.5 break-words text-dark-on-surface",
          mono ? "font-mono text-mono-md" : "font-body text-body-md"
        )}
      >
        {value}
      </p>
    </div>
  );
}

// Accessible switch-style row for notification channel and reminder toggles.
function PreferenceToggle({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors duration-state-change hover:bg-dark-surface-container-high/60"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid h-4 w-4 shrink-0 place-items-center rounded-full border transition-colors duration-state-change",
          checked
            ? "border-dark-primary bg-dark-primary text-dark-on-primary"
            : "border-dark-outline-variant bg-dark-surface-container-low text-transparent"
        )}
      >
        <Check className="h-2.5 w-2.5" strokeWidth={3} />
      </span>
      <span
        className={cn(
          "font-body text-body-sm",
          checked ? "text-dark-on-surface" : "text-dark-on-surface-variant"
        )}
      >
        {label}
      </span>
    </button>
  );
}

// Labelled text input with inline error styling support for the edit dialog.
function TextField({
  id,
  label,
  value,
  onChange,
  placeholder,
  inputMode,
  maxLength,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  inputMode?: "text" | "tel";
  maxLength?: number;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={passengerLabelClass}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        maxLength={maxLength}
        className={passengerInputClass}
      />
    </div>
  );
}

// Labelled native select for locale and coach class options.
function SelectField({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={passengerLabelClass}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={passengerInputClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// Password field with visibility toggle, used by the live security form.
function PasswordInput({
  id,
  label,
  value,
  onChange,
  visible,
  onToggleVisibility,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  visible: boolean;
  onToggleVisibility: () => void;
  placeholder: string;
  autoComplete: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={passengerLabelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={cn(passengerInputClass, "pr-10")}
        />
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute top-1/2 right-2.5 grid h-7 w-7 -translate-y-1/2 cursor-pointer place-items-center rounded-lg text-dark-on-surface-variant transition-colors duration-state-change hover:text-dark-primary"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}

// Passenger profile and account settings screen: local demo profile edits,
// live Better Auth password update, and clearly labelled unavailable actions.
export default function ProfileManager() {
  const { data: session } = authClient.useSession();
  const sessionUser = session?.user;

  const [profile, setProfile] = useState<PassengerProfile>(PASSENGER_PROFILE_DEFAULTS);
  const [lastUpdated, setLastUpdated] = useState("09 Dec 2026 · 07:15 (sample)");
  const [avatarFailed, setAvatarFailed] = useState(false);
  const hydratedRef = useRef(false);

  // Hydrate the demo profile once with the live session name, phone, and avatar.
  useEffect(() => {
    if (!sessionUser || hydratedRef.current) return;
    hydratedRef.current = true;
    setProfile((prev) => ({
      ...prev,
      fullName: sessionUser.name?.trim() || prev.fullName,
      phone: sessionUser.phone?.trim() || prev.phone,
      avatarUrl: sessionUser.image || prev.avatarUrl,
    }));
  }, [sessionUser]);

  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState<ProfileDraft>(() => toDraft(PASSENGER_PROFILE_DEFAULTS));
  const [formError, setFormError] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    next: false,
    confirm: false,
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  const displayEmail = sessionUser?.email || "passenger@worldrailway.com.bd";
  const displayUserId = sessionUser?.id
    ? `usr_${sessionUser.id.slice(-8)}`
    : "usr_demo_passenger";
  const displayName = profile.fullName || sessionUser?.name || "Passenger";
  const localeLabel =
    PASSENGER_LOCALE_OPTIONS.find((option) => option.value === profile.locale)?.label ??
    profile.locale;
  const safeAvatarUrl = /^https:\/\//i.test(profile.avatarUrl.trim())
    ? profile.avatarUrl.trim()
    : "";

  // Reset the avatar fallback whenever the stored URL changes.
  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  const openEditDialog = () => {
    setDraft(toDraft(profile));
    setFormError("");
    setEditOpen(true);
  };

  // Validates the edit dialog fields and saves them to local tab state only.
  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();

    const fullName = draft.fullName.trim();
    const phone = normalizePhone(draft.phone);
    const emergencyName = draft.emergencyName.trim();
    const emergencyPhone = normalizePhone(draft.emergencyPhone);
    const relationship = draft.emergencyRelation.trim();

    if (fullName.length < 2 || fullName.length > 80) {
      setFormError("Full name must be 2 to 80 characters.");
      return;
    }
    if (!isValidBdPhone(phone)) {
      setFormError("Enter a valid 11-digit Bangladeshi mobile number (01XXXXXXXXX).");
      return;
    }
    if (!PASSENGER_LOCALE_OPTIONS.some((option) => option.value === draft.locale)) {
      setFormError("Choose a valid locale.");
      return;
    }
    if (!PASSENGER_CLASS_OPTIONS.includes(draft.preferredClass)) {
      setFormError("Choose a valid preferred coach class.");
      return;
    }
    if (emergencyName || emergencyPhone) {
      if (emergencyName.length < 2 || emergencyName.length > 60) {
        setFormError("Emergency contact name must be 2 to 60 characters.");
        return;
      }
      if (!isValidBdPhone(emergencyPhone)) {
        setFormError("Enter a valid 11-digit emergency contact phone number.");
        return;
      }
    }
    if (relationship.length > 40) {
      setFormError("Relationship must be 40 characters or fewer.");
      return;
    }

    setProfile((prev) => ({
      ...prev,
      fullName,
      phone,
      locale: draft.locale,
      preferredClass: draft.preferredClass,
      emergencyName,
      emergencyPhone,
      emergencyRelation: relationship,
    }));
    setEditOpen(false);
    setLastUpdated(`${formatLocalTimestamp()} (local demo)`);
    showToast.success("Profile changes saved locally (demo only).");
  };

  const toggleChannel = (key: keyof PassengerProfile["channels"]) => {
    setProfile((prev) => ({
      ...prev,
      channels: { ...prev.channels, [key]: !prev.channels[key] },
    }));
  };

  const toggleReminder = (key: keyof PassengerProfile["reminders"]) => {
    setProfile((prev) => ({
      ...prev,
      reminders: { ...prev.reminders, [key]: !prev.reminders[key] },
    }));
  };

  const savePreferences = () => {
    setLastUpdated(`${formatLocalTimestamp()} (local demo)`);
    showToast.success("Notification preferences saved locally (demo only).");
  };

  // Validates the new password fields and calls the live Better Auth endpoint.
  const handleUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (passwordBusy) return;

    setPasswordError("");
    setPasswordSuccess("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Fill in all three password fields.");
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError("New password must be different from the current password.");
      return;
    }

    setPasswordBusy(true);
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });

      if (error) {
        setPasswordError(error.message || "Current password is incorrect.");
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordSuccess("Password updated.");
      showToast.success("Password updated successfully.");
    } catch {
      setPasswordError("Could not update password. Please try again.");
    } finally {
      setPasswordBusy(false);
    }
  };

  const passwordInputs = [
    {
      id: "profile-current-password",
      label: "Current password",
      value: currentPassword,
      onChange: setCurrentPassword,
      visible: showPasswords.current,
      onToggleVisibility: () =>
        setShowPasswords((prev) => ({ ...prev, current: !prev.current })),
      placeholder: "Current password",
      autoComplete: "current-password",
    },
    {
      id: "profile-new-password",
      label: "New password",
      value: newPassword,
      onChange: setNewPassword,
      visible: showPasswords.next,
      onToggleVisibility: () => setShowPasswords((prev) => ({ ...prev, next: !prev.next })),
      placeholder: "Min 8 characters",
      autoComplete: "new-password",
    },
    {
      id: "profile-confirm-password",
      label: "Confirm password",
      value: confirmPassword,
      onChange: setConfirmPassword,
      visible: showPasswords.confirm,
      onToggleVisibility: () =>
        setShowPasswords((prev) => ({ ...prev, confirm: !prev.confirm })),
      placeholder: "Re-enter password",
      autoComplete: "new-password",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      {/* Page heading */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-dark-primary/35 bg-dark-primary-container/60 px-2.5 py-0.5 font-mono text-mono-sm text-dark-primary">
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            USERPROFILES · BETTER AUTH SYNCED
          </div>
          <h1 className="font-headline text-headline-md text-dark-on-surface">
            Passenger profile
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-dark-on-surface-variant text-pretty">
            Manage personal details, emergency contact, travel preferences, and account security.
          </p>
        </div>
        <PassengerBadge tone="slate">userId: {displayUserId}</PassengerBadge>
      </div>

      <DemoBanner>
        Profile fields, emergency contact, avatar URL, and notification preferences are sample demo
        data stored in this browser tab only — name, phone, and preference edits do not update your
        account. Email stays managed by Better Auth; password updates use the live Better Auth
        endpoint.
      </DemoBanner>

      {/* Identity summary */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3.5">
            <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-full border border-dark-primary/40 bg-dark-primary-container font-title text-title-md text-dark-on-primary-container">
              {safeAvatarUrl && !avatarFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={safeAvatarUrl}
                  alt={displayName}
                  className="size-full object-cover object-top"
                  onError={() => setAvatarFailed(true)}
                />
              ) : (
                getInitials(displayName)
              )}
            </span>
            <div className="min-w-0">
              <h2 className="truncate font-title text-title-lg text-dark-on-surface">
                {displayName}
              </h2>
              <p className="truncate font-body text-body-sm text-dark-on-surface-variant">
                {displayEmail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button type="button" onClick={openEditDialog} className={passengerPrimaryButtonClass}>
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              Edit profile
            </button>
            <SignOutButton className="w-auto cursor-pointer justify-center gap-2 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-2 font-label text-label-md text-dark-on-surface transition-colors duration-state-change hover:border-dark-error/50 hover:bg-dark-surface-container-low hover:text-dark-error">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </SignOutButton>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 border-t border-dark-outline-variant/60 pt-4 lg:grid-cols-4">
          <div className="min-w-0">
            <dt className={passengerLabelClass}>Auth provider</dt>
            <dd className="mt-1.5">
              <PassengerBadge tone="cyan">Better Auth</PassengerBadge>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className={passengerLabelClass}>Email status</dt>
            <dd className="mt-1.5">
              {sessionUser ? (
                sessionUser.emailVerified ? (
                  <PassengerBadge tone="emerald">
                    <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
                    Verified
                  </PassengerBadge>
                ) : (
                  <PassengerBadge tone="amber">Pending verification</PassengerBadge>
                )
              ) : (
                <PassengerBadge tone="slate">Checking…</PassengerBadge>
              )}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className={passengerLabelClass}>Phone (profile)</dt>
            <dd className="mt-2 font-mono text-mono-md break-words text-dark-on-surface">
              {profile.phone || "Not set"}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className={passengerLabelClass}>Last updated</dt>
            <dd className="mt-2 font-mono text-mono-sm break-words text-dark-primary">
              {lastUpdated}
            </dd>
          </div>
        </dl>
      </section>

      {/* Personal, emergency, and travel preferences */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-5")}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-title text-title-lg text-dark-on-surface">
              Personal &amp; travel profile
            </h2>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
              Extended passenger details for the demo profile. Email remains managed by Better Auth.
            </p>
          </div>
          <PassengerBadge tone="slate">SAMPLE DATA</PassengerBadge>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <ProfileField label="Email (Better Auth)" value={displayEmail} />
          <ProfileField label="Full name" value={profile.fullName} />
          <ProfileField label="Phone number" value={profile.phone || "Not set"} mono />
          <ProfileField label="Locale" value={localeLabel} />
          <div className="sm:col-span-2">
            <ProfileField
              label="Avatar URL (optional)"
              value={profile.avatarUrl || "Not set — initials shown"}
              mono
            />
          </div>
        </div>

        <div className="border-t border-dark-outline-variant/60 pt-4">
          <h3 className="font-title text-title-md text-dark-on-surface">Emergency contact</h3>
          <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <ProfileField label="Contact name" value={profile.emergencyName || "Not added"} />
            <ProfileField
              label="Contact phone"
              value={profile.emergencyPhone || "Not added"}
              mono
            />
            <ProfileField
              label="Relationship (optional)"
              value={profile.emergencyRelation || "—"}
            />
          </div>
        </div>

        <div className="border-t border-dark-outline-variant/60 pt-4">
          <h3 className="font-title text-title-md text-dark-on-surface">
            Travel &amp; notification preferences
          </h3>

          <div className="mt-3 max-w-sm">
            <ProfileField
              label="Preferred coach class (optional)"
              value={profile.preferredClass}
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className={cn(passengerPanelTightClass, "p-3.5 sm:p-4")}>
              <p className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                Notification channels
              </p>
              <div className="mt-2 flex flex-col gap-0.5">
                <PreferenceToggle
                  label="Email alerts & e-tickets"
                  checked={profile.channels.email}
                  onToggle={() => toggleChannel("email")}
                />
                <PreferenceToggle
                  label="SMS boarding updates"
                  checked={profile.channels.sms}
                  onToggle={() => toggleChannel("sms")}
                />
                <PreferenceToggle
                  label="Push notifications"
                  checked={profile.channels.push}
                  onToggle={() => toggleChannel("push")}
                />
              </div>
            </div>

            <div className={cn(passengerPanelTightClass, "p-3.5 sm:p-4")}>
              <p className="font-mono text-mono-sm tracking-wider text-dark-on-surface-variant uppercase">
                Reminder preferences
              </p>
              <div className="mt-2 flex flex-col gap-0.5">
                <PreferenceToggle
                  label="Departure reminder (2h prior)"
                  checked={profile.reminders.departure}
                  onToggle={() => toggleReminder("departure")}
                />
                <PreferenceToggle
                  label="Platform delay alerts"
                  checked={profile.reminders.delay}
                  onToggle={() => toggleReminder("delay")}
                />
                <PreferenceToggle
                  label="Payment & refund receipts"
                  checked={profile.reminders.refund}
                  onToggle={() => toggleReminder("refund")}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-dark-outline-variant/60 pt-3">
            <span className="font-body text-body-sm text-dark-on-surface-variant">
              Preferences save locally in this tab only (demo).
            </span>
            <button type="button" onClick={savePreferences} className={passengerPrimaryButtonClass}>
              Save preferences
            </button>
          </div>
        </div>
      </section>

      {/* Security: real Better Auth password update */}
      <section className={cn(passengerPanelClass, "flex flex-col gap-4")}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-title text-title-lg text-dark-on-surface">Security</h2>
            <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
              Update your password through Better Auth. Use at least 8 characters.
            </p>
          </div>
          <PassengerBadge tone="emerald">
            <ShieldCheck className="mr-1 h-3 w-3" aria-hidden="true" />
            BETTER AUTH
          </PassengerBadge>
        </div>

        <form onSubmit={handleUpdatePassword} noValidate className="flex flex-col gap-4">
          {passwordError ? (
            <p
              role="alert"
              className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
            >
              {passwordError}
            </p>
          ) : null}
          {passwordSuccess ? (
            <p
              role="status"
              className="rounded-xl border border-emerald/40 bg-emerald-container/60 px-3 py-2 font-body text-body-sm text-on-emerald-container"
            >
              {passwordSuccess}
            </p>
          ) : null}

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
            {passwordInputs.map((input) => (
              <PasswordInput key={input.id} {...input} />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/forgot-password"
              className="font-label text-label-md text-dark-primary transition-opacity duration-state-change hover:opacity-80"
            >
              Forgot password?
            </Link>
            <button
              type="submit"
              disabled={passwordBusy}
              className={passengerPrimaryButtonClass}
            >
              {passwordBusy ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : null}
              {passwordBusy ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </section>

      {/* Danger zone: only links/toggles that actually exist are wired */}
      <section
        className={cn(passengerPanelClass, "flex flex-col gap-4 border-dark-error/35")}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-dark-error/35 bg-dark-error-container/60 text-dark-error">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-title text-title-lg text-dark-on-surface">
                Danger &amp; account controls
              </h2>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                Email change, phone update, password reset, and account deletion controls.
              </p>
            </div>
          </div>
          <PassengerBadge tone="rose">DANGER ZONE</PassengerBadge>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-title text-title-md text-dark-on-surface">
                <Mail className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Change email
              </h3>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                OTP-based email change is not built in this demo.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast.info("Email change is not available yet — the OTP UI is not built.")
              }
              className={passengerSecondaryButtonClass}
            >
              Not available
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-title text-title-md text-dark-on-surface">
                <Phone className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Change phone
              </h3>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                Phone edits stay local in this demo profile.
              </p>
            </div>
            <button
              type="button"
              onClick={openEditDialog}
              className={passengerSecondaryButtonClass}
            >
              Edit profile
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-outline-variant bg-dark-surface-container-low px-3.5 py-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-title text-title-md text-dark-on-surface">
                <Lock className="h-4 w-4 text-dark-primary" aria-hidden="true" />
                Reset password
              </h3>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                Send a reset code to your email using the live auth flow.
              </p>
            </div>
            <Link href="/forgot-password" className={passengerSecondaryButtonClass}>
              Open reset
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dark-error/35 bg-dark-error-container/25 px-3.5 py-3">
            <div className="min-w-0">
              <h3 className="flex items-center gap-2 font-title text-title-md text-dark-error">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete account
              </h3>
              <p className="mt-0.5 font-body text-body-sm text-dark-on-surface-variant">
                Permanent account deletion is not connected in this demo.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                showToast.info("Account deletion is not available — no delete API is connected.")
              }
              className={cn(
                passengerSecondaryButtonClass,
                "hover:border-dark-error/60 hover:text-dark-error"
              )}
            >
              Unavailable
            </button>
          </div>
        </div>
      </section>

      {/* Edit profile dialog */}
      <Dialog
        open={editOpen}
        onOpenChange={(open) => {
          if (!open) setEditOpen(false);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-title text-title-md text-dark-on-surface">
              Edit profile
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-dark-on-surface-variant">
              Update your saved personal, emergency contact, and travel preferences.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProfile} noValidate className="flex flex-col gap-3">
            {formError ? (
              <p
                role="alert"
                className="rounded-xl border border-dark-error/40 bg-dark-error-container/70 px-3 py-2 font-body text-body-sm text-dark-on-error-container"
              >
                {formError}
              </p>
            ) : null}

            <TextField
              id="profile-full-name"
              label="Full name"
              value={draft.fullName}
              onChange={(value) => setDraft((prev) => ({ ...prev, fullName: value }))}
              placeholder="e.g. Tanvir Ahmed"
              maxLength={80}
            />

            <TextField
              id="profile-phone"
              label="Phone number"
              value={draft.phone}
              onChange={(value) => setDraft((prev) => ({ ...prev, phone: value }))}
              placeholder="01XXXXXXXXX"
              inputMode="tel"
              maxLength={15}
            />

            <SelectField
              id="profile-locale"
              label="Locale"
              value={draft.locale}
              onChange={(value) => setDraft((prev) => ({ ...prev, locale: value }))}
              options={PASSENGER_LOCALE_OPTIONS}
            />

            <SelectField
              id="profile-class"
              label="Preferred coach class"
              value={draft.preferredClass}
              onChange={(value) => setDraft((prev) => ({ ...prev, preferredClass: value }))}
              options={PASSENGER_CLASS_OPTIONS.map((option) => ({
                value: option,
                label: option,
              }))}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                id="profile-emergency-name"
                label="Emergency contact name"
                value={draft.emergencyName}
                onChange={(value) =>
                  setDraft((prev) => ({ ...prev, emergencyName: value }))
                }
                placeholder="e.g. Nusrat Jahan"
                maxLength={60}
              />
              <TextField
                id="profile-emergency-phone"
                label="Emergency contact phone"
                value={draft.emergencyPhone}
                onChange={(value) =>
                  setDraft((prev) => ({ ...prev, emergencyPhone: value }))
                }
                placeholder="01XXXXXXXXX"
                inputMode="tel"
                maxLength={15}
              />
            </div>

            <TextField
              id="profile-emergency-relation"
              label="Relationship (optional)"
              value={draft.emergencyRelation}
              onChange={(value) =>
                setDraft((prev) => ({ ...prev, emergencyRelation: value }))
              }
              placeholder="e.g. Spouse"
              maxLength={40}
            />

            <p className="rounded-xl border border-amber/35 bg-amber-container/40 px-3 py-2 font-body text-body-sm text-on-amber-container">
              Demo edit — changes stay in this browser tab and do not update Better Auth or a
              profile API. Leave both emergency contact fields empty to clear the contact.
            </p>

            <DialogFooter>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className={passengerSecondaryButtonClass}
              >
                Cancel
              </button>
              <button type="submit" className={passengerPrimaryButtonClass}>
                Save changes
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
