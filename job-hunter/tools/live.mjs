// Live view of the job hunter agent. Plain Node.js, nothing to install.
// Usage: node tools/live.mjs            (then open http://localhost:4321)
//        node tools/live.mjs --reset    (clear the live log and exit)
//        node tools/live.mjs --port 5000
import http from 'node:http';
import { readFile, writeFile, readdir, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, RUNS, LIVE_LOG } from './lib.mjs';

const RESET_FILE = path.join(RUNS, 'reset.json');
const PAGE = path.join(ROOT, 'tools', 'live.html');
const pi = process.argv.indexOf('--port');
const PORT = (pi > -1 && Number(process.argv[pi + 1])) || 4321;

async function reset() {
  await mkdir(RUNS, { recursive: true });
  await writeFile(LIVE_LOG, '');
  await writeFile(RESET_FILE, JSON.stringify({ at: Date.now() }));
}

async function state() {
  let events = [];
  try {
    events = (await readFile(LIVE_LOG, 'utf8')).split('\n').filter(Boolean)
      .map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { /* no runs yet */ }
  let resetAt = 0;
  try { resetAt = JSON.parse(await readFile(RESET_FILE, 'utf8')).at || 0; } catch { /* never reset */ }
  // Show the newest results file saved since the last reset.
  let results = null;
  try {
    let best = null;
    for (const f of (await readdir(ROOT)).filter((n) => /^results-.*\.md$/.test(n))) {
      const s = await stat(path.join(ROOT, f));
      if (s.mtimeMs > resetAt && (!best || s.mtimeMs > best.m)) best = { f, m: s.mtimeMs };
    }
    if (best) results = { file: best.f, saved: new Date(best.m).toISOString(), text: await readFile(path.join(ROOT, best.f), 'utf8') };
  } catch { /* no results yet */ }
  return { events, results, resetAt };
}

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
