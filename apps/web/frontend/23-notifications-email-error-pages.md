# Frontend 23 — Notifications, Email States & Error Pages

## Stitch references
`booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`, `403_unauthorized_world_railway`, `404_not_found_world_railway`, `500_system_error_world_railway`, `global_command_palette_k_notifications_modal_world_railway`.

## Scope
Email delivery, notifications and command palette are optional until corresponding backend services exist. Do not present a sent email or notification unless delivery is confirmed.

## Pages and states
- 403: clear permission explanation and safe navigation.
- 404: useful return-to-home/search action.
- 500: generic message and retry/support guidance; no stack trace.
- Notification panel: only API-backed notifications.
- Email preview: design/dev preview only unless mail delivery is configured.

## UX
Use concise messages, accessible announcements and non-blocking toast for routine actions. Critical booking state remains visible on the booking/ticket page.

## Current implementation status
- **404:** custom `app/not-found.tsx` implemented (Train icon, Error 404, Bengali message, links to home/dashboard passengers, semantic main/aria label).
- **403 and 500:** no custom pages yet; role mismatch uses server redirect to own dashboard or `/sign-in` (no `/Unauthorized` route remains).
- **Toasts:** root layout mounts one `ToastContainer` (react-toastify) + `lib/utils/toast.ts` `showToast.error/success`; auth/sign-out flows use it. No notification channel/persistence.
- **Notifications/messages:** topbar bell/mail icons are static UI placeholders (red dot hardcoded) with no API-backed unread count, list or preferences; no notification/reminder/support backend exists.
- **Email previews/journey reminders:** design/dev references only; real email delivery exists solely for backend Better Auth OTP through SMTP (see Backend 13); booking/journey emails are not implemented. Never claim an email was sent unless delivery flow exists.
