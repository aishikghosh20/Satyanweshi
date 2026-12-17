'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const output = path.join(root, 'public');

function copyRequired(sourceName) {
  const source = path.join(root, sourceName);
  const destination = path.join(output, sourceName);
  if (!fs.existsSync(source)) {
    throw new Error(`Required build input is missing: ${sourceName}`);
  }
  fs.cpSync(source, destination, { recursive: true });
}

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });
copyRequired('index.html');
copyRequired('src');
copyRequired('assets');
console.log('Vercel static output created in ./public');
