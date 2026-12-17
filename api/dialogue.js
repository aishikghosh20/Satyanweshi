'use strict';

const {
  generateGeminiDialogue,
  getFallback,
  MAX_QUESTION_LENGTH
} = require('../server/dialogue-engine');

const MAX_BODY_BYTES = 24 * 1024;

function parsePayload(body) {
  let payload = body;
  if (typeof body === 'string') {
    try {
      payload = JSON.parse(body || '{}');
    } catch {
      const error = new Error('Request body must be valid JSON.');
      error.statusCode = 400;
      throw error;
    }
  }
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    const error = new Error('Request body must be a JSON object.');
    error.statusCode = 400;
    throw error;
  }
  const size = Buffer.byteLength(JSON.stringify(payload), 'utf8');
  if (size > MAX_BODY_BYTES) {
    const error = new Error('Request is too large.');
    error.statusCode = 413;
    throw error;
  }
  return payload;
}

/** Vercel Function: POST /api/dialogue */
module.exports = async function dialogueHandler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let payload;
  try {
    payload = parsePayload(req.body);
  } catch (error) {
    return res.status(error.statusCode || 400).json({ error: error.message });
  }

  const characterId = String(payload.characterId || '').trim();
  const question = String(payload.question || '').trim();
  if (!characterId) return res.status(400).json({ error: 'A character is required.' });
  if (!question || question.length > MAX_QUESTION_LENGTH) {
    return res.status(400).json({ error: `Question must be between 1 and ${MAX_QUESTION_LENGTH} characters.` });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      mode: 'offline',
      configured: false,
      reply: getFallback(characterId),
      message: 'Gemini is not configured. Use the built-in dialogue.'
    });
  }

  try {
    const result = await generateGeminiDialogue({
      apiKey,
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      payload
    });
    return res.status(200).json({ ...result, configured: true });
  } catch (error) {
    const safeMessage = error.name === 'AbortError'
      ? 'The character is taking too long to answer. Please try again.'
      : (error.status === 429
        ? 'The dialogue service is busy or its quota has been reached.'
        : 'The dialogue service could not complete this reply. The game can continue with its built-in dialogue.');
    console.error('[dialogue]', error.message);
    return res.status(502).json({ mode: 'error', configured: true, error: safeMessage });
  }
};
