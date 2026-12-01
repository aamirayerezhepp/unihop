// All Kazakh texts in one table for a native speaker: node scripts/export-kz.mjs → exports/unihop-kz.xlsx
// Only reads the code. The hints in the table are found automatically and change nothing.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { allTexts, sourceFiles, KZ } from './lib/kzTexts.mjs';
import { makeXlsx } from './lib/xlsx.mjs';
import { STRINGS } from '../src/i18n/strings.js';
import { WORLD } from '../src/data/world.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = f => readFileSync(join(ROOT, f), 'utf8');

/* 1 — safety and health, letters, consent; 2 — the interface and long texts; 3 — names and short facts */
const KEY_SECTIONS = {
  care:[1, 'Психологическая поддержка'], tech:[1, 'Психологическая поддержка'], breath:[1, 'Психологическая поддержка'], tip:[1, 'Психологическая поддержка'],
  mail:[1, 'Письма: настройки и согласие'], em:[1, 'Письма: текст'], un:[1, 'Письма: отписка'], tg:[1, 'Telegram: настройки и согласие'], fam:[1, 'Ссылка для родителей'], fv:[1, 'Страница родителей'],
  data:[1, 'Мои данные, приватность'], an:[1, 'Мои данные, приватность'], docs:[2, 'Документы'],
  chat:[2, 'Қоян: чат'], koyan:[2, 'Қоян: чат'], aiHelper:[2, 'Қоян: чат'], askKoyan:[2, 'Қоян: чат'], letter:[2, 'Мотивационное письмо'],
  land:[2, 'Главная страница'], test:[2, 'Тест'], pf:[2, 'Тест'], takeTest:[2, 'Тест'], retakeTest:[2, 'Тест'], result:[2, 'Результат'], res:[2, 'Результат'], pre:[2, 'Результат'], grp:[2, 'Результат'], lim:[2, 'Результат'], sug:[2, 'Результат'],
  gap:[2, 'Результат'], gaps:[2, 'Результат'], fb:[2, 'Результат'], sc:[2, 'Карточка для сторис'], card:[2, 'Карточка программы'], adm:[2, 'Карточка программы'], fund:[2, 'Карточка программы'], sec:[2, 'Карточка программы'], m:[2, 'Карточка программы'],
  cost:[2, 'Стоимость'], cmp:[2, 'Сравнение'], unt:[2, 'ЕНТ'], plan:[2, 'План'], task:[2, 'План'], needPlan:[2, 'План'], dash:[2, 'Кабинет'], tile:[2, 'Кабинет'], col:[2, 'Кабинет'], list:[2, 'Мой список'], apps:[2, 'Мой список'], cat:[2, 'Мой список'],
  grants:[2, 'Стипендии'], news:[2, 'Новости'], unis:[2, 'Все вузы мира'], alerts:[2, 'Уведомления'], stage:[2, 'Уведомления'], bell:[2, 'Уведомления'], st:[2, 'Истории'], acc:[2, 'Вход и аккаунт'], nav:[2, 'Меню'], status:[2, 'Меню']
};
const FILE_SECTIONS = [
  [/crisis\.js$/, 1, 'Психологическая поддержка: кризис'], [/telegramTexts|sendTelegram/, 1, 'Telegram: сообщения бота'],
  [/questionText|questions\.js$/, 2, 'Тест: вопросы и ответы'], [/stories/, 2, 'Истории'], [/docs\.js$/, 2, 'Документы'], [/plan\.js$|logic\.js$/, 2, 'План'], [/match\.js$/, 2, 'Результат: объяснения'], [/unt\.js$/, 2, 'ЕНТ'],
  [/familyView/, 1, 'Страница родителей'], [/news\.js$/, 2, 'Новости: мероприятия'], [/grants\.js$/, 2, 'Стипендии: описания'], [/programs/, 2, 'Проверенные программы'], [/seoText/, 2, 'Страницы стран'],
  [/costRules|costs\.js$/, 3, 'Стоимость: пояснения'], [/unis/, 3, 'Вузы: пометки'], [/dates\.js$/, 3, 'Даты и числа']
];
const REF = {HELP:[1, 'Психологическая поддержка: телефоны'], PRESETS:[2, 'Қоян: готовые ответы'], FIELDS:[2, 'Тест: вопросы и ответы'], UNI_COUNTRY:[3, 'Страны'], COUNTRIES:[3, 'Страны'], REGIONS:[3, 'Страны']};
const keyOf = r => r.key.replace(/^(STRINGS|V\d)\./, '');
function section(r){
  if (/i18n/.test(r.file)) return KEY_SECTIONS[keyOf(r).split('.')[0]] || [2, 'Общие кнопки и надписи'];
  if (/reference/.test(r.file)) return REF[r.key.split('.')[0]] || [3, 'Статусы и сроки'];
  const f = FILE_SECTIONS.find(([re]) => re.test(r.file));
  return f ? [f[1], f[2]] : [3, 'Прочее'];
}

/* Not for the review: instructions for the AI model (written in Russian) and technical values. */
const skip = r => /LANG_RULE/.test(r.key) || (/send-test-email/.test(r.file) && /NAMES/.test(r.key)) || /LOCALE/.test(r.key);

/* Interface keys that a later dictionary replaces, and keys the code never mentions. */
function keyState(rows){
  const code = sourceFiles().filter(f => !/i18n/.test(f)).map(f => read(f)).join('\n');
  const last = new Map();
  rows.filter(r => /i18n/.test(r.file)).forEach(r => last.set(keyOf(r), r));
  const prefixes = [...code.matchAll(/['"`]([a-zA-Z]+\.(?:[a-zA-Z]+\.)*)(?:['"]\s*\+|\$\{)/g)].map(m => m[1]);
  return r => {
    if (!/i18n/.test(r.file)) return 'ok';
    const k = keyOf(r);
    if (last.get(k) !== r) return 'replaced';
    const base = k.split('[')[0];
    return code.includes(`'${base}'`) || code.includes(`"${base}"`) || code.includes('`' + base + '`') || prefixes.some(p => base.startsWith(p)) ? 'ok' : 'unused';
  };
}

const bare = s => s.replace(/\{[^{}]*\}/g, ' ').replace(/[{}]/g, ' ');
const nums = s => (bare(s).match(/\d+/g) || []).map(Number).sort((a, b) => a - b).join();
const flat = s => s.replace(/(\d)[\s   .,](?=\d{3}\b)/g, '$1');
export function hints(r, terms){
  const h = [], kz = bare(r.kz);
  if (!r.kz.trim()) h.push('нет казахского текста');
  if (r.kz === r.ru && /[а-яё]/i.test(r.ru)) h.push('совпадает с русским');
  if (nums(flat(r.ru)) !== nums(flat(r.kz))) h.push('числа отличаются от русского');
  if (/(?<![\p{L}])\p{L}*(?:[A-Za-z][а-яёА-ЯЁәғқңөұүһіӘҒҚҢӨҰҮҺІ]|[а-яёА-ЯЁәғқңөұүһіӘҒҚҢӨҰҮҺІ][A-Za-z])\p{L}*/u.test(kz)) h.push('в слове смешаны латиница и кириллица');
  if (/}-?[а-яёәғқңөұүһі]/i.test(r.kz)) h.push('окончание после подстановки: подходит ли к любому слову или числу?');
  if (/(ңыз|ңіз|ңыздар|ңіздер)(?![а-яёәғқңөұүһі])|(?<![а-яёәғқңөұүһі])сіз(?![а-яёәғқңөұүһі])/i.test(kz)) h.push('обращение на «вы»: уместно ли здесь?');
  if (r.kz && r.kz.length > r.ru.length * 1.6 && r.kz.length > 40) h.push('намного длиннее русского');
  const same = terms.get(r.ru);
  if (same && same.size > 1) h.push('это же по-русски переведено по-разному: ' + [...same].filter(x => x !== r.kz).slice(0, 3).join(' / '));
  return h;
}

export function table(){
  const { rows, left } = allTexts();
  const state = keyState(rows);
  const list = [], merged = new Map(), dropped = {replaced:0, unused:0, skipped:0};
  for (const r of rows) {
    if (skip(r)) { dropped.skipped++; continue; }
    const s = state(r);
    if (s === 'replaced') { dropped.replaced++; continue; }
    const [prio, sec] = s === 'unused' ? [3, 'Похоже, не показывается на сайте'] : section(r);
    if (s === 'unused') dropped.unused++;
    const id = `${r.ru}\u0000${r.kz}`, old = merged.get(id), where = `${r.file}:${r.line} ${/i18n/.test(r.file) ? keyOf(r) : r.key}`;
    let en = r.en;
    if (!en && /i18n/.test(r.file)) { const v = STRINGS.en[keyOf(r)]; if (typeof v === 'string') en = v; }
    if (old) { old.where.push(where); old.prio = Math.min(old.prio, prio); continue; }
    const row = {...r, en, prio, sec, where:[where]};
    merged.set(id, row); list.push(row);
  }
  const terms = new Map();
  for (const r of list) { if (!terms.has(r.ru)) terms.set(r.ru, new Set()); terms.get(r.ru).add(r.kz); }
  for (const r of list) r.hints = hints(r, terms);
  const order = new Map(); list.forEach(r => { if (!order.has(r.sec)) order.set(r.sec, order.size); });
  list.sort((a, b) => a.prio - b.prio || order.get(a.sec) - order.get(b.sec));
  return {list, left, dropped, found:rows.length};
}

/* The phrases that make the site show help numbers (server/src/crisis.js), as readable words. */
export function crisisPhrases(){
  const code = read('server/src/crisis.js'), part = (a, b) => code.slice(code.indexOf(a), code.indexOf(b));
  const list = s => [...s.matchAll(/\/((?:[^/\\\n]|\\.)+)\/i/g)].map(m => m[1].replace(/\\s\*/g, ' ').replace(/\\w\*/g, '…').replace(/\)\?/g, ')').replace(/\|/g, ' / ').replace(/[()]/g, '').replace(/\s+/g, ' ').trim());
  return {ru:list(part('// Russian', '// Kazakh')), kz:list(part('// Kazakh', '// English'))};
}

export function build(){
  const t = table(), c = crisisPhrases(), E = v => ({v, s:'edit'}), H = v => ({v, s:'head'}), C = v => ({v, s:'code'});
  const names = WORLD.filter(r => r[5]).map(r => [r[0], r[1].toUpperCase(), r[4] || '', r[5], E(''), E('')]);
  const n = p => t.list.filter(r => r.prio === p).length;
  const guide = [
    [{v:'UniHop: проверка казахских текстов', s:'title'}], [],
    [{v:'Что делать', s:'bold'}, 'Прочитай столбец «Казахский сейчас». Если всё хорошо, ничего не пиши. Если нет, напиши правильный вариант в жёлтый столбец «Исправление».'],
    [{v:'Жёлтые столбцы', s:'bold'}, 'Писать можно только в них: «Исправление» и «Комментарий». Остальные столбцы не меняй, по ним исправления попадут на сайт.'],
    [{v:'Что в фигурных скобках', s:'bold'}, '{n}, {name} и другие скобки — сюда сайт сам подставит число, имя или название. Перенеси скобки в исправление без изменений, место в предложении можно поменять. Знак ‖ разделяет варианты, которые показываются в разных случаях.'],
    [{v:'Обращение', s:'bold'}, 'К ученику сайт обращается на «сен». К родителям — на «сіз».'],
    [{v:'Приоритет', s:'bold'}, `1 — психологическая поддержка, согласия, письма и сообщения (${n(1)} строк). 2 — интерфейс и объяснения (${n(2)}). 3 — названия стран, короткие пометки (${n(3)}). Если времени мало, начни с 1.`],
    [{v:'Подсказка', s:'bold'}, 'Найдена автоматически, это не ошибка, а место, куда стоит посмотреть. Пустая подсказка не значит, что текст верный.'],
    [{v:'Другие листы', s:'bold'}, '«Фразы-сигналы» — слова, по которым сайт сразу показывает телефоны помощи. «Названия вузов» — казахские названия из Wikidata.'],
    [],
    [{v:'Пример', s:'bold'}, 'Так выглядит заполненная строка (вымышленная, на сайте такой нет):'],
    ['', 'Русский: Сегодня {n} задания'], ['', 'Казахский сейчас: Бүгін {n} тапсырмалар'], ['', E('Исправление: Бүгін {n} тапсырма')], ['', E('Комментарий: после числа существительное в единственном числе')]
  ];
  const main = [[H('№'), H('Приоритет'), H('Раздел'), H('Русский'), H('Казахский сейчас'), H('Исправление'), H('Комментарий'), H('Подсказка'), H('Английский'), H('Где в коде')],
    ...t.list.map((r, i) => [i + 1, r.prio, r.sec, r.ru, r.kz, E(''), E(''), r.hints.join('; '), r.en || '', C(r.where.slice(0, 4).join('\n') + (r.where.length > 4 ? `\nи ещё ${r.where.length - 4}` : ''))])];
  const cr = [[H('По-русски сайт узнаёт'), H('По-казахски сайт узнаёт сейчас'), H('Исправление'), H('Каких фраз не хватает (как пишут подростки)')],
    ...Array.from({length:Math.max(c.ru.length, c.kz.length)}, (_, i) => [c.ru[i] || '', c.kz[i] || '', E(''), E('')])];
  const uni = [[H('В списке'), H('Страна'), H('По-русски (Wikidata)'), H('По-казахски (Wikidata)'), H('Исправление'), H('Комментарий')], ...names];
  return {...t, crisis:c, names:names.length, file:makeXlsx([
    {name:'Как проверять', cols:[24, 110], rows:guide}, {name:'Тексты', cols:[6, 11, 24, 48, 48, 48, 28, 34, 36, 40], rows:main, header:1},
    {name:'Фразы-сигналы', cols:[46, 46, 40, 50], rows:cr, header:1}, {name:'Названия вузов', cols:[44, 9, 44, 44, 44, 28], rows:uni, header:1}])};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const r = build();
  mkdirSync(join(ROOT, 'exports'), {recursive:true});
  writeFileSync(join(ROOT, 'exports', 'unihop-kz.xlsx'), r.file);
  console.log(`exports/unihop-kz.xlsx: ${r.list.length} rows (from ${r.found} places; replaced ${r.dropped.replaced}, technical ${r.dropped.skipped}, probably unused ${r.dropped.unused}), ${r.crisis.kz.length} Kazakh crisis phrases (${r.crisis.ru.length} Russian), ${r.names} university names`);
  for (const p of [1, 2, 3]) console.log(`  priority ${p}: ${r.list.filter(x => x.prio === p).length}`);
  const h = {}; r.list.flatMap(x => x.hints).forEach(x => { const k = x.split(':')[0]; h[k] = (h[k] || 0) + 1; });
  console.log('  hints:', h, 'rows with a hint:', r.list.filter(x => x.hints.length).length);
  const other = r.left.filter(x => KZ.test(x.text) && !/facts\.js|retrieve\.js|ShareCard/.test(x.file) && !/\{\(\{ru:|L\(g\(/.test(x.text));
  if (other.length) console.log('  NOT IN THE TABLE:', other);
}
