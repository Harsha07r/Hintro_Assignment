# AI Approach — Transcript Analysis with Groq

## Model Choice

**Groq — Llama 3.3 70B Versatile** via the `groq-sdk` package.

- `temperature: 0.1` — keeps output deterministic and grounded; near-zero creativity means the model stays close to the transcript rather than inferring or elaborating.
- `response_format: { type: 'json_object' }` — forces raw JSON output with no markdown fences, identical to OpenAI's structured output contract.

---

## Prompt Design

The prompt (`src/prompts/analyzeTranscript.js`) follows a strict structure:

1. **Role definition** — "You are a meeting analysis assistant. Your ONLY source of truth is the transcript below."
2. **Negative constraints (explicit prohibitions):**
   - Do NOT invent, infer, or assume information not in the transcript.
   - Do NOT add attendees, action items, decisions, or outcomes absent from the transcript.
   - Do NOT hallucinate.
3. **Graceful degradation rule** — "If information is absent, return empty arrays."
4. **Citation requirement** — Every output item must include `citations` referencing exact timestamps from the transcript.
5. **Formatted transcript** — Entries are rendered as `[timestamp] speaker: text` so the model can reference timestamps precisely.
6. **Output schema** — The exact JSON schema is embedded in the prompt so the model has no ambiguity about what to produce.

---

## Citation Strategy

Every item in every output array must carry a `citations` field:

```json
{
  "task": "Prepare release notes",
  "assignee": "Bob",
  "citations": [{ "timestamp": "00:05" }]
}
```

**Why citations matter:**
- They make AI output verifiable — a human reviewer can jump to the transcript timestamp and confirm the claim.
- They act as a soft enforcement mechanism: if the model cannot cite a timestamp, it should not make the claim.
- They are stored on `ActionItem` documents, creating an audit trail from the action item back to the original conversation.

The prompt instructs the model to use "exact timestamp format found in the transcript" — this prevents the model from inventing normalised timestamps that don't correspond to any real entry.

---

## Hallucination Prevention

Four layers of defence:

| Layer | Mechanism |
|---|---|
| Prompt-level | Explicit "do NOT" prohibitions; grounding instruction: "ONLY source of truth is the transcript" |
| Temperature | `0.1` — minimises creative generation |
| Output schema | Structured JSON response; model must map claims to transcript positions |
| Post-processing | `validateAIOutput()` checks schema integrity before the response is returned; malformed output triggers `AI_INVALID_RESPONSE` error |

---

## Output Validation

`src/services/gemini.service.js` applies `validateAIOutput()` after every Groq call:

1. All four top-level keys (`summary`, `actionItems`, `decisions`, `followUps`) must be arrays.
2. Each `summary` / `decisions` / `followUps` item must have `text` (string) and `citations` (array).
3. Each `actionItem` must have `task` (string), `assignee` (string), and `citations` (array).

If validation fails, the service throws `AppError(AI_INVALID_RESPONSE, ...)` which propagates to the global error handler and returns a `502` to the client — the service never silently passes malformed AI output downstream.

---

## Action Item Persistence

When the `POST /api/meetings/:id/analyze` endpoint receives a valid AI response, action items with a non-empty `task` and `assignee` are automatically saved to the `ActionItem` collection with:
- `dueDate` defaulting to 7 days from analysis time (can be updated via `PATCH /api/action-items/:id/status`).
- `citations` copied from the AI output, preserving the transcript link.

---

## Limitations

1. **Timestamp format dependency** — The citation strategy relies on the transcript having consistent, unique timestamps. Duplicate or missing timestamps weaken citation quality.
2. **Long transcripts** — Very long meetings (>50 entries) may approach model context limits. The current implementation sends the full transcript; a chunking/summarisation strategy would be needed for multi-hour meetings.
3. **Language** — The prompt is written in English. Non-English transcripts may produce lower quality output.
4. **Model drift** — Groq model versions can change. Output validation provides a safety net, but prompt tuning may be needed after major model updates.
5. **No retry logic** — A single Groq call is made; transient API errors return a `502`. Production use would benefit from exponential backoff retry.
