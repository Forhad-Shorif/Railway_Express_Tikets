# 03 — Database Indexes

> Indexes below are logical requirements. Confirm actual Better Auth indexes from the installed adapter/version. Build indexes with a migration/startup strategy and test uniqueness against existing data before enforcing in production.

| Collection | Index | Type / purpose |
|---|---|---|
| Better Auth user | normalized email | unique, adapter-managed |
| Better Auth user | normalized phone if phone login enabled | unique partial, only if product policy requires |
| Better Auth session | userId + expiresAt | query/session cleanup, adapter-managed |
| `userProfiles` | userId | unique |
| `accountSecurityEvents` | userId + occurredAt desc | login/security history |
| `passengerProfiles` | userId + isArchived + updatedAt desc | owner list |
| `districts` | normalized name/division | lookup; unique only if canonical data guarantees |
| `stations` | stationCode | unique |
| `stations` | isActive + districtId + nameEn | discovery filter |
| `trains` | trainNumber | unique |
| `trains` | isActive + status + trainType | list/search |
| `trainCoaches` | trainId + coachCode | unique |
| `trainCoaches` | trainId + isActive + coachClass | coach lookup |
| `coachSeats` | coachId + seatNumber | unique |
| `coachSeats` | coachId + row + column | unique |
| `routes` | originStationId + destinationStationId | route lookup |
| `routes` | stops.stationId + stops.stopOrder | multikey station route lookup; validate query plan |
| `schedules` | serviceDate + status + trainId | search |
| `schedules` | routeId + serviceDate + status | route/date search |
| `scheduleCoachInventories` | scheduleId + coachId | unique |
| `seatClaims` | scheduleId + coachId + seatId | unique concurrency key |
| `seatAllocations` | scheduleId + coachId + seatId + status + holdExpiresAt | conflict candidate lookup |
| `seatAllocations` | bookingId + passengerSequence | unique |
| `seatAllocations` | bookingId + status | booking detail/state transition |
| `bookings` | bookingCode | unique |
| `bookings` | userId + createdAt desc | own booking history |
| `bookings` | scheduleId + fromStopOrder + toStopOrder + status | operational list/segment lookup |
| `bookings` | userId + idempotencyKey | unique partial |
| `payments` | bookingId + createdAt desc | payment history |
| `payments` | provider + providerReference | unique partial where reference exists |
| `payments` | idempotencyKey | unique |
| `refunds` | paymentId + createdAt desc | refund history |
| `tickets` | ticketNumber | unique |
| `tickets` | bookingId | unique if exactly one ticket per booking |
| `wishlistItems` | userId + targetType + targetId | unique |
| `savedSearches` | userId + updatedAt desc | owner list |
| `savedBookingRefs` | userId + bookingId | unique |
| `travelPlans` | userId + journeyAt | planner list |
| `notifications` | userId + createdAt desc | inbox |
| `notifications` | userId + readAt + createdAt desc | unread count/list |
| `notificationJobs` | idempotencyKey | unique |
| `notificationJobs` | status + runAt | scheduler due jobs |
| `notificationJobs` | expiresAt | optional TTL only after terminal state/retention policy |
| `supportTickets` | requesterId + createdAt desc | own tickets |
| `supportTickets` | status + assignedTo + updatedAt desc | staff queue |
| `conversations` | participantIds + lastMessageAt desc | inbox |
| `messages` | conversationId + createdAt | conversation history |
| `reviews` | bookingId + userId | unique per policy |
| `auditLogs` | entityType + entityId + createdAt desc | entity audit |
| `auditLogs` | actorUserId + createdAt desc | actor audit |

## TTL rules
TTL is suitable only for disposable/retention-governed records (e.g. expired verification records if adapter does not manage them, terminal notification job payloads, short-lived security challenges). Do not TTL-delete booking, ticket, payment, refund, audit or active seat allocation records. TTL deletion is asynchronous and must never be relied on to release a seat; expiry worker performs conditional release first.

## Segment conflict query
Candidate query: exact scheduleId/coachId/seatId and status in `HELD`,`CONFIRMED`; include `holdExpiresAt > now` for HELD. Then exact overlap condition: `fromStopOrder < requestedTo && toStopOrder > requestedFrom`. MongoDB compound indexes narrow candidates but do not guarantee interval exclusion. Concurrency control is required in the transaction.
