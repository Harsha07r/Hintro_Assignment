require('../setup');

const { buildAnalysisPrompt } = require('../../src/prompts/analyzeTranscript');

describe('buildAnalysisPrompt', () => {
  const transcript = [
    { timestamp: '00:01', speaker: 'Alice', text: 'We need to ship the feature by Friday.' },
    { timestamp: '00:05', speaker: 'Bob', text: 'I will write the release notes.' },
  ];

  it('embeds transcript entries in the prompt', () => {
    const prompt = buildAnalysisPrompt(transcript);
    expect(prompt).toContain('[00:01] Alice: We need to ship the feature by Friday.');
    expect(prompt).toContain('[00:05] Bob: I will write the release notes.');
  });

  it('instructs the model not to hallucinate', () => {
    const prompt = buildAnalysisPrompt(transcript);
    expect(prompt.toLowerCase()).toContain('hallucinate');
  });

  it('instructs to return empty arrays when info absent', () => {
    const prompt = buildAnalysisPrompt(transcript);
    expect(prompt).toContain('empty array');
  });

  it('handles an empty transcript gracefully', () => {
    const prompt = buildAnalysisPrompt([]);
    expect(prompt).toContain('No transcript provided');
  });

  it('requires citations in output', () => {
    const prompt = buildAnalysisPrompt(transcript);
    expect(prompt).toContain('citations');
  });
});
