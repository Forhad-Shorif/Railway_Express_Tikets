# Frontend 25 — Figma Screen Inventory & Implementation Map

**Source:** `Figma_Design/` contains 70 screen folders (`code.html` + `screen.png`). Docs follow these exact folders; a Figma screen is a UI reference, **not proof of backend capability**.

## Figma folder map (all 70 folders)
- **01 Admin shell:** `admin_dashboard_world_railway`, `railway_operations_admin_world_railway`
- **02 Admin users/operators:** `admin_user_management_world_railway`, `admin_operator_management_world_railway`, `edit_user_train_pnr_dialog_shadcn_world_railway`
- **03 Admin trains/routes:** `admin_train_route_management_world_railway`, `all_trains_world_railway`, `edit_posted_train_dialog_shadcn_world_railway`
- **04 Admin booking/finance:** `admin_booking_management_world_railway`, `admin_finance_world_railway`, `admin_payments_summary_world_railway`, `refunds_claims_world_railway`
- **05 Admin reports/settings:** `admin_reports_world_railway`, `admin_system_settings_world_railway`, `security_trust_world_railway`
- **06 Operator shell:** `operator_dashboard_world_railway`
- **07 Operator trains:** `operator_train_management_world_railway`
- **08 Operator route/schedule:** `operator_schedule_management_world_railway`, `train_schedules_world_railway`, `edit_schedule_booking_dialog_shadcn_world_railway`
- **09 Operator bookings/passengers:** `operator_booking_management_world_railway`, `operator_passenger_management_world_railway`
- **10 Operator support/notices:** `operator_support_world_railway`, `service_notices_alerts_world_railway`, `warning_state_world_railway`
- **11 Public home/search:** `home_page_world_railway`, `home_hero_dhaka_terminal`, `padma_bridge_hero_visual_world_railway`, `route_visual_chattogram_coast`, `route_visual_khulna_rail_bridge`, `route_visual_sylhet_tea_valley`, `welcome_splash_1s_entry_world_railway`, `search_trains_world_railway`, `travel_planner_world_railway`
- **12 Auth:** `login_world_railway`, `login_visual_express_night_terminal`, `sign_up_world_railway`, `sign_up_visual_first_class_cabin`, `verify_email_sign_up_world_railway`, `verify_visual_smart_boarding_gates`, `forgot_password_world_railway`, `forgot_password_visual_signal_viaduct`, `reset_password_world_railway`, `reset_password_visual_high_speed_tunnel`, `logout_world_railway`, `logout_visual_night_platform`
- **13 Booking/checkout:** `select_seats_world_railway`, `booking_passengers_world_railway`, `edit_passenger_dialog_shadcn_world_railway`, `payment_status_world_railway`
- **14 Bookings/ticket:** `my_bookings_world_railway`, `view_ticket_world_railway`, `booking_confirmation_email_world_railway`, `journey_reminder_email_world_railway`
- **15 Profile/passenger extras:** `user_profile_world_railway`, `passenger_dashboard_world_railway`, `passenger_payments_world_railway`, `saved_passengers_world_railway`, `passenger_support_world_railway`, `edit_profile_dialog_shadcn_world_railway`
- **16 Public information:** `terms_of_service_world_railway`, `privacy_center_world_railway`, `railway_rules_penalties_world_railway`, `help_support_world_railway`, `global_footer_world_railway`
- **17 Schedules/status:** `live_train_status_world_railway`
- **23 Error/notification surfaces:** `403_unauthorized_world_railway`, `404_not_found_world_railway`, `500_system_error_world_railway`, `global_command_palette_k_notifications_modal_world_railway`

Cross-cutting: edit dialogs listed above are specified in 19; email previews in 14/23; `admin_payments...`/`refunds...` in 04; `all_trains...`/`train_schedules...` also inform public search/schedules. `Figma_Design` includes visual assets (hero/visual/welcome folders) grouped with their screens.

## Current implementation state
| Area | Docs | State |
|---|---|---|
| Design foundation, shell, toast, theme, 404 | 18, 22, 23 | Partial: root layout/fonts/theme, shadcn primitives, Figma-style Navbar/Footer, public components, dashboard shell, toast, custom 404 |
| Home public page | 11 | Live at `/` with seeded pilot catalog search; `/search` results + `/booking/[scheduleId]` checkout + `/booking/confirmation/[bookingId]` live (no payment gateway) |
| Auth screens + sign-out | 12 | Implemented: password dry-check + email OTP sign-in; signup OTP verify auto-session; post-auth redirects to the role dashboard or safe `callbackUrl`; no browser credential storage |
| Server session/guards/layouts | 20, 21 | Implemented: `/api/v1/me` helper, role redirects, 3 role guards; live booking routes; operator + passenger demo pages; admin placeholder |
| Passenger booking/seats/payment/tickets/profile/support | 13–15 | Pilot booking flow (13) live: authenticated checkout, server fare/availability, idempotent booking create, confirmation + issued ticket with `NOT_REQUIRED`/no payment collected. `/dashboard/passengers/bookings` (14) live with real tickets + server cancellation. Overview, `/invoices`, `/saved`, `/travelers`, `/planner`, `/support`, `/profile` (15) remain labelled demo pages (`lib/passenger-data.ts`, local-only except live password update). Payment gateway, PDF/email, refunds, seat maps and dashboards APIs pending |
| Operator workflows | 06–10 | Guard + demo pages: `/dashboard/operators` overview, `/trains`, `/schedules`, `/bookings`, `/passengers`, `/support` with labelled sample data and local-only actions; no operator APIs |
| Admin workflows | 01–05 | `/dashboard/admin` shell/guard placeholder only |
| Public info pages | 16 | `/support`, `/refunds`, `/privacy`, `/securtiy` (+ `/security` alias), `/terms` built with demo labels; `/railway-rules` not built |
| Schedules/status/notices | 17 | `/schedules`, `/train-status`, `/notices` built with labelled demo data; live APIs pending |
| Routes & fleet directory | 11, 17 | `/routes` (`?to=` filter) + `/trains` public read-only demo pages built |
| Notifications/email/command palette/support/planner extras | 23, 27 | Not started; topbar icons static |
| Forms/validation/dialogs | 19 | Auth forms + sign-out dialog done; others pending |
| API client/data fetching | 20 | Helpers live; server/client railway helpers used by home, search, checkout, confirmation, My Bookings |
| Tests/QA | 24 | Typecheck/build + manual live API/UI smoke (search → sign-in callback → booking → confirmation → bookings → cancel) done; automated unit/E2E/a11y pending |

**Suggested order:** design foundation (18) → API/routing guards (20–21) → home/search + auth (11–12) → passenger booking/bookings/profile (13–15) → operator (06–10) → admin (01–05) → info/status/notifications (16–17, 23) → a11y/performance/tests (22, 24).

**Feature boundary:** seeded pilot timetable/booking is live without online payment; hide, label demo, or separately approve live train status, real payments, automatic refunds, email delivery, notifications, command palette, support tickets and advanced seat maps until their APIs/data sources exist.
