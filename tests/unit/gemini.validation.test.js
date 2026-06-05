require('../setup');

// Inline copy of the validation logic from the AI service for pure unit testing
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

const validOutput = {
  summary: [{ text: 'Budget discussed', citations: [{ timestamp: '00:01' }] }],
  actionItems: [{ task: 'Write report', assignee: 'Alice', citations: [{ timestamp: '00:05' }] }],
  decisions: [{ text: 'Use Gemini', citations: [{ timestamp: '00:10' }] }],
  followUps: [{ text: 'Schedule follow-up', citations: [{ timestamp: '00:15' }] }],
};

describe('Gemini output validation', () => {
  it('accepts a fully valid output', () => {
    expect(validateAIOutput(validOutput)).toBe(true);
  });

  it('accepts empty arrays (no hallucination case)', () => {
    expect(validateAIOutput({ summary: [], actionItems: [], decisions: [], followUps: [] })).toBe(true);
  });

  it('rejects missing top-level key', () => {
    const bad = { ...validOutput };
    delete bad.decisions;
    expect(validateAIOutput(bad)).toBe(false);
  });

  it('rejects non-array top-level value', () => {
    expect(validateAIOutput({ ...validOutput, summary: 'text' })).toBe(false);
  });

  it('rejects summary item missing text', () => {
    const bad = { ...validOutput, summary: [{ citations: [] }] };
    expect(validateAIOutput(bad)).toBe(false);
  });

  it('rejects actionItem missing assignee', () => {
    const bad = {
      ...validOutput,
      actionItems: [{ task: 'Do something', citations: [] }],
    };
    expect(validateAIOutput(bad)).toBe(false);
  });

  it('rejects actionItem with missing citations array', () => {
    const bad = {
      ...validOutput,
      actionItems: [{ task: 'Do something', assignee: 'Bob' }],
    };
    expect(validateAIOutput(bad)).toBe(false);
  });
});
