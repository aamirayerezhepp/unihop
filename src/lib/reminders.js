/* Email reminders: what a student's letter today contains, and how it looks.
   Built from the same functions the site uses for its "Уведомления" page (alerts, upcoming, docsFor, buildPlan),
   so the site and the emails never disagree. Pure JS: runs in the browser and in Node (scripts/send-reminders.js). */
import { alerts, upcoming, docsFor, buildPlan, isDone } from './logic.js';
import { daysLeft, daysWord, fmtDate, parseISO, isoOf } from './dates.js';
import { translate, pick } from '../i18n/strings.js';

export const URGENT_STAGES = ['d7', 'd3', 'd1', 'day'];
export const MAIL_MODES = ['all', 'urgent', 'off'];
export const validEmail = s => typeof s === 'string' && s.length <= 254 && /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/.test(s.trim());

/* Settings from users/{uid}.mail. Nothing is sent unless the student chose a mode. */
export function mailSettings(state){
  const m = (state && state.mail) || {};
  const mode = MAIL_MODES.includes(m.mode) ? m.mode : 'off';
  const parentEmail = validEmail(m.parentEmail) ? m.parentEmail.trim() : '';
  return {mode, enabled:mode !== 'off', parentEmail, parentConsent:!!(parentEmail && m.parentConsent),
    consentAt:m.consentAt || null, parentConsentAt:m.parentConsentAt || null};
}

/* Monday of the week of an ISO date — the key of that week's summary. */
export function mondayOf(iso){
  const d = parseISO(iso), shift = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - shift);
  return isoOf(d);
}

const L = (v, lang) => pick(lang, v);

/* What today's letter contains, or null when there is nothing to send.
   sent: marks already used ("<deadline id>:<stage>", "weekly:<monday>"). weeklyDue: today is a summary day. */
export function composeReminder(state, {todayIso, sent = {}, weeklyDue = false, mode = null}){
  const set = mode ? {mode, enabled:mode === 'all' || mode === 'urgent'} : mailSettings(state);   // Telegram has its own mode
  if (!set.enabled || !state.profile) return null;
  const urgent = alerts(state)
    .filter(a => a.kind === 'deadline' && URGENT_STAGES.includes(a.stage) && !sent[`${a.key}:${a.stage}`])
    .sort((a, b) => a.d - b.d);
  const weekKey = `weekly:${mondayOf(todayIso)}`;
  const docs = docsFor(state), notReady = docs.items.filter(i => docs.status(i.id) !== 'done');
  let weekly = null;
  if (set.mode === 'all' && weeklyDue && !sent[weekKey]) {
    const inUrgent = new Set(urgent.map(a => a.key));
    const deadlines = upcoming(state).filter(u => daysLeft(u.date) <= 30 && !inUrgent.has(u.key));
    // Steps are the plan's preparation tasks; official deadlines are already listed above.
    const steps = buildPlan(state).filter(x => x.kind === 'prep' && !isDone(state, x)).slice(0, 3);
    const total30 = deadlines.length + urgent.length;
    if (total30 || notReady.length || steps.length) weekly = {deadlines, steps, total30};
  }
  if (!urgent.length && !weekly) return null;
  return {urgent, weekly, notReady, kind:urgent.length ? 'urgent' : 'weekly', nearest:urgent.length ? urgent[0].d : null,
    keys:[...urgent.map(a => `${a.key}:${a.stage}`), ...(weekly ? [weekKey] : [])]};
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', '\'':'&#39;'})[c]);
/* "KAIST: Основной набор (осень 2027)" -> "KAIST" for the subject line */
const shortName = title => String(title).split(': ')[0];

/* The points of a reminder, for the email and for Telegram. */
export function reminderParts(state, c){
  const lang = ['ru', 'kz', 'en'].includes(state.lang) ? state.lang : 'ru';
  const t = (k, ...a) => translate(lang, k, ...a);
  const when = d => d === 0 ? t('em.today') : t('em.in', daysWord(d, lang));
  const dateOf = (iso, approx) => `${approx ? '≈ ' : ''}${fmtDate(iso, lang)}`;
  let hasApprox = false;

  /* 2–5 points: urgent deadlines first, then documents, then the summary */
  const sections = [];
  if (c.urgent.length) {
    const items = c.urgent.slice(0, 3).map(a => { hasApprox ||= !!a.approx; return `${L(a.title, lang)} — ${dateOf(a.date, a.approx)} (${when(a.d)})`; });
    if (c.notReady.length) {
      const names = c.notReady.slice(0, 3).map(i => L(i.name, lang)).join(', ');
      items.push(t('em.docs', names, Math.max(0, c.notReady.length - 3)));
    }
    sections.push({h:t('em.urgentH'), items});
  }
  if (c.weekly) {
    const room = Math.max(1, 5 - (sections[0] ? sections[0].items.length : 0));   // at most 5 points in the whole letter
    const items = [];
    c.weekly.deadlines.forEach(u => { hasApprox ||= !!u.approx; items.push(`${t('em.weekDl')}: ${L(u.title, lang)} — ${dateOf(u.date, u.approx)} (${when(daysLeft(u.date))})`); });
    if (!c.urgent.length && c.notReady.length) items.push(t('em.weekDocs', c.notReady.length));
    c.weekly.steps.forEach(s => items.push(`${t('em.weekStep')}: ${L(s.title, lang)}`));
    sections.push({h:t('em.weekH'), items:items.slice(0, room)});
  }
  return {lang, sections, hasApprox};
}

/* Subject, HTML and plain text in the student's language. parent: a copy for the parent (other greeting and footer). */
export function renderReminder(state, c, {siteUrl, imgUrl, unsubUrl, email, parent = false}){
  const { lang, sections, hasApprox } = reminderParts(state, c);
  const t = (k, ...a) => translate(lang, k, ...a);
  const name = (state.name || '').trim().slice(0, 40);

  let subject;
  if (c.urgent.length) {
    const a = c.urgent[0], nm = shortName(L(a.title, lang));
    subject = (a.d === 0 ? t('em.subjToday', nm) : t('em.subjDays', nm, daysWord(a.d, lang))) + (c.urgent.length > 1 ? t('em.subjMore', c.urgent.length - 1) : '');
  } else subject = t('em.subjWeekly');
  if (parent) subject = t('em.subjParent', subject);

  const planUrl = `${siteUrl}/#plan`;
  const hello = parent ? t('em.parentIntro', name) : t('em.hi', name);
  const why = parent ? t('em.whyParent') : t('em.why', email);

  const text = [hello, '', ...sections.flatMap(s => [s.h, ...s.items.map(i => '- ' + i), '']),
    `${t('em.btn')}: ${planUrl}`, ...(hasApprox ? ['', t('em.approx')] : []), '', '—', why, `${t('em.unsub')}: ${unsubUrl}`].join('\n');

  const li = s => `<li style="margin:0 0 6px">${esc(s)}</li>`;
  const html = `<!doctype html><html lang="${lang === 'kz' ? 'kk' : lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:#F4F5F9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(sections[0].items[0])}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#F4F5F9;"><tr><td align="center" style="padding:16px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#FFFFFF;border:3px solid #111318;border-radius:16px;font-family:Arial,Helvetica,sans-serif;color:#111318;">
<tr><td style="background:#FFD23F;padding:14px 20px;border-radius:13px 13px 0 0;">
<img src="${esc(imgUrl)}" width="52" height="52" alt="Қоян" style="display:inline-block;vertical-align:middle;border:0;">
<span style="display:inline-block;vertical-align:middle;margin-left:8px;font-size:20px;font-weight:bold;">UniHop</span></td></tr>
<tr><td style="padding:20px 20px 8px;font-size:15px;line-height:1.5;">
<p style="margin:0 0 14px;font-size:16px;">${esc(hello)}</p>
${sections.map(s => `<p style="margin:0 0 6px;font-size:17px;font-weight:bold;">${esc(s.h)}</p><ul style="margin:0 0 16px;padding-left:20px;">${s.items.map(li).join('')}</ul>`).join('\n')}
<p style="margin:18px 0 18px;"><a href="${esc(planUrl)}" style="display:inline-block;background:#2340E0;color:#FFFFFF;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px;">${esc(t('em.btn'))}</a></p>
${hasApprox ? `<p style="margin:0 0 12px;font-size:13px;color:#4B5160;">${esc(t('em.approx'))}</p>` : ''}
</td></tr>
<tr><td style="padding:14px 20px;background:#F4F5F9;border-radius:0 0 13px 13px;font-size:12px;line-height:1.5;color:#4B5160;">
${esc(why)}<br><a href="${esc(unsubUrl)}" style="color:#4B5160;">${esc(t('em.unsub'))}</a></td></tr>
</table></td></tr></table></body></html>`;
  return {subject, text, html};
}
