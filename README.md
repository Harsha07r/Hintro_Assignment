# Meeting Intelligence Service

A production-quality Node.js/Express backend that turns raw meeting transcripts into structured intelligence: AI-generated summaries, action items, decisions, and follow-up suggestions — with automated overdue reminders via Telegram.

---

## Features

- JWT authentication (register / login)
- Meeting CRUD with paginated listing
- AI transcript analysis via Gemini 2.5 Flash (grounded, citation-backed, hallucination-resistant)
- Action item tracking with status lifecycle (PENDING → IN_PROGRESS → COMPLETED)
- Overdue detection endpoint
- Hourly cron job with Telegram Bot reminders and full reminder history
- Unified response envelope with trace IDs on every request
- Structured logging (Winston + Morgan)
- Input validation via express-validator
- Swagger / OpenAPI documentation at `/api-docs`
- Render-ready deployment config

---

## Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| AI | Groq — Llama 3.3 70B Versatile (`groq-sdk`) |
| Notifications | Telegram Bot API |
| Scheduler | node-cron |
| Validation | express-validator |
| Logging | Winston + Morgan |
| Docs | Swagger UI (swagger-jsdoc) |
| Testing | Jest + Supertest |

---

## Project Structure

```
src/
├── config/          # DB connection, Swagger spec
├── controllers/     # Request handlers (auth, meeting, actionItem)
├── services/        # Gemini AI, Telegram
├── routes/          # Express routers with JSDoc Swagger comments
├── models/          # Mongoose schemas (User, Meeting, ActionItem, ReminderHistory)
├── middlewares/     # traceId, auth guard, error handler, request logger, validate
├── validators/      # express-validator rule arrays
├── jobs/            # node-cron reminder job
├── utils/           # logger, response helpers, error codes
├── prompts/         # Gemini prompt builder
├── docs/            # (additional Swagger schema components if needed)
├── app.js           # Express app wiring
└── server.js        # DB connect + server boot
tests/
├── setup.js         # Test env vars
└── unit/            # Pure unit tests (no DB required)
```

---

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | HTTP port (default: `3000`) |
| `NODE_ENV` | `development` / `production` / `test` |
| `MONGODB_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret key for signing JWTs (use a long random string) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`) |
| `GROQ_API_KEY` | Groq API key (console.groq.com) |
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather |
| `TELEGRAM_CHAT_ID` | Chat/group ID to send reminders to |
| `LOG_LEVEL` | Winston log level (`info`, `debug`, `warn`) |
| `DEPLOYED_URL` | Your Render URL (used in Swagger server list) |

### Getting a Telegram Chat ID

1. Create a bot via [@BotFather](https://t.me/botfather), copy the token.
2. Send any message to your bot.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` — the `chat.id` field is your `TELEGRAM_CHAT_ID`.

---

## Local Setup

```bash
# 1. Clone the repo
git clone https://github.com/harsha/meeting-intelligence-service.git
cd meeting-intelligence-service

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your real values

# 4. Start development server (with hot reload)
npm run dev

# 5. Open API docs
open http://localhost:3000/api-docs
```

---

## Running Tests

```bash
# Run all unit tests
npm test

# With coverage report
npm run test:coverage
```

Tests are pure unit tests that do not require a live MongoDB or external API keys.

---

## API Quick Reference

All responses follow the unified envelope:

```json
// Success
{ "traceId": "...", "success": true, "data": {} }

// Error
{ "traceId": "...", "success": false, "error": { "code": "...", "message": "..." } }
```

### Authentication

```bash
# Register
POST /api/auth/register
{ "name": "Harsha", "email": "h@example.com", "password": "secret123" }

# Login → returns { token, user }
POST /api/auth/login
{ "email": "h@example.com", "password": "secret123" }
```

### Meetings

```bash
# Create
POST /api/meetings
Authorization: Bearer <token>
{
  "title": "Q3 Planning",
  "meetingDate": "2026-06-10T10:00:00Z",
  "participants": ["alice@co.com", "bob@co.com"],
  "transcript": [
    { "timestamp": "00:00", "speaker": "Alice", "text": "Let's review the roadmap." },
    { "timestamp": "00:05", "speaker": "Bob", "text": "I'll prepare the slide deck by Friday." }
  ]
}

# List (paginated)
GET /api/meetings?page=1&limit=10
Authorization: Bearer <token>

# Get by ID
GET /api/meetings/:id
Authorization: Bearer <token>

# AI Analysis
POST /api/meetings/:id/analyze
Authorization: Bearer <token>
```

### Action Items

```bash
# Create
POST /api/action-items
Authorization: Bearer <token>
{ "task": "Prepare release notes", "assignee": "Alice", "dueDate": "2026-06-20T00:00:00Z", "meetingId": "<id>" }

# List (with filters)
GET /api/action-items?status=PENDING&assignee=Alice&meetingId=<id>
Authorization: Bearer <token>

# Update status
PATCH /api/action-items/:id/status
Authorization: Bearer <token>
{ "status": "IN_PROGRESS" }

# Overdue items
GET /api/action-items/overdue
Authorization: Bearer <token>
```

### Other

```bash
GET /health              # { "status": "UP" }
GET /api/evaluation      # Candidate metadata
GET /api-docs            # Swagger UI
```

---

## Deployment to Render

1. Push the repo to GitHub.
2. In Render, create a new **Web Service** from the repo.
3. Set the **Start Command** to `npm start`.
4. Add all environment variables from `.env.example` in the Render dashboard.
5. Render will auto-deploy on every push to `main`.

Alternatively, the included `render.yaml` supports one-click infrastructure-as-code deployment.

---

## Health & Monitoring

- `GET /health` returns `{"status":"UP"}` — use this as the Render health check URL.
- Every request gets a `x-trace-id` response header for distributed tracing.
- All logs include `traceId`, `method`, `path`, `status`, and `timestamp`.
