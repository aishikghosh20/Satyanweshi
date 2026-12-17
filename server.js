'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { generateGeminiDialogue, getFallback, MAX_QUESTION_LENGTH } = require('./server/dialogue-engine');

const ROOT = __dirname;
const MAX_BODY_BYTES = 24 * 1024;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp'
};

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (process.env[match[1]] === undefined) process.env[match[1]] = value;
  }
}

loadDotEnv();
const PORT = Number(process.env.PORT || 4173);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request is too large.'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        reject(Object.assign(new Error('Request body must be valid JSON.'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function sendFile(req, res, pathname) {
  // Never expose server code, environment files, hidden files or repository metadata.
  if (pathname.startsWith('/.') || pathname === '/server.js' || pathname.startsWith('/server/') || pathname.startsWith('/.git/')) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  const resolved = path.resolve(ROOT, `.${pathname}`);
  if (!resolved.startsWith(ROOT + path.sep) && resolved !== path.join(ROOT, 'index.html')) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(resolved, (error, data) => {
    if (error) {
      if (error.code === 'ENOENT') {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('Not found');
      }
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Server error');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(resolved).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

async function handleApi(req, res, pathname) {
  if (pathname === '/api/status' && req.method === 'GET') {
    const enabled = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
    return sendJson(res, 200, {
      provider: enabled ? 'Gemini' : 'Local story fallback',
      enabled,
      model: enabled ? (process.env.GEMINI_MODEL || 'gemini-3.8-flash') : null,
      message: enabled
        ? 'AI conversations are configured. The case controller still owns all clues and story progression.'
        : 'No Gemini API key found. The game will use its built-in character dialogue.'
    });
  }

  if (pathname === '/api/dialogue' && req.method === 'POST') {
    const payload = await readJsonBody(req);
    const characterId = String(payload.characterId || '').trim();
    const question = String(payload.question || '').trim();
    if (!characterId) return sendJson(res, 400, { error: 'A character is required.' });
    if (!question || question.length > MAX_QUESTION_LENGTH) {
      return sendJson(res, 400, { error: `Question must be between 1 and ${MAX_QUESTION_LENGTH} characters.` });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return sendJson(res, 503, {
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
      return sendJson(res, 200, { ...result, configured: true });
    } catch (error) {
      const safeMessage = error.name === 'AbortError'
        ? 'The character is taking too long to answer. Please try again.'
        : (error.status === 429
          ? 'The dialogue service is busy or its quota has been reached.'
          : 'The dialogue service could not complete this reply. The game can continue with its built-in dialogue.');
      console.error('[dialogue]', error.message);
      return sendJson(res, 502, { mode: 'error', configured: true, error: safeMessage });
    }
  }

  return sendJson(res, 404, { error: 'API route not found.' });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try {
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch {
    res.writeHead(400);
    return res.end('Bad request');
  }

  if (pathname.startsWith('/api/')) {
    try {
      await handleApi(req, res, pathname);
    } catch (error) {
      if (!res.headersSent) sendJson(res, error.statusCode || 500, { error: error.message || 'Server error.' });
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end('Method not allowed');
  }

  if (pathname === '/') pathname = '/index.html';
  sendFile(req, res, pathname);
});

server.listen(PORT, '0.0.0.0', () => {
  const aiConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  console.log('\n  SATYANWESHI · THE CHIRIYAKHANA CASE');
  console.log(`  Local game: http://localhost:${PORT}`);
  console.log(`  Dialogue: ${aiConfigured ? `Gemini (${process.env.GEMINI_MODEL || 'gemini-3.8-flash'})` : 'Built-in story fallback'}`);
  console.log('  Press Ctrl+C to stop the server.\n');
});
