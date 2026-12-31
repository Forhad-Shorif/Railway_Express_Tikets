# Frontend 25 — Implementation Map & Stitch Screen Inventory

## Screen inventory mapped to docs
| Stitch screen folder | Frontend doc |
|---|---|
| Home, Search Trains, All Trains, Travel Planner | 11 |
| Login, Sign Up, Verify Email, Forgot Password, Reset Password, Logout | 12 |
| Select Seats, Booking & Passengers, Payment Status, edit passenger dialog | 13 |
| My Bookings, View Ticket, booking/journey email previews | 14, 23 |
| Profile, Saved Passengers, Passenger Support, edit profile dialog | 15 |
| Admin Dashboard, Railway Operations Admin | 01 |
| Admin User/Operator Management, edit user dialog | 02 |
| Admin Train & Route Management, edit train dialog | 03 |
| Admin Booking, Finance, Payments Summary, Refunds & Claims | 04 |
| Admin Reports, System Settings, Security & Trust | 05 |
| Operator Dashboard | 06 |
| Operator Train Management, edit posted train dialog | 07 |
| Operator Schedule Management, edit schedule/booking dialog, Train Schedules | 08 |
| Operator Booking & Passenger Management | 09 |
| Operator Support, Service Notices, Warning Advisory | 10, 17 |
| Terms, Privacy, Security, Rules, Help, Footer | 16 |
| Live Train Status | 17 (only with verified source) |
| Global dialogs/components/command palette/notifications | 18, 19, 23 |
| 403, 404, 500 | 23 |

## Implementation sequence
1. Design tokens and shared shell/components (18).
2. API client and routing/session guards (20–21).
3. Public home/search and auth (11–12).
4. Passenger booking, bookings/ticket/profile (13–15).
5. Operator workflows (06–10).
6. Admin workflows (01–05).
7. Public information and optional status/support surfaces (16–17, 23).
8. Responsive/accessibility/performance and tests (22, 24).

## Explicit feature boundary
A Stitch screen is a UI reference, not proof of backend capability. Live train status, real payment, automatic refund, email delivery, notifications, command palette, support tickets and advanced seat maps must be hidden, marked demo, or separately approved until their APIs/data sources exist.

## Current implementation status (mapped to this inventory)
| Area | Doc | State |
|---|---|---|
| Design tokens, shared shell/components, toast, theme, 404 | 18, 23, 22 | Foundation/partial: root layout/fonts/theme, shadcn primitives, Navbar/Footer, dashboard shell, toast, custom 404 |
| Home public page | 11 | Implemented static/home UI (`/`) with hero/search form/popular sections; search results/routes not wired |
| Auth (Login, Sign Up, Verify Email, Forgot/Reset, Logout) | 12 | Implemented (password dry-check + email OTP sign-in; signup OTP verify auto-session; no password storage; sessions via API `/api/v1/me`) |
| Dashboard routing/RBAC/layouts | 21, 26, 27 | Implemented server guards + `/dashboard` role redirect + role layouts/shells; pages placeholders |
| Passenger booking/seats/payment/tickets/profile/support | 13, 14, 15 | Not started (no APIs/pages; sidebar/navbar links to some missing routes) |
| Operator dashboard and workflows | 06–10 | Shell/guard + placeholder page only at `/dashboard/operators`; no operator pages/APIs |
| Admin dashboard and workflows | 01–05 | Shell/guard + placeholder page only at `/dashboard/admin`; no admin pages/APIs |
| Public info (Terms/Privacy/Security/Rules/Help) & footer pages | 16 | Placeholder pages `/terms`, `/support`, `/securtiy` only |
| Schedules/status/notices | 17 | Not started (Navbar `/schedules` link currently missing page) |
| Notifications/email previews/command palette/support | 23, 27 | Not started (topbar icons static, no API/provider integration) |
| Booking/ticket/reminder email templates | 14, 23 | Design references only |
| Forms/validation/dialogs | 19 | Auth forms + sign-out confirm dialog done; booking/admin/operator forms pending |
| API client/data fetching | 20 | `lib/api.ts`, `lib/auth-client.ts`, `lib/server-auth.ts` implemented; no dashboard data calls yet |
| Testing/QA | 24 | Typecheck/build + mock-API guard smoke done; unit/E2E/accessibility/real-API tests pending |
| Wishlist/saved search/travel planner/notifications/support backend features | 27 | Not started (backend collections/APIs pending) |

Cross-cutting decisions and rules consolidated from legacy docs are in Frontend 26 (architecture/security/UX/invariants/feature boundaries) and Frontend 27 (dashboard/wishlist/notifications/support specs).
