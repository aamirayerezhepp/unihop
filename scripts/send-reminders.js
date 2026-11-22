// Daily email reminders: node scripts/send-reminders.js   (GitHub Actions runs it at 09:00 Almaty, see .github/workflows/reminders.yml)
//
// For every student with reminders switched on it builds at most one email a day from the same functions the site
// uses (alerts / upcoming / docsFor / buildPlan) and sends it through scripts/lib/sendMail.js.
//
// Environment:
//   FIREBASE_SERVICE_ACCOUNT  service-account JSON (reads users/*, writes users/{uid}/private/mail)
//   MAIL_TRANSPORT=gmail      GMAIL_USER, GMAIL_APP_PASSWORD (app password)  — or resend: RESEND_API_KEY, MAIL_FROM
//   UNSUBSCRIBE_SECRET        signs the unsubscribe links (the same value as on the Render server)
//   DRY_RUN=1                 nothing is sent: recipients (masked), subjects and texts go to the log
//   LOG_TEXT=1|0              print letter texts in DRY_RUN (default: yes locally, no on GitHub Actions — its logs are public)
//   FORCE_WEEKLY=1            treat today as a summary day (for testing)
//   MAX_PER_RUN=400, PAUSE_MS=1000, SITE_URL, SERVER_URL
//   FIXTURE=path.json         test users from a file instead of Firestore (marks kept in path.marks.json)
//
// Bookkeeping lives in users/{uid}/private/mail (server-only; the site rewrites users/{uid} as a whole and would erase it):
//   sent{"<deadline id>:<stage>"|"weekly:<monday>": date}, lastSent, optOutAt, parentOptOutAt, weeklyCarry,
//   and drySent / dryLastSent for DRY_RUN, so test runs never block real ones.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { migrate } from '../src/lib/storage.js';
import { composeReminder, renderReminder, mailSettings, mondayOf } from '../src/lib/reminders.js';
import { today, isoOf } from '../src/lib/dates.js';
import { unsubUrl } from '../server/src/unsubToken.js';
import { createMailer, MailFatalError, maskEmail } from './lib/sendMail.js';

const env = process.env;
const DRY = ['1', 'true', 'yes'].includes(String(env.DRY_RUN || '').toLowerCase());
const LOG_TEXT = env.LOG_TEXT !== undefined ? env.LOG_TEXT === '1' : env.GITHUB_ACTIONS !== 'true';
const MAX = Number(env.MAX_PER_RUN) || 400;
const PAUSE = env.PAUSE_MS !== undefined ? Number(env.PAUSE_MS) : 1000;
const SITE = (env.SITE_URL || 'https://unihop-88ba6.web.app').replace(/\/$/, '');
const SERVER = (env.SERVER_URL || 'https://unihop.onrender.com').replace(/\/$/, '');
const SECRET = env.UNSUBSCRIBE_SECRET || (DRY ? 'dry-run-secret' : '');
const IMG = `${SITE}/mail/koyan.png`;
const TODAY = isoOf(today);
const WEEKLY_DAY = today.getDay() === 1 || env.FORCE_WEEKLY === '1';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const log = (...a) => console.log(...a);

if (!SECRET) { log('UNSUBSCRIBE_SECRET is not set — refusing to send emails without a working unsubscribe link.'); process.exit(1); }

/* ---------- where students and bookkeeping come from ---------- */
async function firestoreSource(){
  if (!env.FIREBASE_SERVICE_ACCOUNT) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
  const { initializeApp, cert } = await import('firebase-admin/app');
  const { getFirestore } = await import('firebase-admin/firestore');
  const { getAuth } = await import('firebase-admin/auth');
  const sa = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
  initializeApp({credential:cert(sa), projectId:sa.project_id});
  const db = getFirestore(), auth = getAuth();
  return {
    async users(){
      const snap = await db.collection('users').get();
      return snap.docs.map(d => ({uid:d.id, data:d.data()}));
    },
    async email(uid){ try { return (await auth.getUser(uid)).email || ''; } catch (e) { return ''; } },
    async marks(uid){ const s = await db.doc(`users/${uid}/private/mail`).get(); return s.exists ? s.data() : {}; },
    async saveMarks(uid, patch){ await db.doc(`users/${uid}/private/mail`).set(patch, {merge:true}); }
  };
}
function fixtureSource(path){
  const data = JSON.parse(readFileSync(path, 'utf8'));
  const marksPath = path.replace(/\.json$/, '') + '.marks.json';
  const marks = existsSync(marksPath) ? JSON.parse(readFileSync(marksPath, 'utf8')) : {};
  return {
    async users(){ return data.users.map(u => ({uid:u.uid, data:u.state, email:u.email})); },
    async email(uid){ return (data.users.find(u => u.uid === uid) || {}).email || ''; },
    async marks(uid){ return marks[uid] || {}; },
    async saveMarks(uid, patch){
      const cur = marks[uid] || {};
      marks[uid] = {...cur, ...patch, sent:{...(cur.sent || {}), ...(patch.sent || {})}, drySent:{...(cur.drySent || {}), ...(patch.drySent || {})}};
      writeFileSync(marksPath, JSON.stringify(marks, null, 2));
    }
  };
}

/* An unsubscribe counts until the student explicitly switches reminders on again later. */
const optedOut = (at, consentAt) => !!at && (!consentAt || at >= consentAt);

async function main(){
  const src = env.FIXTURE ? fixtureSource(env.FIXTURE) : await firestoreSource();
  const sentField = DRY ? 'drySent' : 'sent', lastField = DRY ? 'dryLastSent' : 'lastSent';
  const week = mondayOf(TODAY);
  log(`${DRY ? '[DRY_RUN] ' : ''}Reminders for ${TODAY}${WEEKLY_DAY ? ' (summary day)' : ''} · transport ${env.MAIL_TRANSPORT || 'gmail'} · max ${MAX}`);

  /* 1. who gets a letter today */
  const queue = [];
  let skipped = {off:0, noProfile:0, optOut:0, todayAlready:0, nothing:0, noEmail:0};
  for (const u of await src.users()) {
    const state = migrate(u.data);
    if (!state) { skipped.noProfile++; continue; }
    const set = mailSettings(state);
    if (!set.enabled) { skipped.off++; continue; }
    if (!state.profile) { skipped.noProfile++; continue; }
    const marks = await src.marks(u.uid);
    if (optedOut(marks.optOutAt, set.consentAt)) { skipped.optOut++; continue; }
    if (marks[lastField] === TODAY) { skipped.todayAlready++; continue; }
    const weeklyDue = WEEKLY_DAY || marks.weeklyCarry === week;
    const c = composeReminder(state, {todayIso:TODAY, sent:marks[sentField] || {}, weeklyDue});
    if (!c) { skipped.nothing++; continue; }
    const email = u.email || await src.email(u.uid);
    if (!email) { skipped.noEmail++; continue; }
    const parent = set.parentConsent && !optedOut(marks.parentOptOutAt, set.parentConsentAt) && set.parentEmail.toLowerCase() !== email.toLowerCase() ? set.parentEmail : '';
    queue.push({uid:u.uid, state, c, email, parent});
  }
  // Urgent letters first (nearest deadline first), summaries after: if the limit is hit, summaries wait for tomorrow.
  queue.sort((a, b) => (a.c.nearest ?? 99) - (b.c.nearest ?? 99));
  log(`Letters to send: ${queue.length} (urgent ${queue.filter(q => q.c.kind === 'urgent').length}, summary only ${queue.filter(q => q.c.kind === 'weekly').length}) · skipped ${JSON.stringify(skipped)}`);

  /* 2. send, one recipient per email */
  const mailer = DRY ? null : await createMailer();
  let count = 0, sent = 0, failed = 0, fatal = null, i = 0;
  const lang = s => ['ru', 'kz', 'en'].includes(s.lang) ? s.lang : 'ru';
  const deliver = async (to, who, q) => {
    const unsub = unsubUrl(SERVER, SECRET, q.uid, who, lang(q.state));
    const m = renderReminder(q.state, q.c, {siteUrl:SITE, imgUrl:IMG, unsubUrl:unsub, email:q.email, parent:who === 'parent'});
    const headers = {'List-Unsubscribe':`<${unsub}>`, 'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'};
    if (DRY) {
      log(`\n[DRY_RUN] to ${maskEmail(to)} (${who}, ${lang(q.state)}) · subject: ${m.subject}`);
      if (LOG_TEXT) log(m.text.split(q.email).join(maskEmail(q.email)).split(to).join(maskEmail(to)));
    } else {
      await mailer.send({to, subject:m.subject, html:m.html, text:m.text, headers});
      log(`sent to ${maskEmail(to)} (${who}) · ${q.c.kind}`);
    }
    count++;
  };

  let next = 0;   // index of the first letter that did not go out
  for (; i < queue.length; i++) {
    const q = queue[i];
    next = i;
    if (count >= MAX) break;
    try {
      await deliver(q.email, 'student', q);
      sent++; next = i + 1;
      await src.saveMarks(q.uid, {[sentField]:Object.fromEntries(q.c.keys.map(k => [k, TODAY])), [lastField]:TODAY, ...(q.c.weekly ? {weeklyCarry:null} : {})});
      if (q.parent && count < MAX) {
        if (!DRY) await sleep(PAUSE);
        try { await deliver(q.parent, 'parent', q); }
        catch (e) { if (e instanceof MailFatalError) throw e; failed++; log(`parent copy failed for ${maskEmail(q.parent)}: ${e.message}`); }
      }
    } catch (e) {
      if (e instanceof MailFatalError) { fatal = e; break; }
      failed++; log(`failed for ${maskEmail(q.email)}: ${e.message}`);
    }
    next = i + 1;
    if (!DRY && i < queue.length - 1) await sleep(PAUSE);
  }
  if (i >= queue.length) next = queue.length;
  if (mailer) mailer.close();

  /* 3. what did not go out today waits for tomorrow: urgent letters are built again, summaries are carried over */
  const notSent = queue.slice(next);
  for (const q of notSent) if (q.c.weekly) await src.saveMarks(q.uid, {weeklyCarry:week});
  log(`\nDone: ${sent} letters${DRY ? ' (dry run, nothing sent)' : ''}, ${count} emails incl. parent copies, ${failed} failed, ${notSent.length} not sent today` +
    (notSent.length ? ` (urgent ${notSent.filter(q => q.c.kind === 'urgent').length}, summaries ${notSent.filter(q => q.c.kind === 'weekly').length} — they go first tomorrow)` : ''));
  if (fatal) { log(`STOPPED: ${fatal.kind} — ${fatal.message}. No retries, so the account is not blocked. Check the secrets / wait for the Gmail limit to reset.`); process.exit(1); }
}

main().catch(e => { console.error('Reminder run failed:', e instanceof MailFatalError ? `${e.kind}: ${e.message}` : e.message); process.exit(1); });
