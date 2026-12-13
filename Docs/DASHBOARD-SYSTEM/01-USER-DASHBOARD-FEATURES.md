# 01 — Passenger Dashboard Features

## Feature overview
A concise, responsive user workspace for journeys, bookings, payments, saved travel and support. Sidebar: Dashboard, My Bookings, Travel Planner, Support. Topbar: Notifications, Messages, Wishlist, Profile dropdown (My Profile, Account Settings, Security Settings, Logout).

## Pages and components
- Overview: metric cards (total, upcoming, completed, cancelled), recent booking activity, next journey card/timeline.
- My Bookings: tabs Upcoming Trips, Booking History, Saved Bookings, Cancelled Bookings; booking detail page with status, passenger snapshot, coach/seat, download ticket and cancellation eligibility.
- Profile: personal info/edit, emergency contact, account preferences, account/security settings and password/verification links.
- Payments: separate page/section with Payment History, Transactions, Refunds, payment status and transaction detail.
- Travel Planner: saved journeys and reminders; Wishlist and Saved Search pages/tabs.
- Support: tickets, messages, reports/complaints and replies.
- Optional Reviews & Ratings: only after completed journey; prevent duplicate reviews per booking/passenger policy.

## API requirements
`GET /api/v1/user/dashboard-summary`; existing own-booking endpoints; `GET /api/v1/me/profile`, `PATCH /api/v1/me/profile`; `/api/v1/me/payments`, `/refunds`; `/api/v1/me/notifications`, `/messages`; `/api/v1/wishlist`; `/api/v1/saved-searches`; `/api/v1/travel-plans`; `/api/v1/support/tickets`; `/api/v1/reviews`. All user resources are owner-scoped.

## Data requirements
Reuse `bookings`, `tickets`, `payments`, `refunds`, `userProfiles`, `wishlistItems`, `savedSearches`, `travelPlans`, `notifications`, `conversations/messages`, `supportTickets`, `reviews`. Do not create duplicate booking/payment collections for dashboard display.

## Permission and security
USER sees only own records. Dashboard role routing is server-side; API validates session and owner ID. Profile updates cannot alter role, verified email state or payment status. Ticket downloads require ownership and confirmed/issued ticket. Sensitive fields are omitted from UI/API responses.

## Workflow
Login → role redirect → overview → booking details/ticket or plan/search → payment/refund history → support as needed. Responsive mobile navigation collapses sidebar; topbar quick actions remain reachable. Include loading, empty, error and success states, accessible labels and keyboard support.
