'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  buildDialoguePrompt,
  parseDialogueOutput,
  extractOutputText,
  generateGeminiDialogue,
  normaliseHistory
} = require('../server/dialogue-engine');

test('builds a character-specific prompt with bounded recent history', () => {
  const built = buildDialoguePrompt({
    characterId: 'bijoy',
    question: 'Kaku ki ekhono chintay achhen?',
    location: 'Rose Nursery',
    day: 1,
    gameTime: '10:15 AM',
    history: Array.from({ length: 16 }, (_, index) => ({ speaker: 'Byomkesh', text: `Question ${index}` })),
    gameState: { recordedLeads: [], discoveredClues: [], playerNotes: [] }
  });
  assert.match(built.prompt, /young Bengali man from Calcutta/i);
  assert.match(built.prompt, /Nishanath’s nephew/i);
  assert.match(built.prompt, /Kaku ki ekhono chintay achhen/);
  assert.equal(normaliseHistory(Array.from({ length: 20 }, (_, i) => ({ speaker: 'A', text: String(i) }))).length, 12);
});

test('does not pass conditional knowledge before the player records the relevant lead', () => {
  const before = buildDialoguePrompt({ characterId: 'nepal', question: 'What are the margin notes?', gameState: { recordedLeads: [] } });
  assert.doesNotMatch(before.prompt, /fuller working calculations separately on the rear desk/i);
  const after = buildDialoguePrompt({ characterId: 'nepal', question: 'What are the margin notes?', gameState: { recordedLeads: ['lab-notation'] } });
  assert.match(after.prompt, /fuller working calculations separately on the rear desk/i);
});

test('refuses unknown character IDs', () => {
  assert.throws(() => buildDialoguePrompt({ characterId: 'unknown', question: 'Hello' }), /Unknown resident/);
});

test('parses structured dialogue and clamps unknown emotions', () => {
  const result = parseDialogueOutput(JSON.stringify({
    reply: 'আচ্ছা, Mr. Bakshi… একটু ভেবে বলি।',
    stage_direction: 'He folds his hands and looks towards the garden.',
    emotion: 'mysterious-but-not-allowed'
  }));
  assert.equal(result.reply, 'আচ্ছা, Mr. Bakshi… একটু ভেবে বলি।');
  assert.equal(result.emotion, 'calm');
  assert.match(result.stageDirection, /garden/);
});

test('extracts model output text from an Interactions API response', () => {
  const text = extractOutputText({
    steps: [
      { type: 'thought', content: [{ type: 'text', text: 'not for display' }] },
      { type: 'model_output', content: [{ type: 'text', text: '{"reply":"Yes."}' }] }
    ]
  });
  assert.equal(text, '{"reply":"Yes."}');
});

test('uses the current Interactions REST contract and keeps API key server-side', async () => {
  let capturedUrl = '';
  let capturedOptions = null;
  const mockFetch = async (url, options) => {
    capturedUrl = url;
    capturedOptions = options;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify({ reply: 'Bujhlen, Mr. Bakshi…', stage_direction: 'He pauses.', emotion: 'hesitant' }) }] }]
      })
    };
  };
  const result = await generateGeminiDialogue({
    apiKey: 'test-key-never-returned',
    model: 'gemini-3.8-flash',
    fetchImpl: mockFetch,
    payload: { characterId: 'nishanath', question: 'What happened to the car parts?', gameState: {} }
  });
  assert.equal(capturedUrl, 'https://generativelanguage.googleapis.com/v1beta/interactions');
  assert.equal(capturedOptions.headers['x-goog-api-key'], 'test-key-never-returned');
  const body = JSON.parse(capturedOptions.body);
  assert.equal(body.model, 'gemini-3.8-flash');
  assert.equal(body.store, false);
  assert.ok(body.system_instruction);
  assert.ok(body.response_format.schema.properties.reply);
  assert.equal(result.reply, 'Bujhlen, Mr. Bakshi…');
  assert.equal(result.mode, 'ai');
  assert.equal(JSON.stringify(result).includes('test-key-never-returned'), false);
});
