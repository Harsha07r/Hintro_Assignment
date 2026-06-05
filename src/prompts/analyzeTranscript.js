/**
 * Builds the Groq prompt for transcript analysis.
 * Strict grounding: the model is instructed to use ONLY transcript information
 * and must cite every claim with the original timestamp.
 */
const buildAnalysisPrompt = (transcript) => {
  const formattedTranscript = transcript
    .map((entry) => `[${entry.timestamp}] ${entry.speaker}: ${entry.text}`)
    .join('\n');

  return `You are a meeting analysis assistant. Your ONLY source of truth is the transcript below.

STRICT RULES — NEVER VIOLATE:
1. Do NOT invent, infer, or assume any information not explicitly stated in the transcript.
2. Do NOT add attendees, action items, decisions, or outcomes that are not clearly present.
3. Do NOT hallucinate. If information is absent or unclear, return an empty array for that field.
4. Every item in every array MUST include citations referencing exact timestamps from the transcript.
5. Citations must use the exact timestamp format found in the transcript (e.g. "00:05", "01:32").
6. If the transcript is empty or too short to extract meaningful data, return empty arrays.

TRANSCRIPT:
${formattedTranscript || '(No transcript provided)'}

Respond ONLY with a valid JSON object matching this exact schema — no markdown, no code fences, no explanation:

{
  "summary": [
    {
      "text": "<one sentence summarizing a key topic discussed>",
      "citations": [{"timestamp": "<exact timestamp from transcript>"}]
    }
  ],
  "actionItems": [
    {
      "task": "<specific task explicitly assigned>",
      "assignee": "<person explicitly named as responsible>",
      "citations": [{"timestamp": "<exact timestamp from transcript>"}]
    }
  ],
  "decisions": [
    {
      "text": "<decision explicitly made in the meeting>",
      "citations": [{"timestamp": "<exact timestamp from transcript>"}]
    }
  ],
  "followUps": [
    {
      "text": "<follow-up action or topic explicitly mentioned>",
      "citations": [{"timestamp": "<exact timestamp from transcript>"}]
    }
  ]
}`;
};

module.exports = { buildAnalysisPrompt };
