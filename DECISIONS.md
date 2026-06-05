# Architecture & Technology Decisions

## Why MongoDB (over PostgreSQL / SQLite)

**Decision:** MongoDB Atlas with Mongoose ODM.

**Rationale:**
- Meeting transcripts are variable-length arrays of objects. A document model stores them naturally without joins, pivot tables, or migrations every time the transcript schema evolves.
- The `transcript`, `participants`, and `citations` sub-arrays map directly to JSON — no ORM impedance mismatch.
- Atlas offers a free tier that requires zero infrastructure setup, which is the right trade-off for a take-home project targeting quick deployment on Render.

**Trade-offs considered:**
- PostgreSQL with JSONB columns could model this equally well and adds ACID guarantees across collections. For a service where meetings and action items are always owned by the same user and there are no cross-user transactions, MongoDB's document consistency is sufficient.
- SQLite is not suitable for a cloud-deployed multi-instance service.

---

## Why JWT (over sessions / OAuth)

**Decision:** Stateless JWT stored client-side, validated on every request.

**Rationale:**
- Stateless authentication scales horizontally without a shared session store — important for Render's auto-scaling.
- No Redis dependency for session storage, keeping the stack minimal.
- Standard for REST APIs consumed by mobile or SPA clients.

**Trade-offs considered:**
- JWTs cannot be invalidated before expiry without a token blocklist (requires Redis). For this scope, a short expiry window (`7d`) plus a re-login flow is acceptable.
- Sessions with express-session + MongoDB store would allow instant revocation but add operational complexity.

---

## Why Groq + Llama 3.3 70B (over GPT-4o / Gemini / Claude)

**Decision:** Groq inference API with `llama-3.3-70b-versatile` via the `groq-sdk` package.

**Rationale:**
- Groq's free tier is generous and requires no billing setup, making it ideal for an evaluation project.
- Groq's LPU inference is extremely fast — transcript-scale prompts return in under 2 seconds, far faster than OpenAI or Gemini on similar hardware.
- `response_format: { type: 'json_object' }` enforces JSON-only output with no markdown fences, identical to OpenAI's structured output guarantee.
- `temperature: 0.1` minimises creative variation and anchors responses to the transcript.
- Llama 3.3 70B follows complex structured prompts reliably and has strong instruction-following for schema-constrained generation.

**Trade-offs considered:**
- GPT-4o has slightly stronger instruction-following for edge cases but requires paid access.
- Gemini 2.5 Flash also has a free tier but Groq's latency is lower for this use case.
- For a hallucination-resistant use case the model choice matters less than prompt design — the strict grounding prompt works well across all frontier models.

---

## Why Telegram Bot API (over Slack / email)

**Decision:** Telegram Bot API via `node-telegram-bot-api`.

**Rationale:**
- Telegram bots are free, have no workspace admin approval process, and work with a personal account.
- Setup takes under 5 minutes: create a bot, get a token, get a chat ID.
- The official `node-telegram-bot-api` package is mature and well-typed.
- No OAuth2 dance, no webhook registration required (we only send messages, polling mode disabled).

**Trade-offs considered:**
- Slack has better enterprise adoption but requires a workspace and Slack app approval flow.
- Email (nodemailer + SMTP) requires configuring an SMTP provider (SendGrid, SES) and is better suited for async reports than real-time reminders.
- SMS (Twilio) has real-time delivery but costs per message.

---

## Folder Structure Decisions

```
src/
├── config/       # Pure configuration — DB connection, Swagger spec
├── controllers/  # HTTP layer: parse request, call service/model, return response
├── services/     # External integrations with side effects (Gemini, Telegram)
├── routes/       # Express routers — URL mapping + Swagger JSDoc comments
├── models/       # Mongoose schemas — single source of truth for data shape
├── middlewares/  # Cross-cutting concerns: auth, traceId, validation, error handling
├── validators/   # express-validator rule arrays — kept separate from controllers
├── jobs/         # Cron-scheduled background work
├── utils/        # Pure utilities: logger, response builder, error types
├── prompts/      # AI prompt templates — isolated so they can be tuned independently
```

**Why separate `validators/` from `controllers/`?**
Validation rules are declarative and reusable (the same rule can apply to two routes). Keeping them in a dedicated directory makes it easy to audit what each endpoint accepts without reading controller logic.

**Why separate `prompts/`?**
Prompt engineering is iterative. Isolating prompts from service code means a domain expert can refine grounding instructions without touching business logic.

**Why `services/` vs `controllers/`?**
Controllers own the HTTP contract (status codes, request parsing, response shaping). Services own external I/O (Gemini API call, Telegram send). This separation makes unit testing controllers possible without mocking HTTP — and makes services testable without an HTTP layer.
