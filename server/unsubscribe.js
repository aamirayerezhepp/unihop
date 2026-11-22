/* GET/POST /unsubscribe?uid=…&who=student|parent&l=ru&t=… — works without signing in.
   The signature t (HMAC with UNSUBSCRIBE_SECRET) is checked; then reminders (or the parent's copies) are switched off:
   in users/{uid}.mail for the site, and in users/{uid}/private/mail, which the site never overwrites, so an open tab
   cannot switch them back on. POST is the one-click unsubscribe from the List-Unsubscribe header. */
import { checkUnsubToken } from './src/unsubToken.js';
import { translate } from '../src/i18n/strings.js';

const SITE = 'https://unihop-88ba6.web.app';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', '\'':'&#39;'})[c]);

function page(lang, title, text){
  const t = k => translate(lang, k);
  return `<!doctype html><html lang="${lang === 'kz' ? 'kk' : lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${esc(t('un.title'))}</title></head>
<body style="margin:0;background:#F4F5F9;font-family:Arial,Helvetica,sans-serif;color:#111318;">
<div style="max-width:520px;margin:40px auto;padding:0 16px;"><div style="background:#fff;border:3px solid #111318;border-radius:16px;overflow:hidden;">
<div style="background:#FFD23F;padding:14px 20px;font-size:20px;font-weight:bold;">UniHop</div>
<div style="padding:20px;"><h1 style="font-size:22px;margin:0 0 10px;">${esc(title)}</h1><p style="margin:0 0 18px;line-height:1.5;">${esc(text)}</p>
<a href="${SITE}/#alerts" style="display:inline-block;background:#2340E0;color:#fff;text-decoration:none;font-weight:bold;padding:11px 20px;border-radius:999px;">${esc(t('un.site'))}</a></div></div></div></body></html>`;
}

/* db: {disable(uid, who)} — Firestore in production, a fake in tests. */
export function createUnsubscribe({secret, db, log = () => {}}){
  return async function handle(req, res, url){
    const q = url.searchParams;
    const uid = q.get('uid') || '', who = q.get('who') || 'student', lang = ['ru', 'kz', 'en'].includes(q.get('l')) ? q.get('l') : 'ru';
    const t = k => translate(lang, k);
    const send = (status, html) => { res.statusCode = status; res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(html); };
    if (!checkUnsubToken(secret, uid, who, q.get('t') || '')) { log({event:'unsubscribe', code:'bad_token'}); return send(400, page(lang, t('un.bad'), t('un.badP'))); }
    if (!db) { log({event:'unsubscribe', code:'no_db'}); return send(503, page(lang, t('un.err'), t('un.errP'))); }
    try {
      await db.disable(uid, who);
      log({event:'unsubscribe', who, code:'ok'});
      return send(200, page(lang, t('un.done'), who === 'parent' ? t('un.doneParent') : t('un.doneP')));
    } catch (e) {
      log({event:'unsubscribe', code:'error', err:e.code || e.name});
      return send(500, page(lang, t('un.err'), t('un.errP')));
    }
  };
}

/* Firestore writes for an unsubscribe. */
export const firestoreUnsubscribe = db => ({
  async disable(uid, who){
    const at = new Date().toISOString();
    const user = db.doc(`users/${uid}`), priv = db.doc(`users/${uid}/private/mail`);
    if (who === 'parent') {
      await priv.set({parentOptOutAt:at}, {merge:true});
      if ((await user.get()).exists) await user.set({mail:{parentConsent:false}}, {merge:true});
    } else {
      await priv.set({optOutAt:at}, {merge:true});
      if ((await user.get()).exists) await user.set({mail:{mode:'off'}}, {merge:true});
    }
  }
});
