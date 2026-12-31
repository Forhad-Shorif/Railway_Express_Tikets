# Frontend 23 — Notifications, Email States & Error Pages

**Status:** Custom 404 + toast host exist; 403/500, notifications, command palette and booking emails not built.

**Figma:** `403_unauthorized_world_railway`, `404_not_found_world_railway`, `500_system_error_world_railway`, `global_command_palette_k_notifications_modal_world_railway`, `booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`.

**Current**
- 404: `app/not-found.tsx` (Train icon, “Error 404”, Bengali message, links home + `/dashboard/passengers`, semantic main/aria label).
- No custom 403/500 pages; role mismatch redirects to own dashboard or `/sign-in`.
- Toast: one `ToastContainer` (react-toastify) in root layout + `showToast.error/success`; used by auth/sign-out.
- Topbar bell/mail icons are static placeholders (hardcoded red dot); no notification/message API, list, unread count or preferences.
- Email previews/journey reminders are design references only. Real email exists only for backend Better Auth OTP via SMTP (Backend 13); booking/journey emails not implemented.

**Target**
- 403: clear permission explanation + safe navigation. 500: generic message + retry/support; no stack trace. 404: return home/search.
- Notification panel only from API-backed notifications; real booking/journey email only when mail delivery is configured.
- Route/email previews and command palette require corresponding backend/service approval; concise messages, accessible announcements, non-blocking toasts; critical booking state remains on the booking/ticket page.
- Never claim an email/notification was sent unless delivery is confirmed.
