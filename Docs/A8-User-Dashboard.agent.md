# A8 — Public Website & User Dashboard UX

Read docs and inspect existing API contracts. Implement the passenger-facing Next.js experience.

## Goal
Create a polished, mobile-first, low-friction Bengali-first e-ticketing UI.

## Pages
- `/` home + train search
- `/trains` search results
- `/trains/[scheduleId]` journey details
- `/sign-in`, `/sign-up`
- `/dashboard` role-aware redirect
- `/dashboard/user` overview
- `/dashboard/user/bookings`
- `/dashboard/user/bookings/[id]` booking/ticket details
- `/dashboard/user/profile`

## Main journey
1. Visitor searches without login.
2. Visitor selects train and coach.
3. If visitor clicks Book while logged out, redirect to sign-in and preserve selected schedule/search details safely.
4. After successful login, return to the selected journey/booking step.
5. User enters passenger details, reviews fare, confirms booking.
6. Show confirmation and ticket in My Bookings.

## UX requirements
- Search form only asks for origin, destination, date, passenger count initially.
- Station autocomplete must select real station IDs; show station name + district.
- Clear fare, departure/arrival, duration, coach and seat availability.
- Responsive layout, accessible labels, keyboard support, focus states and readable contrast.
- Loading skeletons, empty results, inline validation, API error and success states.
- Dashboard nav: Overview, My Bookings, Profile, Find Trains/Schedule, Sign out.
- Never treat hiding a page/button as authorization; API remains authoritative.
- Use consistent design tokens and reusable small components; avoid excessive abstraction.

## Constraints
Do not build operator/admin pages in this phase. Do not display fake official branding or imply affiliation with Bangladesh Railway. Use demo labels for seeded data.

## Acceptance
A logged-out user can search; booking action prompts login; after login the selected journey is retained; a logged-in user can book and see own booking/ticket. Report next prompt A9.


## V2 integration note (additive)
Use the six `DASHBOARD-SYSTEM` specification files (covering all seven dashboard topics). Retain the existing public search/login/booking journey. Expand user dashboard navigation to Dashboard, My Bookings, Travel Planner and Support; place profile/payment/notification/message/wishlist/reviews/complaints within appropriate pages/tabs and keep the sidebar concise.
