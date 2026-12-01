/* The story card (1080×1920): three baskets with up to three universities each. Drawn on a canvas in the browser; nothing is uploaded.
   The name and the scores appear only when the student switches them on. */
import { UNI_COUNTRY } from '../data/reference.js';
import { profileFacts } from '../data/questions.js';
import { translate, pick } from '../i18n/strings.js';

export const CARD_W = 1080, CARD_H = 1920, CARD_SITE = 'unihop-88ba6.web.app';
const SCORES = ['pf.english', 'pf.sat', 'pf.unt', 'pf.grades'];

/* What the card says; a plain object, so it can be tested without a canvas. */
export function cardData({ pre, profile, name = '', lang = 'ru', withName = false, withScores = false }){
  const t = (k, ...a) => translate(lang, k, ...a), nm = withName ? String(name || '').trim().slice(0, 24) : '';
  return {
    title:nm ? t('sc.titleOf', nm) : t('sc.title'),
    scores:withScores ? profileFacts(profile, lang).filter(([k, v]) => SCORES.includes(k) && v && !(k === 'pf.english' && ['none', 'lt55'].includes(profile.english)))
      .map(([k, v]) => k === 'pf.english' && /^[0-9]/.test(v) ? 'IELTS ' + v : k === 'pf.sat' ? 'SAT ' + v : v) : [],
    baskets:['dream', 'real', 'safe'].map(k => ({key:k, label:t('res.' + k), empty:t('sc.none'),
      rows:pre[k].slice(0, 3).map(u => [u.n, pick(lang, UNI_COUNTRY[u.c])])})),
    note:t('sc.note'), cta:t('sc.cta'), site:CARD_SITE
  };
}

const DISPLAY = 'Unbounded, sans-serif', BODY = '"Golos Text", sans-serif';
const C = {yellow:'#FFD23F', ink:'#111318', blue:'#2340E0', white:'#FFFFFF', soft:'#FFF3C4'};

/* Text that always fits the width: a smaller size first, then an ellipsis. */
function fit(ctx, text, maxW, size, min, weight, family){
  for (let s = size; s >= min; s -= 2) { ctx.font = `${weight} ${s}px ${family}`; if (ctx.measureText(text).width <= maxW) return text; }
  let x = text;
  while (x.length > 1 && ctx.measureText(x + '…').width > maxW) x = x.slice(0, -1);
  return x.trimEnd() + '…';
}
function round(ctx, x, y, w, h, r){
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/* Stories cover about 190 px at the top and 170 px at the bottom, so nothing important is there. */
export function drawCard(ctx, d, koyan){
  const M = 80, W = CARD_W - M * 2;
  ctx.fillStyle = C.yellow; ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';

  ctx.font = `800 72px ${DISPLAY}`;
  ctx.fillStyle = C.ink; ctx.fillText('Uni', M, 300);
  const u = ctx.measureText('Uni').width;
  ctx.fillStyle = C.blue; ctx.fillText('Hop', M + u, 300);
  if (koyan) ctx.drawImage(koyan, CARD_W - M - 260, 196, 260, 260);

  const tw = W - 280;
  ctx.fillStyle = C.ink;
  ctx.fillText(fit(ctx, d.title, tw, 56, 36, 800, DISPLAY), M, 390);
  if (d.scores.length) ctx.fillText(fit(ctx, d.scores.join(' · '), tw, 36, 26, 600, BODY), M, 446);

  const H = 344, GAP = 34, TOP = 490, FILL = {dream:C.white, real:C.blue, safe:C.soft};
  d.baskets.forEach((b, i) => {
    const y = TOP + i * (H + GAP), dark = b.key === 'real', lx = M + 36, ly = y + 30;
    round(ctx, M + 12, y + 12, W, H, 40); ctx.fillStyle = C.ink; ctx.fill();
    round(ctx, M, y, W, H, 40); ctx.fillStyle = FILL[b.key]; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.font = `700 34px ${DISPLAY}`;
    round(ctx, lx, ly, ctx.measureText(b.label).width + 56, 64, 32); ctx.fillStyle = dark ? C.white : C.ink; ctx.fill();
    ctx.fillStyle = dark ? C.ink : C.white; ctx.fillText(b.label, lx + 28, ly + 44);
    ctx.fillStyle = dark ? C.white : C.ink;
    if (!b.rows.length) { ctx.font = `500 38px ${BODY}`; ctx.fillText(b.empty, lx, y + 178); }
    b.rows.forEach(([n, country], j) => {
      const yy = y + 160 + j * 70;
      ctx.font = `500 30px ${BODY}`;
      const cw = ctx.measureText(country).width;
      ctx.textAlign = 'right'; ctx.fillText(country, M + W - 36, yy); ctx.textAlign = 'left';
      ctx.fillText(fit(ctx, n, W - 72 - cw - 28, 40, 30, 600, BODY), lx, yy);
    });
  });

  ctx.textAlign = 'center'; ctx.fillStyle = C.ink;
  ctx.font = `800 40px ${DISPLAY}`; ctx.fillText(d.site, CARD_W / 2, 1690);
  ctx.fillText(fit(ctx, `${d.cta} · ${d.note}`, W, 32, 24, 500, BODY), CARD_W / 2, 1742);
  ctx.textAlign = 'left';
}
