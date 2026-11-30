// Checks of the world list: node scripts/test-world.mjs
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { WORLD } from '../src/data/world.js';
import { worldRow, worldAlt, foldName } from '../src/lib/worldRows.js';
import { verdict } from './world-filter.mjs';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const v = (name, cc = 'us', domain = '', classes = null) => verdict({name, cc, domain, classes:classes && new Set(classes)});
const rows = WORLD.map(worldRow), has = n => WORLD.some(r => r[0] === n);

/* the filter: clear cases go */
ok(v('Nazarbayev Intellectual Schools', 'kz', 'nis.edu.kz'), 'intellectual schools');
ok(v('Flathead High School') && v('Houston Independent School District') && v('Chicago Public Schools'), 'high schools and districts');
ok(v('Anything', 'us', 'greenville.k12.sc.us') && v('Anything', 'jp', 'x-h.aichi-c.ed.jp'), 'school domains');
ok(v('Phillips Academy', 'us', 'andover.edu', ['Q428602', 'Q163740']), 'Wikidata says school');
ok(v('Clinical Immunology Society') && v('Port Washington Public Library'), 'societies and libraries');
/* doubtful and real ones stay */
for (const n of ['Hefei Preschool Education College', 'National Research University Higher School of Economics', 'London School of Hygiene & Tropical Medicine', 'Lyceum of the Philippines University',
  'Juilliard School', 'Munich Business School', 'The New School', 'Dhaka Medical College and Hospital', 'St. Petersburg University of the Ministry of Internal Affairs of Russia',
  'Vinayaka Missions Research Foundation-Deemed University', 'École Normale Supérieure - Marrakech', 'State Higher School of Vocational Education in Zamość']) ok(v(n) === null, 'stays: ' + n);
ok(v('X High School', 'us', '', ['Q9826', 'Q3918']) === null, 'a Wikidata university class keeps a row');
ok(v('Fundação Getulio Vargas', 'br', 'portal.fgv.br', ['Q157031', 'Q155271']) === null, 'FGV stays');
ok(v('Valley Forge Military Academy and College', 'us', 'vfmac.edu', ['Q9826']) === null, 'kept by hand');

/* the built list */
ok(WORLD.length > 31500 && WORLD.length < 32856, 'size of the list: ' + WORLD.length);
ok(!rows.some(r => /nazarbayev intellectual/i.test(r.n)), 'no intellectual schools in the list');
ok(rows.filter(r => /\bhigh school\b|school district/i.test(r.n)).length < 30, 'almost no high schools left: ' + rows.filter(r => /\bhigh school\b|school district/i.test(r.n)).length);
for (const n of ['Nazarbayev University', 'Al-Farabi Kazakh National University', 'Harvard University', 'Massachusetts Institute of Technology', 'University of Oxford', 'Inha University in Tashkent', 'Kazakh National Academy of Choreography']) ok(has(n), 'in the list: ' + n);
ok(new Set(rows.map(r => r.c + r.n)).size === rows.length, 'no repeated rows');
ok(WORLD.every(r => r.length <= 6 && r[0] && /^[a-z]{2}$/.test(r[1]) && r[r.length - 1]), 'compact rows');
ok(rows.every(r => (!r.ru && !r.kk) || ['kz', 'kg', 'uz', 'ru'].includes(r.c)), 'local names only for four countries');
ok(rows.every(r => !/http|источник|website/i.test(r.ru + r.kk)), 'no junk in names');

/* search and display */
const find = q => rows.filter(r => foldName(q).split(' ').every(w => r.s.includes(w))).map(r => r.n);
ok(find('казахский национальный университет').includes('Al-Farabi Kazakh National University'), 'Russian search');
ok(find('әл-фараби').includes('Al-Farabi Kazakh National University'), 'Kazakh search');
ok(find('назарбаев университет').includes('Nazarbayev University'), 'NU in Russian');
ok(find('bologna').length > 0, 'English search');
const nu = rows.find(r => r.n === 'Nazarbayev University');
ok(worldAlt(nu, 'ru') === 'Назарбаев Университет' && worldAlt(nu, 'kz') === 'Назарбаев Университеті' && worldAlt(nu, 'en') === '', 'second line by language');

const gz = gzipSync(readFileSync(new URL('../src/data/world.js', import.meta.url))).length;
ok(gz < 498291 * 1.2, 'not more than 20% bigger: ' + gz);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
