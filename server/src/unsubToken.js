/* Unsubscribe links without signing in: t = HMAC-SHA256(UNSUBSCRIBE_SECRET, "<uid>:<who>").
   Shared by the reminder script (which builds the links) and the Render server (which checks them). */
import { createHmac, timingSafeEqual } from 'node:crypto';

export const WHO = ['student', 'parent'];

export const unsubToken = (secret, uid, who = 'student') =>
  createHmac('sha256', secret).update(`${uid}:${who}`).digest('base64url').slice(0, 32);

export function checkUnsubToken(secret, uid, who, t){
  if (!secret || !uid || !WHO.includes(who) || typeof t !== 'string') return false;
  const a = Buffer.from(unsubToken(secret, uid, who)), b = Buffer.from(t);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const unsubUrl = (base, secret, uid, who, lang) =>
  `${base.replace(/\/$/, '')}/unsubscribe?uid=${encodeURIComponent(uid)}&who=${who}&l=${lang}&t=${unsubToken(secret, uid, who)}`;
