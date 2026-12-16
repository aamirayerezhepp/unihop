// Checks of the "About" page and the page head: node scripts/test-about.mjs
import { readFileSync } from 'node:fs';
import { V9 } from '../src/i18n/v9.js';
import { STRINGS } from '../src/i18n/strings.js';
import { WORLD } from '../src/data/world.js';
import { CREATOR } from '../src/data/about.js';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const read = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

for (const l of ['kz', 'en']) ok(Object.keys(V9[l]).sort().join() === Object.keys(V9.ru).sort().join(), 'texts ' + l);
for (const l of ['ru', 'kz', 'en']) ok(STRINGS[l]['nav.about'] && typeof STRINGS[l]['ab.d1'] === 'function' && STRINGS[l]['ab.d1'](14).includes('14'), 'merged ' + l);
ok(read('src/views/About.jsx').includes(`WORLD_COUNT = ${WORLD.length};`), `the page says how many universities the world list has (${WORLD.length})`);
ok(!/@|https?:/.test(JSON.stringify(V9)), 'no addresses in the texts: the contact lives in src/data/about.js');
ok(['ru', 'kz', 'en'].every(l => CREATOR.name[l] && CREATOR.school[l] && CREATOR.before.every(x => x[l])), 'the author in three languages');
ok(CREATOR.contact === '' || /^(https:\/\/|mailto:)/.test(CREATOR.contact), 'the contact is a link or an email address');

const html = read('index.html');
ok(/<html lang="en">/.test(html) && /<title>UniHop — find the universities that fit you<\/title>/.test(html), 'English lang and title by default');
ok(/property="og:locale" content="en_US"/.test(html) && /og:locale:alternate" content="ru_RU"/.test(html) && /og:locale:alternate" content="kk_KZ"/.test(html), 'og:locale and alternates');
ok(/rel="canonical" href="https:\/\/unihop-88ba6\.web\.app\/"/.test(html) && /hreflang="x-default" href="https:\/\/unihop-88ba6\.web\.app\/"/.test(html), 'canonical and x-default');
const head = html.slice(0, html.indexOf('</head>'));
ok(!/[а-яёәғқңөұүһі]/i.test(head.replace(/<!--[\s\S]*?-->/g, '')), 'no Russian or Kazakh left in the head');
ok(/'about'|about:About/.test(read('src/App.jsx')) && read('src/components/Shell.jsx').includes('href="#about"') && read('src/views/Home.jsx').includes('href="#about"'), 'route, header and footer link');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
