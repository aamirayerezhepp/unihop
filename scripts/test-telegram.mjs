// Checks of Telegram reminders without Firebase or Telegram: node scripts/test-telegram.mjs
import { spawn } from 'node:child_process';
import http from 'node:http';
import { writeFileSync, readFileSync, rmSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isoOf, today } from '../src/lib/dates.js';
import { composeReminder, mondayOf } from '../src/lib/reminders.js';
import { linkToken, checkLinkToken, webhookSecret, checkWebhookSecret } from '../server/src/telegramToken.js';
import { createTelegram, firestoreTelegram, setupBot } from '../server/telegram.js';
import { BOT } from '../server/src/telegramTexts.js';
import { renderTelegram, createTelegramSender, TelegramFatalError } from './lib/sendTelegram.js';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const TOKEN = '123456789:test-token-that-is-not-real-000000', UID = 'AbCdEfGhIjKlMnOpQrStUvWxYz12', UID2 = 'ZzCdEfGhIjKlMnOpQrStUvWxYz99';

/* 1. signed links */
const now = 1_800_000_000, tk = linkToken(TOKEN, UID, now);
ok(tk.length <= 64 && /^[A-Za-z0-9_-]+$/.test(tk), 'a link token fits Telegram: ' + tk.length);
ok(linkToken(TOKEN, 'a'.repeat(35), now).length === 64 && linkToken(TOKEN, 'a'.repeat(36), now) === null && linkToken(TOKEN, 'a/b', now) === null, 'uid limits');
ok(checkLinkToken(TOKEN, tk, now + 14 * 60).uid === UID, 'a fresh token is accepted');
ok(checkLinkToken(TOKEN, tk, now + 16 * 60) === null, 'an expired token is refused');
ok(checkLinkToken(TOKEN, tk.replace(UID, UID2), now) === null, 'a token for another student is refused');
ok(checkLinkToken('other:token', tk, now) === null && checkLinkToken(TOKEN, '', now) === null && checkLinkToken(TOKEN, 'x'.repeat(64), now) === null, 'forged tokens are refused');
const later = tk.slice(0, 22) + (parseInt(tk.slice(22, 29), 36) + 9999).toString(36).padStart(7, '0') + UID;
ok(checkLinkToken(TOKEN, later, now) === null, 'the expiry cannot be extended');
ok(checkWebhookSecret(TOKEN, webhookSecret(TOKEN)) && !checkWebhookSecret(TOKEN, 'x') && !checkWebhookSecret(TOKEN, undefined) && !webhookSecret(TOKEN).includes('test-token'), 'webhook secret');

/* 2. the server with a small in-memory Firestore */
function memory(){
  const data = new Map(), DEL = Symbol('delete');
  const merge = (a, b) => { const o = {...a}; for (const [k, v] of Object.entries(b)) if (v === DEL) delete o[k]; else o[k] = v; return o; };
  const doc = p => ({path:p, async get(){ return snap(p); }, async set(v, o){ data.set(p, merge(o && o.merge ? data.get(p) || {} : {}, v)); }, async delete(){ data.delete(p); }});
  const snap = p => ({exists:data.has(p), data:() => data.get(p)});
  return {data, FieldValue:{delete:() => DEL}, db:{doc, runTransaction:fn => fn({get:d => d.get(), set:(d, v, o) => d.set(v, o), delete:d => d.delete()})}};
}
const mem = memory();
mem.data.set('users/' + UID, {lang:'kz'}); mem.data.set('users/' + UID2, {lang:'ru'});
const logs = [], ORIGIN = 'https://unihop-88ba6.web.app';
const people = {t1:{uid:UID, email:'Test@Example.com', email_verified:true}, t2:{uid:UID2, email:'other@example.com', email_verified:true}, t3:{uid:UID2, email:'test@example.com', email_verified:false}};
let clock = now * 1000;
const make = (extra = {}) => createTelegram({bot:{name:'TestBot', token:TOKEN}, db:firestoreTelegram(mem.db, mem.FieldValue), origins:[ORIGIN], testEmails:['test@example.com'], log:e => logs.push(e), now:() => clock,
  verifyToken:async t => { if (!people[t]) throw new Error('bad'); return {...people[t], firebase:{sign_in_provider:'google.com'}}; }, ...extra});
let tg = make();
const call = async (fn, req) => { const r = {statusCode:0, headers:{}, body:'', setHeader(k, v){ this.headers[k] = v; }, end(b){ this.body = b || ''; }}; await fn(req, r); return {status:r.statusCode, j:r.body ? JSON.parse(r.body) : null, headers:r.headers}; };
const api = (who, body, o = {}) => call(tg.api, {method:'POST', headers:{origin:ORIGIN, authorization:'Bearer ' + who, ...o}, body});
const hook = (text, id = 77, o = {}) => call(tg.webhook, {method:'POST', headers:{'x-telegram-bot-api-secret-token':webhookSecret(TOKEN)}, body:{update_id:1, message:{chat:{id, type:'private'}, from:{language_code:'ru'}, text}}, ...o});
const priv = u => mem.data.get('users/' + u + '/private/telegram') || {};

ok((await api('nobody', {action:'status'})).status === 401, 'no sign-in, no answer');
ok((await api('t1', {action:'status'}, {origin:'https://evil.example'})).status === 403, 'another site is refused');
ok((await call(tg.api, {method:'OPTIONS', headers:{origin:ORIGIN}})).status === 204, 'preflight');
let r = await api('t1', {action:'status'});
ok(r.j.available === true && r.j.linked === false && !JSON.stringify(r.j).includes('chatId'), 'a test account sees Telegram');
ok((await api('t2', {action:'status'})).j.available === false && (await api('t2', {action:'link', mode:'all'})).status === 403, 'other accounts do not, and cannot connect');
ok((await api('t3', {action:'link', mode:'all'})).status === 403, 'an unverified address does not count');
ok((await api('t1', {action:'link'})).status === 400 && (await api('t1', {action:'link', mode:'off'})).status === 400, 'a mode must be chosen');
ok((await api('t1', {action:'mode', mode:'urgent'})).status === 409, 'no mode without a chat');
const open = make({open:true}); const keep = tg; tg = open;
ok((await api('t2', {action:'status'})).j.available === true, 'open for everyone after TELEGRAM_OPEN=1');
tg = createTelegram({bot:null, db:null, verifyToken:async () => ({}), origins:[ORIGIN]});
ok((await api('t1', {action:'status'})).j.available === false && (await hook('/start')).status === 503, 'off without the token');
tg = keep;

r = await api('t1', {action:'link', mode:'urgent'});
const url1 = r.j.url, tok1 = new URL(url1).searchParams.get('start');
ok(url1.startsWith('https://t.me/TestBot?start=') && !priv(UID).chatId, 'a link is given, nothing is connected yet');
r = await api('t1', {action:'link', mode:'all'});
const tok2 = new URL(r.j.url).searchParams.get('start');
clock += 1000;
const tok3 = new URL((await api('t1', {action:'link', mode:'urgent'})).j.url).searchParams.get('start');
ok((await call(tg.webhook, {method:'POST', headers:{}, body:{}})).status === 401, 'an update without the secret is refused');
ok((await hook('/start ' + tok1)).j.text === BOT.kz.badLink && !priv(UID).chatId, 'only the latest link works');
ok((await hook('/start ' + tok3.slice(0, -1) + 'x')).j.text === BOT.ru.badLink, 'a changed link does not work');
ok((await hook('/start')).j.text === BOT.ru.hello && (await hook('привет')).j.text === BOT.ru.help, 'plain start and other texts');
ok((await hook('/start ' + tok3, -5, {body:{message:{chat:{id:-5, type:'group'}, text:'/start ' + tok3}}})).j === null && !priv(UID).chatId, 'groups are ignored');
r = await hook('/start ' + tok3);
ok(r.j.method === 'sendMessage' && r.j.text === BOT.kz.linked && r.j.chat_id === 77, 'connected, in the student’s language');
ok(priv(UID).chatId === '77' && priv(UID).mode === 'urgent' && priv(UID).consentAt && !priv(UID).pending && mem.data.get('telegram/77').uid === UID, 'the chat, the mode and the consent are kept');
ok((await hook('/start ' + tok3)).j.text === BOT.kz.linked, 'a repeated update is harmless');
ok((await hook('/start ' + tok3, 88)).j.text === BOT.kz.badLink && !mem.data.get('telegram/88'), 'a used link cannot connect another Telegram');
ok((await api('t1', {action:'status'})).j.linked === true, 'the site sees it');
ok((await api('t1', {action:'mode', mode:'all'})).j.mode === 'all' && priv(UID).mode === 'all', 'the mode can be changed');
r = await hook('/stop');
ok(r.j.text === BOT.kz.stopped && !priv(UID).chatId && !priv(UID).consentAt && !mem.data.get('telegram/77'), '/stop deletes the chat number');
ok((await hook('/stop')).j.text === BOT.ru.notLinked, '/stop twice');
ok((await hook('/start ' + tok3)).j.text === BOT.kz.badLink && !priv(UID).chatId, 'the old link does not connect again after /stop');
const relink = async (id) => { clock += 1000; const t = new URL((await api('t1', {action:'link', mode:'all'})).j.url).searchParams.get('start'); return hook('/start ' + t, id); };
await relink(77); await relink(99);
ok(priv(UID).chatId === '99' && !mem.data.get('telegram/77') && mem.data.get('telegram/99'), 'one student, one chat');
tg = open;
clock += 1000;
const tOther = new URL((await api('t2', {action:'link', mode:'all'})).j.url).searchParams.get('start');
await hook('/start ' + tOther, 99);
ok(priv(UID2).chatId === '99' && !priv(UID).chatId && mem.data.get('telegram/99').uid === UID2, 'one chat, one student');
await call(tg.webhook, {method:'POST', headers:{'x-telegram-bot-api-secret-token':webhookSecret(TOKEN)}, body:{my_chat_member:{chat:{id:99, type:'private'}, new_chat_member:{status:'kicked'}}}});
ok(!priv(UID2).chatId && !mem.data.get('telegram/99'), 'blocking the bot disconnects');
tg = keep;
await relink(77); await api('t1', {action:'off'});
ok(!priv(UID).chatId && !mem.data.get('telegram/77'), 'switching off on the site disconnects');
clock += 1000; const tp = new URL((await api('t1', {action:'link', mode:'all'})).j.url).searchParams.get('start'); await api('t1', {action:'off'});
ok((await hook('/start ' + tp)).j.text === BOT.kz.badLink, 'switching off cancels a link that was not used');
clock += 3700e3; let last; for (let i = 0; i < 11; i++) last = await api('t1', {action:'link', mode:'all'});
ok(last.status === 429, 'not more than 10 links an hour');
ok(!JSON.stringify(logs).match(/привет|AbCd|77|example|test-token/), 'the log has only codes');

/* setup */
const seen = [];
const bot = await setupBot(TOKEN, 'https://x.example/', {fetchImpl:async (u, o) => { seen.push([u.split('/').pop(), JSON.parse(o.body)]); return {status:200, json:async () => ({ok:true, result:{username:'TestBot'}})}; }});
ok(bot.name === 'TestBot' && seen[1][0] === 'setWebhook' && seen[1][1].url === 'https://x.example/telegram/webhook' && seen[1][1].secret_token === webhookSecret(TOKEN), 'the webhook is set with the secret');
let msg = ''; try { await setupBot(TOKEN, 'https://x', {fetchImpl:async u => { throw new Error('failed ' + u); }}); } catch (e) { msg = e.message; }
ok(msg && !msg.includes('test-token'), 'errors do not contain the token');

/* 3. the message */
const inDays = n => { const d = new Date(today); d.setDate(d.getDate() + n); return isoOf(d); };
const profile = {grade:11, intake:2027, country:'kz', field:'it', regions:['asia'], langs:['en'], english:'6.5', sat:'nousa', grades:'mid', extra:['project'], prep:[], funding:'partial', budget:{amount:5000, currency:'USD'}};
const app = (id, name, d, x = {}) => ({id, name, kind:'uni', status:'prep', checks:{}, basket:'', deadline:inDays(d), ...x});
const state = (lang, apps, mail) => ({v:4, lang, name:'Секретное Имя', profile, done:{}, apps, checkins:[], docs:{}, mail});
const st = state('ru', [app('a1', 'KAIST', 1), app('a2', 'ELTE <b>', 3, {approx:true}), app('a3', 'Nazarbayev University', 20)]);
const c = composeReminder(st, {todayIso:isoOf(today), weeklyDue:true, mode:'all'});
const m = renderTelegram(st, c, {siteUrl:ORIGIN});
ok(m.text.includes('KAIST') && m.text.includes('ELTE <b> — ≈') && m.text.includes('/stop') && m.button.url === ORIGIN + '/#plan', 'dates, ≈, /stop and one button');
ok(!m.text.includes('Секретное') && !m.text.includes('6.5') && !m.text.includes('5000'), 'no name, scores or budget');
ok(composeReminder(st, {todayIso:isoOf(today), weeklyDue:true}) === null, 'email stays off: the two channels are separate');
ok(composeReminder(st, {todayIso:isoOf(today), weeklyDue:true, mode:'urgent'}).weekly === null && composeReminder(st, {todayIso:isoOf(today), mode:'off'}) === null, 'urgent only / off');
for (const l of ['kz', 'en']) ok(renderTelegram({...st, lang:l}, c, {siteUrl:ORIGIN}).lang === l, 'language ' + l);
for (const l of ['ru', 'kz', 'en']) ok(Object.keys(BOT[l]).join() === Object.keys(BOT.ru).join(), 'bot texts ' + l);
try { createTelegramSender({token:''}); ok(false, 'no token'); } catch (e) { ok(e instanceof TelegramFatalError, 'no token — refuses'); }

/* 4. the daily script against a fake Telegram */
const root = fileURLToPath(new URL('../', import.meta.url)), dir = join(tmpdir(), 'unihop-telegram-test');
rmSync(dir, {recursive:true, force:true}); mkdirSync(dir, {recursive:true});
const fx = join(dir, 'users.json'), on = (chatId, x = {}) => ({chatId, mode:'all', consentAt:'2026-11-01T00:00:00Z', ...x});
const fresh = () => writeFileSync(fx, JSON.stringify({users:[
  {uid:'u1', email:'me@example.com', state:st, tg:on('1')},
  {uid:'u2', email:'two@example.com', state:state('kz', [app('b', 'KAIST', 3)]), tg:on('2', {mode:'urgent'})},
  {uid:'u3', email:'three@example.com', state:st, tg:{chatId:'3', mode:'all'}},
  {uid:'u4', email:'four@example.com', state:st, tg:on('4', {lastSent:isoOf(today)})},
  {uid:'u5', email:'five@example.com', state:st}]}));
let hits = [], answer = () => [200, {ok:true}];
const srv = http.createServer((q, s) => { let b = ''; q.on('data', x => b += x); q.on('end', () => { const j = JSON.parse(b); hits.push(j); const [code, o] = answer(j); s.statusCode = code; s.end(JSON.stringify(o)); }); });
await new Promise(x => srv.listen(0, '127.0.0.1', x));
const run = env => new Promise(res => {
  const p = spawn(process.execPath, ['scripts/send-telegram.js'], {cwd:root, env:{...process.env, FIXTURE:fx, FORCE_WEEKLY:'1', PAUSE_MS:'0', TELEGRAM_API:'http://127.0.0.1:' + srv.address().port, TELEGRAM_BOT_TOKEN:TOKEN, TEST_EMAIL:'', DRY_RUN:'', AUDIENCE:'', ...env}});
  let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => res({code, out}));
});
const users = () => JSON.parse(readFileSync(fx, 'utf8')).users;
fresh(); const before = readFileSync(fx, 'utf8');
let o = await run({AUDIENCE:'all'});
ok(o.code === 0 && /DRY_RUN/.test(o.out) && /Messages to send: 2 /.test(o.out) && !hits.length && readFileSync(fx, 'utf8') === before, 'DRY_RUN is the default: nothing is sent or written');
ok(!/u1|u2|example|KAIST|Секрет|"1"/.test(o.out), 'no ids, addresses or texts in the log');
o = await run({DRY_RUN:'0'});
ok(o.code === 1 && !hits.length, 'the test audience without TEST_EMAIL sends nothing');
o = await run({DRY_RUN:'0', TEST_EMAIL:'me@example.com'});
ok(o.code === 0 && hits.length === 1 && hits[0].chat_id === '1', 'the test audience: only the test account');
ok(hits[0].reply_markup.inline_keyboard[0][0].url.endsWith('/#plan') && !hits[0].parse_mode, 'the message has the button and no markup');
ok(users()[0].tg.lastSent === isoOf(today) && Object.keys(users()[0].tg.sent).some(k => k === 'weekly:' + mondayOf(isoOf(today))), 'marked as sent');
hits = []; o = await run({DRY_RUN:'0', AUDIENCE:'all'});
ok(hits.length === 1 && hits[0].chat_id === '2', 'at most one message a day; no consent, not connected, already sent today are skipped');
hits = []; await run({DRY_RUN:'0', AUDIENCE:'all'});
ok(!hits.length, 'a third run sends nothing');
fresh(); hits = []; answer = j => j.chat_id === '1' ? [403, {ok:false, description:'Forbidden: bot was blocked by the user'}] : [200, {ok:true}];
o = await run({DRY_RUN:'0', AUDIENCE:'all'});
ok(hits.length === 2 && !users()[0].tg.chatId && users()[1].tg.lastSent && /1 disconnected/.test(o.out), 'a blocked bot disconnects that student, the rest go on');
fresh(); hits = []; answer = () => [429, {ok:false}];
o = await run({DRY_RUN:'0', AUDIENCE:'all'});
ok(o.code === 1 && hits.length === 1 && /STOPPED: limit/.test(o.out) && !users()[0].tg.lastSent, 'the limit stops the run at once, without retries');
fresh(); hits = []; answer = () => [401, {ok:false}];
o = await run({DRY_RUN:'0', AUDIENCE:'all'});
ok(o.code === 1 && hits.length === 1 && !o.out.includes('test-token'), 'a wrong token stops the run and is not printed');
fresh(); hits = []; answer = () => [500, {ok:false}];
o = await run({DRY_RUN:'0', AUDIENCE:'all'});
ok(hits.length === 2 && users()[0].tg.lastSent === isoOf(today) && !users()[0].tg.sent?.x, 'an unclear error is not repeated the same day');
fresh(); hits = []; answer = () => [200, {ok:true}];
o = await run({DRY_RUN:'0', AUDIENCE:'all', MAX_PER_RUN:'1'});
ok(hits.length === 1 && /1 not sent today/.test(o.out), 'the limit per run');
srv.close();

/* 5. the workflow */
const wf = readFileSync(new URL('../.github/workflows/telegram.yml', import.meta.url), 'utf8');
ok(/vars\.TELEGRAM_LIVE == '1'/.test(wf) && /default: "1"/.test(wf) && /inputs\.dry_run == '1' && inputs\.audience \|\| 'test'/.test(wf), 'the workflow: off by default, a manual send reaches only the test account');

console.log(passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
