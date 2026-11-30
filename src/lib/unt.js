/* UNT (ЕНТ) comparison for Kazakhstan universities: the student's score against last year's grant scores (src/data/unt.js)
   and the official minimum scores. Everything here is last year's result, not a forecast. */
import { UNT, UNT_YEAR } from '../data/unt.js';

/* Field of the test → groups of programmes in the list of grants. */
const range = (a, b) => Array.from({length:b - a + 1}, (_, i) => 'B' + String(a + i).padStart(3, '0'));
export const GROUPS = {
  it:['B057', 'B058', 'B059', 'B157', 'B158'], med:['BM086', 'BM088', 'BM089', 'B084', 'B085', 'B094'],
  biz:['B044', 'B045', 'B046', 'B047'], econ:['B044', 'B045', 'B046', 'B145'], law:['B049'], psy:['B041'],
  eng:['B060', 'B061', 'B062', 'B063', 'B064', 'B065', 'B067', 'B071', 'B074', 'B076', 'B162', 'B171'],
  design:['B029', 'B030', 'B031'], math:['B054', 'B055', 'B056', 'B157'], sci:['B050', 'B053'], arch:['B073', 'B074'],
  arts:['B021', 'B023', 'B027', 'B028', 'B029', 'B030'], media:['B042', 'B142'], intl:['B140', 'B040', 'B135'], lang:['B036', 'B037'],
  edu:range(1, 20), tour:['B091', 'B093'], env:['B051', 'B077', 'B078', 'B079', 'B080', 'B082', 'B183']
};
/* Fields where a creative exam is part of the competition, so the scores are not comparable with a plain UNT. */
const CREATIVE = ['design', 'arts', 'media', 'arch'];

/* Official minimum scores, the same in 2026: national universities 65, others 50, pedagogy 75, health care 70, law 75.
   National status: decree of the President of 5 July 2001 No. 648 (only its open part, items 1–9, could be read). */
export const MIN_SOURCE = 'https://www.gov.kz/memleket/entities/sci/press/news/details/1197627?lang=ru';
const NATIONAL = new Set(['Al-Farabi Kazakh National University', 'L.N. Gumilyov Eurasian National University', 'Satbayev University',
  'Asfendiyarov Kazakh National Medical University', 'Abai Kazakh National Pedagogical University', 'Kazakh National Agrarian Research University']);
export const minScore = (name, field) => field === 'law' || field === 'edu' ? 75 : field === 'med' ? 70 : NATIONAL.has(name) ? 65 : 50;

/* The student's score, or null when there is none to compare. */
export const untScore = p => {
  if (!p || !['score', 'approx'].includes(p.unt)) return null;
  const n = Number(p.untScore);
  return Number.isInteger(n) && n >= 0 && n <= 140 && String(p.untScore ?? '').trim() !== '' ? n : null;
};

const weightedMedian = pairs => {
  const s = [...pairs].sort((a, b) => a[0] - b[0]), half = s.reduce((x, y) => x + y[1], 0) / 2;
  let acc = 0;
  for (const [v, w] of s) { acc += w; if (acc >= half) return v; }
  return s.length ? s[s.length - 1][0] : null;
};

/* Last year's grants of a university in the student's field: the group with most grants is the reference, `low` is the
   group with the lowest score. Without a field (not sure / own answer) the reference is the typical score over all groups. */
export function untFor(name, field){
  const rec = UNT[name];
  if (!rec) return null;
  const any = !field || field === 'unsure' || field === 'other' || !GROUPS[field];
  const rows = Object.entries(rec).filter(([c]) => any || GROUPS[field].includes(c)).map(([c, [pass, med, n]]) => ({c, pass, med, n}));
  if (!rows.length) return {none:true, year:UNT_YEAR};
  const n = rows.reduce((s, r) => s + r.n, 0);
  if (any) return {any:true, year:UNT_YEAR, n, pass:weightedMedian(rows.map(r => [r.pass, r.n])), med:weightedMedian(rows.map(r => [r.med, r.n]))};
  const main = [...rows].sort((a, b) => b.n - a.n)[0], low = [...rows].sort((a, b) => a.pass - b.pass)[0];
  return {year:UNT_YEAR, n, main, low, pass:main.pass, med:main.med, creative:CREATIVE.includes(field)};
}

/* Where the score stands: safe — at least the median of grant holders; fewer than 10 grants are too few to call anything safe. real — at least the lowest grant score of the main
   group (or of the lowest group of the field); dream — below it. `below` — under the official minimum, so not even paid study. */
export function untVerdict(name, p){
  const s = untScore(p), u = untFor(name, p && p.field);
  if (!u) return null;
  const min = minScore(name, p.field), r = {...u, s, min, national:NATIONAL.has(name), approx:p.unt === 'approx'};
  if (s === null || u.none) return r;
  r.below = s < min;
  r.basket = r.below ? 'dream' : s >= u.med && u.n >= 10 ? 'safe' : s >= u.pass || (u.low && s >= u.low.pass) ? 'real' : 'dream';
  r.d = ((u.low && s < u.pass && s >= u.low.pass ? u.low.pass : u.pass) - s) / 10;
  return r;
}

const F = (ru, kz, en) => ({ru, kz, en});
/* One line for a card or a list row, in all languages. */
export function untText(r){
  if (!r) return null;
  if (r.none) return F(`В ${r.year} году грантов общего конкурса по твоему направлению здесь не было.`, `${r.year} жылы бұл бағыт бойынша жалпы конкурс гранттары мұнда болмаған.`, `In ${r.year} there were no general-competition grants in your field here.`);
  const base = r.any
    ? F(`≈ в ${r.year} грант здесь обычно давали от ${r.pass} баллов (зависит от специальности)`, `≈ ${r.year} жылы мұнда грант әдетте ${r.pass} балдан берілді (мамандыққа байланысты)`, `≈ in ${r.year} grants here usually started from ${r.pass} points (depends on the programme)`)
    : F(`≈ в ${r.year} грант давали от ${r.main.pass} баллов (${r.main.c}, грантов: ${r.main.n})${r.low.c !== r.main.c && r.low.pass < r.main.pass ? `, ниже всего — ${r.low.pass} (${r.low.c})` : ''}`,
      `≈ ${r.year} жылы грант ${r.main.pass} балдан берілді (${r.main.c}, ${r.main.n} грант)${r.low.c !== r.main.c && r.low.pass < r.main.pass ? `, ең төменгісі — ${r.low.pass} (${r.low.c})` : ''}`,
      `≈ in ${r.year} grants started from ${r.main.pass} points (${r.main.c}, ${r.main.n} grants)${r.low.c !== r.main.c && r.low.pass < r.main.pass ? `, lowest — ${r.low.pass} (${r.low.c})` : ''}`);
  const cre = r.creative ? F('; есть творческий экзамен', '; шығармашылық емтихан бар', '; there may be a creative exam') : F('', '', '');
  let you = F('', '', '');
  if (r.s !== null && r.s !== undefined) {
    const a = r.approx ? '≈ ' : '';
    you = r.below ? F(`. У тебя ${a}${r.s}: ниже минимума ${r.min}, нужно пересдать`, `. Сенде ${a}${r.s}: ең төменгі ${r.min} балдан аз, қайта тапсыру керек`, `. You have ${a}${r.s}: below the minimum of ${r.min}, you would need to retake it`)
      : F(`. У тебя ${a}${r.s}; на платное минимум ${r.min}`, `. Сенде ${a}${r.s}; ақылыға ең төменгі балл ${r.min}`, `. You have ${a}${r.s}; the minimum for paid study is ${r.min}`);
  }
  return F(base.ru + cre.ru + you.ru, base.kz + cre.kz + you.kz, base.en + cre.en + you.en);
}
