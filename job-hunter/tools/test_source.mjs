// Test one job source before adding it.
// Usage: node tools/test_source.mjs feed NAME
//        node tools/test_source.mjs board PLATFORM SLUG   (PLATFORM is greenhouse, ashby or lever)
import { loadJson, print, readFeed, readBoard, errorText, BOARD_LABEL, isoDay } from './lib.mjs';

const [mode, a, b] = process.argv.slice(2);
const usage = 'Usage: node tools/test_source.mjs feed NAME, or node tools/test_source.mjs board PLATFORM SLUG (PLATFORM is greenhouse, ashby or lever)';

let source, run;
if (mode === 'feed' && a) {
  let feeds;
  try { feeds = (await loadJson('sources.json')).feeds || []; } catch (e) {
    print({ source: a, ok: false, error: `Could not read sources.json: ${errorText(e)}` }); process.exit(1);
  }
  const feed = feeds.find((f) => String(f.name).toLowerCase() === a.toLowerCase());
  if (!feed) {
    print({ source: a, ok: false, error: `No feed named "${a}" in sources.json. Names: ${feeds.map((f) => f.name).join(', ')}` });
    process.exit(1);
  }
  source = feed.name;
  run = () => readFeed(feed, b || '');
} else if (mode === 'board' && a && b) {
  const platform = a.toLowerCase();
  if (!BOARD_LABEL[platform]) { print({ source: `${b} (${a})`, ok: false, error: usage }); process.exit(1); }
  source = `${b} (${BOARD_LABEL[platform]})`;
  run = () => readBoard(platform, b);
} else {
  print({ ok: false, error: usage });
  process.exit(1);
}

try {
  const jobs = await run();
  const counts = {};
  for (const j of jobs) for (const l of new Set(j.locations.length ? j.locations : ['unknown'])) counts[l] = (counts[l] || 0) + 1;
  const top = Object.entries(counts).sort((x, y) => y[1] - x[1]).slice(0, 5).map(([l]) => l);
  const s = jobs[0];
  print({
    source,
    ok: jobs.length > 0,
    jobs: jobs.length,
    top_locations: top,
    sample: s ? { title: s.title, url: s.url, company: s.company, location: s.location, posted: isoDay(s.posted) } : null,
    ...(jobs.length === 0 ? { error: 'The source answered but returned no jobs' } : {}),
  });
} catch (e) {
  print({ source, ok: false, jobs: 0, top_locations: [], sample: null, error: errorText(e) });
}
