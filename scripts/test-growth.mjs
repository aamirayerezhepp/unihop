// Checks of the story card, the parent link, stories and country pages, without Firebase or the network: node scripts/test-growth.mjs
import { cardData, drawCard, CARD_W, CARD_H } from '../src/lib/shareCard.js';
import { chances } from '../src/lib/match.js';
import { familyView } from '../src/lib/familyView.js';
import { familyGroups } from '../src/lib/familyGroups.js';
import { createFamily, firestoreFamily, FAMILY_DAYS, TOKEN_RE } from '../server/family.js';
import { STORIES, storyOk, shownStories, STORY_QUESTIONS } from '../src/data/stories.js';
import { GRANTS, grantDue } from '../src/data/grants.js';
import { V8 } from '../src/i18n/v8.js';
import { allPages, pathOf, sitemap, SITE, PAGE_LANGS } from './build-seo.mjs';
import { COUNTRY_PAGES, T } from './lib/seoText.mjs';
import { PROGRAMS } from '../src/data/programs.js';
import { addDays } from '../src/lib/plan.js';
import { isoOf, today } from '../src/lib/dates.js';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const now = isoOf(today);
const profile = {grade:11, intake:2027, country:'kz', field:'it', regions:['eu', 'us'], langs:['en'], english:'6.0', sat:'s1214', grades:'high', extra:['none'], prep:[], funding:'part', budget:{amount:7777, currency:'USD'}};
const EU = PROGRAMS.find(p => p.country === 'hu' && p.intake === 2027);
const state = {v:4, lang:'kz', name:'Секретимя', profile, done:{}, docs:{}, checkins:[{mood:1, sleep:2, stress:5, support:1, note:'Секретзаметка'}], mail:{parentEmail:'parent@example.com', mode:'all'},
  apps:[{id:'a1', name:EU.uni, programId:EU.id, status:'prep', checks:{}, deadline:'', notes:'Секретзапись'}, {id:'a2', name:'KAIST', status:'prep', checks:{}, deadline:addDays(now, 20), approx:true, url:'javascript:alert(1)'}]};

/* 1. story card */
const pre = chances(profile);
let d = cardData({pre, profile, name:state.name});
ok(d.baskets.length === 3 && d.baskets.every(b => b.rows.length <= 3), 'three baskets, at most three rows');
ok(!JSON.stringify(d).includes('Секретимя') && d.scores.length === 0 && !/6\.0|7777|SAT/.test(JSON.stringify(d)), 'no name and no scores by default');
d = cardData({pre, profile, name:state.name, withName:true});
ok(d.title.includes('Секретимя') && d.scores.length === 0, 'the name only when switched on');
d = cardData({pre, profile, name:state.name, withScores:true});
ok(d.scores.length > 0 && !d.title.includes('Секретимя') && !/7777/.test(JSON.stringify(d)), 'scores only when switched on; never the budget');
ok(d.scores[0] === 'IELTS 6.0' && cardData({pre, profile:{...profile, english:'none'}, withScores:true}).scores.every(s => !/^IELTS/.test(s)), 'scores say which exam they are from');
ok(cardData({pre, profile, name:'x'.repeat(200), withName:true}).title.length < 60, 'a long name is cut');
for (const l of ['ru', 'kz', 'en']) { const e = cardData({pre:{dream:[], real:[], safe:[]}, profile, lang:l}); ok(e.baskets.every(b => b.rows.length === 0 && b.empty && b.label && !b.label.startsWith('res.')), 'empty baskets ' + l); }
const drawn = [];
const ctx = new Proxy({font:'', measureText:s => ({width:s.length * Number((ctx.font.match(/(\d+)px/) || [0, 30])[1]) * 0.6}), fillText:(s, x, y) => drawn.push([s, x, y, ctx.font])}, {get:(o, k) => k in o ? o[k] : () => {}, set:(o, k, v) => { o[k] = v; return true; }});
drawCard(ctx, cardData({pre:{dream:[{n:'A very long university name that can never fit in one line of the card at all', c:'us'}], real:[], safe:[]}, profile, name:'Ы'.repeat(24), withName:true, withScores:true}), null);
ok(drawn.length > 8 && drawn.every(([, x, y]) => x >= 0 && x <= CARD_W && y > 190 && y < CARD_H - 170), 'text stays inside the safe area');
ok(drawn.some(([s]) => s.endsWith('…')), 'a long university name ends with an ellipsis');

/* 2. what parents see */
const v = familyView(state), raw = JSON.stringify(v);
ok(v.items.length > 3 && v.intake === 2027 && v.lang === 'kz', 'the plan is there');
ok(!/Секрет|parent@|7777|example\.com|mood|checkin|"budget"|"english"|"grades"|"profile"|"apps"|"notes"/i.test(raw.replace(/"src":"[^"]*"/g, '')), 'no name, email, scores, budget, check-ins or notes');
ok(v.items.some(x => /IELTS/.test(x.title.ru || '')) && !/у тебя|сенде|you have/i.test(raw), 'the retake step does not show the score');
ok(v.items.every(x => Object.keys(x).sort().join() === 'approx,asap,date,done,info,kind,src,title'), 'only the listed fields');
ok(!raw.includes('javascript:') && v.items.every(x => x.src === null || x.src.startsWith('https://')), 'only https links, never links typed by the student');
ok(v.items.some(x => x.title === 'KAIST' && x.approx), 'dates from past years keep the mark');
ok(familyView(null).items.length === 0 && familyView({}).items.length === 0 && familyView({...state, profile:null}).items.length === 0, 'no profile — an empty plan');
ok(familyView({...state, apps:[{id:'z', name:'x'.repeat(900), status:'prep', deadline:addDays(now, 5)}]}).items.every(x => JSON.stringify(x.title).length < 600), 'long names are cut');
const gr = familyGroups([{kind:'official', date:addDays(now, -1), done:false}, {kind:'official', date:now, done:false}, {kind:'official', date:addDays(now, -1), done:false, info:true}, {kind:'prep', date:addDays(now, -3), done:false}, {kind:'official', date:addDays(now, -9), done:true}], now);
ok(gr.missed.length === 1 && gr.next.length === 1 && gr.prep[0].asap && gr.done.length === 1, 'groups by the date on the parent’s device');

/* 3. the server with a small in-memory Firestore */
const data = new Map();
const snap = p => ({exists:data.has(p), data:() => data.get(p)});
const doc = p => ({path:p, async get(){ return snap(p); }});
const db = {doc, runTransaction:fn => fn({get:x => x.get(), set:(x, val) => data.set(x.path, val), delete:x => data.delete(x.path)})};
data.set('users/u1', state);
const ORIGIN = 'https://unihop-88ba6.web.app', logs = [];
const people = {t1:{uid:'u1', email:'Test@Example.com', email_verified:true}, t2:{uid:'u2', email:'other@example.com', email_verified:true}, t3:{uid:'u3', email:'test@example.com', email_verified:false}};
let clock = Date.parse('2026-12-01T00:00:00Z');
const make = (x = {}) => createFamily({db:firestoreFamily(db), project:familyView, origins:[ORIGIN], testEmails:['test@example.com'], log:e => logs.push(e), now:() => clock,
  verifyToken:async t => { if (!people[t]) throw new Error('bad'); return {...people[t], firebase:{sign_in_provider:people[t].provider || 'google.com'}}; }, ...x});
let fam = make();
const call = async (fn, req) => { const r = {statusCode:0, headers:{}, body:'', setHeader(k, val){ this.headers[k] = val; }, end(b){ this.body = b || ''; }}; await fn(req, r); return {status:r.statusCode, j:r.body ? JSON.parse(r.body) : null, headers:r.headers, body:r.body}; };
const api = (who, body, h = {}) => call(fam.api, {method:'POST', headers:{origin:ORIGIN, authorization:'Bearer ' + who, ...h}, body});
const view = (token, o = {}) => call(fam.view, {method:'POST', headers:{origin:ORIGIN, ...(o.headers || {})}, body:{token}, ip:o.ip || '1.1.1.1'});

ok((await api('no', {action:'status'})).status === 401, 'no sign-in, no answer');
ok((await api('t1', {action:'status'}, {origin:'https://evil.example'})).status === 403 && (await view('a'.repeat(32), {headers:{origin:'https://evil.example'}})).status === 403, 'another site is refused');
ok((await call(fam.api, {method:'OPTIONS', headers:{origin:ORIGIN}})).status === 204 && (await call(fam.view, {method:'GET', headers:{origin:ORIGIN}})).status === 405, 'preflight and methods');
let r = await api('t1', {action:'status'});
ok(r.j.available === true && r.j.on === false && !r.j.token && data.size === 1, 'off by default; asking creates nothing');
ok((await api('t2', {action:'status'})).j.available === false && (await api('t2', {action:'on', consent:true})).status === 403 && (await api('t3', {action:'on', consent:true})).status === 403, 'only test addresses until it is opened');
ok((await api('t1', {action:'on'})).status === 400 && (await api('t1', {action:'on', consent:'yes'})).status === 400 && data.size === 1, 'no link without consent');
r = await api('t1', {action:'on', consent:true});
const tok = r.j.token;
ok(r.j.on && TOKEN_RE.test(tok) && r.j.until === '2027-12-01' && data.size === 3, 'a link for a year');
ok((await api('t1', {action:'on', consent:true})).j.token === tok, 'a double click keeps the link');
r = await view(tok);
ok(r.status === 200 && r.j.items.length > 3 && r.headers['Cache-Control'] === 'no-store' && !/Секрет|parent@|7777/.test(r.body) && !r.body.includes('u1'), 'the parent sees the plan only');
ok((await view('b'.repeat(32))).status === 404 && (await view('')).status === 404 && (await view('../users/u1')).status === 404, 'wrong links');
const second = (await api('t1', {action:'new', consent:true})).j.token;
ok(second !== tok && (await view(tok)).status === 404 && (await view(second)).status === 200, 'a new link replaces the old one');
ok((await api('t1', {action:'off'})).j.on === false && (await view(second)).status === 404 && data.size === 1, 'revoking deletes everything');
const third = (await api('t1', {action:'on', consent:true})).j.token;
clock += (FAMILY_DAYS + 1) * 864e5;
ok((await view(third)).status === 404 && (await api('t1', {action:'status'})).j.on === false, 'the link ends after a year');
const fourth = (await api('t1', {action:'on', consent:true})).j.token;
ok(fourth && fourth !== third && data.size === 3, 'after that the student can create another; the old one is removed');
fam = make({testEmails:[]});
ok((await view(fourth)).status === 200 && (await api('t1', {action:'off'})).j.on === false, 'a closed feature still shows and revokes existing links');
fam = make({open:true});
ok((await api('t2', {action:'on', consent:true})).j.on === true, 'open for everyone');
ok((await view((await api('t2', {action:'status'})).j.token)).status === 404, 'no saved plan — nothing to show');
people.t4 = {uid:'u4', email:'x@example.com', email_verified:true, provider:'password'};
ok((await api('t4', {action:'on', consent:true})).status === 401, 'Google sign-in only');
let lim = 0; for (let i = 0; i < 12; i++) if ((await api('t2', {action:'new', consent:true})).status === 429) lim++;
ok(lim >= 2, 'a limit on new links');
lim = 0; for (let i = 0; i < 65; i++) if ((await view('c'.repeat(32), {ip:'9.9.9.9'})).status === 429) lim++;
ok(lim === 5, 'a limit on guesses from one address');
lim = 0; for (let i = 0; i < 700; i++) if ((await view('d'.repeat(32), {ip:'ip' + i})).status === 429) lim++;
ok(lim > 80, 'a limit on guesses in total');
fam = make({db:null});
ok((await api('t1', {action:'status'})).j.available === false && (await view('a'.repeat(32))).status === 503, 'without the Firebase key the feature is off');
fam = make({project:null});
ok((await api('t1', {action:'status'})).j.available === false, 'without the plan code the feature is off');
fam = make({open:true, db:{get(){ throw Object.assign(new Error('secret detail'), {code:'unavailable'}); }, open(){ throw new Error('secret detail'); }}});
ok((await api('t1', {action:'status'})).status === 500 && (await view('e'.repeat(32))).status === 500, 'a database error');
ok(!/u1|u2|Секрет|example|secret detail/.test(JSON.stringify(logs)) && !logs.some(e => JSON.stringify(e).includes(fourth)), 'no ids, tokens or texts in the log');

/* 4. stories */
ok(STORIES.length === 17 && shownStories().length === 17 && STORIES.every(s => !s.example), 'seventeen real reviews, no made-up ones');
ok(STORIES.every(s => s.consentAt && s.parentConsentAt && /^\S+$/.test(s.name) && ['ru', 'kz'].includes(s.lang) && s.text.length > 40 && s.who.every(w => w.ru && w.kz && w.en)), 'consents, first names only, places in three languages');
ok(new Set(STORIES.map(s => s.id)).size === 17 && !STORIES.some(s => /@|\+7|https?:|магистратур[уы] через UniHop/i.test(s.text)), 'no contacts or links in reviews');
ok(STORY_QUESTIONS.every(q => q.ru && q.kz && q.en), 'questions in three languages');
const T0 = {name:'Аян', text:'x'};
ok(!storyOk({id:'x'}) && !storyOk({...T0, consentAt:'2026-12-01'}) && storyOk({...T0, consentAt:'2026-12-01', adult:true}) && storyOk({...T0, consentAt:'2026-12-01', parentConsentAt:'2026-12-01'}) && !storyOk({...T0, name:'Аян Беков', consentAt:'2026-12-01', adult:true}), 'a real story needs consent, and a parent’s for minors');

/* 5. texts and dates */
for (const l of ['kz', 'en']) ok(Object.keys(V8[l]).sort().join() === Object.keys(V8.ru).sort().join(), 'interface texts ' + l);
for (const l of ['kk', 'en']) ok(Object.keys(T[l]).sort().join() === Object.keys(T.ru).sort().join(), 'page texts ' + l);
ok(GRANTS.every(x => { const q = grantDue(x); return !q.date || q.date <= '2027-06-30' || q.approx; }), 'a scholarship date of the next round is always marked as a guess');

/* 6. country pages */
const pages = allPages(), paths = new Set(pages.map(p => p[0]));
ok(COUNTRY_PAGES.length === 8 && pages.length === (8 + 1) * 3, '8 countries and a hub in 3 languages');
for (const [path, html] of pages) {
  const one = re => (html.match(re) || []).length, bad = [];
  if (one(/<h1>/g) !== 1) bad.push('h1');
  if (one(/<title>/g) !== 1 || !/<title>[^<]{15,}<\/title>/.test(html)) bad.push('title');
  if (!/<meta name="description" content="[^"]{50,200}">/.test(html)) bad.push('description');
  if (!html.includes(`<link rel="canonical" href="${SITE}${path}">`)) bad.push('canonical');
  for (const k of ['og:title', 'og:description', 'og:url', 'og:image', 'og:locale']) if (!html.includes(`property="${k}"`)) bad.push(k);
  for (const l of PAGE_LANGS) if (!html.includes(`hreflang="${l}" href="${SITE}`)) bad.push('hreflang ' + l);
  for (const m of html.matchAll(/href="(\/(?:kk\/|en\/)?study[^"#]*)"/g)) if (!paths.has(m[1])) bad.push('link ' + m[1]);
  if (/undefined|\[object|NaN|null|javascript:|<script(?! type="application\/ld\+json")/.test(html)) bad.push('garbage ' + html.match(/.{30}(undefined|\[object|NaN|null).{20}/)?.[0]);
  for (const m of html.matchAll(/<a href="(http:[^"]+)"/g)) bad.push('http ' + m[1]);
  ok(!bad.length, path + ': ' + bad.join(', '));
}
ok(new Set(pages.map(p => p[1].match(/<title>([^<]+)/)[1])).size === pages.length, 'every title is different');
for (const p of COUNTRY_PAGES) {
  const html = pages.find(x => x[0] === pathOf(p.slug, 'ru'))[1];
  const list = PROGRAMS.filter(x => x.country === p.c);
  ok(list.every(x => html.includes(x.uni.replace(/&/g, '&amp;').replace(/'/g, "'"))), p.slug + ': verified programmes are there');
  ok(list.flatMap(x => x.deadlines || []).filter(x => !x.confirmed).length === 0 || html.includes('по прошлым годам'), p.slug + ': unconfirmed dates are marked');
}
ok(sitemap().match(/<loc>/g).length === 28 && [...paths].every(p => sitemap().includes(`<loc>${SITE}${p}</loc>`)), 'the sitemap has every page');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
