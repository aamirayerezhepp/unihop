/* Builds src/data/costs.js: exchange rates and yearly costs of the universities in the estimate.

   Rates   — National Bank of Kazakhstan, official rates of the build day.
   US      — College Scorecard of the US Department of Education: published out-of-state tuition, room and board, books, other.
             Its API allows only a few requests an hour with DEMO_KEY, so answers are kept in scripts/cache/scorecard.json;
             run the script again later to fetch the universities that are still missing (--fetch).
   Others  — src/data/costRules.js: amounts read by a person on the official page named there.

   node scripts/build-costs.mjs            rebuilds from the cache and fresh rates
   node scripts/build-costs.mjs --fetch    also asks the API for missing US universities (stops at the limit)
   node scripts/build-costs.mjs --csv path reads Most-Recent-Cohorts-Institution.csv from https://collegescorecard.ed.gov/data/ instead */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { UNIS } from '../src/data/unis.js';
import { CATALOG } from '../src/data/catalog.js';

const file = p => fileURLToPath(new URL(p, import.meta.url));
const out = file('../src/data/costs.js'), cachePath = file('./cache/scorecard.json');
const CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'CNY', 'KRW', 'JPY', 'CZK', 'PLN', 'HUF', 'SEK', 'DKK', 'MYR', 'SGD', 'HKD', 'AED', 'TRY', 'CHF'];

/* ---- rates ---- */
const now = new Date(), dd = n => String(n).padStart(2, '0');
const xml = await (await fetch(`https://nationalbank.kz/rss/get_rates.cfm?fdate=${dd(now.getDate())}.${dd(now.getMonth() + 1)}.${now.getFullYear()}`)).text();
const rates = {KZT:1};
for (const m of xml.matchAll(/<title>([A-Z]{3})<\/title>\s*<description>([\d.]+)<\/description>\s*<quant>(\d+)/g)) if (CURRENCIES.includes(m[1])) rates[m[1]] = Number((Number(m[2]) / Number(m[3])).toPrecision(6));
const [, d, mo, y] = xml.match(/<date>(\d\d)\.(\d\d)\.(\d{4})<\/date>/) || [];
const lost = CURRENCIES.filter(c => !(rates[c] > 0));
if (!y || lost.length) throw new Error('rates: missing ' + (lost.join(', ') || 'date'));

/* ---- US ---- */
const base = u => { try { return new URL(/^http/.test(u) ? u : 'https://' + u).hostname.toLowerCase().split('.').slice(-2).join('.'); } catch (e) { return ''; } };
const site = new Map(CATALOG.map(r => [r[0], base(r[4])]));
let cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : [];
/* The data set has another address for these universities than our catalog. */
site.set('MIT', 'mit.edu'); site.set('Washington University in St. Louis', 'washu.edu');
/* The published out-of-state tuition is for US citizens from other states. The Washington State colleges charge those far
   less than international students, so their amount would mislead and is left out. */
const SKIP = new Set(['Green River College', 'Bellevue College']);
const us = UNIS.filter(u => u.c === 'us' && !SKIP.has(u.n));
const API_NAME = {'MIT':'Massachusetts Institute of Technology', 'Caltech':'California Institute of Technology', 'Penn State University':'Pennsylvania State University'};
const find = u => {
  const same = cache.filter(s => base(s['school.school_url'] || '') === site.get(u.n) && s['school.main_campus'] === 1 && s['latest.cost.tuition.out_of_state']);
  return same.sort((a, b) => (b['latest.student.size'] || 0) - (a['latest.student.size'] || 0))[0] || null;   // the main campus is the largest
};
/* The full file of the same data set: quoted CSV, one line per institution. */
const csvPath = process.argv.includes('--csv') ? process.argv[process.argv.indexOf('--csv') + 1] : null;
if (csvPath) {
  const split = line => { const r = []; let v = '', q = false; for (const ch of line) { if (ch === '"') q = !q; else if (ch === ',' && !q) { r.push(v); v = ''; } else v += ch; } r.push(v); return r; };
  const lines = readFileSync(csvPath, 'utf8').split(/\r?\n/), head = split(lines[0].replace(/^[^A-Z]+/, ''));
  const COLS = {id:'UNITID', 'school.name':'INSTNM', 'school.school_url':'INSTURL', 'school.main_campus':'MAIN', 'latest.cost.tuition.out_of_state':'TUITIONFEE_OUT', 'latest.cost.roomboard.oncampus':'ROOMBOARD_ON', 'latest.cost.roomboard.offcampus':'ROOMBOARD_OFF',
    'latest.cost.otherexpense.oncampus':'OTHEREXPENSE_ON', 'latest.cost.otherexpense.offcampus':'OTHEREXPENSE_OFF', 'latest.cost.booksupply':'BOOKSUPPLY', 'latest.student.size':'UGDS'};
  const at = Object.fromEntries(Object.entries(COLS).map(([k, c]) => { const i = head.indexOf(c); if (i < 0) throw new Error('csv: no column ' + c); return [k, i]; }));
  const text = new Set(['school.name', 'school.school_url']);
  const rows = lines.slice(1).filter(Boolean).map(split);
  const bad = rows.filter(r => r.length !== head.length).length;
  if (bad) throw new Error(`csv: ${bad} rows have a different number of columns`);
  cache = rows.map(r => Object.fromEntries(Object.entries(at).map(([k, i]) => [k, text.has(k) ? r[i] : /^-?\d+(\.\d+)?$/.test(r[i]) ? Number(r[i]) : null])));
  console.log(`csv: ${cache.length} institutions`);
}
if (process.argv.includes('--fetch')) {
  const F = 'id,school.name,school.school_url,school.main_campus,latest.cost.tuition.out_of_state,latest.cost.roomboard.oncampus,latest.cost.roomboard.offcampus,latest.cost.otherexpense.oncampus,latest.cost.otherexpense.offcampus,latest.cost.booksupply,latest.student.size';
  for (const u of us.filter(x => !find(x))) {
    const r = await fetch('https://api.data.gov/ed/collegescorecard/v1/schools.json?' + new URLSearchParams({api_key:process.env.SCORECARD_KEY || 'DEMO_KEY', per_page:'20', 'school.main_campus':'1', 'school.name':API_NAME[u.n] || u.n, fields:F}));
    if (!r.ok) { console.log(`API limit (${r.status}): run again later`); break; }
    const ids = new Set(cache.map(s => s.id));
    cache.push(...(await r.json()).results.filter(s => !ids.has(s.id)));
    await new Promise(x => setTimeout(x, 500));
  }
}
mkdirSync(file('./cache/'), {recursive:true});
const US = {}, missing = [];
const keep = [];
for (const u of us) {
  const s = find(u);
  if (!s) { missing.push(u.n); continue; }
  keep.push(s);
  const on = s['latest.cost.roomboard.oncampus'], off = s['latest.cost.roomboard.offcampus'];
  const oo = s['latest.cost.otherexpense.oncampus'], of = s['latest.cost.otherexpense.offcampus'], books = s['latest.cost.booksupply'] || 0;
  /* on campus when stated (off-campus figures are partial for some colleges), otherwise off campus */
  const onC = on && oo !== null && oo !== undefined ? on + oo + books : null, offC = off && of !== null && of !== undefined ? off + of + books : null;
  const living = [onC || offC].filter(Boolean);
  US[u.n] = [s['latest.cost.tuition.out_of_state'], living.length ? Math.min(...living) : 0, living.length ? Math.max(...living) : 0];
  console.log(`${u.n.padEnd(42)} ← ${s['school.name'].padEnd(52)} ${US[u.n].join(' / ')}`);
}
writeFileSync(cachePath, JSON.stringify([...new Map(keep.map(s => [s.id, s])).values()]));

writeFileSync(out, `/* Generated by scripts/build-costs.mjs — do not edit by hand.
   Rates: National Bank of Kazakhstan, tenge for one unit. US: College Scorecard (US Department of Education),
   [published out-of-state tuition, living min, living max] in dollars a year; 0 = not stated. */
export const RATE_DATE = '${y}-${mo}-${d}';
export const RATE_SOURCE = 'https://nationalbank.kz/ru/exchangerates/ezhednevnye-oficialnye-rynochnye-kursy-valyut';
export const RATES = ${JSON.stringify(rates)};
export const US_SOURCE = 'https://collegescorecard.ed.gov/data/';
export const US_COSTS = ${JSON.stringify(US)};
`);
console.log(`src/data/costs.js — rates of ${d}.${mo}.${y}; US ${Object.keys(US).length} of ${us.length}; missing: ${missing.join('; ') || 'none'}`);
