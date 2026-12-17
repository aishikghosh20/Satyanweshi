'use strict';

const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');
const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');

const projectRoot = path.resolve(__dirname, '..');
let serverProcess;
let baseUrl;
let serverOutput = '';

function findFreePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.once('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const port = probe.address().port;
      probe.close((error) => error ? reject(error) : resolve(port));
    });
  });
}

async function waitForServer(url, timeoutMs = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.status) return response;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error(`Local server did not start in time. Output:\n${serverOutput}`);
}

before(async () => {
  const port = await findFreePort();
  baseUrl = `http://127.0.0.1:${port}`;
  const env = { ...process.env, PORT: String(port) };
  delete env.GEMINI_API_KEY;
  delete env.GEMINI_MODEL;

  serverProcess = spawn(process.execPath, ['server.js'], {
    cwd: projectRoot,
    env,
    stdio: ['ignore', 'pipe', 'pipe']
  });
  serverProcess.stdout.on('data', (chunk) => { serverOutput += chunk.toString(); });
  serverProcess.stderr.on('data', (chunk) => { serverOutput += chunk.toString(); });
  await waitForServer(`${baseUrl}/api/status`);
});

after(() => {
  if (serverProcess && !serverProcess.killed) serverProcess.kill('SIGTERM');
});

test('serves the game shell and browser modules', async () => {
  const page = await fetch(`${baseUrl}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /Satyanweshi/);

  const moduleResponse = await fetch(`${baseUrl}/src/main.js`);
  assert.equal(moduleResponse.status, 200);
  assert.match(moduleResponse.headers.get('content-type'), /javascript/);
});

test('reports offline dialogue mode without exposing configuration secrets', async () => {
  const response = await fetch(`${baseUrl}/api/status`);
  assert.equal(response.status, 200);
  const status = await response.json();
  assert.equal(status.enabled, false);
  assert.equal(status.provider, 'Local story fallback');
  assert.equal(JSON.stringify(status).includes('GEMINI_API_KEY'), false);
});

test('uses character fallback dialogue when no API key is configured', async () => {
  const response = await fetch(`${baseUrl}/api/dialogue`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ characterId: 'nishanath', question: 'আপনি কী জানেন?' })
  });
  assert.equal(response.status, 503);
  const result = await response.json();
  assert.equal(result.mode, 'offline');
  assert.equal(result.configured, false);
  assert.ok(result.reply.length > 10);
});

test('does not expose server files or environment files', async () => {
  for (const pathname of ['/server.js', '/server/dialogue-engine.js', '/.env', '/.git/config']) {
    const response = await fetch(`${baseUrl}${pathname}`);
    assert.equal(response.status, 404, `${pathname} should be private`);
  }
});

test('rejects unsupported methods and unknown API routes', async () => {
  const postPage = await fetch(`${baseUrl}/`, { method: 'POST' });
  assert.equal(postPage.status, 405);

  const unknownApi = await fetch(`${baseUrl}/api/not-a-route`);
  assert.equal(unknownApi.status, 404);
});
