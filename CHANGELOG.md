# Changelog

All notable changes to this project are documented here.

---

## [1.0.0] — 2026-06-05

### Added

**Authentication**
- `POST /api/auth/register` — user registration with bcrypt password hashing
- `POST /api/auth/login` — JWT-based login
- JWT middleware (`src/middlewares/auth.js`) protecting all non-public routes

**Meetings**
- `POST /api/meetings` — create meeting with title, participants, date, and transcript
- `GET /api/meetings` — list meetings with cursor-based pagination (`?page=&limit=`)
- `GET /api/meetings/:id` — get meeting detail
- `POST /api/meetings/:id/analyze` — Groq (Llama 3.3 70B Versatile) transcript analysis with summary, action items, decisions, and follow-ups; auto-persists extracted action items

**Action Items**
- `POST /api/action-items` — create action item linked to a meeting
- `GET /api/action-items` — list with filters (`?status=`, `?assignee=`, `?meetingId=`)
- `PATCH /api/action-items/:id/status` — update status (PENDING / IN_PROGRESS / COMPLETED)
- `GET /api/action-items/overdue` — return all non-completed items past their due date

**Infrastructure**
- Trace ID middleware — UUID per request, propagated to logs and response headers
- Unified response envelope `{ traceId, success, data }` / `{ traceId, success, error }`
- Centralized error handler covering Mongoose validation errors, duplicate keys, cast errors, operational errors, and unknown errors
- Winston structured logging with Morgan HTTP request logging
- express-validator input validation on all mutation endpoints
- Swagger UI at `/api-docs` with full endpoint documentation
- `GET /health` — `{"status":"UP"}`
- `GET /api/evaluation` — candidate metadata

**Background Jobs**
- `src/jobs/reminderJob.js` — node-cron hourly job: finds overdue action items, sends Telegram reminders, records `ReminderHistory`

**Database Models**
- `User` — name, email (unique), bcrypt-hashed password
- `Meeting` — title, participants, meetingDate, transcript (timestamped entries), createdBy
- `ActionItem` — task, assignee, dueDate, status enum, meetingId FK, citations
- `ReminderHistory` — actionItemId, sentAt, channel, message

**Tests**
- Unit tests: JWT signing, bcrypt hashing, overdue logic, AI output validation, response helpers, Telegram formatting, prompt builder

**Documentation**
- `README.md` — setup, env vars, API reference, deployment guide
- `DECISIONS.md` — technology choices with alternatives and trade-offs
- `AI_APPROACH.md` — prompt design, citation strategy, hallucination prevention, validation
- `TESTING.md` — test scenarios and edge cases
- `CHECKLIST.md` — implementation status
- `render.yaml` — Render deployment manifest
