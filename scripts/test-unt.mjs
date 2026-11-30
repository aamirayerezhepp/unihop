// Checks of the UNT (ЕНТ) comparison: node scripts/test-unt.mjs
import { untFor, untVerdict, untText, untScore, minScore, GROUPS } from '../src/lib/unt.js';
import { UNT } from '../src/data/unt.js';
import { CATALOG } from '../src/data/catalog.js';
import { FIELDS } from '../src/data/reference.js';
import { chances } from '../src/lib/match.js';
import { toProfile, visibleQuestions, answered, QUESTIONS } from '../src/data/questions.js';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const base = {grade:11, intake:2027, country:'kz', field:'it', regions:['kz'], langs:['en', 'ru', 'kk'], english:'6.0', sat:'nousa', grades:'mid', extra:['none'], prep:[], funding:'full', budget:{amount:0, currency:'USD'}};
const at = (unt, untScore, more = {}) => ({...base, unt, untScore, ...more});

/* data */
const names = new Set(CATALOG.map(r => r[0]));
ok(Object.keys(UNT).every(n => names.has(n)), 'every university is in the catalog');
ok(FIELDS.every(([f]) => f === 'unsure' || f === 'other' || GROUPS[f]), 'every field has groups');
const A = 'Astana IT University', u = untFor(A, 'it');
ok(u.main.c === 'B057' && u.main.pass === 100, 'AITU B057: 100 (the university states the same for 2026)');

/* verdicts */
ok(untVerdict(A, at('score', u.med)).basket === 'safe', 'median of grant holders is safe');
ok(untVerdict(A, at('score', u.pass)).basket === 'real', 'the lowest grant score is real');
ok(untVerdict(A, at('score', u.low.pass - 1)).basket === 'dream', 'below every group is dream');
ok(untVerdict(A, at('score', 49)).below === true, 'below 50 is under the minimum');
ok(/пересдать/.test(untText(untVerdict(A, at('score', 49))).ru), 'and the text says so');
ok(untVerdict(A, at('none', null)).basket === undefined, 'not taken: no basket from UNT');
ok(/от 100 баллов/.test(untText(untVerdict(A, at('none', null))).ru), 'not taken: last year score is still shown');
ok(/≈ 101/.test(untText(untVerdict(A, at('approx', 101))).ru), 'a mock score is marked with ≈');
ok(untVerdict('Nazarbayev University', at('score', 120)) === null, 'no data for NU');
ok(untVerdict('KIMEP University', at('score', 120)) === null, 'no data for KIMEP');
ok(untFor(A, 'med').none === true, 'no grants in the field is reported');
ok(untFor(A, 'unsure').any === true && untFor(A, 'other').any === true, 'no field: typical score');

/* minimum scores */
ok(minScore('Al-Farabi Kazakh National University', 'it') === 65 && minScore(A, 'it') === 50 && minScore(A, 'law') === 75 && minScore(A, 'med') === 70 && minScore(A, 'edu') === 75, 'official minimums');
ok([141, -1, 1.5, '', null, 'abc'].every(v => untScore(at('score', v)) === null) && untScore(at('score', 0)) === 0, 'odd scores are ignored, 0 is a score');

/* the test */
const q = QUESTIONS.find(x => x.key === 'unt');
ok(visibleQuestions({regions:['kz']}).includes(q) && !visibleQuestions({regions:['eu']}).includes(q) && !visibleQuestions({regions:['unsure']}).includes(q), 'asked only for Kazakhstan');
ok(!answered(q, {unt:'score'}) && !answered(q, {unt:'score', untScore:'150'}) && answered(q, {unt:'score', untScore:'95'}) && answered(q, {unt:'none'}), 'score is required and limited');
ok(toProfile({grade:11, regions:['eu'], unt:'score', untScore:'95'}).untScore === null, 'hidden answers are dropped');
ok(toProfile({grade:11, regions:['kz'], unt:'score', untScore:'95'}).untScore === 95, 'score is stored as a number');

/* other countries do not depend on UNT */
const abroad = r => JSON.stringify(['dream', 'real', 'safe'].map(k => chances(r)[k].filter(x => x.r !== 'kz').map(x => [x.n, x.d])));
ok(abroad(at('score', 140, {regions:['unsure'], funding:'self'})) === abroad(at('none', null, {regions:['unsure'], funding:'self'})), 'other countries are unchanged by UNT');
const kz = s => chances(at('score', s));
ok(kz(130).safe.length > kz(80).safe.length && kz(80).dream.length >= kz(130).dream.length, 'a higher score moves universities up');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
