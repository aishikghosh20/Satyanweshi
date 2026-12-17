'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const statusHandler = require('../api/status');
const dialogueHandler = require('../api/dialogue');

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(name, value) { this.headers[name.toLowerCase()] = value; return this; },
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

test('Vercel status function reports offline mode without exposing secrets', () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const req = { method: 'GET' };
  const res = mockResponse();
  statusHandler(req, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.enabled, false);
  assert.equal(res.body.provider, 'Local story fallback');
  assert.equal(JSON.stringify(res.body).includes('GEMINI_API_KEY'), false);
  if (previous !== undefined) process.env.GEMINI_API_KEY = previous;
});

test('Vercel status function rejects unsupported methods', () => {
  const res = mockResponse();
  statusHandler({ method: 'POST' }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'GET');
});

test('Vercel dialogue function uses character-specific offline fallback', async () => {
  const previous = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  const req = {
    method: 'POST',
    body: { characterId: 'nishanath', question: 'আপনি কী জানেন?' }
  };
  const res = mockResponse();
  await dialogueHandler(req, res);
  assert.equal(res.statusCode, 503);
  assert.equal(res.body.mode, 'offline');
  assert.equal(res.body.configured, false);
  assert.ok(res.body.reply.length > 10);
  if (previous !== undefined) process.env.GEMINI_API_KEY = previous;
});

test('Vercel dialogue function rejects malformed and oversized questions', async () => {
  const malformed = mockResponse();
  await dialogueHandler({ method: 'POST', body: '{bad json' }, malformed);
  assert.equal(malformed.statusCode, 400);

  const tooLong = mockResponse();
  await dialogueHandler({ method: 'POST', body: { characterId: 'nishanath', question: 'x'.repeat(501) } }, tooLong);
  assert.equal(tooLong.statusCode, 400);
});

test('Vercel dialogue function rejects unsupported methods', async () => {
  const res = mockResponse();
  await dialogueHandler({ method: 'GET' }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.allow, 'POST');
});
