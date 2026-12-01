/* Finds every ru/kz pair in the source code (scripts/export-kz.mjs). Reads the code, changes nothing.
   Understands: g(ru, kz, en) helpers, {ru, kz, en} objects and dictionaries, and `lang === 'kz' ? … : …`.
   `left` = Kazakh strings that belong to no pair; they are listed too, so nothing is lost. */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const SKIP = /src[\\/]data[\\/](world|koyanImages|logos)\.js$|[\\/]drafts[\\/]/;
export const KZ = /[әғқңөұүһіӘҒҚҢӨҰҮҺІ]/;
const LETTERS = /\p{L}/u;

const walkDir = d => readdirSync(join(ROOT, d)).flatMap(n => { const p = join(d, n); return statSync(join(ROOT, p)).isDirectory() ? walkDir(p) : [p]; });
export const sourceFiles = () => [...walkDir('src'), ...readdirSync(join(ROOT, 'server')).map(n => join('server', n)), ...walkDir('server/src'),
  ...readdirSync(join(ROOT, 'scripts')).filter(n => /^send-/.test(n)).map(n => join('scripts', n)), ...walkDir('scripts/lib').filter(n => !/kzTexts|xlsx/.test(n))]
  .filter(f => /\.(js|jsx|mjs)$/.test(f) && !SKIP.test(f));

const isFn = n => n && (n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression');
const keyName = p => p.type !== 'ObjectProperty' || p.computed ? null : p.key.type === 'Identifier' ? p.key.name : String(p.key.value);
const prop = (o, k) => { const p = o.properties.find(x => keyName(x) === k); return p ? p.value : null; };

export function textsOf(code, file){
  const ast = parse(code, {sourceType:'module', plugins:['jsx']});
  const consts = new Map(), helpers = new Set(), rows = [], left = [], used = new Set();

  const each = (n, fn, parents = []) => {
    if (!n || typeof n.type !== 'string') return;
    if (fn(n, parents) === false) return;
    for (const k of Object.keys(n)) {
      if (k === 'loc' || /Comments$/.test(k)) continue;
      const v = n[k];
      if (Array.isArray(v)) v.forEach(x => each(x, fn, [...parents, n])); else if (v && typeof v.type === 'string') each(v, fn, [...parents, n]);
    }
  };
  each(ast.program, n => {
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) {
      consts.set(n.id.name, n.init);
      const names = isFn(n.init) ? n.init.params.map(p => p.name) : [];
      if (names[0] === 'ru' && ['kz', 'kk'].includes(names[1])) helpers.add(n.id.name);
    }
  });

  /* the words of a node; computed parts stay as {code} */
  const words = n => {
    if (!n) return '';
    switch (n.type) {
      case 'StringLiteral': return n.value;
      case 'NumericLiteral': return String(n.value);
      case 'TemplateLiteral': return n.quasis.map((q, i) => q.value.cooked + (i < n.expressions.length ? hole(n.expressions[i]) : '')).join('');
      case 'ArrowFunctionExpression': case 'FunctionExpression': return n.body.type === 'BlockStatement' ? `{${src(n.body)}}` : words(n.body);
      case 'ConditionalExpression': return `${words(n.consequent)} ‖ ${words(n.alternate)}`;
      case 'BinaryExpression': return n.operator === '+' ? words(n.left) + words(n.right) : hole(n);
      case 'LogicalExpression': return words(n.right);
      case 'ParenthesizedExpression': return words(n.expression);
      case 'ArrayExpression': return n.elements.map(words).join(' ‖ ');
      case 'NullLiteral': return '';
      default: return hole(n);
    }
  };
  const src = n => code.slice(n.start, n.end).replace(/\s+/g, ' ');
  const hole = n => {
    if (n.type === 'ConditionalExpression') return `{${words(n.consequent)} ‖ ${words(n.alternate)}}`;
    return `{${src(n)}}`;
  };
  const deref = n => n && n.type === 'Identifier' && consts.has(n.name) && !helpers.has(n.name) ? consts.get(n.name) : n;

  function pair(ru, kz, en, path, line){
    [ru, kz, en] = [deref(ru), deref(kz), deref(en)];
    if (!ru && !kz) return;
    if (kz && kz.type === 'ObjectExpression' && ru && ru.type === 'ObjectExpression') {
      const keys = [...new Set([...ru.properties, ...kz.properties].map(keyName).filter(Boolean))];
      for (const k of keys) { const r = prop(ru, k), q = prop(kz, k); pair(r, q, en && en.type === 'ObjectExpression' ? prop(en, k) : null, path ? path + '.' + k : k, (q || r).loc.start.line); }
      return;
    }
    if (kz && kz.type === 'ArrayExpression' && ru && ru.type === 'ArrayExpression') {
      const n = Math.max(ru.elements.length, kz.elements.length);
      for (let i = 0; i < n; i++) pair(ru.elements[i], kz.elements[i], en && en.type === 'ArrayExpression' ? en.elements[i] : null, `${path}[${i + 1}]`, line);
      return;
    }
    const row = {ru:words(ru), kz:words(kz), en:words(en), file, line, key:path};
    const bare = s => s.replace(/\{[^{}]*\}/g, '');
    if (!LETTERS.test(bare(row.ru)) && !LETTERS.test(bare(row.kz))) return;
    rows.push(row);
  }
  /* a short name of the place: the nearest id / key / variable */
  const place = parents => {
    const out = [];
    for (const p of parents) {
      if (p.type === 'VariableDeclarator' && p.id.type === 'Identifier') out.push(p.id.name);
      else if (p.type === 'FunctionDeclaration' && p.id) out.push(p.id.name);
      else if (p.type === 'ObjectExpression') { const id = prop(p, 'id'); if (id && id.type === 'StringLiteral') out.push(id.value); }
      else if (p.type === 'ObjectProperty') { const k = keyName(p); if (k) out.push(k); }
    }
    return out.slice(-4).join('.');
  };

  each(ast.program, (n, parents) => {
    const line = n.loc && n.loc.start.line;
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && helpers.has(n.callee.name) && n.arguments.length >= 2 && !n.arguments.some(a => a.type === 'SpreadElement')) {
      pair(n.arguments[0], n.arguments[1], n.arguments[2], place(parents), line); used.add(n); return;
    }
    if (n.type === 'ObjectExpression') {
      const ru = prop(n, 'ru'), kz = prop(n, 'kz') || prop(n, 'kk');
      if (ru && kz) { if (!(ru.type === 'Identifier' && ru.name === 'ru')) pair(ru, kz, prop(n, 'en'), place(parents), line); used.add(n); return; }
    }
    if (n.type === 'ConditionalExpression') {
      const t = src(n.test);
      if (/===\s*'kz'/.test(t) && n.test.type === 'BinaryExpression') {
        const en = n.alternate.type === 'ConditionalExpression' && /'en'/.test(src(n.alternate.test)) ? n.alternate.consequent : null;
        const ru = en ? n.alternate.alternate : n.alternate;
        const isText = x => x && ['TemplateLiteral', 'StringLiteral'].includes(x.type);
        if (isText(n.consequent) && isText(ru) && !/^(kk|kz|kk-KZ|\/kk\/study|KZT)$/.test(words(n.consequent))) { pair(ru, n.consequent, en, place(parents), line); used.add(n); }
      }
    }
  });
  /* what no pair covers */
  each(ast.program, n => {
    if (used.has(n)) return false;
    const s = n.type === 'StringLiteral' || n.type === 'JSXText' ? n.value : n.type === 'TemplateLiteral' ? words(n) : null;
    if (s !== null && KZ.test(s.replace(/Қоян[а-яё]*/g, '').replace(/i/g, ''))) left.push({text:s, file, line:n.loc.start.line});
  });
  return {rows, left};
}

export function allTexts(){
  const rows = [], left = [];
  for (const f of sourceFiles()) {
    const file = relative('.', f).replace(/\\/g, '/');
    const r = textsOf(readFileSync(join(ROOT, f), 'utf8'), file);
    rows.push(...r.rows); left.push(...r.left);
  }
  return {rows, left};
}
