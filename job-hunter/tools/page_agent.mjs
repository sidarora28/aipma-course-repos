// Build a page that runs the job hunter agent by itself, to publish as an artifact.
// Claude does the thinking from the page; the tools search a copy of every job board, taken now.
// Usage: node tools/page_agent.mjs   (writes runs/page-agent/index.html and runs/page-agent/jobs.json)
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, RUNS, loadJson, readFeed, readBoard, errorText, BOARD_LABEL, print } from './lib.mjs';

const KEEP_DAYS = 45; // the agent widens to 30 days at most
const sources = await loadJson('sources.json');
const companies = await loadJson('companies.json');
const tasks = [
  ...(sources.feeds || []).map((feed) => ({ name: feed.name, kind: 'site', run: () => readFeed(feed, '') })),
  ...Object.entries(companies).filter(([p]) => BOARD_LABEL[p]).flatMap(([p, slugs]) =>
    [...new Set(slugs)].map((slug) => ({ name: `${slug} (${BOARD_LABEL[p]})`, kind: 'board', run: () => readBoard(p, slug) }))),
];
const results = await Promise.all(tasks.map(async (t) => {
  try { return { t, jobs: await t.run() }; } catch (e) { return { t, error: errorText(e) }; }
}));
const cutoff = Date.now() - KEEP_DAYS * 864e5;
const data = { taken: new Date().toISOString(), sources: [], jobs: [] };
results.forEach(({ t, jobs, error }, s) => {
  data.sources.push(error ? { name: t.name, kind: t.kind, error } : { name: t.name, kind: t.kind });
  for (const j of jobs || []) {
    if (j.posted && j.posted.getTime() < cutoff) continue;
    data.jobs.push({ t: j.title, u: j.url, c: j.company, l: j.locations, r: j.remote ? 1 : 0, p: j.posted ? j.posted.toISOString() : null, s });
  }
});

// The page uses the same matching rules as the tools: copy them out of lib.mjs.
const lib = await readFile(path.join(ROOT, 'tools', 'lib.mjs'), 'utf8');
const cut = (from, to) => { const a = lib.indexOf(from), b = to ? lib.indexOf(to, a) : lib.length; if (a < 0 || b < 0) throw new Error(`lib.mjs: could not find ${from}`); return lib.slice(a, b); };
const match = ['const DAY_MS', cut('export function norm', 'function pick('), cut('export function toDate', 'export function isoDay'), cut('const AI_WORDS')]
  .map((x) => (x === 'const DAY_MS' ? 'const DAY_MS = 24 * 60 * 60 * 1000;\n' : x)).join('\n').replace(/^export /gm, '');
const matchScript = `<script>window.PAGE_AGENT={data:'jobs.json'};window.MATCH=(()=>{\n${match}\nreturn {norm,daysAgo,roleMatches,describePlace,placeFits,personLevel,levelFit,levelName};})();</script>`;

const anchor = '<script>\n{\nconst GOAL';
const page = await readFile(path.join(ROOT, 'tools', 'live.html'), 'utf8');
if (!page.includes(anchor)) { print({ error: 'tools/live.html has changed shape.' }); process.exit(1); }
const out = path.join(RUNS, 'page-agent');
await mkdir(out, { recursive: true });
await writeFile(path.join(out, 'index.html'), page.replace(anchor, matchScript.replace(/<\/(?!script>$)/g, '<\\/') + '\n' + anchor));
await writeFile(path.join(out, 'jobs.json'), JSON.stringify(data));
print({ folder: out, jobs: data.jobs.length, sources: data.sources.length, failed: data.sources.filter((s) => s.error).map((s) => s.name), taken: data.taken });
