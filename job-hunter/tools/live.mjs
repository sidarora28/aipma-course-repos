// Live view of the job hunter agent. Plain Node.js, nothing to install.
// Shows each step, plus time, tokens and cost (exact from Claude Code's session log, else estimated).
// Usage: node tools/live.mjs            (then open http://localhost:4321)
//        node tools/live.mjs --reset    (clear the live log and exit)
//        node tools/live.mjs --port 5000
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT } from './lib.mjs';
import { reset, state } from './runstate.mjs';

const PAGE = path.join(ROOT, 'tools', 'live.html');
const pi = process.argv.indexOf('--port');
const PORT = (pi > -1 && Number(process.argv[pi + 1])) || 4321;

function send(res, code, type, body) {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

if (process.argv.includes('--reset')) {
  await reset();
  console.log('Live log cleared.');
  process.exit(0);
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) return send(res, 200, 'text/html; charset=utf-8', await readFile(PAGE));
    if (req.method === 'GET' && req.url === '/state') return send(res, 200, 'application/json', JSON.stringify(await state()));
    if (req.method === 'POST' && req.url === '/reset') { await reset(); return send(res, 200, 'application/json', '{"ok":true}'); }
    send(res, 404, 'text/plain', 'Not found');
  } catch (e) {
    send(res, 500, 'text/plain', String(e?.message || e));
  }
});

server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${PORT} is busy. Try: node tools/live.mjs --port 5000` : e.message);
  process.exit(1);
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Live view running at http://localhost:${PORT}`);
  console.log('Leave this window open. Run /jobhunt in Claude Code in another window. Press Ctrl+C to stop.');
});
