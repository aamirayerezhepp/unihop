// Country pages without "#": /study, /study/germany … (Russian), /kk/study/…, /en/study/…, sitemap.xml and robots.txt.
// Runs after `vite build` and writes to dist. The pages are plain HTML without scripts, so search engines and link previews read them.
// Every number, score and date comes from src/data; words are in scripts/lib/seoText.mjs.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { COUNTRY_PAGES, T } from './lib/seoText.mjs';
import { PROGRAMS, LANGS } from '../src/data/programs.js';
import { UNIS } from '../src/data/unis.js';
import { findInCatalog } from '../src/data/catalog.js';
import { GRANTS } from '../src/data/grants.js';
import { US_SOURCE } from '../src/data/costs.js';
import { UNT, UNT_YEAR, UNT_SOURCE } from '../src/data/unt.js';
import { untFor, MIN_SOURCE } from '../src/lib/unt.js';
import { costOf, fmtPart, fmtKzt, toKzt, RATE_DATE, RATE_SOURCE } from '../src/lib/costs.js';
import { LIVING, TUITION } from '../src/data/costRules.js';
import { fmtMoney } from '../src/data/questions.js';
import { fmtDate, isoOf, today } from '../src/lib/dates.js';

export const SITE = 'https://unihop-88ba6.web.app';
export const PAGE_LANGS = ['ru', 'kk', 'en'];
const NOW = isoOf(today);
const app = l => l === 'kk' ? 'kz' : l;                                   // the data files call Kazakh "kz"
const L = (v, l) => v && typeof v === 'object' ? (v[app(l)] ?? v[l] ?? v.ru) : v;
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const a = (href, text, ext = true) => `<a href="${esc(href)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(text)}</a>`;
export const pathOf = (slug, l) => `${l === 'ru' ? '' : '/' + l}/study${slug ? '/' + slug : ''}`;
const date = (s, l) => fmtDate(s, app(l));
const src = (href, l) => href ? ` <small>(${a(href, T[l].src)})</small>` : '';

const money = (c, l) => {
  if (!c) return null;
  if (c.amount === 0) return `${T[l].free}${c.note ? ' — ' + L(c.note, l) : ''}`;
  if (c.amount === undefined && c.min === undefined) return null;
  const lo = c.min ?? c.amount, hi = c.max ?? c.amount;
  return `${fmtMoney(lo, c.currency, app(l))}${hi !== lo ? '–' + fmtMoney(hi, c.currency, app(l)) : ''} ${T[l].per[c.per] || ''}${c.year ? `, ${c.year}` : ''}${c.note ? ' — ' + L(c.note, l) : ''}`;
};

function programme(pr, l){
  const t = T[l], e = pr.req.english, school = Object.values(pr.req.school || {});
  const tui = money(pr.costs.tuition, l), liv = money(pr.costs.living, l);
  const dl = (pr.deadlines || []).map(d => `<li>${d.confirmed ? '' : '≈ '}<b>${esc(date(d.date, l))}</b> — ${esc(L(d.label, l))}${d.confirmed ? '' : ` <small>(${esc(t.approx)})</small>`}${d.date < NOW ? ` <small>(${esc(t.passed)})</small>` : ''}${src(d.src, l)}</li>`).join('');
  return `<article class="card"><p class="muted">${esc(pr.uni)}${pr.city ? ' · ' + esc(pr.city) : ''}</p><h3>${esc(L(pr.name, l))}</h3>
<dl><dt>${esc(t.lang)}</dt><dd>${esc(pr.lang.map(c => L(LANGS[c], l)).join(', '))}</dd>
<dt>${esc(t.english)}</dt><dd>${e && e.ielts ? `IELTS ${esc(e.ielts)}${e.alt ? '. ' + esc(L(e.alt, l)) : ''}${src(e.src, l)}` : esc(t.none)}</dd>
<dt>${esc(t.school)}</dt><dd>${school.length ? school.map(s => esc(L(s.text, l)) + src(s.src, l)).join('<br>') : esc(t.none)}</dd>
<dt>${esc(t.dates)}</dt><dd>${dl ? `<ul>${dl}</ul>` : esc(t.noDates)}</dd>
<dt>${esc(t.tuition)}</dt><dd>${tui ? esc(tui) + src(pr.costs.tuition.src, l) : esc(t.none)}</dd>
<dt>${esc(t.living)}</dt><dd>${liv ? esc(liv) + src(pr.costs.living.src, l) : esc(t.none)}</dd></dl>
<p class="small">${pr.links.program ? a(pr.links.program, t.page + ' ↗') + ' · ' : ''}${esc(t.checked(date(pr.checked, l)))}</p></article>`;
}

const kztOf = x => ({min:toKzt(x.min, x.cur), max:toKzt(x.max, x.cur)});
const part = (x, l) => `${esc(fmtPart(x, app(l)))}${x.cur === 'KZT' ? '' : ` ≈ ${esc(fmtKzt(kztOf(x), app(l)))}`}${x.what ? ` <small>${esc(L(x.what, l))}</small>` : ''}${src(x.src, l)}`;

function costs(p, l){
  const t = T[l], rate = `<p class="small muted">${esc(t.kzt(date(RATE_DATE, l)))} ${a(RATE_SOURCE, t.rate)}</p>`;
  if (p.c === 'kz') {
    const rows = UNIS.filter(u => u.c === 'kz').map(u => [u.n, costOf(u).tuition]).filter(r => r[1]).sort((x, y) => x[0].localeCompare(y[0]));
    return `<h2>${esc(t.costKz)}</h2><div class="tbl"><table><thead><tr><th>${esc(t.uni)}</th><th>${esc(t.sum)}</th></tr></thead><tbody>${rows.map(([n, x]) => `<tr><td>${esc(n)}</td><td>${part(x, l)}</td></tr>`).join('')}</tbody></table></div><p class="small muted">${esc(t.noCost)}</p>`;
  }
  if (p.c === 'us') {
    const list = UNIS.filter(u => u.c === 'us').map(u => costOf(u)).filter(c => c.tuition && c.living), min = k => Math.min(...list.map(c => c[k].min)), max = k => Math.max(...list.map(c => c[k].max));
    const line = k => part({min:min(k), max:max(k), cur:'USD', src:US_SOURCE}, l);
    return `<h2>${esc(t.cost)}</h2><ul><li><b>${esc(t.costTui)}:</b> ${line('tuition')}</li><li><b>${esc(t.costLive)}:</b> ${line('living')}</li></ul><p class="small muted">${esc(t.costUs(list.length))}</p>${rate}`;
  }
  const liv = LIVING[p.c], tui = TUITION[p.c];
  if (!liv && !tui) return `<h2>${esc(t.cost)}</h2><p>${esc(t.costNone)}</p>`;
  return `<h2>${esc(t.cost)}</h2><ul>${tui ? `<li><b>${esc(t.costTui)}:</b> ${tui.max === 0 ? esc(t.free) + (tui.what ? ` <small>${esc(L(tui.what, l))}</small>` : '') + src(tui.src, l) : part(tui, l)}</li>` : ''}${liv ? `<li><b>${esc(t.costLive)}:</b> ${part(liv, l)}</li>` : ''}</ul>${rate}`;
}

function unt(l){
  const t = T[l];
  const rows = UNIS.filter(u => u.c === 'kz' && UNT[u.n]).map(u => [u.n, untFor(u.n, null)]).filter(r => r[1] && !r[1].none).sort((x, y) => y[1].n - x[1].n);
  return `<h2>${esc(t.unt)}</h2><p class="muted">${esc(t.untNote(UNT_YEAR))}</p><div class="tbl"><table><thead><tr><th>${esc(t.uni)}</th><th>${esc(t.untFrom)}</th><th>${esc(t.untGr)}</th></tr></thead><tbody>${rows.map(([n, r]) => `<tr><td>${esc(n)}</td><td>≈ ${r.pass}</td><td>${r.n}</td></tr>`).join('')}</tbody></table></div><p class="small">${a(UNT_SOURCE, t.untSrc + ' ↗')} · ${a(MIN_SOURCE, t.untMin + ' ↗')}</p>`;
}

function grants(p, l){
  const t = T[l], code = p.c.toUpperCase(), list = GRANTS.filter(x => x.code === code && !['uwc', 'bol'].includes(x.id));
  if (!list.length) return `<h2>${esc(t.grants)}</h2><p>${esc(t.noGrants)}</p>`;
  return `<h2>${esc(t.grants)}</h2><div class="grid">${list.map(x => `<article class="card"><h3>${esc(L(x.name, l))}</h3><dl><dt>${esc(t.covers)}</dt><dd>${esc(L(x.covers, l))}</dd><dt>${esc(t.who)}</dt><dd>${esc(L(x.who, l))}</dd><dt>${esc(t.when)}</dt><dd>${x.approx ? '≈ ' : ''}${esc(L(x.when, l))}</dd></dl><p class="small">${a(x.url, t.site + ' ↗')}</p></article>`).join('')}</div><p class="small muted">${esc(t.grantNote)}</p>`;
}

function unis(p, l){
  const t = T[l], list = UNIS.filter(u => u.c === p.c), shown = list.slice(0, 40);
  if (!list.length) return '';
  return `<h2>${esc(t.unis(list.length))}</h2><p class="muted">${esc(t.unisNote)}</p><ul class="cols">${shown.map(u => { const c = findInCatalog(u.n); return `<li>${c && c.url ? a(c.url, u.n) : esc(u.n)}</li>`; }).join('')}</ul>${list.length > shown.length ? `<p class="small muted">${esc(t.more(list.length - shown.length))}</p>` : ''}`;
}

const CSS = `:root{--y:#FFD23F;--b:#2340E0;--i:#111318;--m:#4B5160;--g:#F4F5F9;--l:#B9BECB;color-scheme:light}*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--i);font:400 16px/1.55 "Golos Text",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}a{color:var(--b)}h1,h2,h3{font-family:Unbounded,"Golos Text",system-ui,sans-serif;line-height:1.15;margin:0;overflow-wrap:break-word;letter-spacing:-.01em}h1{font-weight:800;font-size:clamp(28px,5.4vw,52px)}h2{font-weight:800;font-size:clamp(21px,3vw,32px);margin-top:18px}h3{font-weight:700;font-size:18px}p,ul,ol,dl,dd{margin:0}.wrap{max-width:1080px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}.band{background:var(--y);padding:max(14px,env(safe-area-inset-top,0px)) 0 32px}.top{display:flex;flex-wrap:wrap;gap:10px 18px;justify-content:space-between;align-items:center;margin-bottom:22px}.brand{font:800 26px/1 Unbounded,sans-serif;text-decoration:none;color:var(--i)}.brand b{color:var(--b)}.lang{display:flex;gap:12px;font-weight:700}.lang a,.crumbs a{color:var(--i)}.crumbs{font-size:14px;margin-bottom:10px}.hero{display:flex;gap:20px;align-items:center}.hero div{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:14px}.hero img{width:clamp(80px,16vw,150px);height:auto;flex:none}.btn{display:inline-block;background:var(--b);color:#fff;border-radius:999px;padding:13px 24px;font-weight:700;text-decoration:none;line-height:1.25}.btn.ghost{background:#fff;color:var(--i);border:2px solid var(--i);padding:11px 22px}.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}main{display:flex;flex-direction:column;gap:16px;padding-top:24px;padding-bottom:40px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:16px}.card{border:3px solid var(--i);border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:10px;min-width:0;overflow-wrap:anywhere}.muted{color:var(--m)}.small,small{font-size:14px}small{color:var(--m)}dl{display:grid;gap:2px}dt{color:var(--m);font-size:14px;margin-top:6px}dd ul{padding-left:18px}main>ul,main>ol{padding-left:22px;display:grid;gap:6px}.cols{columns:240px;display:block!important}.cols li{break-inside:avoid;margin-bottom:4px}.tbl{overflow-x:auto;max-width:100%}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;vertical-align:top;padding:8px 10px 8px 0;border-top:1px solid var(--l);overflow-wrap:anywhere}thead th{border-top:0;color:var(--m);font-weight:600}.cta{background:var(--g);border:3px solid var(--i);border-radius:20px;padding:20px;display:flex;flex-direction:column;gap:12px;margin-top:12px}.links{display:flex;flex-wrap:wrap;gap:8px 18px;padding:0;list-style:none}footer{border-top:3px solid var(--i);padding:20px 0 calc(28px + env(safe-area-inset-bottom,0px));font-size:14px;color:var(--m)}`;

function shell({ l, slug, title, desc, h1, lead, pose, crumb, body }){
  const t = T[l], url = SITE + pathOf(slug, l), full = `${title} — UniHop`;
  const crumbs = [[t.home, SITE + '/'], [t.hub, SITE + pathOf('', l)], ...(crumb ? [[crumb, url]] : [])];
  const ld = {'@context':'https://schema.org', '@type':'BreadcrumbList', itemListElement:crumbs.map(([name, item], i) => ({'@type':'ListItem', position:i + 1, name, item}))};
  return `<!doctype html>
<html lang="${t.html}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(full)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#FFD23F">
<link rel="canonical" href="${url}">
${PAGE_LANGS.map(x => `<link rel="alternate" hreflang="${x}" href="${SITE + pathOf(slug, x)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE + pathOf(slug, 'ru')}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="UniHop">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}/og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&amp;family=Golos+Text:wght@400;500;600;700&amp;display=swap">
<style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<div class="band"><div class="wrap">
<div class="top"><a class="brand" href="/">Uni<b>Hop</b></a><nav class="lang" aria-label="${esc(t.langs)}">${PAGE_LANGS.map(x => `<a href="${pathOf(slug, x)}" hreflang="${x}"${x === l ? ' aria-current="page"' : ''}>${x === 'kk' ? 'KZ' : x.toUpperCase()}</a>`).join('')}</nav></div>
<p class="crumbs">${a('/', t.home, false)}${crumb ? ` / ${a(pathOf('', l), t.hub, false)}` : ''}</p>
<div class="hero"><div><h1>${esc(h1)}</h1><p>${esc(lead)}</p><p class="row"><a class="btn" href="/#test">${esc(t.cta)}</a></p></div><picture><source type="image/webp" srcset="/koyan/${pose}.webp"><img src="/koyan/${pose}.png" width="255" height="255" alt=""></picture></div>
</div></div>
<main class="wrap">
${body}
</main>
<footer><div class="wrap">${esc(t.foot(date(NOW, l)))}</div></footer>
</body>
</html>
`;
}

export function countryPage(p, l){
  const t = T[l], kz = p.c === 'kz', x = {in:L(p.in, l), to:L(p.to, l)};
  const progs = PROGRAMS.filter(pr => pr.country === p.c);
  const body = [
    p.facts.length ? `<h2>${esc(t.facts)}</h2><ul>${p.facts.map(f => `<li>${esc(L(f.t, l))}${src(f.src, l)}</li>`).join('')}</ul>` : '',
    `<h2>${esc(t.progs)}</h2>`, progs.length ? `<p class="muted">${esc(t.progsNote)}</p><div class="grid">${progs.map(pr => programme(pr, l)).join('')}</div>` : `<p>${esc(t.noProgs)}</p>`,
    kz ? unt(l) : '', costs(p, l), grants(p, l), unis(p, l),
    `<section class="cta"><h2 style="margin:0">${esc(t.next)}</h2><ol>${t.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="row"><a class="btn" href="/#test">${esc(t.cta)}</a><a class="btn ghost" href="/#unis">${esc(t.all)}</a></p><p class="small muted">${esc(t.ctaSub)}</p></section>`,
    `<h2>${esc(t.other)}</h2><ul class="links">${COUNTRY_PAGES.filter(y => y !== p).map(y => `<li>${a(pathOf(y.slug, l), L(y.name, l), false)}</li>`).join('')}</ul>`
  ].filter(Boolean).join('\n');
  return shell({l, slug:p.slug, title:kz ? t.titleKz : t.title(x), desc:kz ? t.descKz : t.desc(x), h1:kz ? t.h1Kz : t.h1(x), lead:t.lead, pose:'travel', crumb:L(p.name, l), body});
}

export function hubPage(l){
  const t = T[l];
  const body = `<div class="grid">${COUNTRY_PAGES.map(p => `<article class="card"><h3>${a(pathOf(p.slug, l), L(p.name, l), false)}</h3><p class="muted">${esc(p.c === 'kz' ? t.descKz : t.desc({in:L(p.in, l), to:L(p.to, l)}))}</p></article>`).join('')}</div>
<section class="cta"><p class="row"><a class="btn" href="/#test">${esc(t.cta)}</a><a class="btn ghost" href="/#unis">${esc(t.all)}</a><a class="btn ghost" href="/#stories">${esc(t.stories)}</a></p><p class="small muted">${esc(t.ctaSub)}</p></section>`;
  return shell({l, slug:'', title:t.hubTitle, desc:t.hubDesc, h1:t.hub, lead:t.hubLead, pose:'backpack', crumb:null, body});
}

/* [path, html] of every page */
export const allPages = () => PAGE_LANGS.flatMap(l => [[pathOf('', l), hubPage(l)], ...COUNTRY_PAGES.map(p => [pathOf(p.slug, l), countryPage(p, l)])]);
export const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...PAGE_LANGS.flatMap(l => [pathOf('', l), ...COUNTRY_PAGES.map(p => pathOf(p.slug, l))])].map(u => `<url><loc>${SITE}${u}</loc><lastmod>${NOW}</lastmod></url>`).join('\n')}
</urlset>
`;
export const ROBOTS = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dist = fileURLToPath(new URL('../dist/', import.meta.url));
  if (!existsSync(join(dist, 'index.html'))) { console.error('dist/index.html not found: run `npm run build`'); process.exit(1); }
  const pages = allPages();
  for (const [path, html] of pages) { const f = join(dist, path.slice(1) + '.html'); mkdirSync(dirname(f), {recursive:true}); writeFileSync(f, html); }
  writeFileSync(join(dist, 'sitemap.xml'), sitemap());
  writeFileSync(join(dist, 'robots.txt'), ROBOTS);
  console.log(`${pages.length} country pages, sitemap.xml, robots.txt — ${Math.round(pages.reduce((s, p) => s + Buffer.byteLength(p[1]), 0) / 1024)} KB`);
}
