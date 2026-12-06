// Check whether job postings are still open.
// Usage: node tools/verify.mjs URL1 URL2 ... (at most 8 URLs per call) [--why "REASON"]
// --why is the agent's one-sentence reason, shown in the live view.
import { get, getJson, print, errorText, toDate, isoDay, logEvent, newId } from './lib.mjs';

const MAX_URLS = 8;
const CLOSED_PHRASES = [
  'no longer accepting', 'position has been filled', 'job has expired', 'page not found',
  'no longer available', 'job is no longer open', 'posting has closed', 'this job is closed',
  'this position is closed', 'job not found', 'role has been filled', 'no longer open',
];

const argv = process.argv.slice(2);
let why = '';
const urls = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--why') why = argv[++i] ?? '';
  else if (argv[i]) urls.push(argv[i]);
}
if (urls.length === 0) {
  print({ error: 'Usage: node tools/verify.mjs URL1 URL2 ... (at most 8 URLs per call)' });
  process.exit(1);
}
if (urls.length > MAX_URLS) {
  print({ error: `Got ${urls.length} URLs. Give at most ${MAX_URLS} per call and split the rest into another call.` });
  process.exit(1);
}

const result = (url, open, evidence) => ({ url, open, evidence });

async function checkGreenhouse(url, slug, id) {
  const r = await get(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs/${id}`);
  if (r.status === 404) return result(url, 'no', 'Greenhouse says this job no longer exists on the board (404)');
  if (!r.ok) return result(url, 'unclear', `Greenhouse answered with an error (HTTP ${r.status})`);
  const j = JSON.parse(r.text);
  return result(url, 'yes', `Live on the Greenhouse board, last updated ${isoDay(toDate(j.updated_at))}`);
}

async function checkAshby(url, slug, id) {
  let data;
  try { data = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${slug}`); } catch (e) {
    return result(url, 'unclear', `Could not load the ${slug} Ashby board: ${errorText(e)}`);
  }
  const job = (data.jobs || []).find((j) => j.id === id || String(j.jobUrl || '').includes(id));
  if (!job) return result(url, 'no', `Not listed on the ${slug} Ashby board any more (${(data.jobs || []).length} jobs checked)`);
  if (job.isListed === false) return result(url, 'no', 'On the Ashby board but marked as not listed');
  return result(url, 'yes', `Listed on the ${slug} Ashby board, published ${isoDay(toDate(job.publishedAt))}`);
}

async function checkLever(url, slug, id) {
  const r = await get(`https://api.lever.co/v0/postings/${slug}/${id}`);
  if (r.status === 404) return result(url, 'no', 'Lever says this posting no longer exists (404)');
  if (!r.ok) return result(url, 'unclear', `Lever answered with an error (HTTP ${r.status})`);
  const j = JSON.parse(r.text);
  return result(url, 'yes', `Live on the Lever board, created ${isoDay(toDate(j.createdAt))}`);
}

async function checkPage(url) {
  const r = await get(url);
  if (r.status === 404 || r.status === 410) return result(url, 'no', `The page is gone (HTTP ${r.status})`);
  if (!r.ok) return result(url, 'unclear', `The page answered with an error (HTTP ${r.status})`);
  const html = r.text;
  // Job pages often say when the job closes, in a hidden "JobPosting" block.
  const valid = html.match(/"validThrough"\s*:\s*"([^"]+)"/);
  if (valid) {
    const d = toDate(valid[1]);
    if (d && d.getTime() < Date.now()) return result(url, 'no', `The page says the job closed on ${isoDay(d)}`);
  }
  const visible = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
  const phrase = CLOSED_PHRASES.find((p) => visible.includes(p));
  if (phrase) return result(url, 'no', `The page says "${phrase}"`);
  const apply = /<(a|button|input)\b[^>]*>\s*(apply|apply now|apply for this (job|role|position)|submit application)\s*</i.test(html)
    || /<(a|button|input)\b[^>]*(value|aria-label)="apply[^"]*"/i.test(html)
    || /\bapply (now|for this (job|role|position))\b/.test(visible);
  if (apply) return result(url, 'yes', 'The page loads and shows an Apply option');
  return result(url, 'unclear', 'The page loads, but shows neither an Apply option nor a closed message (it may need a browser to show the job)');
}

async function check(url) {
  let u;
  try { u = new URL(url); } catch { return result(url, 'unclear', 'This is not a valid link'); }
  const parts = u.pathname.split('/').filter(Boolean);
  try {
    if (/(^|\.)greenhouse\.io$/.test(u.hostname)) {
      const i = parts.indexOf('jobs');
      if (i > 0 && /^\d+$/.test(parts[i + 1] || '')) return await checkGreenhouse(url, parts[i - 1], parts[i + 1]);
      const slug = u.searchParams.get('for'), id = u.searchParams.get('token');
      if (slug && id) return await checkGreenhouse(url, slug, id);
    }
    if (u.hostname === 'jobs.ashbyhq.com' && parts.length >= 2) return await checkAshby(url, parts[0], parts[1]);
    if (/^jobs(\.eu)?\.lever\.co$/.test(u.hostname) && parts.length >= 2) return await checkLever(url, parts[0], parts[1]);
    return await checkPage(url);
  } catch (e) {
    return result(url, 'unclear', `Could not check: ${errorText(e)}`);
  }
}

const runId = newId();
await logEvent({ id: runId, phase: 'start', tool: 'verify', why, urls });
let doneCount = 0;
const results = await Promise.all(urls.map(async (u) => {
  const r = await check(u);
  doneCount++;
  await logEvent({ id: runId, phase: 'progress', done: doneCount, total: urls.length, url: u, open: r.open });
  return r;
}));
const count = (v) => results.filter((r) => r.open === v).length;
const summary = `Checked ${results.length} posting${results.length === 1 ? '' : 's'}: ${count('yes')} still open, ${count('no')} closed, ${count('unclear')} unclear.`;
const out = { summary, results };
// output_chars is how much text the agent will read back (the live view turns it into tokens).
await logEvent({ id: runId, phase: 'end', tool: 'verify', summary, results, output_chars: JSON.stringify(out, null, 2).length + 1 });
print(out);
