// Test emails: node scripts/send-test-email.js   (GitHub Actions: "Email reminders" → Run workflow → test_email = 1)
//
// Sends sample reminders — the same template and code as the real ones — to ONE address from the TEST_EMAIL secret:
// one in Russian, one in Kazakh (TEST_LANGS=ru,kz). It never reads students from Firestore and never writes marks.
// The address is masked in the log, because the logs of a public repository are visible to everyone.
//
// Environment: TEST_EMAIL, GMAIL_USER, GMAIL_APP_PASSWORD, UNSUBSCRIBE_SECRET; optional TEST_LANGS, SITE_URL, SERVER_URL.
// The "Отписаться" link in a test email is real but points to a made-up account (uid "test-preview"), so clicking it
// shows the page and changes nothing for real students.
import { composeReminder, renderReminder, validEmail } from '../src/lib/reminders.js';
import { isoOf, today } from '../src/lib/dates.js';
import { unsubUrl } from '../server/src/unsubToken.js';
import { createMailer, MailFatalError, maskEmail } from './lib/sendMail.js';

const env = process.env;
const SITE = (env.SITE_URL || 'https://unihop-88ba6.web.app').replace(/\/$/, '');
const SERVER = (env.SERVER_URL || 'https://unihop.onrender.com').replace(/\/$/, '');
const to = String(env.TEST_EMAIL || '').trim();
const langs = String(env.TEST_LANGS || 'ru,kz').split(',').map(s => s.trim()).filter(l => ['ru', 'kz', 'en'].includes(l));
const log = s => console.log(s);

if (!validEmail(to)) { log('TEST_EMAIL is not set or is not an email address — add it in Settings → Secrets and variables → Actions.'); process.exit(1); }
if (!env.UNSUBSCRIBE_SECRET) { log('UNSUBSCRIBE_SECRET is not set — refusing to send without a working unsubscribe link.'); process.exit(1); }

const inDays = n => { const d = new Date(today); d.setDate(d.getDate() + n); return isoOf(d); };
const NAMES = {ru:'Айгерим', kz:'Айгерім', en:'Aigerim'};
const profile = {grade:11, intake:2027, country:'kz', field:'it', regions:['eu', 'asia'], langs:['en'], english:'6.0', sat:'nousa', grades:'mid',
  extra:['project'], prep:[], funding:'partial', budget:{amount:5000, currency:'USD'}};
const app = (id, name, d) => ({id, name, kind:'uni', status:'prep', checks:{}, basket:'real', deadline:inDays(d)});
/* A sample student: one deadline in 3 days (urgent), others later (weekly summary). */
const sample = lang => ({v:4, lang, name:NAMES[lang], profile, done:{}, docs:{}, checkins:[],
  apps:[app('t1', 'University of Bologna', 3), app('t2', 'KAIST', 20), app('t3', 'Masaryk University', 45)],
  mail:{mode:'all', consentAt:new Date().toISOString()}});

const mailer = await createMailer().catch(e => { log(`Gmail: ${e instanceof MailFatalError ? e.kind + ' — ' : ''}${e.message}`); process.exit(1); });
log(`Test emails to ${maskEmail(to)} · languages ${langs.join(', ')} · from ${maskEmail(mailer.from)}`);
let sent = 0;
for (const lang of langs) {
  const state = sample(lang);
  const c = composeReminder(state, {todayIso:isoOf(today), sent:{}, weeklyDue:true});
  if (!c) { log(`${lang}: nothing to compose (unexpected)`); continue; }
  const unsub = unsubUrl(SERVER, env.UNSUBSCRIBE_SECRET, 'test-preview', 'student', lang);
  const m = renderReminder(state, c, {siteUrl:SITE, imgUrl:`${SITE}/mail/koyan.png`, unsubUrl:unsub, email:to});
  const subject = `[TEST] ${m.subject}`;
  try {
    await mailer.send({to, subject, html:m.html, text:m.text, headers:{'List-Unsubscribe':`<${unsub}>`, 'List-Unsubscribe-Post':'List-Unsubscribe=One-Click'}});
    sent++; log(`sent (${lang}, ${c.kind}) · subject: ${subject}`);
  } catch (e) {
    log(`not sent (${lang}): ${e.message}`);
    if (e instanceof MailFatalError) break;   // auth or limit: stop at once, no retries
  }
  if (lang !== langs[langs.length - 1]) await new Promise(r => setTimeout(r, 1000));
}
mailer.close();
log(`Done: ${sent} of ${langs.length} sent.`);
process.exit(sent === langs.length ? 0 : 1);
