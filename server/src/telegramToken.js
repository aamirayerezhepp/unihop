/* Telegram deep links: https://t.me/<bot>?start=<token>. The token is signed, lives 15 minutes and works once.
   Telegram allows 64 characters [A-Za-z0-9_-]: 22 of the signature + 7 of the expiry (base 36 seconds) + the uid.
   Every key is derived from the bot token, so there is one secret to keep: TELEGRAM_BOT_TOKEN. */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const LINK_TTL = 15 * 60;
const hmac = (secret, s) => createHmac('sha256', secret).update(s).digest('base64url');
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };
const okUid = uid => /^[A-Za-z0-9]{1,35}$/.test(uid);

export function linkToken(botToken, uid, nowSec){
  if (!botToken || !okUid(uid)) return null;
  const body = Math.floor(nowSec + LINK_TTL).toString(36).padStart(7, '0') + uid;
  return hmac(botToken, 'link:' + body).slice(0, 22) + body;
}

/* → {uid, sig} or null when the token is malformed, forged or expired. */
export function checkLinkToken(botToken, token, nowSec){
  if (!botToken || typeof token !== 'string' || token.length < 30 || token.length > 64) return null;
  const sig = token.slice(0, 22), body = token.slice(22), uid = body.slice(7);
  if (!okUid(uid) || !same(sig, hmac(botToken, 'link:' + body).slice(0, 22))) return null;
  return parseInt(body.slice(0, 7), 36) >= nowSec ? {uid, sig} : null;
}

/* Telegram sends this back in a header with every update, so nobody else can post updates. */
export const webhookSecret = botToken => hmac(botToken, 'webhook').slice(0, 43);
export const checkWebhookSecret = (botToken, got) => !!botToken && typeof got === 'string' && same(got, webhookSecret(botToken));
