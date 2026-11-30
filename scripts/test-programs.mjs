// Checks of the verified programmes and the estimate next to them: node scripts/test-programs.mjs
import { readFileSync } from 'node:fs';
import { PROGRAMS } from '../src/data/programs.js';
import { UNIS } from '../src/data/unis.js';
import { FIELDS } from '../src/data/reference.js';
import { evaluate, matchAll, unverified } from '../src/lib/match.js';
import { buildPlan } from '../src/lib/logic.js';

let passed = 0, failed = 0;
const ok = (c, name) => { if (c) passed++; else { failed++; console.log('FAIL', name); } };
const base = {grade:11, intake:2027, country:'kz', langs:['en'], english:'6.0', sat:'none', grades:'mid', extra:['none'], prep:[], funding:'self', budget:{amount:10000, currency:'USD'}, regions:['unsure']};

ok(new Set(PROGRAMS.map(p => p.id)).size === PROGRAMS.length, 'ids are unique');
for (const pr of PROGRAMS) {
  ok(pr.checked && pr.links && pr.links.program, pr.id + ': checked date and link');
  ok(!pr.costs.tuition || pr.costs.tuition.src, pr.id + ': tuition has a source');
  ok(!pr.req.english || pr.req.english.src, pr.id + ': English has a source');
  ok((pr.deadlines || []).every(d => d.src && (d.confirmed || d.note)), pr.id + ': deadlines have a source, unconfirmed ones a note');
  ok((pr.funding || []).every(f => f.src), pr.id + ': funding has a source');
  ok(!!evaluate(pr, {...base, field:'it'}).adm.status, pr.id + ': can be evaluated');
}
ok(!/drafts\//.test(readFileSync(new URL('../src/data/programs.js', import.meta.url), 'utf8')), 'unread drafts are not imported');

/* a university never disappears: it is in the estimate or it has a card in the student's field */
for (const [f] of FIELDS) {
  const p = {...base, field:f}, left = new Set(unverified(p).map(u => u.n)), m = matchAll(p);
  const cards = [...m.fit, ...m.money, ...m.alt].map(r => r.pr.uni.toLowerCase());
  const lost = UNIS.filter(u => (u.f.includes('all') || u.f.includes(f)) && !left.has(u.n) && !cards.some(c => c.includes(u.n.toLowerCase()) || u.n.toLowerCase().includes(c.split(' (')[0])));
  ok(!lost.length, `field ${f}: nothing disappears (${lost.map(u => u.n).join(', ')})`);
}

/* a saved programme that left the verified list keeps its date in the plan */
const soon = (() => { const d = new Date(); d.setDate(d.getDate() + 60); return d.toISOString().slice(0, 10); })();
const plan = buildPlan({v:4, lang:'ru', name:'', profile:{...base, field:'it'}, done:{}, checkins:[], docs:{}, apps:[{id:'a1', programId:'removed-programme', name:'Removed programme', kind:'uni', status:'prep', checks:{}, deadline:soon}]});
ok(plan.some(x => x.date === soon), 'the saved date of a removed programme stays in the plan');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
