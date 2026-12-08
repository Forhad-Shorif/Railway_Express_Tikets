# 05 — Notifications, Journey Reminders & Support

> Combined reference: notification and support workflows share dashboard entry points and user-facing communication. Keep their data lifecycles distinct.

## Events and channels
Events: booking confirmation, payment confirmation/failure, cancellation, refund update, schedule change, train cancellation, journey reminder and support reply. Channels: in-app and email. Email requires a configured provider; otherwise report email as unavailable rather than pretending it was sent.

## Reminder policy
Default reminders for confirmed bookings: 24 hours and 4 hours before departure; optional 1 hour. Configurable per system/user policy. Compute against schedule departure instant; store UTC timestamps and display/use `Asia/Dhaka`. Recalculate if schedule changes. Cancel pending reminders if booking is cancelled/refunded in a way that invalidates travel.

## Data
`notifications`: userId, eventType, title/body template keys, safe payload/reference, channel, status, readAt, sentAt, createdAt. `notificationJobs` or equivalent persisted job records: bookingId, scheduleId, reminderType, runAt, status, attemptCount, idempotencyKey, lastErrorCode. Do not rely only on in-process memory for production reliability; MVP can use a documented scheduled worker with persisted jobs and a single-worker/lock strategy.

## API/UI
`GET /api/v1/me/notifications`, `PATCH /api/v1/me/notifications/:id/read`, `POST /api/v1/me/notifications/read-all`, notification preferences endpoints. Topbar badge/unread count/history; accessible list and deep links to owned resources.

## Reliability/security
Unique idempotency key per booking/event/channel/reminder type. Bounded retry with backoff for transient failures; terminal failure is visible to operators/admins without exposing secret provider payloads. On booking cancellation, schedule change or train cancellation, atomically update pending jobs and enqueue replacement alerts. Never send to an unverified email if policy requires verification. Avoid sensitive passenger/payment details in message bodies.

---

## Features
User can create support requests, complaints, booking/payment/refund issue reports and view history. Messaging paths: User↔Support, Operator↔Support, Admin↔Operator, Admin↔User. Conversation list/details, unread count, message status and history. Report fields: type, description, optional related booking, status and admin response.

## Data
`supportTickets`: requesterId, requesterRole, category, subject, description, relatedBookingId?, priority, status, assignedTo?, scope/operatorId?, timestamps. `conversations`: participant IDs/roles, relatedTicketId?, scope, lastMessageAt. `messages`: conversationId, senderId, body, safe attachments metadata, read/delivered timestamps. `reports` may be a subtype of support ticket; do not duplicate ticket/report stores unless distinct lifecycle is justified. Use soft-delete/redaction policy for moderation; immutable audit metadata.

## APIs
`POST/GET /api/v1/support/tickets`, `GET/PATCH /api/v1/support/tickets/:id`, `/api/v1/conversations`, `/api/v1/conversations/:id/messages`, `POST /api/v1/reports`. Admin routes include assignment/status/reply; operator routes expose only assigned/authorized booking-related tickets.

## Permissions
Requester sees own tickets/conversations. A participant sees only conversations they belong to. Operator sees tickets explicitly assigned or scoped to their permitted operation. Admin has global access. Validate related booking ownership/scope before linking. Prevent IDOR by checking membership on every read/write. Attachments require content type/size scanning and private storage; no public object URLs for private evidence.

## Workflow
Create ticket → triage/assign → message exchange → status updates → resolution → requester notification → close/reopen according to policy. Record all assignment/status changes in audit log. Rate-limit message creation and sanitize rendered content.
