// Shared code for the job hunter tools. Plain Node.js (version 20+), no packages.
import { readFile, appendFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const RUNS = path.join(ROOT, 'runs');
export const LIVE_LOG = path.join(RUNS, 'live.jsonl');

// Record one step for the live view (node tools/live.mjs). Never prints and never fails the tool.
export async function logEvent(evt) {
  try {
    await mkdir(RUNS, { recursive: true });
    await appendFile(LIVE_LOG, JSON.stringify({ at: new Date().toISOString(), ...evt }) + '\n');
  } catch { /* the live view is optional */ }
}
export const newId = () => randomUUID().slice(0, 8);
export const TIMEOUT_MS = 20000;
const HEADERS = { 'User-Agent': 'job-hunter-agent/1.0', Accept: 'application/json, application/xml, text/xml, text/html, */*' };
const DAY_MS = 24 * 60 * 60 * 1000;

export async function loadJson(name) {
  return JSON.parse(await readFile(path.join(ROOT, name), 'utf8'));
}

export function print(obj) {
  process.stdout.write(JSON.stringify(obj, null, 2) + '\n');
}

// Fetch with a timeout. Returns { status, ok, text, finalUrl } or throws on network error / timeout.
export async function get(url) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow', signal: AbortSignal.timeout(TIMEOUT_MS) });
  const text = await res.text();
  return { status: res.status, ok: res.ok, text, finalUrl: res.url };
}

export async function getJson(url) {
  const r = await get(url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  try { return JSON.parse(r.text); } catch { throw new Error('Reply was not JSON'); }
}

export function errorText(e) {
  if (e?.name === 'TimeoutError' || e?.name === 'AbortError') return `Timed out after ${TIMEOUT_MS / 1000}s`;
  return e?.cause?.code || e?.message || String(e);
}

// ---------- small helpers ----------

export function norm(s) {
  return ' ' + String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
}
function has(normText, phrase) {
  const p = norm(phrase);
  return p.trim() !== '' && normText.includes(p);
}
function pick(obj, p) {
  if (p === undefined || p === null || p === '') return obj;
  return String(p).split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function pickFirst(obj, paths) {
  for (const p of [].concat(paths ?? [])) {
    const v = pick(obj, p);
    if (v !== undefined && v !== null && v !== '') return v;
  }
  return undefined;
}
function toText(v) {
  if (v == null) return '';
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) return v.map(toText).filter(Boolean).join('; ');
  if (typeof v === 'object') return toText(v.name ?? v.location ?? v.text ?? v.title ?? '');
  return '';
}
export function toDate(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number' || /^\d+$/.test(String(v).trim())) {
    const n = Number(v);
    const d = new Date(n > 1e12 ? n : n * 1000);
    return isNaN(d) ? null : d;
  }
  const d = new Date(String(v).trim());
  return isNaN(d) ? null : d;
}
export function daysAgo(date) {
  if (!date) return 'unknown';
  return Math.max(0, Math.floor((Date.now() - date.getTime()) / DAY_MS));
}
export function isoDay(date) {
  return date ? date.toISOString().slice(0, 10) : 'unknown';
}
function prettySlug(slug) {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}
function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&amp;/g, '&')
    .trim();
}

// A job, the same shape for every source:
// { title, url, company, locations: [..], location, remote, posted: Date|null, source }
function makeJob({ title, url, company, locations, remote, posted, source }) {
  const locs = (locations || []).map(toText).filter(Boolean);
  return {
    title: toText(title).replace(/\s+/g, ' '),
    url: toText(url),
    company: toText(company),
    locations: locs,
    location: [...new Set(locs)].join('; ') || 'unknown',
    remote: !!remote,
    posted: toDate(posted),
    source,
  };
}

// ---------- readers ----------

export const BOARD_LABEL = { greenhouse: 'Greenhouse', ashby: 'Ashby', lever: 'Lever' };

export async function readBoard(platform, slug) {
  const source = `${slug} (${BOARD_LABEL[platform] || platform})`;
  if (platform === 'greenhouse') {
    const data = await getJson(`https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(slug)}/jobs`);
    return (data.jobs || []).map((j) => makeJob({
      title: j.title,
      // This link always works: it redirects to the company's own job page while the job is open.
      url: `https://job-boards.greenhouse.io/${slug}/jobs/${j.id}`,
      company: j.company_name || prettySlug(slug),
      locations: [j.location?.name],
      posted: j.first_published || j.updated_at,
      source,
    }));
  }
  if (platform === 'ashby') {
    const data = await getJson(`https://api.ashbyhq.com/posting-api/job-board/${encodeURIComponent(slug)}`);
    return (data.jobs || []).filter((j) => j.isListed !== false).map((j) => makeJob({
      title: j.title,
      url: j.jobUrl,
      company: prettySlug(slug),
      locations: [j.location, ...(j.secondaryLocations || []).map((s) => s.location)],
      remote: j.isRemote === true && String(j.workplaceType || '').toLowerCase() === 'remote',
      posted: j.publishedAt,
      source,
    }));
  }
  if (platform === 'lever') {
    const data = await getJson(`https://api.lever.co/v0/postings/${encodeURIComponent(slug)}?mode=json`);
    if (!Array.isArray(data)) throw new Error('Unexpected reply from Lever');
    return data.map((j) => makeJob({
      title: j.text,
      url: j.hostedUrl,
      company: prettySlug(slug),
      locations: j.categories?.allLocations?.length ? j.categories.allLocations : [j.categories?.location],
      remote: String(j.workplaceType || '').toLowerCase() === 'remote',
      posted: j.createdAt,
      source,
    }));
  }
  throw new Error(`Unknown platform "${platform}". Use greenhouse, ashby or lever.`);
}

export async function readFeed(feed, role = '') {
  const url = String(feed.url).replace(/\{ROLE\}/g, encodeURIComponent(role));
  const source = feed.name;
  const f = feed.fields || {};
  if (feed.kind === 'json') {
    const data = await getJson(url);
    const list = pick(data, feed.jobs_path);
    if (!Array.isArray(list)) throw new Error(`No list of jobs at "${feed.jobs_path || '(top level)'}"`);
    return list
      .filter((item) => item && typeof item === 'object' && toText(pickFirst(item, f.title)))
      .map((item) => makeJob({
        title: pickFirst(item, f.title),
        url: pickFirst(item, f.url),
        company: pickFirst(item, f.company),
        locations: [pickFirst(item, f.location)],
        remote: feed.all_remote,
        posted: pickFirst(item, f.posted),
        source,
      }));
  }
  if (feed.kind === 'rss') {
    const r = await get(url);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const blocks = r.text.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
    const tag = (block, names) => {
      for (const name of [].concat(names)) {
        const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const m = block.match(new RegExp(`<${esc}(?:\\s[^>]*)?>([\\s\\S]*?)</${esc}>`, 'i'));
        if (m && decodeEntities(m[1])) return decodeEntities(m[1]);
        if (name === 'link') {
          const h = block.match(/<link[^>]*href="([^"]+)"/i);
          if (h) return decodeEntities(h[1]);
        }
      }
      return '';
    };
    return blocks
      .map((b) => makeJob({
        title: tag(b, f.title || 'title'),
        url: tag(b, f.url || ['link', 'guid']),
        company: f.company ? tag(b, f.company) : '',
        locations: [f.location ? tag(b, f.location) : ''],
        remote: feed.all_remote,
        posted: tag(b, f.posted || ['pubDate', 'published', 'updated', 'dc:date']),
        source,
      }))
      .filter((j) => j.title);
  }
  throw new Error(`Unknown kind "${feed.kind}". Use "json" or "rss".`);
}

// ---------- role matching ----------

const AI_WORDS = ['ai', 'ml', 'llm', 'llms', 'genai', 'agent', 'agents', 'agentic', 'artificial intelligence', 'machine learning'];

export function roleMatches(title, role) {
  const t = norm(title);
  const words = norm(role).trim().split(' ').filter(Boolean);
  return words.every((w) => {
    const options = w === 'ai' ? AI_WORDS : [w, w + 's'];
    return options.some((o) => has(t, o));
  });
}

// ---------- place matching ----------

// Common names for places. "names" = the place itself; "country" = names of its country;
// "region" = wider regions a remote job may name. Add more places here if needed.
const PLACES = [
  { keys: ['london'], names: ['london'], country: ['united kingdom', 'uk', 'england', 'great britain', 'britain', 'gb'], region: ['europe', 'emea'] },
  { keys: ['uk', 'united kingdom', 'england', 'britain', 'great britain'], names: ['united kingdom', 'uk', 'england', 'great britain', 'britain', 'gb', 'london', 'manchester', 'edinburgh', 'cambridge', 'oxford', 'bristol', 'glasgow', 'leeds', 'birmingham', 'belfast', 'scotland', 'wales'], country: [], region: ['europe', 'emea'] },
  { keys: ['bengaluru', 'bangalore', 'blr'], names: ['bengaluru', 'bangalore', 'blr'], country: ['india'], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['mumbai', 'bombay'], names: ['mumbai', 'bombay', 'navi mumbai', 'thane'], country: ['india'], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['delhi', 'new delhi', 'ncr', 'delhi ncr', 'gurgaon', 'gurugram', 'noida'], names: ['delhi', 'new delhi', 'ncr', 'gurgaon', 'gurugram', 'noida'], country: ['india'], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['hyderabad'], names: ['hyderabad'], country: ['india'], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['pune'], names: ['pune'], country: ['india'], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['chennai', 'madras'], names: ['chennai', 'madras'], country: ['india'], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['india'], names: ['india', 'bengaluru', 'bangalore', 'mumbai', 'delhi', 'new delhi', 'ncr', 'gurgaon', 'gurugram', 'noida', 'hyderabad', 'pune', 'chennai', 'kolkata', 'ahmedabad', 'jaipur', 'kochi'], country: [], region: ['apac', 'asia', 'asia pacific', 'south asia'] },
  { keys: ['new york', 'new york city', 'nyc', 'ny'], names: ['new york', 'nyc', 'manhattan', 'brooklyn'], country: ['united states', 'usa', 'us', 'u s'], region: ['north america', 'americas', 'amer'] },
  { keys: ['san francisco', 'sf', 'bay area', 'sf bay area'], names: ['san francisco', 'sf', 'bay area', 'south san francisco'], country: ['united states', 'usa', 'us', 'u s'], region: ['north america', 'americas', 'amer'] },
  { keys: ['seattle'], names: ['seattle', 'bellevue', 'redmond'], country: ['united states', 'usa', 'us', 'u s'], region: ['north america', 'americas', 'amer'] },
  { keys: ['austin'], names: ['austin'], country: ['united states', 'usa', 'us', 'u s'], region: ['north america', 'americas', 'amer'] },
  { keys: ['united states', 'usa', 'us', 'america'], names: ['united states', 'usa', 'us', 'u s', 'new york', 'san francisco', 'seattle', 'austin', 'boston', 'chicago', 'los angeles', 'denver', 'atlanta', 'washington', 'miami'], country: [], region: ['north america', 'americas', 'amer'] },
  { keys: ['toronto'], names: ['toronto'], country: ['canada'], region: ['north america', 'americas', 'amer'] },
  { keys: ['canada'], names: ['canada', 'toronto', 'vancouver', 'montreal', 'ottawa', 'calgary', 'waterloo'], country: [], region: ['north america', 'americas', 'amer'] },
  { keys: ['berlin'], names: ['berlin'], country: ['germany', 'deutschland', 'de'], region: ['europe', 'emea', 'eu'] },
  { keys: ['germany'], names: ['germany', 'deutschland', 'berlin', 'munich', 'münchen', 'hamburg', 'frankfurt', 'cologne'], country: [], region: ['europe', 'emea', 'eu'] },
  { keys: ['paris'], names: ['paris'], country: ['france'], region: ['europe', 'emea', 'eu'] },
  { keys: ['amsterdam'], names: ['amsterdam'], country: ['netherlands', 'the netherlands', 'holland', 'nl'], region: ['europe', 'emea', 'eu'] },
  { keys: ['dublin'], names: ['dublin'], country: ['ireland'], region: ['europe', 'emea', 'eu'] },
  { keys: ['singapore', 'sg'], names: ['singapore', 'sg'], country: [], region: ['apac', 'asia', 'asia pacific', 'southeast asia', 'sea'] },
  { keys: ['sydney'], names: ['sydney'], country: ['australia', 'au'], region: ['apac', 'asia pacific', 'anz'] },
  { keys: ['australia'], names: ['australia', 'sydney', 'melbourne', 'brisbane', 'perth'], country: [], region: ['apac', 'asia pacific', 'anz'] },
  { keys: ['tokyo'], names: ['tokyo'], country: ['japan'], region: ['apac', 'asia', 'asia pacific'] },
  { keys: ['dubai'], names: ['dubai'], country: ['united arab emirates', 'uae'], region: ['mena', 'middle east', 'emea'] },
];
const REMOTE_WORDS = ['remote', 'anywhere', 'worldwide', 'global', 'wfh', 'distributed', 'work from home'];
const WORLDWIDE_WORDS = ['worldwide', 'anywhere', 'global', 'international', 'any location', 'all locations'];
const FILLER = ['remote', 'hybrid', 'onsite', 'on site', 'in office', 'office', 'based', 'only', 'in', 'from', 'the', 'of',
  'time', 'zone', 'zones', 'timezone', 'timezones', 'hq', 'any', 'all', 'location', 'locations', 'or', 'and', 'within', 'flexible',
  'fully', 'country', 'countries', 'residents', 'eligible', 'friendly', 'preferred', 'first', 'team', 'gmt', 'utc', 'cet', 'bst', 'ist',
  'est', 'pst', 'et', 'pt', 'region', 'area', 'metro', 'greater', 'city', 'plus', 'hours', 'overlap', 'with'];

export function describePlace(place) {
  const p = norm(place).trim();
  const known = PLACES.find((x) => x.keys.some((k) => norm(k).trim() === p));
  if (known) return { label: place, ...known };
  return { label: place, names: [p], country: [], region: [], remoteOnly: REMOTE_WORDS.includes(p) };
}

function segmentFits(seg, place, jobRemote) {
  const t = norm(seg);
  if (t.trim() === '') return false;
  const isRemote = jobRemote || REMOTE_WORDS.some((w) => has(t, w));
  const worldwide = WORLDWIDE_WORDS.some((w) => has(t, w));
  if (place.remoteOnly) return isRemote || worldwide;
  if (place.names.some((n) => has(t, n))) return true;
  const namesCountry = place.country.some((n) => has(t, n));
  const namesRegion = place.region.some((n) => has(t, n));
  // If nothing is left once we take out the country, region and words like "remote",
  // the job is open to the whole country or region (and not tied to a different city).
  if (onlyKnownWords(t, place)) {
    if (namesCountry) return true;
    return isRemote && (namesRegion || worldwide);
  }
  // A remote job may list several regions, e.g. "Americas, EMEA": check each one.
  if (isRemote && seg.includes(',')) {
    return seg.split(',').some((part) => {
      const pt = norm(part);
      return onlyKnownWords(pt, place) && [...place.country, ...place.region, ...WORLDWIDE_WORDS].some((n) => has(pt, n));
    });
  }
  return false;
}

function onlyKnownWords(t, place) {
  let rest = t;
  for (const w of [...place.country, ...place.region, ...REMOTE_WORDS, ...WORLDWIDE_WORDS, ...FILLER]
    .map((x) => norm(x)).sort((a, b) => b.length - a.length)) {
    while (rest.includes(w)) rest = rest.replace(w, ' ');
  }
  return rest.replace(/\b\d+\b/g, ' ').trim() === '';
}

export function placeFits(job, place) {
  const segs = job.locations.flatMap((l) => l.split(/[;|\/]| or /i));
  if (segs.length === 0 || segs.every((s) => !s.trim())) return job.remote && place.remoteOnly;
  return segs.some((s) => segmentFits(s, place, job.remote));
}

// ---------- level ----------

const LEVEL_NAMES = ['entry', 'mid', 'senior', 'staff/principal', 'director+'];

export function personLevel(level) {
  if (!level) return null;
  const t = norm(level);
  const num = t.match(/ (\d+) /);
  if (num) {
    const y = Number(num[1]);
    return y <= 2 ? 0 : y <= 5 ? 1 : y <= 9 ? 2 : 3;
  }
  if (/ (director|head|vp|vice president|executive) /.test(t)) return 4;
  if (/ (staff|principal) /.test(t)) return 3;
  if (/ (senior|sr|lead) /.test(t)) return 2;
  if (/ (mid|middle|intermediate) /.test(t)) return 1;
  if (/ (junior|jr|entry|graduate|grad|intern|fresher|associate|beginner) /.test(t)) return 0;
  return null;
}

export function titleLevel(title) {
  const t = norm(title);
  if (/ (director|head of|vp|vice president|chief) /.test(t)) return 4;
  if (/ (staff|principal|group product manager) /.test(t)) return 3;
  if (/ (senior|sr|lead) /.test(t)) return 2;
  if (/ (junior|jr|entry level|graduate|new grad|intern|internship|apprentice|associate) /.test(t)) return 0;
  return 1; // no level word in the title: usually mid level
}

export function levelFit(title, wanted) {
  if (wanted === null) return null;
  const l = titleLevel(title);
  return l === wanted ? 'match' : l > wanted ? 'above' : 'below';
}
export const levelName = (n) => (n === null ? null : LEVEL_NAMES[n]);
