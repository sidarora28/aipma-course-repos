// Build a page that replays the last run (steps, open jobs, time, tokens, cost), to publish as an artifact.
// Usage: node tools/replay.mjs     (writes runs/replay.html and prints where to publish it)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, RUNS, print } from './lib.mjs';
import { state } from './runstate.mjs';

// The artifact the replay page is published to. Change these if you publish your own copy.
const ARTIFACT = { slug: 'bcf79ae6-5e8b-44df-97c6-789120b9fdd3', title: 'Job Hunter' };

const st = await state();
if (!st.events.some((e) => e.phase === 'start')) {
  print({ error: 'No run since the last reset. Run the job hunter first.' });
  process.exit(1);
}
const day = new Date(st.events[0].at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const snapshot = {
  label: `Last run, ${day}`,
  realTime: true, // these are the real times of a real agent run
  events: st.events,
  results: st.results,
  usage: st.usage && { start: st.usage.start, calls: st.usage.calls },
};
const anchor = '<script>\n{\nconst GOAL';
const page = await readFile(path.join(ROOT, 'tools', 'live.html'), 'utf8');
if (!page.includes(anchor)) {
  print({ error: 'tools/live.html has changed shape, so the replay could not be added to it.' });
  process.exit(1);
}
const html = page.replace(anchor, `<script>window.SNAPSHOT=${JSON.stringify(snapshot).replace(/<\//g, '<\\/')};</script>\n${anchor}`);
await mkdir(RUNS, { recursive: true });
const out = path.join(RUNS, 'replay.html');
await writeFile(out, html);
print({
  page: out,
  artifact_slug: ARTIFACT.slug,
  artifact_title: ARTIFACT.title,
  tokens: st.usage ? 'exact, from this Claude Code session' : 'estimated (no Claude Code log found)',
  next: 'Publish the page as a new version of that artifact: read its live version first, then publish this file as index.html.',
});
