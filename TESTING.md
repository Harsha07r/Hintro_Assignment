# Testing Guide

## Running Tests

```bash
npm test                  # Run all tests
npm run test:coverage     # With coverage report
```

Tests are pure unit tests — no live MongoDB, no external API calls. They run with environment variables set in `tests/setup.js`.

---

## Test Files

| File | What it covers |
|---|---|
| `tests/unit/auth.test.js` | JWT signing and verification; bcrypt password hashing/comparison |
| `tests/unit/overdue.test.js` | Core overdue detection logic (status + dueDate rules) |
| `tests/unit/gemini.validation.test.js` | AI output schema validation (`validateAIOutput`) |
| `tests/unit/response.test.js` | `sendSuccess` and `sendError` response helpers |
| `tests/unit/telegram.test.js` | Telegram reminder message formatting |
| `tests/unit/prompt.test.js` | Prompt builder — transcript embedding, anti-hallucination instructions, citation requirement |

---

## Test Scenarios

### Auth (`auth.test.js`)

| Scenario | Expected |
|---|---|
| Sign token with user ID → verify | Decoded `id` matches |
| Verify with wrong secret | Throws |
| Verify expired token | Throws with "expired" |
| Hash password → compare with correct plain | Returns `true` |
| Hash password → compare with wrong plain | Returns `false` |

### Overdue Detection (`overdue.test.js`)

| Scenario | Expected |
|---|---|
| PENDING + past dueDate | Overdue |
| IN_PROGRESS + past dueDate | Overdue |
| COMPLETED + past dueDate | Not overdue |
| PENDING + future dueDate | Not overdue |
| IN_PROGRESS + future dueDate | Not overdue |

### AI Output Validation (`gemini.validation.test.js`)

| Scenario | Expected |
|---|---|
| All keys present and correct types | Valid |
| All arrays empty (no hallucination) | Valid |
| Missing top-level key (`decisions`) | Invalid |
| `summary` is a string instead of array | Invalid |
| `summary` item missing `text` | Invalid |
| `actionItem` missing `assignee` | Invalid |
| `actionItem` missing `citations` | Invalid |

### Response Helpers (`response.test.js`)

| Scenario | Expected |
|---|---|
| `sendSuccess` with data | `success:true`, `data` present, `traceId` set, status 200 |
| `sendSuccess` with custom status 201 | Status 201 |
| `sendError` with code + message | `success:false`, error object, status 404 |

### Telegram Formatting (`telegram.test.js`)

| Scenario | Expected |
|---|---|
| Message contains task text | ✓ |
| Message contains assignee | ✓ |
| Message contains formatted due date | ✓ |
| Message contains status | ✓ |
| Message contains "Overdue" header | ✓ |

### Prompt Builder (`prompt.test.js`)

| Scenario | Expected |
|---|---|
| Transcript entries embedded in prompt | ✓ |
| Anti-hallucination instruction present | ✓ |
| Empty-array fallback instruction present | ✓ |
| Empty transcript handled gracefully | ✓ |
| Citations requirement present | ✓ |

---

## Edge Cases Covered

- **Expired JWT** — verified throws with the correct error type
- **COMPLETED items never flagged overdue** — even with a past due date
- **Empty AI response** — empty arrays are valid; the validator accepts them
- **Malformed AI response** — missing keys or wrong types all return `false` from validator
- **Empty transcript** — prompt builder handles it with a `(No transcript provided)` placeholder

---

## Limitations

- **No integration tests** — tests do not connect to MongoDB. Integration tests with an in-memory MongoDB (e.g. `mongodb-memory-server`) would catch schema-level issues and query correctness.
- **No Groq API mocking** — `gemini.service.js` requires a live API key to run end-to-end. The service layer is tested indirectly through the output validator unit test.
- **No HTTP-layer tests** — Supertest-based route tests would cover authentication middleware, validation middleware, and the full request/response cycle. These would be the next priority for coverage improvement.
- **No cron job tests** — `reminderJob.js` depends on `ActionItem.find()` and `sendReminder()`. These would require mocking Mongoose and the Telegram service.
