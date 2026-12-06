// Search every job feed and company board for one role in one place.
// Usage: node tools/search_boards.mjs "ROLE" --location "PLACE" [--level "LEVEL OR YEARS"] [--days 7] [--why "REASON"]
// --why is the agent's one-sentence reason, shown in the live view.
import {
  loadJson, print, readFeed, readBoard, errorText, BOARD_LABEL, roleMatches, describePlace, placeFits,
  personLevel, levelFit, levelName, daysAgo, norm, logEvent, newId,
} from './lib.mjs';

const MAX_JOBS = 60;

function parseArgs(argv) {
  const out = { role: '', location: '', level: '', days: 7, why: '' };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--location') out.location = argv[++i] ?? '';
    else if (a === '--level') out.level = argv[++i] ?? '';
    else if (a === '--days') out.days = Number(argv[++i]);
    else if (a === '--why') out.why = argv[++i] ?? '';
    else if (!a.startsWith('--') && !out.role) out.role = a;
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));
if (!args.role.trim() || !args.location.trim() || !(args.days > 0)) {
  print({ error: 'Usage: node tools/search_boards.mjs "ROLE" --location "PLACE" [--level "LEVEL OR YEARS"] [--days 7]. ROLE and PLACE are required; days must be a number above 0.' });
  process.exit(1);
}

const place = describePlace(args.location);
const wanted = personLevel(args.level);

let sources, companies;
try {
  sources = await loadJson('sources.json');
  companies = await loadJson('companies.json');
} catch (e) {
  print({ error: `Could not read sources.json or companies.json: ${errorText(e)}` });
  process.exit(1);
}

const runId = newId();
await logEvent({ id: runId, phase: 'start', tool: 'search', why: args.why, input: { role: args.role, location: args.location, level: args.level, days: args.days } });

const tasks = [
  ...(sources.feeds || []).map((feed) => ({ name: feed.name, kind: 'site', run: () => readFeed(feed, args.role) })),
  ...Object.entries(companies)
    .filter(([platform]) => BOARD_LABEL[platform])
    .flatMap(([platform, slugs]) => [...new Set(slugs)].map((slug) => ({
      name: `${slug} (${BOARD_LABEL[platform]})`, kind: 'board', run: () => readBoard(platform, slug),
    }))),
];

let doneCount = 0;
const results = await Promise.all(tasks.map(async (t) => {
  let r;
  try { r = { task: t, jobs: await t.run() }; } catch (e) { r = { task: t, error: errorText(e) }; }
  doneCount++;
  await logEvent({ id: runId, phase: 'progress', done: doneCount, total: tasks.length, source: t.name, seen: r.jobs ? r.jobs.length : null, error: r.error });
  return r;
}));

const sourceRows = [];
const kept = [];
const elsewhere = [];
for (const r of results) {
  if (r.error) { sourceRows.push({ name: r.task.name, error: r.error }); continue; }
  let roleCount = 0, keptCount = 0;
  for (const job of r.jobs) {
    if (!roleMatches(job.title, args.role)) continue;
    roleCount++;
    const age = daysAgo(job.posted);
    if (age !== 'unknown' && age > args.days) continue;
    if (!placeFits(job, place)) { elsewhere.push(job); continue; }
    keptCount++;
    kept.push({
      title: job.title,
      company: job.company,
      url: job.url,
      posted_days_ago: age,
      location: job.location,
      level_fit: levelFit(job.title, wanted),
      source: job.source,
    });
  }
  sourceRows.push({ name: r.task.name, seen: r.jobs.length, role: roleCount, kept: keptCount });
}

// Remove duplicates (same company and same title), keeping the newest.
const ageNum = (j) => (j.posted_days_ago === 'unknown' ? Infinity : j.posted_days_ago);
const byKey = new Map();
for (const j of kept) {
  const key = norm(j.company) + '|' + norm(j.title);
  const prev = byKey.get(key);
  if (!prev || ageNum(j) < ageNum(prev)) byKey.set(key, j);
}
const order = { match: 0, above: 1, below: 2 };
const jobs = [...byKey.values()].sort((a, b) =>
  (wanted === null ? 0 : order[a.level_fit] - order[b.level_fit]) || ageNum(a) - ageNum(b));

const sites = tasks.filter((t) => t.kind === 'site').length;
const boards = tasks.length - sites;
const failed = sourceRows.filter((s) => s.error).length;
let summary = `Searched ${sites} job site${sites === 1 ? '' : 's'} and ${boards} company board${boards === 1 ? '' : 's'}`
  + (failed ? ` (${failed} could not be read)` : '') + '. '
  + `${jobs.length} match${jobs.length === 1 ? '' : 'es'} in ${args.location} from the last ${args.days} days`
  + (wanted !== null ? ` (${jobs.filter((j) => j.level_fit === 'match').length} at ${levelName(wanted)} level)` : '') + '.';
if (jobs.length > MAX_JOBS) summary += ` Showing the first ${MAX_JOBS}.`;

const out = { summary, sources: sourceRows, jobs: jobs.slice(0, MAX_JOBS) };

if (jobs.length === 0 && elsewhere.length > 0) {
  const counts = {};
  for (const j of elsewhere) counts[j.location] = (counts[j.location] || 0) + 1;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l]) => l);
  out.coverage_note = `No "${args.role}" jobs from the last ${args.days} days fit ${args.location}, but ${elsewhere.length} matching roles exist elsewhere (mostly ${top.join('; ')}). The sources may not cover ${args.location} well.`;
}

// output_chars is how much text the agent will read back (the live view turns it into tokens).
await logEvent({
  id: runId, phase: 'end', tool: 'search', summary: out.summary, coverage_note: out.coverage_note, total: jobs.length,
  output_chars: JSON.stringify(out, null, 2).length + 1,
  jobs: out.jobs.slice(0, 15).map(({ title, company, posted_days_ago, level_fit, location, url }) => ({ title, company, posted_days_ago, level_fit, location, url })),
});
print(out);
