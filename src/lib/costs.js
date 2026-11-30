/* Yearly cost of a university for the student: tuition + living, in its own currency and in tenge at the rate of the build
   day. Without scholarships. A part that is not confirmed by an official source stays null and is never guessed. */
import { RATES, RATE_DATE, RATE_SOURCE, US_COSTS, US_SOURCE } from '../data/costs.js';
import { LIVING, LIVING_UNI, TUITION, TUITION_UNI } from '../data/costRules.js';
import { fmtMoney } from '../data/questions.js';
export { RATE_DATE, RATE_SOURCE };

const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
export const toKzt = (v, cur) => has(RATES, cur) ? v * RATES[cur] : null;
const US_WHAT = {ru:'Департамент образования США', kz:'АҚШ Білім департаменті', en:'US Department of Education'};
/* The published amount is for US residents of other states; some universities charge international students more. */
const US_FEE = {ru:'для жителей других штатов; иностранцам бывает дороже', kz:'басқа штат тұрғындарына; шетелдіктерге қымбатырақ болуы мүмкін', en:'for residents of other states; may be higher for international students'};

/* u = {n, c}: a university of the estimate. */
export function costOf(u){
  const us = u.c === 'us' && has(US_COSTS, u.n) ? US_COSTS[u.n] : null;
  const tuition = us ? {min:us[0], max:us[0], cur:'USD', src:US_SOURCE, what:US_FEE}
    : has(TUITION_UNI, u.n) ? TUITION_UNI[u.n] : TUITION[u.c] || null;
  const living = us ? (us[1] ? {min:us[1], max:us[2], cur:'USD', src:US_SOURCE, what:US_WHAT} : null)
    : has(LIVING_UNI, u.n) ? LIVING_UNI[u.n] : LIVING[u.c] || null;
  return total({tuition, living});
}

/* A verified programme: its own tuition; living from the programme, otherwise the country's official amount. */
export function costOfProgram(pr, uniName){
  const year = c => {
    if (!c || (c.amount === undefined && c.min === undefined)) return null;
    const k = c.per === 'semester' ? 2 : c.per === 'month' ? 12 : 1;
    return {min:(c.min ?? c.amount) * k, max:(c.max ?? c.amount) * k, cur:c.currency, src:c.src, what:c.note || null};
  };
  const name = uniName || pr.uni;
  return total({tuition:year(pr.costs.tuition), living:year(pr.costs.living) || (has(LIVING_UNI, name) ? LIVING_UNI[name] : LIVING[pr.country] || null)});
}

function total(c){
  const parts = [c.tuition, c.living];
  const known = parts.every(x => x && has(RATES, x.cur));
  return {...c, kzt:known ? {min:parts.reduce((s, x) => s + toKzt(x.min, x.cur), 0), max:parts.reduce((s, x) => s + toKzt(x.max, x.cur), 0)} : null};
}

/* ok: even the upper end fits the family budget; edge: only the lower end does; no: more than the budget (known parts alone
   may already show it); tuition: the tuition fits, living is not known;
   unknown: not enough confirmed amounts; null: no budget to compare with. */
export function affordable(c, p){
  const b = p && p.budget;
  if (!p || p.funding === 'full' || !b || !(Number(b.amount) > 0) || !has(RATES, b.currency)) return null;
  const B = toKzt(Number(b.amount), b.currency);
  if (c.kzt) return c.kzt.max <= B ? 'ok' : c.kzt.min <= B ? 'edge' : 'no';
  const part = [c.tuition, c.living].filter(x => x && has(RATES, x.cur)).reduce((s, x) => s + toKzt(x.min, x.cur), 0);
  if (part > B) return 'no';
  return c.tuition && has(RATES, c.tuition.cur) && toKzt(c.tuition.max, c.tuition.cur) <= B ? 'tuition' : 'unknown';
}

const pair = (x, lang) => x.min === x.max ? fmtMoney(x.min, x.cur, lang) : `${fmtMoney(x.min, x.cur, lang)}–${fmtMoney(x.max, x.cur, lang)}`;
export const fmtPart = (x, lang) => x ? pair(x, lang) : null;
/* Tenge rounded to 0.1 million: the amounts are estimates, more digits would look exact. */
export function fmtKzt(k, lang){
  if (!k) return null;
  const loc = lang === 'en' ? 'en-US' : lang === 'kz' ? 'kk-KZ' : 'ru-RU', m = v => (v / 1e6).toLocaleString(loc, {minimumFractionDigits:1, maximumFractionDigits:1});
  const a = m(k.min), b = m(k.max), unit = lang === 'en' ? 'M ₸' : 'млн ₸';
  return `${a === b ? a : `${a}–${b}`} ${unit}`;
}
