const Groq = require('groq-sdk');
const { buildAnalysisPrompt } = require('../prompts/analyzeTranscript');
const { AppError, ERROR_CODES } = require('../utils/errors');
const logger = require('../utils/logger');

const REQUIRED_KEYS = ['summary', 'actionItems', 'decisions', 'followUps'];

const validateAIOutput = (parsed) => {
  for (const key of REQUIRED_KEYS) {
    if (!Array.isArray(parsed[key])) return false;
  }
  for (const item of parsed.summary) {
    if (typeof item.text !== 'string' || !Array.isArray(item.citations)) return false;
  }
  for (const item of parsed.actionItems) {
    if (typeof item.task !== 'string' || typeof item.assignee !== 'string' || !Array.isArray(item.citations)) return false;
  }
  for (const item of parsed.decisions) {
    if (typeof item.text !== 'string' || !Array.isArray(item.citations)) return false;
  }
  for (const item of parsed.followUps) {
    if (typeof item.text !== 'string' || !Array.isArray(item.citations)) return false;
  }
  return true;
};

const analyzeTranscript = async (transcript, traceId) => {
  if (!process.env.GROQ_API_KEY) {
    throw new AppError(ERROR_CODES.AI_GENERATION_ERROR, 'Groq API key is not configured', 500);
  }

  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const prompt = buildAnalysisPrompt(transcript);

  logger.info('Sending transcript to Groq for analysis', { traceId, transcriptLength: transcript.length });

  let rawText;
  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.1,
      max_tokens: 2048,
    });
    rawText = completion.choices[0].message.content;
  } catch (err) {
    logger.error('Groq API call failed', { traceId, error: err.message });
    throw new AppError(ERROR_CODES.AI_GENERATION_ERROR, 'Failed to communicate with AI service', 502);
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    logger.error('Failed to parse Groq response as JSON', { traceId, raw: rawText.slice(0, 300) });
    throw new AppError(ERROR_CODES.AI_INVALID_RESPONSE, 'AI returned malformed output', 502);
  }

  if (!validateAIOutput(parsed)) {
    logger.error('Groq response failed schema validation', { traceId });
    throw new AppError(ERROR_CODES.AI_INVALID_RESPONSE, 'AI output did not match expected schema', 502);
  }

  logger.info('Groq analysis complete', {
    traceId,
    summaryCount: parsed.summary.length,
    actionItemsCount: parsed.actionItems.length,
    decisionsCount: parsed.decisions.length,
    followUpsCount: parsed.followUps.length,
  });

  return parsed;
};

module.exports = { analyzeTranscript };
