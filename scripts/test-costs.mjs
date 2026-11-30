// Checks of the yearly costs: node scripts/test-costs.mjs
import { costOf, costOfProgram, affordable, toKzt, fmtKzt, RATE_DATE } from '../src/lib/costs.js';
import { RATES, US_COSTS } from '../src/data/costs.js';
import { LIVING, LIVING_UNI, TUITION, TUITION_UNI } from '../src/data/costRules.js';
import { UNIS } from '../src/data/unis.js';
import { PROGRAMS } from '../src/data/programs.js';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const uni = n => costOf(UNIS.find(u => u.n === n));
const P = (amount, currency, funding = 'self') => ({funding, budget:{amount, currency}});

/* data */
ok(/^\d{4}-\d\d-\d\d$/.test(RATE_DATE) && RATES.KZT === 1 && RATES.USD > 100 && RATES.JPY < 20 && RATES.KRW < 5, 'rates are per one unit');
const names = new Set(UNIS.map(u => u.n)), rules = [...Object.values(LIVING), ...Object.values(TUITION), ...Object.values(LIVING_UNI), ...Object.values(TUITION_UNI)].filter(Boolean);
ok(rules.every(r => /^https:\/\//.test(r.src) && r.what && r.min <= r.max && RATES[r.cur]), 'every rule has a source, a label and a known currency');
ok([...Object.keys(LIVING_UNI), ...Object.keys(TUITION_UNI), ...Object.keys(US_COSTS)].every(n => names.has(n)), 'every university exists in the estimate');
ok(Object.values(US_COSTS).every(([t, a, b]) => t > 3000 && t < 90000 && a <= b && b < 45000), 'US amounts are plausible');
ok(PROGRAMS.every(p => !p.costs.tuition || RATES[p.costs.tuition.currency]), 'programme currencies have a rate');

/* nothing is guessed */
const c = UNIS.map(u => [u, costOf(u)]);
ok(c.every(([, x]) => !!x.kzt === !!(x.tuition && x.living)), 'a total exists only when both parts are known');
ok(uni('TU München').tuition === null && uni('LMU München').tuition === null, 'Bavarian fees are not taken from the general rule');
ok(uni('Heidelberg University').tuition.min === 3000 && uni('TU Berlin').tuition.min === 0, 'Baden-Württemberg and the rest of Germany');
ok(uni('PSL University').tuition === null && uni('University of Bordeaux').tuition.min === 2902, 'France');
ok(uni('McGill University').living === null && uni('University of Toronto').living.min === 23448, 'Quebec is not covered by the federal amount');
ok(uni('Imperial College London').living.min > uni('University of Leeds').living.min, 'London costs more');
ok(uni('University of Helsinki').living === null && uni('University of Tartu').living === null, 'Finland and Estonia stay unknown');
ok(uni('MIT').tuition.cur === 'USD' && uni('MIT').kzt, 'MIT is found under another address');
ok(uni('Green River College').tuition === null && uni('Bellevue College').tuition === null, 'a misleading US amount is left out');
ok(/иностранцам/.test(uni('Purdue University').tuition.what.ru), 'the US amount says it may be higher for international students');
ok(uni('KBTU').tuition.max === 3000000 && uni('Satbayev University').tuition.max === 1300000 && uni('KIMEP University').tuition === null, 'price lists of Kazakhstan universities');

/* budget */
const de = uni('TU Berlin');
ok(affordable(de, P(20000, 'EUR')) === 'ok' && affordable(de, P(12000, 'EUR')) === 'edge' && affordable(de, P(5000, 'EUR')) === 'no', 'ok / edge / no');
ok(affordable(de, P(Math.ceil(toKzt(14400, 'EUR')), 'KZT')) === 'ok', 'the budget may be in another currency');
ok(affordable(de, P(0, 'USD', 'full')) === null, 'no budget, no verdict');
ok(affordable(uni('TU München'), P(50000, 'EUR')) === 'unknown', 'tuition missing: unknown');
const aitu = uni('Astana IT University');
ok(aitu.tuition.min === 2500000 && aitu.living === null && aitu.kzt === null, 'Kazakhstan: tuition only, no total');
ok(affordable(aitu, P(3000000, 'KZT')) === 'tuition' && affordable(aitu, P(2000000, 'KZT')) === 'no', 'tuition alone fits / does not fit');
ok(UNIS.filter(u => u.c === 'kz').every(u => costOf(u).living === null), 'no guessed living costs in Kazakhstan');
ok(affordable(uni('University of Manchester'), P(1000, 'USD')) === 'no', 'living alone is already over the budget');
ok(affordable({tuition:null, living:null, kzt:null}, P(1000, 'USD')) === 'unknown', 'nothing known: unknown');
const md = costOfProgram(PROGRAMS.find(p => p.id === 'constructor-cs'));
ok(md.tuition.min === 23850 && md.living.cur === 'EUR' && md.kzt, 'a programme: two semesters and the country’s living costs');
ok(/млн ₸/.test(fmtKzt(de.kzt, 'ru')) && /M ₸/.test(fmtKzt(de.kzt, 'en')), 'tenge format');

const n = f => c.filter(([, x]) => f(x)).length;
console.log(`coverage of ${c.length}: tuition ${n(x => x.tuition)}, living ${n(x => x.living)}, both ${n(x => x.kzt)}, nothing ${n(x => !x.tuition && !x.living)}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
