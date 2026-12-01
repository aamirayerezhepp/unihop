import { lazy, Suspense, useEffect, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { go } from '../hooks/useHashRoute.js';
import { Public, NeedProfile } from '../components/Shell.jsx';
import Koyan from '../components/Koyan.jsx';
import ProgramCard, { saveProgram } from '../components/ProgramCard.jsx';
import UniLogo from '../components/UniLogo.jsx';
import { AccountOffer } from '../components/Account.jsx';
import { REGIONS, FIELDS, UNI_COUNTRY } from '../data/reference.js';
import { LANGS } from '../data/programs.js';
import { NOTES } from '../data/unis.js';
import { findInCatalog } from '../data/catalog.js';
import { profileFacts, optLabel } from '../data/questions.js';
import { matchAll, suggestions, chances, programTitle, BASKET_SIZE } from '../lib/match.js';
import CostLine from '../components/CostLine.jsx';
import { costOf, affordable, RATE_DATE, RATE_SOURCE } from '../lib/costs.js';
import { fmtDate } from '../lib/dates.js';
import { UNT_SOURCE } from '../data/unt.js';
import { MIN_SOURCE } from '../lib/unt.js';
import { track, analyticsOn } from '../lib/analytics.js';

/* drawn only when the student asks for it */
const ShareCard = lazy(() => import('../components/ShareCard.jsx'));

const BASKETS = ['dream', 'real', 'safe'];

/* Matching result: (a) verified programmes with admission and funding verdicts; (b) a preliminary estimate over the
   university catalogue (unis.js + unisMore.js) in three baskets, with logos and a link to the world list; a short note on what limited the matches only when there are very few. */
export default function Result(){
  const { state, startTest, addApp, update, askKoyan, t, L, lang } = useApp();
  const [applied, setApplied] = useState(false);
  const [card, setCard] = useState(false);
  const p = state.profile;
  /* test_finish: sent once, when the student arrives here from the test */
  useEffect(() => {
    let fresh = false;
    try { fresh = sessionStorage.getItem('unihop-test-finished') === '1'; sessionStorage.removeItem('unihop-test-finished'); } catch (e) { /* private mode */ }
    if (fresh && p) { const m0 = matchAll(p), c0 = chances(p); track('test_finish', {verified:m0.fit.length + m0.money.length, preliminary:c0.total}); }
  }, []);
  if (!p) return <Public hero={<section className="wrap hero"><NeedProfile textKey="needUnis" /></section>} />;

  const m = matchAll(p), pre = chances(p);
  const total = m.fit.length + m.money.length + pre.total;
  const sugs = total < 5 ? suggestions(p).slice(0, 3) : [];
  const saved = r => state.apps.some(a => a.programId === r.pr.id);
  const onSave = r => saveProgram(addApp, r, lang);
  const onAsk = pr => askKoyan(t('card.askQ', programTitle(pr, lang)), pr.id);
  const regs = (p.regions || []).includes('unsure') || !(p.regions || []).length ? optLabel('regions', 'unsure', lang) : p.regions.map(r => L(REGIONS[r].label)).join(', ');
  const field = L((FIELDS.find(f => f[0] === p.field) || [, ''])[1]);
  const apply = s => { update(st => { Object.assign(st.profile, s.patch); }); setApplied(true); };
  const sugText = s => s.kind === 'lang' ? t('sug.lang', L(LANGS[s.arg]), s.n) : s.kind === 'region' ? t('sug.region', L(REGIONS[s.arg].label), s.n)
    : s.kind === 'field' ? t('sug.field', s.n) : s.kind === 'local' ? t('sug.local', s.n) : t('sug.funding', s.n);
  const reasons = [m.reasons.lang > 0 && t('lim.lang', m.reasons.lang), m.reasons.passed > 0 && t('lim.passed', m.reasons.passed)].filter(Boolean);

  /* Catalogue names match catalog.js, so the deadline and the website come with "+ add to list". */
  const isAdded = u => state.apps.some(a => a.name === u.n);
  const onAdd = (u, basket) => {
    const c = findInCatalog(u.n);
    addApp({name:u.n, kind:'uni', basket, deadline:c ? c.date : '', url:c ? c.url : '', approx:c ? c.approx : false});
  };

  const group = (key, list) => list.length > 0 && (
    <section className="stack" key={key}>
      <div><h2>{t('grp.' + key)}</h2><p className="muted measure">{t('grp.' + key + 'Desc')}</p></div>
      <div className="pgrid">{list.map(r => <ProgramCard key={r.pr.id} r={r} onSave={onSave} saved={saved(r)} onAsk={onAsk} />)}</div>
    </section>
  );

  const hero = (
    <section className="wrap hero hero-sm">
      <Koyan pose="graduate" size={140} />
      <div className="hero-text">
        <p className="eyebrow">{t('result.eyebrow')}</p>
        <h1 className="sm">{t('result.h1')}</h1>
        <div className="row">
          {profileFacts(p, lang).filter(([k]) => !['pf.country'].includes(k)).map(([k, v]) => v && <span key={k} className="tag" title={t(k)}>{v}</span>)}
          <button type="button" className="linkbtn ink" onClick={() => { startTest(); go('test'); }}>{t('result.edit')}</button>
        </div>
      </div>
    </section>
  );

  return (
    <Public hero={hero}>
      <div className="wrap section">
        <AccountOffer />
        <p className="muted measure">{t('result.note')}</p>
        {group('fit', m.fit)}
        {group('money', m.money)}
        {group('alt', m.alt)}
        {pre.total > 0 && (
          <section className="stack">
            <div><h2>{t('pre.h')}</h2><p className="muted measure">{t('pre.note')}</p></div>
            {(p.regions || []).includes('kz') && <p className="small muted measure">{t('unt.note')} <a href={UNT_SOURCE} target="_blank" rel="noopener">{t('unt.src')}</a> · <a href={MIN_SOURCE} target="_blank" rel="noopener">{t('unt.min')}</a></p>}
            <Baskets pre={pre} onAdd={onAdd} isAdded={isAdded} />
            <a className="bold" href="#unis">{t('pre.world')}</a>
          </section>
        )}
        {total < 5 && (
          <section className="soft limits">
            <h2>{t('lim.h')}</h2>
            <p>{m.pool ? t('lim.db', m.pool, field || '—', regs) : t('lim.none', field || '—', regs)}{reasons.length ? ` ${t('lim.reasons')} ${reasons.join('; ')}.` : ''}</p>
            {sugs.length > 0 && (
              <ul className="sugs">{sugs.map((s, i) => (
                <li key={i}><span className="grow">{sugText(s)}</span>{s.patch && <button type="button" className="btn ghost sm" onClick={() => apply(s)}>{t('lim.apply')}</button>}</li>
              ))}</ul>
            )}
            {applied && <p className="small bold" role="status">{t('lim.applied')}</p>}
          </section>
        )}
        {pre.total > 0 && (
          <section className="card">
            <h2>{t('sc.h')}</h2>
            <p className="muted">{t('sc.sub')}</p>
            {card ? <Suspense fallback={null}><ShareCard pre={pre} /></Suspense>
              : <div className="row"><button type="button" className="btn ghost" onClick={() => setCard(true)}>{t('sc.make')}</button></div>}
          </section>
        )}
        <div className="row"><a className="btn" href="#home">{t('result.cabinet')}</a><a className="btn ghost" href="#koyan">{t('askKoyan')}</a></div>
        <Feedback />
        {analyticsOn() && <p className="small muted">{t('an.note')}</p>}
      </div>
    </Public>
  );
}

/* Three compact columns: name, country, one funding line, "+ add to list"; six per basket, the rest behind "Show more". */
function Baskets({ pre, onAdd, isAdded }){
  const { state, t, L, lang } = useApp();
  const [open, setOpen] = useState({});
  const [onlyOk, setOnlyOk] = useState(false);
  const p = state.profile;
  const costs = {};
  for (const k of BASKETS) for (const u of pre[k]) { const c = costOf(u); costs[u.n] = {c, tag:affordable(c, p)}; }
  const fits = u => ['ok', 'edge', 'tuition'].includes(costs[u.n].tag);
  const all = BASKETS.flatMap(k => pre[k]);
  const canFilter = all.some(u => costs[u.n].tag !== null), nFits = all.filter(fits).length, nUnknown = all.filter(u => costs[u.n].tag === 'unknown').length;
  const sources = [...new Set(all.flatMap(u => [costs[u.n].c.tuition, costs[u.n].c.living]).filter(Boolean).map(x => x.src))];
  return (
    <>
    <div className="stack" style={{gap:8}}>
      {canFilter && (
        <div className="row">
          <button type="button" className="pill" aria-pressed={onlyOk} onClick={() => setOnlyOk(x => !x)}>{t('cost.filter')} · {nFits}</button>
          {onlyOk && <span className="small muted" role="status">{t('cost.filterNote', nUnknown)}</span>}
        </div>
      )}
      <p className="small muted measure">{t('cost.note', fmtDate(RATE_DATE, lang))} <a href={RATE_SOURCE} target="_blank" rel="noopener">{t('cost.rate')}</a></p>
      <details className="small"><summary className="bold">{t('cost.src')}</summary><ul className="srcs">{sources.map(s => <li key={s}><a href={s} target="_blank" rel="noopener">{new URL(s).hostname.replace(/^www\./, '')}</a></li>)}</ul></details>
    </div>
    <div className="grid3">
      {BASKETS.map(key => {
        const list = onlyOk ? pre[key].filter(fits) : pre[key], shown = open[key] ? list : list.slice(0, BASKET_SIZE);
        return (
          <div key={key} className={'res ' + key}>
            <span className="label">{t('res.' + key)}</span>
            <p className="muted">{t('pre.' + key + 'Desc')}</p>
            {list.length ? (
              <ul>
                {shown.map(u => (
                  <li key={u.n}>
                    <UniLogo name={u.n} url={(findInCatalog(u.n) || {}).url} size={32} />
                    <div className="grow">
                      <b>{u.n} · {L(UNI_COUNTRY[u.c])}</b>
                      <span className="muted">{L(NOTES[u.note])}{u.checkCost ? ` · ${t('pre.checkCost')}` : ''}{u.freeOnly ? ` · ${t('pre.freeOnly')}` : ''}</span>
                      {u.unt && <span className="muted unt">{L(u.unt)}</span>}
                      <CostLine c={costs[u.n].c} tag={costs[u.n].tag} />
                    </div>
                    {isAdded(u)
                      ? <span className="added">{t('res.added')}</span>
                      : <button type="button" className="addbtn" onClick={() => onAdd(u, key)}>{t('res.add')}</button>}
                  </li>
                ))}
              </ul>
            ) : <p className="small muted">{onlyOk ? t('cost.empty') : key === 'safe' ? t('pre.emptySafe') : t('pre.empty')}</p>}
            {list.length > BASKET_SIZE && (
              <button type="button" className="morebtn" aria-expanded={!!open[key]} onClick={() => setOpen({...open, [key]:!open[key]})}>
                {open[key] ? t('res.collapse') : t('pre.more', list.length - BASKET_SIZE)}
              </button>
            )}
          </div>
        );
      })}
    </div>
    </>
  );
}

/* "Was this useful?" 👍 / 👎 — asked once per browser tab session. */
function Feedback(){
  const { t } = useApp();
  const [done, setDone] = useState(() => { try { return !!sessionStorage.getItem('unihop-feedback'); } catch (e) { return false; } });
  const vote = value => { track('result_feedback', {value}); try { sessionStorage.setItem('unihop-feedback', value); } catch (e) { /* private mode */ } setDone(true); };
  return (
    <div className="row feedback" role="group" aria-label={t('fb.q')}>
      {done ? <span className="bold" role="status">{t('fb.thanks')}</span> : <>
        <span className="bold">{t('fb.q')}</span>
        <button type="button" className="pill" onClick={() => vote('up')} aria-label={t('fb.up')}>👍</button>
        <button type="button" className="pill" onClick={() => vote('down')} aria-label={t('fb.down')}>👎</button>
      </>}
    </div>
  );
}
