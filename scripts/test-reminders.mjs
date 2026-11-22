// Checks for email reminders without Firebase or Gmail: node scripts/test-reminders.mjs
// Builds test students with deadlines 1, 3, 7 and 20 days from today, runs scripts/send-reminders.js in DRY_RUN
// twice, and checks the letters, the "nothing twice a day" rule, the limit carry-over and the unsubscribe page.
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isoOf, today } from '../src/lib/dates.js';
import { composeReminder, renderReminder, mondayOf } from '../src/lib/reminders.js';
import { createUnsubscribe } from '../server/unsubscribe.js';
import { unsubUrl, checkUnsubToken } from '../server/src/unsubToken.js';

let failed = 0, passed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const inDays = n => { const d = new Date(today); d.setDate(d.getDate() + n); return isoOf(d); };
const root = fileURLToPath(new URL('../', import.meta.url));
const dir = join(tmpdir(), 'unihop-reminders-test'); rmSync(dir, {recursive:true, force:true}); mkdirSync(dir, {recursive:true});

const profile = {grade:11, intake:2027, country:'kz', field:'it', regions:['asia'], langs:['en'], english:'6.5', sat:'nousa', grades:'mid', extra:['project'], prep:[], funding:'partial', budget:{amount:5000, currency:'USD'}};
const app = (id, name, d, extra = {}) => ({id, name, kind:'uni', status:'prep', checks:{}, basket:'', deadline:inDays(d), ...extra});
const student = (lang, mail, apps, name = 'Тест') => ({v:4, lang, name, profile, done:{}, apps, checkins:[], docs:{}, mail});
const fixture = {users:[
  {uid:'u-main', email:'student.one@example.com', state:student('ru', {mode:'all', consentAt:'2026-11-01T00:00:00Z', parentEmail:'parent.one@example.com', parentConsent:true, parentConsentAt:'2026-11-01T00:00:00Z'},
    [app('a1', 'KAIST', 1), app('a2', 'ELTE', 3, {approx:true}), app('a3', 'University of Groningen', 7), app('a4', 'Nazarbayev University', 20), app('a5', 'Bocconi University', 2, {status:'sent'})])},
  {uid:'u-kz', email:'student.two@example.com', state:student('kz', {mode:'urgent', consentAt:'2026-11-01T00:00:00Z'}, [app('b1', 'KAIST', 3), app('b2', 'NU', 20)], 'Айгерім')},
  {uid:'u-off', email:'off@example.com', state:student('ru', undefined, [app('c1', 'KAIST', 1)])},
  {uid:'u-optout', email:'gone@example.com', state:student('en', {mode:'all', consentAt:'2026-11-01T00:00:00Z'}, [app('d1', 'KAIST', 1)])}
]};
const fx = join(dir, 'users.json');
writeFileSync(fx, JSON.stringify(fixture));
writeFileSync(join(dir, 'users.marks.json'), JSON.stringify({'u-optout':{optOutAt:'2026-11-05T00:00:00Z'}}));
const run = (extra = {}) => spawnSync(process.execPath, ['scripts/send-reminders.js'], {cwd:root, encoding:'utf8',
  env:{...process.env, FIXTURE:fx, DRY_RUN:'1', LOG_TEXT:'1', FORCE_WEEKLY:'1', UNSUBSCRIBE_SECRET:'test-secret', GITHUB_ACTIONS:'', ...extra}});

/* 1. first dry run */
const r1 = run(), out1 = r1.stdout;
ok(r1.status === 0, 'first dry run exits cleanly');
ok(/Letters to send: 2 /.test(out1), 'two students get a letter (main, kz); reminders off and unsubscribed are skipped');
ok(/"off":1/.test(out1) && /"optOut":1/.test(out1), 'off and unsubscribed students are counted as skipped');
ok(out1.includes('subject: KAIST: до дедлайна 1 день (+ ещё 2)'), 'urgent subject names the nearest deadline (1 day) and counts the others');
const main = out1.split('[DRY_RUN] to ')[1] || '';
ok(main.includes('ELTE — ≈') && main.includes('University of Groningen'), 'the 3- and 7-day deadlines are in the urgent part, approximate date with ≈');
ok(/Сводка на неделю[\s\S]*Nazarbayev University/.test(main) && !/Скоро дедлайн[\s\S]*Nazarbayev University[\s\S]*Сводка/.test(main), 'the 20-day deadline is only in the summary');
ok(!out1.includes('Bocconi'), 'a submitted application is not reminded');
ok(out1.includes('s***@example.com') && !out1.includes('student.one@example.com'), 'addresses in the log are masked');
ok(/to p\*\*\*@example\.com \(parent/.test(out1) && out1.includes('Копия:'), 'a copy goes to the parent with consent, as a separate email');
ok(out1.includes('KAIST: дедлайнға 3 күн қалды'), 'the Kazakh student gets a Kazakh subject');
ok(!/Апталық шолу/.test(out1), '"urgent only" mode sends no summary');
ok(out1.includes('/unsubscribe?uid=u-main&who=student&l=ru&t='), 'the letter has a signed unsubscribe link');

/* 2. same day again: nothing */
const r2 = run();
ok(/Letters to send: 0 /.test(r2.stdout) && /"todayAlready":2/.test(r2.stdout), 'a second run on the same day sends nothing');

/* 3. the limit: with room for one email the rest waits for tomorrow, urgent first */
writeFileSync(join(dir, 'users.marks.json'), JSON.stringify({'u-optout':{optOutAt:'2026-11-05T00:00:00Z'}}));
const r3 = run({MAX_PER_RUN:'1'});
ok(/1 not sent today \(urgent 1/.test(r3.stdout), 'over the limit, the remaining letters are reported and kept for tomorrow');
const marks = JSON.parse(readFileSync(join(dir, 'users.marks.json'), 'utf8'));
ok(marks['u-main'] && marks['u-main'].dryLastSent === isoOf(today) && !marks['u-kz'], 'only the first (nearest deadline) student was marked');

/* 4. the letter itself */
const st = fixture.users[0].state;
const c = composeReminder(st, {todayIso:isoOf(today), weeklyDue:true});
const m = renderReminder({...st, name:'<b>Хакер</b>'}, c, {siteUrl:'https://unihop-88ba6.web.app', imgUrl:'https://unihop-88ba6.web.app/mail/koyan.png', unsubUrl:'https://x/unsubscribe?t=1', email:'s@example.com'});
ok(!m.html.includes('<b>Хакер</b>') && m.html.includes('&lt;b&gt;'), 'names are escaped in HTML');
ok(m.html.includes('#FFD23F') && m.html.includes('#2340E0') && m.html.includes('/mail/koyan.png') && m.html.includes('#plan'), 'HTML has site colours, Қоян by absolute link and one button to the plan');
const bullets = (m.html.match(/<li /g) || []).length;
ok(bullets >= 2 && bullets <= 5, `2–5 points (${bullets})`);
ok(m.text.includes('Отписаться: https://x/unsubscribe') && m.text.includes('Почему пришло это письмо'), 'text version has the reason and the unsubscribe link');
ok(c.keys.includes(`weekly:${mondayOf(isoOf(today))}`), 'the summary is marked per week');

/* 5. unsubscribe page */
const calls = [];
const handler = createUnsubscribe({secret:'test-secret', db:{disable:async (uid, who) => calls.push([uid, who])}});
const fake = () => { const r = {statusCode:0, body:'', headers:{}}; r.setHeader = (k, v) => { r.headers[k] = v; }; r.end = b => { r.body = b; }; return r; };
const good = new URL(unsubUrl('https://unihop.onrender.com', 'test-secret', 'u-main', 'student', 'kz'));
const res1 = fake(); await handler({}, res1, good);
ok(res1.statusCode === 200 && res1.body.includes('Сен жазылымнан шықтың') && calls[0][0] === 'u-main' && calls[0][1] === 'student', 'a valid link unsubscribes and shows the page in the student\'s language');
const forged = new URL(good); forged.searchParams.set('uid', 'someone-else');
const res2 = fake(); await handler({}, res2, forged);
ok(res2.statusCode === 400 && calls.length === 1, 'a link with a changed uid is refused');
const asStudent = new URL(unsubUrl('https://unihop.onrender.com', 'test-secret', 'u-main', 'parent', 'ru')); asStudent.searchParams.set('who', 'student');
const res3 = fake(); await handler({}, res3, asStudent);
ok(res3.statusCode === 400, 'a parent link cannot unsubscribe the student');
ok(checkUnsubToken('test-secret', 'u-main', 'parent', new URL(unsubUrl('https://x', 'test-secret', 'u-main', 'parent', 'ru')).searchParams.get('t')), 'parent links are signed separately');

/* 6. after unsubscribing nothing more comes */
writeFileSync(join(dir, 'users.marks.json'), JSON.stringify({'u-main':{optOutAt:new Date().toISOString()}}));
const r4 = run();
ok(!r4.stdout.includes('uid=u-main&who=student') && /"optOut":1/.test(r4.stdout), 'after unsubscribing the student gets no letter');

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) { console.log('\n--- first run log ---\n' + out1 + '\n' + r1.stderr); process.exit(1); }
