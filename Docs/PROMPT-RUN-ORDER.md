# Prompt run order

| ক্রম | ফাইল | লক্ষ্য | সম্পন্ন হওয়ার শর্ত |
|---|---|---|---|
| 1 | A1-Project-Foundation.agent.md | Monorepo, tooling, env | দুই app boot করে |
| 2 | A2-Database-and-Models.agent.md | MongoDB models/indexes | connection ও model tests pass |
| 3 | A3-Authentication-and-RBAC.agent.md | Better Auth, 3 roles | login/session/role tests pass |
| 4 | A4-API-Foundation.agent.md | Express API structure | health route + validation works |
| 5 | A5-Operator-Train-Management.agent.md | train, route, schedule CRUD | operator/admin CRUD works |
| 6 | A6-Search-and-Availability.agent.md | search, timetable, seats | filters + availability works |
| 7 | A7-Booking-and-Ticketing.agent.md | passenger booking & ticket | duplicate/overbooking tests pass |
| 8 | A8-User-Dashboard.agent.md | user pages/dashboard | protected user journey works |
| 9 | A9-Admin-and-Operator-Dashboards.agent.md | staff dashboards | permissions and actions work |
| 10 | A10-UX-QA-and-Release.agent.md | polish, QA, docs | acceptance checklist passes |

**প্রতিটি ধাপের শেষে:** `git status`, lint, typecheck, সংশ্লিষ্ট tests চালান এবং একটি ছোট commit করুন।
