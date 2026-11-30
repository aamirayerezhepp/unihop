/* Telegram reminders: the server part. Nothing here sends reminders — that is scripts/send-telegram.js.
   POST /telegram/api      the site, with the student's Google sign-in: {action: status | link | mode | off, mode}
   POST /telegram/webhook  Telegram: /start <token> connects the chat, /stop disconnects it. Replies go back in the webhook answer.
   A student is connected only by their own click on the site and their own Start in Telegram. Message texts are never stored or logged.
   Until TELEGRAM_OPEN=1 the site offers Telegram only to the addresses in TELEGRAM_TEST_EMAILS. */
import { linkToken, checkLinkToken, checkWebhookSecret, webhookSecret } from './src/telegramToken.js';
import { BOT } from './src/telegramTexts.js';

export const TG_MODES = ['all', 'urgent'];
const langOf = l => ['ru', 'kz', 'en'].includes(l) ? l : 'ru';
const langOfTelegram = code => /^kk/.test(code || '') ? 'kz' : /^en/.test(code || '') ? 'en' : 'ru';

/* db: see firestoreTelegram below; a fake in tests. bot: {name, token} — name comes from getMe. */
export function createTelegram({ bot, db, verifyToken, origins = [], open = false, testEmails = [], requireGoogle = true, log = () => {}, now = () => Date.now() }){
  const ready = () => !!(bot && bot.token && bot.name && db);
  const allowed = d => open || (d.email_verified === true && testEmails.includes(String(d.email || '').toLowerCase()));
  const calls = new Map();   // uid → times of the last links, so one account cannot ask without end
  const tooMany = uid => {
    const t = now(), list = (calls.get(uid) || []).filter(x => t - x < 3600e3);
    if (list.length >= 10) return true;
    calls.set(uid, [...list, t]);
    if (calls.size > 5000) calls.clear();
    return false;
  };

  async function api(req, res){
    const origin = req.headers.origin || '', okOrigin = origins.includes(origin);
    if (okOrigin) {
      res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type'); res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    }
    const send = (status, o) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(o ? JSON.stringify(o) : ''); };
    if (req.method === 'OPTIONS') return send(okOrigin ? 204 : 403);
    if (req.method !== 'POST') return send(405, {code:'method'});
    if (!okOrigin) return send(403, {code:'origin'});
    if (!ready()) return send(200, {available:false});
    let d;
    try {
      d = await verifyToken(String(req.headers.authorization || '').replace(/^Bearer\s+/i, ''));
      if (requireGoogle && !(d.firebase && d.firebase.sign_in_provider === 'google.com')) throw new Error('provider');
    } catch (e) { return send(401, {code:'auth'}); }
    const b = req.body && typeof req.body === 'object' ? req.body : {}, uid = d.uid;
    try {
      const cur = await db.get(uid);
      const view = x => ({available:allowed(d), linked:!!x.chatId, mode:TG_MODES.includes(x.mode) ? x.mode : 'all', bot:bot.name});
      if (b.action === 'status') return send(200, view(cur));
      if (b.action === 'off') { await db.unbindUser(uid); log({event:'telegram', code:'off'}); return send(200, view({})); }
      if (!allowed(d)) return send(403, {code:'closed'});
      const mode = TG_MODES.includes(b.mode) ? b.mode : null;
      if (!mode) return send(400, {code:'input'});
      if (b.action === 'mode') { if (!cur.chatId) return send(409, {code:'not_linked'}); await db.setMode(uid, mode); return send(200, view({...cur, mode})); }
      if (b.action === 'link') {
        if (tooMany(uid)) return send(429, {code:'limit'});
        const token = linkToken(bot.token, uid, now() / 1000);
        if (!token) return send(500, {code:'uid'});
        await db.setPending(uid, token.slice(0, 22), mode);
        log({event:'telegram', code:'link'});
        return send(200, {...view(cur), url:`https://t.me/${bot.name}?start=${token}`});
      }
      return send(400, {code:'input'});
    } catch (e) { log({event:'telegram', code:'error', err:e.code || e.name}); return send(500, {code:'unavailable'}); }
  }

  async function webhook(req, res){
    const end = (status, o) => { res.statusCode = status; if (o) res.setHeader('Content-Type', 'application/json'); res.end(o ? JSON.stringify(o) : ''); };
    if (req.method !== 'POST') return end(405);
    if (!ready()) return end(503);
    if (!checkWebhookSecret(bot.token, req.headers['x-telegram-bot-api-secret-token'])) return end(401);
    const u = req.body && typeof req.body === 'object' ? req.body : {}, m = u.message;
    const member = u.my_chat_member;
    try {
      /* the student blocked the bot: the same as /stop */
      if (member && member.chat && member.chat.type === 'private' && member.new_chat_member && member.new_chat_member.status === 'kicked') {
        await db.unbindChat(String(member.chat.id)); log({event:'telegram', code:'blocked'});
        return end(200);
      }
      if (!m || !m.chat || m.chat.type !== 'private' || typeof m.text !== 'string') return end(200);   // groups, stickers, photos: no answer
      const chatId = String(m.chat.id), lang0 = langOfTelegram(m.from && m.from.language_code);
      const say = (lang, key) => end(200, {method:'sendMessage', chat_id:m.chat.id, text:BOT[lang][key], disable_web_page_preview:true});
      const [cmd, arg = ''] = m.text.trim().split(/\s+/, 2);
      const command = cmd.toLowerCase().split('@')[0];
      if (command === '/stop') {
        const uid = await db.unbindChat(chatId);
        log({event:'telegram', code:uid ? 'stop' : 'stop_none'});
        return say(uid ? langOf(await db.lang(uid)) : lang0, uid ? 'stopped' : 'notLinked');
      }
      if (command === '/start') {
        if (!arg) return say(lang0, 'hello');
        const t = checkLinkToken(bot.token, arg, now() / 1000);
        const r = t ? await db.bind(t.uid, t.sig, chatId) : 'bad';
        log({event:'telegram', code:'start_' + r});
        return say(t ? langOf(await db.lang(t.uid)) : lang0, r === 'ok' || r === 'same' ? 'linked' : 'badLink');
      }
      return say(lang0, 'help');
    } catch (e) { log({event:'telegram', code:'error', err:e.code || e.name}); return end(500); }   // Telegram will repeat the update
  }

  return {api, webhook, ready};
}

/* Firestore. users/{uid}/private/telegram: chatId, mode, consentAt, pending{sig, mode}, lastSent, sent{}; telegram/{chatId}: {uid}.
   Both are closed to browsers by firestore.rules (only users/{uid} itself is open to its owner). */
export function firestoreTelegram(db, FieldValue){
  const priv = uid => db.doc(`users/${uid}/private/telegram`), chat = id => db.doc(`telegram/${id}`);
  const del = () => FieldValue.delete();
  const clear = at => ({chatId:del(), consentAt:del(), pending:del(), stoppedAt:at});
  const stamp = () => new Date().toISOString();
  return {
    async get(uid){ const s = await priv(uid).get(); return s.exists ? s.data() : {}; },
    async lang(uid){ const s = await db.doc(`users/${uid}`).get(); return s.exists ? s.data().lang : ''; },
    async setPending(uid, sig, mode){ await priv(uid).set({pending:{sig, mode}}, {merge:true}); },
    async setMode(uid, mode){ await priv(uid).set({mode}, {merge:true}); },
    bind(uid, sig, chatId){
      return db.runTransaction(async tx => {
        const [me, c] = [await tx.get(priv(uid)), await tx.get(chat(chatId))];
        const cur = me.exists ? me.data() : {}, other = c.exists ? c.data().uid : null;
        if (!cur.pending || cur.pending.sig !== sig) return cur.usedSig === sig && cur.chatId === chatId ? 'same' : 'used';   // Telegram may repeat an update
        if (other && other !== uid) tx.set(priv(other), clear(stamp()), {merge:true});       // one chat — one student
        if (cur.chatId && cur.chatId !== chatId) tx.delete(chat(cur.chatId));                // one student — one chat
        tx.set(chat(chatId), {uid});
        tx.set(priv(uid), {chatId, mode:cur.pending.mode, consentAt:stamp(), usedSig:sig, pending:del(), stoppedAt:del()}, {merge:true});
        return 'ok';
      });
    },
    unbindChat(chatId){
      return db.runTransaction(async tx => {
        const c = await tx.get(chat(chatId));
        if (!c.exists) return null;
        const uid = c.data().uid;
        tx.delete(chat(chatId));
        tx.set(priv(uid), clear(stamp()), {merge:true});
        return uid;
      });
    },
    unbindUser(uid){
      return db.runTransaction(async tx => {
        const me = await tx.get(priv(uid));
        if (!me.exists) return;
        if (me.data().chatId) tx.delete(chat(me.data().chatId));
        tx.set(priv(uid), clear(stamp()), {merge:true});
      });
    }
  };
}

/* At start-up: the bot's name and the webhook address. Errors never contain the token (Telegram has it in the URL). */
export async function setupBot(token, serverUrl, { fetchImpl = fetch } = {}){
  const call = async (method, body) => {
    let r;
    try { r = await fetchImpl(`https://api.telegram.org/bot${token}/${method}`, {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body || {}), signal:AbortSignal.timeout(15000)}); }
    catch (e) { throw new Error(`${method}: network`); }
    const j = await r.json().catch(() => ({}));
    if (!j.ok) throw new Error(`${method}: ${r.status}`);
    return j.result;
  };
  const me = await call('getMe');
  await call('setWebhook', {url:`${serverUrl.replace(/\/$/, '')}/telegram/webhook`, secret_token:webhookSecret(token), allowed_updates:['message', 'my_chat_member'], max_connections:5});
  return {name:me.username, token};
}
