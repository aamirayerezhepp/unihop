// Daily Telegram reminders: node scripts/send-telegram.js   (.github/workflows/telegram.yml)
//
// For every student who connected Telegram on the site: at most one message a day, the same content as the email
// (composeReminder), without the student's name. Students connect and disconnect through the server (server/telegram.js).
//
// Environment:
//   FIREBASE_SERVICE_ACCOUNT  service-account JSON (reads users/*, writes users/{uid}/private/telegram)
//   TELEGRAM_BOT_TOKEN        the bot's token (not needed in DRY_RUN)
//   DRY_RUN                   on by default; only DRY_RUN=0 sends. In DRY_RUN nothing is sent and nothing is written anywhere
//   AUDIENCE=test|all         test (default): only accounts whose Google address is in TEST_EMAIL (comma-separated)
//   LOG_TEXT=1                print texts in DRY_RUN (default: no — logs of a public repository are public)
//   FORCE_WEEKLY=1, MAX_PER_RUN=400, PAUSE_MS=1100, SITE_URL
//   FIXTURE=path.json         test users from a file instead of Firestore; TELEGRAM_API — another API address for tests
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { migrate } from '../src/lib/storage.js';
import { composeReminder, mondayOf } from '../src/lib/reminders.js';
import { today, isoOf } from '../src/lib/dates.js';
import { createTelegramSender, renderTelegram, TelegramFatalError, TelegramGoneError } from './lib/sendTelegram.js';

const env = process.env;
const DRY = env.DRY_RUN !== '0';
const ALL = env.AUDIENCE === 'all';
const TEST = new Set(String(env.TEST_EMAIL || '').toLowerCase().split(/[\s,;]+/).filter(Boolean));
const LOG_TEXT = env.LOG_TEXT === '1';
const MAX = Number(env.MAX_PER_RUN) || 400;
const PAUSE = env.PAUSE_MS !== undefined ? Number(env.PAUSE_MS) : 1100;
const SITE = (env.SITE_URL || 'https://unihop-88ba6.web.app').replace(/\/$/, '');
const TODAY = isoOf(today), WEEKLY_DAY = today.getDay() === 1 || env.FORCE_WEEKLY === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(...a);
const anon = uid => createHash('sha256').update('tg-log|' + uid).digest('hex').slice(0, 6);   // never an id, a chat or a name in the log

if (!ALL && !TEST.size) { log('AUDIENCE=test but TEST_EMAIL is empty — nobody to send to.'); process.exit(1); }

async function firestoreSource(){
  if (!env.FIREBASE_SERVICE_ACCOUNT) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore, FieldValue } = await import('firebase-admin/firestore');
  const { getAuth } = await import('firebase-admin/auth');
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  initializeApp({credential:cert(sa), projectId:sa.project_id});
  const db = getFirestore(), auth = getAuth();
  const priv = uid => db.doc(`users/${uid}/private/telegram`);
  return {
    async linked(){ return (await db.collection('telegram').get()).docs.map(d => ({uid:d.data().uid, chatId:d.id})); },
    async state(uid){ const s = await db.doc(`users/${uid}`).get(); return s.exists ? s.data() : null; },
    async email(uid){ try { const u = await auth.getUser(uid); return u.emailVerified ? u.email || '' : ''; } catch (e) { return ''; } },
    async get(uid){ const s = await priv(uid).get(); return s.exists ? s.data() : {}; },
    async save(uid, patch){ await priv(uid).set(patch, {merge:true}); },
    async unlink(uid, chatId){
      await db.doc(`telegram/${chatId}`).delete();
      await priv(uid).set({chatId:FieldValue.delete(), consentAt:FieldValue.delete(), stoppedAt:new Date().toISOString()}, {merge:true});
    }
  };
}
function fixtureSource(path){
  const data = JSON.parse(readFileSync(path, 'utf8')), u = uid => data.users.find(x => x.uid === uid);
  const write = () => writeFileSync(path, JSON.stringify(data, null, 2));
  return {
    async linked(){ return data.users.filter(x => x.tg && x.tg.chatId).map(x => ({uid:x.uid, chatId:x.tg.chatId})); },
    async state(uid){ return u(uid).state; },
    async email(uid){ return u(uid).email || ''; },
    async get(uid){ return u(uid).tg || {}; },
    async save(uid, patch){ const t = u(uid).tg; u(uid).tg = {...t, ...patch, sent:{...(t.sent || {}), ...(patch.sent || {})}}; write(); },
    async unlink(uid){ delete u(uid).tg.chatId; u(uid).tg.stoppedAt = 'now'; write(); }
  };
}

async function main(){
  const src = env.FIXTURE ? fixtureSource(env.FIXTURE) : await firestoreSource();
  log(`${DRY ? '[DRY_RUN] ' : ''}Telegram reminders for ${TODAY}${WEEKLY_DAY ? ' (summary day)' : ''} · audience ${ALL ? 'all' : 'test'} · max ${MAX}`);

  const queue = [], skipped = {notTest:0, off:0, noProfile:0, todayAlready:0, nothing:0};
  for (const { uid, chatId } of await src.linked()) {
    if (!ALL && !TEST.has((await src.email(uid)).toLowerCase())) { skipped.notTest++; continue; }
    const tg = await src.get(uid);
    if (tg.chatId !== chatId || !tg.consentAt || !['all', 'urgent'].includes(tg.mode)) { skipped.off++; continue; }
    if (tg.lastSent === TODAY) { skipped.todayAlready++; continue; }
    const state = migrate(await src.state(uid));
    if (!state || !state.profile) { skipped.noProfile++; continue; }
    const weeklyDue = WEEKLY_DAY || tg.weeklyCarry === mondayOf(TODAY);
    const c = composeReminder(state, {todayIso:TODAY, sent:tg.sent || {}, weeklyDue, mode:tg.mode});
    if (!c) { skipped.nothing++; continue; }
    queue.push({uid, chatId, state, c});
  }
  queue.sort((a, b) => (a.c.nearest ?? 99) - (b.c.nearest ?? 99));
  log(`Messages to send: ${queue.length} (urgent ${queue.filter(q => q.c.kind === 'urgent').length}, summary only ${queue.filter(q => q.c.kind === 'weekly').length}) · skipped ${JSON.stringify(skipped)}`);

  const tg = DRY ? null : createTelegramSender({token:env.TELEGRAM_BOT_TOKEN, api:env.TELEGRAM_API});
  let sent = 0, failed = 0, gone = 0, next = 0, fatal = null;
  for (const q of queue) {
    if (sent >= MAX) break;
    const m = renderTelegram(q.state, q.c, {siteUrl:SITE});
    if (DRY) {
      log(`[DRY_RUN] student ${anon(q.uid)} · ${q.c.kind} · ${m.lang} · ${m.text.length} characters`);
      if (LOG_TEXT) log(m.text + '\n');
      sent++; next++; continue;
    }
    /* /stop or a second run may have come meanwhile: look again, then reserve today before sending, so a crash never
       leads to a second message on the same day. */
    const cur = await src.get(q.uid);
    if (cur.chatId !== q.chatId || cur.lastSent === TODAY) { next++; continue; }
    await src.save(q.uid, {lastSent:TODAY});
    try {
      await tg.send(q.chatId, m);
      await src.save(q.uid, {sent:Object.fromEntries(q.c.keys.map(k => [k, TODAY])), ...(q.c.weekly ? {weeklyCarry:null} : {})});
      sent++; log(`sent to student ${anon(q.uid)} · ${q.c.kind}`);
    } catch (e) {
      if (e instanceof TelegramFatalError) { await src.save(q.uid, {lastSent:cur.lastSent || null}); fatal = e; break; }   // refused, so nothing went out
      if (e instanceof TelegramGoneError) { await src.unlink(q.uid, q.chatId); gone++; log(`student ${anon(q.uid)} stopped the bot — disconnected`); }
      else { failed++; log(`failed for student ${anon(q.uid)}: ${e.message}`); }
    }
    next++;
    await sleep(PAUSE);
  }
  const rest = queue.slice(next);
  if (!DRY) for (const q of rest) if (q.c.weekly) await src.save(q.uid, {weeklyCarry:mondayOf(TODAY)});
  log(`\nDone: ${sent} messages${DRY ? ' (dry run, nothing sent)' : ''}, ${failed} failed, ${gone} disconnected, ${rest.length} not sent today`);
  if (fatal) { log(`STOPPED: ${fatal.kind} — ${fatal.message}. No retries.`); process.exit(1); }
}

main().catch(e => { console.error('Telegram run failed:', e instanceof TelegramFatalError ? `${e.kind}: ${e.message}` : e.message); process.exit(1); });
