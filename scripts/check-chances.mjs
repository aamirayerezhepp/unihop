// Run: node scripts/check-chances.mjs — preliminary matching (catalogue) next to the verified programmes for four profiles.
import { matchAll, chances, studentScore } from '../src/lib/match.js';
const base = {grade:11, intake:2027, country:'kz', langs:['en'], sat:'nousa', grades:'mid', extra:['project'], prep:['unsure'], budget:{amount:0, currency:'USD'}};
const profiles = {
  'IT + США, IELTS 6.5, SAT 1300, полное финансирование': {...base, field:'it', regions:['us'], english:'6.5', sat:'s1214', funding:'full'},
  'бизнес + Европа, IELTS 6.0, платим сами':             {...base, field:'biz', regions:['eu'], english:'6.0', funding:'self', budget:{amount:15000, currency:'EUR'}},
  'психология + не знаю где':                              {...base, field:'psy', regions:['unsure'], english:'6.5', funding:'partial', budget:{amount:5000, currency:'USD'}},
  'IELTS не сдавал, оценки средние, Азия':                {...base, field:'unsure', regions:['asia'], english:'none', grades:'mid', funding:'partial', budget:{amount:5000, currency:'USD'}}
};
let bad = 0;
for (const [name, p] of Object.entries(profiles)) {
  const m = matchAll(p), c = chances(p);
  const verified = [...m.fit, ...m.money].map(r => r.pr.uni);
  const pre = [...c.dream, ...c.real, ...c.safe];
  const dup = pre.filter(u => verified.some(v => v.toLowerCase().includes(u.n.toLowerCase()) || u.n.toLowerCase().includes(v.toLowerCase().split(' (')[0])));
  const names = pre.map(u => u.n), repeats = names.filter((n, i) => names.indexOf(n) !== i);
  const total = verified.length + pre.length;
  if (total < 8 || dup.length || repeats.length) bad++;
  const empty = ['dream', 'real', 'safe'].filter(k => !c[k].length);
  console.log(`\n== ${name}: балл ${studentScore(p).toFixed(2)} · проверенные ${verified.length} · предварительные ${pre.length} (мечта ${c.dream.length}, реально ${c.real.length}, надёжно ${c.safe.length}) · повторы ${dup.length + repeats.length}${empty.length ? ' · пустые корзины: ' + empty.join(', ') : ''}`);
  for (const k of ['dream', 'real', 'safe']) console.log(`  ${k}: ${c[k].slice(0, 6).map(u => `${u.n} [sel ${u.sel}${u.checkCost ? ', цена?' : ''}${u.freeOnly ? ', только обучение' : ''}]`).join('; ')}`);
}
console.log(bad ? `\n${bad} профил(ей) не прошли проверку` : '\nвсе 4 профиля: не меньше 8 вариантов, без повторов');
process.exit(bad ? 1 : 0);
