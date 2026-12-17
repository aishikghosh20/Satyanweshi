'use strict';

/** Vercel Function: GET /api/status */
module.exports = function statusHandler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const enabled = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  return res.status(200).json({
    provider: enabled ? 'Gemini' : 'Local story fallback',
    enabled,
    model: enabled ? (process.env.GEMINI_MODEL || 'gemini-3.8-flash') : null,
    message: enabled
      ? 'AI conversations are configured. The case controller still owns all clues and story progression.'
      : 'No Gemini API key found. The game will use its built-in character dialogue.'
  });
};
