/* "Ссылка для родителей": a read-only link to the plan and its dates.
   POST /family/api   the site, with the student's Google sign-in: {action: status | on | new | off, consent:true}
   POST /family/view  anyone who has the link: {token}. The token is in the body, and in the link after #, so it is never part of
                      a request address. The answer holds only what src/lib/familyView.js lets through.
   The student creates and revokes the link; it stops working after a year. Until FAMILY_OPEN=1 only test addresses may create one. */
import { randomBytes } from 'node:crypto';

export const FAMILY_DAYS = 365;
export const TOKEN_RE = /^[A-Za-z0-9_-]{32}$/;
const newToken = () => randomBytes(24).toString('base64url');

export function createFamily({ db, verifyToken, project, origins = [], open = false, testEmails = [], requireGoogle = true, log = () => {}, now = () => Date.now() }){
  const ready = () => !!(db && project);
  const allowed = d => open || (d.email_verified === true && testEmails.includes(String(d.email || '').toLowerCase()));

  /* small in-memory limits: one address may ask 60 times in 10 minutes; all wrong links together 600 times an hour */
  const hits = new Map(), changes = new Map(), misses = [];
  const tooMany = (map, key, max, ms) => {
    const t = now(), list = (map.get(key) || []).filter(x => t - x < ms);
    if (list.length >= max) return true;
    if (map.size > 5000) map.clear();
    map.set(key, [...list, t]);
    return false;
  };

  function begin(req, res){
    const origin = req.headers.origin || '', okOrigin = origins.includes(origin);
    if (okOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    }
    const send = (status, o) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(o ? JSON.stringify(o) : ''); };
    if (req.method === 'OPTIONS') { send(okOrigin ? 204 : 403); return null; }
    if (req.method !== 'POST') { send(405, {code:'method'}); return null; }
    if (!okOrigin) { send(403, {code:'origin'}); return null; }
    return send;
  }
  const bodyOf = req => req.body && typeof req.body === 'object' ? req.body : {};
  const live = x => !!(x && TOKEN_RE.test(x.token || '') && Number(x.expiresAt) > now());

  async function api(req, res){
    const send = begin(req, res);
    if (!send) return;
    if (!ready()) return send(200, {available:false});
    let d;
    try {
      d = await verifyToken(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
      if (requireGoogle && !(d.firebase && d.firebase.sign_in_provider === 'google.com')) throw new Error('provider');
    } catch (e) { return send(401, {code:'auth'}); }
    const b = bodyOf(req), uid = d.uid;
    const answer = x => ({available:allowed(d), on:live(x), ...(live(x) ? {token:x.token, until:new Date(x.expiresAt).toISOString().slice(0, 10)} : {})});
    try {
      if (b.action === 'status') return send(200, answer(await db.get(uid)));
      if (b.action === 'off') { await db.off(uid); log({event:'family', code:'off'}); return send(200, answer(null)); }
      if (!allowed(d)) return send(403, {code:'closed'});
      if (b.action !== 'on' && b.action !== 'new') return send(400, {code:'input'});
      if (b.consent !== true) return send(400, {code:'consent'});
      if (tooMany(changes, uid, 10, 3600e3)) return send(429, {code:'limit'});
      const x = await db.on(uid, {token:newToken(), createdAt:new Date(now()).toISOString(), expiresAt:now() + FAMILY_DAYS * 864e5}, b.action === 'on' ? now() : null);
      log({event:'family', code:b.action});
      return send(200, answer(x));
    } catch (e) { log({event:'family', code:'error', err:e.code || e.name}); return send(500, {code:'unavailable'}); }
  }

  async function view(req, res){
    const send = begin(req, res);
    if (!send) return;
    const token = String(bodyOf(req).token || '');
    if (!TOKEN_RE.test(token)) return send(404, {code:'gone'});
    if (!ready()) return send(503, {code:'unavailable'});
    if (tooMany(hits, req.ip || '-', 60, 600e3)) return send(429, {code:'limit'});
    const t = now();
    while (misses.length && t - misses[0] > 3600e3) misses.shift();
    if (misses.length >= 600) return send(429, {code:'limit'});
    try {
      const state = await db.open(token, t);
      if (!state) { misses.push(t); return send(404, {code:'gone'}); }
      return send(200, project(state));
    } catch (e) { log({event:'family', code:'error', err:e.code || e.name}); return send(500, {code:'unavailable'}); }
  }

  return {api, view, ready};
}

/* Firestore. users/{uid}/private/family: token, createdAt, expiresAt; family/{token}: {uid, expiresAt}. Both are closed to browsers. */
export function firestoreFamily(db){
  const priv = uid => db.doc(`users/${uid}/private/family`), link = t => db.doc(`family/${t}`);
  return {
    async get(uid){ const s = await priv(uid).get(); return s.exists ? s.data() : null; },
    /* keepIfAfter: a link that still works is kept, so a double click does not break the one already sent */
    on(uid, x, keepIfAfter){
      return db.runTransaction(async tx => {
        const s = await tx.get(priv(uid)), cur = s.exists ? s.data() : null;
        if (cur && keepIfAfter !== null && cur.expiresAt > keepIfAfter) return cur;
        if (cur && cur.token) tx.delete(link(cur.token));
        tx.set(link(x.token), {uid, expiresAt:x.expiresAt});
        tx.set(priv(uid), x);
        return x;
      });
    },
    off(uid){
      return db.runTransaction(async tx => {
        const s = await tx.get(priv(uid));
        if (!s.exists) return;
        if (s.data().token) tx.delete(link(s.data().token));
        tx.delete(priv(uid));
      });
    },
    async open(token, t){
      const l = await link(token).get();
      if (!l.exists || !(Number(l.data().expiresAt) > t)) return null;
      const u = await db.doc(`users/${l.data().uid}`).get();
      return u.exists ? u.data() : null;
    }
  };
}
