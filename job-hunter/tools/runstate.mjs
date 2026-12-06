// What the last run looks like: the tool log, the newest results file and the agent's tokens.
// Used by the live view (live.mjs) and the replay page (replay.mjs).
import { readFile, writeFile, readdir, stat, mkdir } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { ROOT, RUNS, LIVE_LOG } from './lib.mjs';

const RESET_FILE = path.join(RUNS, 'reset.json');

export async function reset() {
  await mkdir(RUNS, { recursive: true });
  await writeFile(LIVE_LOG, '');
  await writeFile(RESET_FILE, JSON.stringify({ at: Date.now() }));
}

// Tokens: Claude Code keeps a log of each session on this computer, with the exact
// tokens of every call to the model. We read the session that ran our tools since
// the last reset. If there is none, the page falls back to an estimate.
const CLAUDE_DIR = process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
const folderName = (p) => p.replace(/[^a-zA-Z0-9]/g, '-');
const LOG_DIRS = [...new Set([ROOT, path.dirname(ROOT)])].map((p) => path.join(CLAUDE_DIR, 'projects', folderName(p)));
const OUR_TOOLS = /tools[\\/](search_boards|verify|live)\.mjs/;
const parsed = new Map(); // file -> { key, entries }

async function readSession(file, info) {
  const key = `${info.mtimeMs}:${info.size}`;
  const hit = parsed.get(file);
  if (hit && hit.key === key) return hit.entries;
  const entries = [];
  for (const line of (await readFile(file, 'utf8')).split('\n')) {
    let o;
    try { o = JSON.parse(line); } catch { continue; }
    const at = Date.parse(o.timestamp);
    const content = o.message?.content;
    if (o.type === 'user') {
      const text = typeof content === 'string' ? content
        : Array.isArray(content) ? content.filter((c) => c.type === 'text').map((c) => c.text).join('\n') : '';
      if (text) entries.push({ type: 'user', at });
    } else if (o.type === 'assistant' && o.message?.usage) {
      const u = o.message.usage;
      entries.push({
        type: 'assistant', at, id: o.message.id || o.uuid, model: o.message.model,
        ours: Array.isArray(content) && content.some((c) => c.type === 'tool_use' && OUR_TOOLS.test(c.input?.command || '')),
        input: u.input_tokens || 0, cache_read: u.cache_read_input_tokens || 0, output: u.output_tokens || 0,
        cache_write_5m: u.cache_creation ? u.cache_creation.ephemeral_5m_input_tokens || 0 : u.cache_creation_input_tokens || 0,
        cache_write_1h: u.cache_creation ? u.cache_creation.ephemeral_1h_input_tokens || 0 : 0,
      });
    }
  }
  parsed.set(file, { key, entries });
  return entries;
}

async function agentUsage(resetAt) {
  let best = null;
  for (const dir of LOG_DIRS) {
    let names = [];
    try { names = (await readdir(dir)).filter((n) => n.endsWith('.jsonl')); } catch { continue; }
    for (const n of names) {
      const file = path.join(dir, n);
      const info = await stat(file);
      if (info.mtimeMs <= resetAt || (best && info.mtimeMs <= best.mtime)) continue;
      const entries = await readSession(file, info);
      // The agent's first call to our tools since the reset (the call is logged just before the reset runs).
      const first = entries.findIndex((e) => e.ours && e.at >= resetAt - 30000);
      if (first < 0) continue;
      // The run is one turn: from the person's message before that call to their next message.
      let start = first;
      while (start > 0 && entries[start].type !== 'user') start--;
      let stop = entries.findIndex((e, i) => i > first && e.type === 'user');
      if (stop < 0) stop = entries.length;
      const calls = new Map();
      for (const e of entries.slice(start, stop)) {
        if (e.type !== 'assistant' || e.model === '<synthetic>') continue;
        const { type, ours, ...call } = e;
        calls.set(e.id, call); // a call can be logged in several pieces; keep one
      }
      best = { mtime: info.mtimeMs, session: n.replace(/\.jsonl$/, ''), start: new Date(entries[start].at).toISOString(),
        calls: [...calls.values()].map((c) => ({ ...c, at: new Date(c.at).toISOString() })) };
    }
  }
  if (!best) return null;
  const { mtime, ...usage } = best;
  return usage;
}

export async function state() {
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
  let usage = null;
  try { usage = await agentUsage(resetAt); } catch { /* no Claude Code log here: the page estimates */ }
  return { events, results, resetAt, usage };
}
