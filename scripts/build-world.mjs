/* Builds src/data/world.js — the "Все вузы мира" list — from three open sources:
   1. OpenAlex institutions of type "education" (CC0, https://openalex.org): ~32 000 universities and colleges, ROR ids, sites;
   2. Hipo university-domains-list (MIT, https://github.com/Hipo/university-domains-list): ~10 000, adds what OpenAlex lacks;
   3. Wikidata (CC0): the logo file (property P154) of each institution by its ROR id (P6782), shown from Wikimedia Commons.
   4. Wikidata: what each institution is (P31), to drop schools and organizations (scripts/world-filter.mjs), and Russian and
      Kazakh names for Kazakhstan, Kyrgyzstan, Uzbekistan and Russia.
   Duplicates are merged by site domain and by name within a country. What was dropped is written to scripts/world-removed.tsv.

   node scripts/build-world.mjs            builds from scripts/cache/world (downloads what is missing)
   node scripts/build-world.mjs --fetch    downloads everything again (about 5 minutes) */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { verdict } from './world-filter.mjs';

const out = fileURLToPath(new URL('../src/data/world.js', import.meta.url));
const UA = {'User-Agent':'university-list-builder/1.0 (open data script)'};
const cacheDir = fileURLToPath(new URL('./cache/world/', import.meta.url));
mkdirSync(cacheDir, {recursive:true});
async function cached(name, load){
  const f = cacheDir + name + '.json';
  if (existsSync(f) && !process.argv.includes('--fetch')) return JSON.parse(readFileSync(f, 'utf8'));
  const v = await load();
  writeFileSync(f, JSON.stringify(v));
  return v;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJson(url, tries = 4){
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, {headers:{...UA, Accept:'application/json'}, signal:AbortSignal.timeout(120000)});
      if (r.ok) return r.json();
      if (i >= tries - 1) throw new Error(`${r.status} for ${url.slice(0, 80)}`);
    } catch (e) { if (i >= tries - 1) throw e; }
    await sleep(2000 * (i + 1));
  }
}

const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
const host = u => { try { return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.toLowerCase().replace(/^www\d?\./, ''); } catch (e) { return ''; } };
const okDomain = d => /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) && !/(facebook|twitter|instagram|linkedin|wikipedia|google|blogspot|youtube)\./.test(d);
const fold = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9а-яёЀ-ӿ]+/g, ' ').trim();

/* 1. OpenAlex. Without an API key only plain page= paging works (cursor paging needs a key), and plain paging stops
   at 10 000 results — so the list is fetched country by country. */
const BASE = 'https://api.openalex.org/institutions?filter=type:education';
const oa = await cached('openalex', async () => {
const groups = (await getJson(`${BASE}&group_by=country_code`)).group_by;
const oa = [];
let pages = 0;
for (const gr of groups) {
  const cc = String(gr.key || '').split('/').pop();
  if (!/^[A-Za-z]{2}$/.test(cc)) continue;
  for (let page = 1; (page - 1) * 200 < Math.min(gr.count, 10000); page++) {
    const j = await getJson(`${BASE},country_code:${cc}&per-page=200&page=${page}&select=display_name,country_code,homepage_url,ror,status`);
    oa.push(...j.results);
    if (++pages % 25 === 0) console.log(`OpenAlex: ${oa.length} so far`);
    await sleep(120);
  }
}
return oa;
});
console.log(`OpenAlex: ${oa.length} institutions`);

/* 2. Wikidata by ROR id: logos, classes, names */
const rorOf = i => i.ror ? i.ror.replace(/^https?:\/\/ror\.org\//, '') : '';
const sparql = async q => (await getJson('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q))).results.bindings;
const logoByRor = new Map();
for (const [ror, file] of await cached('logos', async () => (await sparql('SELECT ?ror ?logo WHERE { ?i wdt:P6782 ?ror; wdt:P154 ?logo. }')).map(b => [b.ror.value, decodeURIComponent(b.logo.value.split('/Special:FilePath/')[1] || '')])))
  if (file && !logoByRor.has(ror)) logoByRor.set(ror, file);
const classesByRor = new Map(await cached('classes', async () => {
  const mine = new Set(oa.map(rorOf)), m = new Map();
  for (const b of await sparql('SELECT ?ror ?c WHERE { ?i wdt:P6782 ?ror; wdt:P31 ?c. }')) {
    if (!mine.has(b.ror.value)) continue;
    if (!m.has(b.ror.value)) m.set(b.ror.value, []);
    m.get(b.ror.value).push(b.c.value.split('/').pop());
  }
  return [...m];
}));
const NAMES = {kz:'Q232', kg:'Q813', uz:'Q265', ru:'Q159'};
const names = await cached('names', async () => {
  const r = {};
  for (const [cc, q] of Object.entries(NAMES)) {
    r[cc] = (await sparql(`SELECT ?i ?ror ?site ?ru ?kk ?en WHERE { { ?i wdt:P17 wd:${q}; wdt:P6782 ?x. } UNION { ?i wdt:P17 wd:${q}; wdt:P31/wdt:P279* wd:Q38723. }
      OPTIONAL { ?i wdt:P6782 ?ror } OPTIONAL { ?i wdt:P856 ?site } OPTIONAL { ?i rdfs:label ?ru FILTER(LANG(?ru)="ru") } OPTIONAL { ?i rdfs:label ?kk FILTER(LANG(?kk)="kk") } OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } }`))
      .map(b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, k === 'i' ? v.value.split('/').pop() : v.value])));
    await sleep(5000);
  }
  return r;
});
console.log(`Wikidata: ${logoByRor.size} logos`);

/* 3. Hipo */
const hipo = await cached('hipo', () => getJson('https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json'));
console.log(`Hipo: ${hipo.length}`);

/* merge */
const rows = [], byDomain = new Map(), byName = new Map(), removed = [], goneDomain = new Set();
const add = (name, cc, domain, logo, ror = '') => {
  name = clean(name); cc = clean(cc).toLowerCase();
  if (!name || !/^[a-z]{2}$/.test(cc)) return;
  if (!okDomain(domain)) domain = '';
  const nk = cc + '|' + fold(name);
  const hit = (domain && byDomain.get(domain)) || byName.get(nk);
  if (hit) { if (!hit[2] && domain) hit[2] = domain; if (!hit[3] && logo) hit[3] = logo; return; }
  const classes = classesByRor.get(ror);
  const v = !ror && domain && goneDomain.has(domain) ? ['school', 'same site'] : verdict({name, cc, domain, classes:classes ? new Set(classes) : null});
  if (v) { removed.push([...v, cc, name, domain]); if (domain) goneDomain.add(domain); return; }
  const r = [name, cc, domain, logo || ''];
  r.ror = ror;
  rows.push(r);
  if (domain) byDomain.set(domain, r);
  byName.set(nk, r);
};
for (const i of oa) {
  if (i.status && i.status !== 'active') continue;
  const ror = rorOf(i);
  add(i.display_name, i.country_code, host(i.homepage_url || ''), ror ? logoByRor.get(ror) : '', ror);
}
const fromOa = rows.length;
for (const u of hipo) add(u.name, u.alpha_two_code, host((u.domains || [])[0] || ''), '');
/* Russian and Kazakh names: by ROR id; otherwise by the same English name or by the site, when exactly one institution has it. */
/* Wikidata names that belong to another institution, are cut or misspelt (read by a person). */
const BAD = new Set(['Южно-Казахстанском педагогическом университете имени Өзбекәлі Жәнібеков','Қазақстан менеджмент','Батыс Қазақстан инновациялық және технологиялық цниверситеті',
  'Ақтөбе Мемлекеттік Медицина Академиясы','Астана аграрлық университеті','Андижанского государственного технического института','Отделение дистанционного обучения',
  'Мытищинский филиал МГТУ имени Н. Э. Баумана','Академия Министерства внутренних дел Республики Узбекистан','Наманганский инженерно-строительный институт',
  'Жүсіп Баласағұни атындағы Қырғыз Ұлттық Универсиеті','Санкт-петербургский медико-технический колледж федерального медико-биологического агентства']);
const cyr = s => {
  const v = clean(String(s || '').replace(/(Источник:|Website|https?:).*$/, ''));
  return /[а-яё]/i.test(v) && v.length <= 140 && !BAD.has(v) ? v : '';
};
const only = (list, key) => { const m = new Map(); for (const x of list) { const k = key(x); if (!k) continue; const o = m.get(k); m.set(k, o === undefined || (o && o.i === x.i) ? x : null); } return m; };
let named = 0;
for (const cc of Object.keys(NAMES)) {
  const list = names[cc].filter(x => cyr(x.ru) || cyr(x.kk));
  const maps = [[only(list, x => x.ror || ''), r => r.ror], [only(list, x => fold(x.en || '')), r => fold(r[0])], [only(list, x => { const h = host(x.site || ''); return okDomain(h) ? h : ''; }), r => r[2]]];
  for (const r of rows) {
    if (r[1] !== cc) continue;
    const hit = maps.map(([m, k]) => k(r) && m.get(k(r))).find(Boolean);
    if (!hit) continue;
    if (/зармед/i.test(hit.ru || '') && !/zarmed/i.test(r[0])) continue;
    r[4] = cyr(hit.ru); r[5] = cyr(hit.kk) === cyr(hit.ru) ? '' : cyr(hit.kk);
    r.how = maps.findIndex(([m, k]) => k(r) && m.get(k(r)));
    named++;
  }
}
rows.sort((a, b) => a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));

/* Compact rows: empty tails are dropped. */
const body = rows.map(r => { const a = Array.from({length:6}, (_, i) => r[i] || ''); while (!a[a.length - 1]) a.pop(); return JSON.stringify(a); }).join(',\n');
writeFileSync(out, `/* Generated by scripts/build-world.mjs — do not edit by hand. Sources: OpenAlex (CC0), Hipo university-domains-list (MIT),
   Wikidata logos (CC0 data; the logo files are on Wikimedia Commons). ${rows.length} universities and colleges.
   [name, country code (ISO 3166-1 alpha-2, lower case), site domain or "", Wikimedia Commons logo file name, Russian name, Kazakh name] */
export const WORLD = [
${body}
];
`);
removed.sort((a, b) => a[0].localeCompare(b[0]) || a[2].localeCompare(b[2]) || a[3].localeCompare(b[3]));
writeFileSync(fileURLToPath(new URL('./world-removed.tsv', import.meta.url)), 'kind\tsign\tcountry\tname\tsite\n' + removed.map(r => r.join('\t')).join('\n') + '\n');
console.log(`removed ${removed.length} (scripts/world-removed.tsv); ${named} with a Russian or Kazakh name`);
if (process.argv.includes('--show')) console.log(rows.filter(r => r.how > 0).map(r => [r.how === 1 ? 'name' : 'site', r[1], r[0], r[2], r[4], r[5]].join(' | ')).join('\n'));
const logos = rows.filter(r => r[3]).length, sites = rows.filter(r => r[2]).length;
console.log(`src/data/world.js — ${rows.length} (${fromOa} from OpenAlex, ${rows.length - fromOa} more from Hipo) in ${new Set(rows.map(r => r[1])).size} countries; ${logos} with a logo, ${sites} with a site`);
