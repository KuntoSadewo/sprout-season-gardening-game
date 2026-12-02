// Sprout & Season — a pocket static server for local play-testing.
// `node serve.ts` serves game/ at http://localhost:8080 so the game can be
// opened in a desktop browser exactly as the grader's host would serve it.
// Development convenience only; the entry itself needs no server.

import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const port = Number(process.argv[2]) || 8080;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const rel = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const path = resolve(join(gameDir, rel));
  if (!path.startsWith(gameDir + sep) && path !== gameDir) {
    res.writeHead(403).end('outside the garden');
    return;
  }
  try {
    const body = readFileSync(path);
    res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('no such bed');
  }
}).listen(port, () => {
  console.log(`Sprout & Season is growing at http://localhost:${port}`);
});
