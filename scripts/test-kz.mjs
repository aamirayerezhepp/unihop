// Checks of the table for a Kazakh speaker: node scripts/test-kz.mjs
// Every Kazakh text the site can show (read from the running modules, not from the code) must be in the table.
import { inflateRawSync, crc32 } from 'node:zlib';
import { build, table, hints } from './export-kz.mjs';
import { textsOf, KZ } from './lib/kzTexts.mjs';
import { STRINGS } from '../src/i18n/strings.js';
import { CRISIS_TEXT } from '../server/src/crisis.js';
import { BOT } from '../server/src/telegramTexts.js';
import { COUNTRY_PAGES, T } from './lib/seoText.mjs';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };

/* 1. the finder */
const t = code => textsOf(code, 'x.js').rows.map(r => [r.ru, r.kz, r.en]);
ok(JSON.stringify(t("const g=(ru,kz,en)=>({ru,kz,en}); export const a=g('да','иә','yes');")) === '[["да","иә","yes"]]', 'a helper');
ok(t("export const A={ru:{a:'да',b:n=>`всего ${n}`},kz:{a:'иә',b:n=>`барлығы ${n}`}}").length === 2, 'a dictionary');
ok(t("const f=lang=>lang==='kz'?`${1} күн`:lang==='en'?'day':'день';")[0][0] === 'день', 'a condition');
ok(t("const g=(ru,kz,en)=>({ru,kz,en}); const via=n=>g(`Через ${n}`,`${n} арқылы`,'x');")[0][1] === '{n} арқылы', 'a computed part stays in braces');
ok(textsOf("const x='Сәлем, әлем';", 'x.js').left.length === 1, 'a Kazakh text without a pair is reported');
ok(textsOf("export const A={ru:{a:'да'},kz:{}}", 'x.js').rows[0].kz === '', 'a missing translation is a row');

/* 2. hints */
const H = (ru, kz) => hints({ru, kz}, new Map()).join();
ok(/числа/.test(H('до 5 мая', '6 мамырға дейін')) && !/числа/.test(H('€1 200 в год', 'жылына €1200')), 'numbers');
ok(/совпадает/.test(H('Бюджет', 'Бюджет')) && /нет казах/.test(H('да', '')) && /смешаны/.test(H('слово', 'мeктеп')), 'same, missing, mixed letters');
ok(/«вы»/.test(H('проверь', 'тексеріңіз')) && !/«вы»/.test(H('бесплатно', 'шектеусіз')), 'polite form');

/* 3. nothing the site shows is missing */
const r = build(), rows = r.list;
const exact = new Set(rows.map(x => x.kz)), patterns = rows.filter(x => x.kz.includes('{') || x.kz.includes('‖')).map(x => x.kz);
const reOf = k => new RegExp('^' + k.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(?:[^{}]|\{[^{}]*\})*\}/g, '[\\s\\S]*') + '$');
const res = patterns.map(reOf);
const covered = s => exact.has(s) || res.some(x => x.test(s)) || patterns.some(p => p.split(' ‖ ').includes(s));
const seen = new Set(), missing = [];
/* kz is also the code of the country, so it is a language only next to ru and when it holds words */
const language = (o, x) => 'ru' in o && (typeof x === 'string' || (Array.isArray(x) ? x.every(y => typeof y === 'string') : x && typeof x === 'object' && !('ru' in x)));
function walk(v, where, inKz, depth = 0){
  if (v === null || v === undefined || depth > 12) return;
  if (typeof v === 'string') { if ((inKz && /\p{L}/u.test(v)) || KZ.test(v.replace(/Қоян[а-яё]*/g, ''))) { const k = v; if (!seen.has(k)) { seen.add(k); if (inKz && !covered(k)) missing.push([where, k.slice(0, 90)]); } } return; }
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${where}[${i}]`, inKz, depth + 1));
  if (typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, `${where}.${k}`, inKz || ((k === 'kz' || k === 'kk') && language(v, x)), depth + 1);
}
for (const m of ['docs', 'grants', 'news', 'programs', 'questions', 'questionText', 'reference', 'stories', 'unis', 'costRules']) {
  const mod = await import(`../src/data/${m}.js`);
  for (const [k, v] of Object.entries(mod)) walk(v, `${m}.${k}`, false);
}
walk({kz:STRINGS.kz}, 'STRINGS', false); walk(CRISIS_TEXT, 'CRISIS', false); walk(BOT, 'BOT', false); walk(T, 'T', false); walk(COUNTRY_PAGES, 'COUNTRY', false);
const real = missing;
real.slice(0, 20).forEach(x => console.log('  missing', x.join(' | ')));
ok(seen.size > 1000 && real.length === 0, `every shown text is in the table (${seen.size} checked)`);
ok(Object.keys(STRINGS.ru).every(k => STRINGS.kz[k] !== undefined), 'every interface key has a Kazakh text');
ok(rows.every(x => x.ru && x.where.length && x.sec && [1, 2, 3].includes(x.prio)), 'every row has a source and a place');
ok(new Set(rows.map(x => x.ru + '\0' + x.kz)).size === rows.length, 'no repeated rows');
ok(rows.some(x => x.kz === CRISIS_TEXT.kz && x.prio === 1) && rows.filter(x => x.sec === 'Психологическая поддержка').length > 60, 'support texts come first');
ok(r.left.filter(x => KZ.test(x.text) && !/facts\.js|retrieve\.js|ShareCard/.test(x.file) && !/\{\(\{ru:|L\(g\(/.test(x.text)).length === 0, 'no Kazakh text outside the table');
ok(r.crisis.kz.length >= 6 && r.names > 100, 'crisis phrases and university names');

/* 4. the file opens as a zip and holds what it should */
const f = r.file, files = {};
for (let p = 0; f.readUInt32LE(p) === 0x04034b50;) { const z = f.readUInt32LE(p + 18), n = f.readUInt16LE(p + 26), name = f.toString('utf8', p + 30, p + 30 + n), raw = inflateRawSync(f.subarray(p + 30 + n, p + 30 + n + z)); ok((crc32(raw) >>> 0) === f.readUInt32LE(p + 14), 'checksum ' + name); files[name] = raw.toString('utf8'); p += 30 + n + z; }
const sheet = files['xl/worksheets/sheet2.xml'];
ok(Object.keys(files).length === 9 && (sheet.match(/<row /g) || []).length === rows.length + 1, 'a sheet row for every text');
ok(!/[\u0000-\u0008]|&(?!amp;|lt;|gt;|quot;)/.test(sheet) && sheet.includes('state="frozen"') && sheet.includes('<autoFilter ref="A1:J'), 'clean XML, frozen header, filter');
ok(rows.every(x => Math.max(x.ru.length, x.kz.length) < 32000), 'cells fit the limit of Excel');
ok(table().list.length === rows.length, 'the same result every time');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
