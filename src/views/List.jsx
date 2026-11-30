import { lazy, Suspense, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { Cabinet, PageHead } from '../components/Shell.jsx';
import { BASKETS, CHECKS, STATUSES } from '../data/reference.js';
import { daysLeft, daysWord, fmtDate } from '../lib/dates.js';
import CatalogCombo from '../components/CatalogCombo.jsx';
import { ProgramDetails } from '../components/ProgramCard.jsx';
import { programById } from '../data/programs.js';
import UniLogo from '../components/UniLogo.jsx';

const Compare = lazy(() => import('../components/Compare.jsx'));   // costs and programmes load only when comparing
const MAX_CMP = 3;

const EMPTY_FORM = {name:'', kind:'uni', basket:'', deadline:'', url:'', approx:false, from:''};

export default function List(){
  const { state, update, addApp, t, L, lang } = useApp();
  const [confirmDel, setConfirmDel] = useState(null);
  const [cmp, setCmp] = useState([]);
  const [cmpOpen, setCmpOpen] = useState(false);
  const cmpApps = cmp.map(id => state.apps.find(a => a.id === id)).filter(Boolean);
  const toggleCmp = id => setCmp(x => x.includes(id) ? x.filter(y => y !== id) : x.length < MAX_CMP ? [...x, id] : x);
  const [form, setForm] = useState(EMPTY_FORM);
  const [err, setErr] = useState('');

  const apps = [...state.apps].sort((a, b) => (a.deadline || '9999') < (b.deadline || '9999') ? -1 : 1);
  const count = st => state.apps.filter(a => st.includes(a.status)).length;
  const edit = (id, fn) => update(s => { const a = s.apps.find(x => x.id === id); if (a) fn(a); });
  const submit = e => {
    e.preventDefault();
    const name = form.name.trim();
    if (!name) { setErr(t('apps.err')); return; }
    addApp({name, kind:form.kind, basket:form.basket, deadline:form.deadline, url:form.url, approx:form.approx, from:form.from});
    setForm(EMPTY_FORM); setErr('');
  };

  return (
    <Cabinet>
      <PageHead pose="travel" title={t('list.h1')} sub={t('list.sub')} extra={<a className="btn ghost sm" href="#result">{t('list.fromChances')}</a>} />

      <div className="stats">
        <div className="stat"><b>{count(['prep'])}</b><span>{t('apps.prep')}</span></div>
        <div className="stat"><b>{count(['sent'])}</b><span>{t('apps.sent')}</span></div>
        <div className="stat"><b>{count(['admit', 'wait', 'reject'])}</b><span>{t('apps.answered')}</span></div>
      </div>

      {apps.filter(a => a.kind !== 'grant').length > 1 && !cmpOpen && (
        <div className="row">
          <button type="button" className="btn ghost sm" disabled={cmpApps.length < 2} onClick={() => setCmpOpen(true)}>{t('cmp.open', cmpApps.length)}</button>
          {cmpApps.length < 2 && <span className="small muted">{t('cmp.hint')}</span>}
        </div>
      )}
      {cmpOpen && cmpApps.length > 1 && <Suspense fallback={null}><Compare apps={cmpApps} onClose={() => setCmpOpen(false)} /></Suspense>}
      {apps.length ? apps.map(a => {
        const d = a.deadline ? daysLeft(a.deadline) : null;
        const ready = CHECKS.filter(([k]) => a.checks && a.checks[k]).length;
        return (
          <article key={a.id} className="card">
            <div className="row between top">
              <div className="grow">
                <div className="row" style={{gap:8}}>
                  <span className="small muted bold">{a.kind === 'grant' ? t('apps.grant') : t('apps.uni')}</span>
                  {a.basket && <span className={'bchip ' + a.basket}>{L(BASKETS[a.basket])}</span>}
                </div>
                <h3 className="with-logo">{a.kind !== 'grant' && <UniLogo name={a.name} url={a.url} size={32} />}{a.name}</h3>
                <p className="small muted">{a.deadline
                  ? t('apps.deadline', (a.approx ? '≈ ' : '') + fmtDate(a.deadline, lang)) + (a.status === 'prep' ? (d < 0 ? t('apps.past') : t('apps.left', daysWord(d, lang))) : '')
                  : t('apps.noDeadline')}</p>
                {(a.noteKey || a.note || a.approx) && <p className="small muted">{a.noteKey ? t(a.noteKey) : a.note || t('cat.approxNote')}</p>}
                {a.url && <a className="small bold" href={a.url} target="_blank" rel="noopener">{t('apps.site')}</a>}
                {a.kind !== 'grant' && state.apps.filter(x => x.kind !== 'grant').length > 1 && (
                  <label className="small cmp-pick"><input type="checkbox" checked={cmp.includes(a.id)} disabled={!cmp.includes(a.id) && cmpApps.length >= MAX_CMP} onChange={() => toggleCmp(a.id)} /> {t('cmp.pick')}</label>
                )}
                {a.programId && programById(a.programId) && <details className="progdet"><summary className="small bold">{t('apps.progDetails')}</summary><ProgramDetails pr={programById(a.programId)} /></details>}
              </div>
              <label className="small bold field-inline">{t('apps.status')}
                <select className="select" value={a.status} onChange={e => edit(a.id, x => { x.status = e.target.value; })}>
                  {STATUSES.map(([v, l]) => <option key={v} value={v}>{L(l)}</option>)}
                </select>
              </label>
            </div>
            <div className="stack" style={{gap:8}}>
              <p className="small muted">{t('apps.ready', ready, CHECKS.length)}</p>
              <div className="row" style={{gap:8}}>
                {CHECKS.map(([k, l]) => (
                  <button key={k} type="button" className="pill" aria-pressed={!!(a.checks && a.checks[k])}
                    onClick={() => edit(a.id, x => { x.checks = x.checks || {}; x.checks[k] = !x.checks[k]; })}>{L(l)}</button>
                ))}
              </div>
            </div>
            <div className="row end">
              {confirmDel === a.id ? (
                <>
                  <span className="small bold">{t('apps.delSure')}</span>
                  <button type="button" className="btn danger sm" onClick={() => { update(s => { s.apps = s.apps.filter(x => x.id !== a.id); }); setConfirmDel(null); }}>{t('delete')}</button>
                  <button type="button" className="linkbtn" onClick={() => setConfirmDel(null)}>{t('cancel')}</button>
                </>
              ) : <button type="button" className="linkbtn" onClick={() => setConfirmDel(a.id)}>{t('delete')}</button>}
            </div>
          </article>
        );
      }) : <p className="empty">{t('apps.empty')}</p>}

      <form className="card" onSubmit={submit} noValidate>
        <h2>{t('apps.addH')}</h2>
        <div className="field">
          <label htmlFor="app-name">{t('apps.name')}</label>
          <CatalogCombo id="app-name" kind={form.kind} value={form.name}
            onType={name => setForm({...form, name, url:'', approx:false, from:''})}
            onPick={it => setForm({...form, name:it.title, deadline:it.date || form.deadline, url:it.url || '', approx:!!it.approx, from:it.from || ''})} />
          <p className="small muted">{form.kind === 'grant' ? t('cat.hintGrant') : t('cat.hint')}</p>
          {form.url && <a className="small bold" href={form.url} target="_blank" rel="noopener">{t('apps.site')}</a>}
        </div>
        <div className="row top">
          <div className="field grow"><label htmlFor="app-kind">{t('apps.kind')}</label>
            <select className="select" id="app-kind" value={form.kind} onChange={e => setForm({...EMPTY_FORM, basket:form.basket, kind:e.target.value})}><option value="uni">{t('apps.uni')}</option><option value="grant">{t('apps.grant')}</option></select></div>
          <div className="field grow"><label htmlFor="app-basket">{t('apps.basket')}</label>
            <select className="select" id="app-basket" value={form.basket} onChange={e => setForm({...form, basket:e.target.value})}>
              <option value="">{t('apps.noBasket')}</option>{Object.entries(BASKETS).map(([k, v]) => <option key={k} value={k}>{L(v)}</option>)}
            </select></div>
          <div className="field grow"><label htmlFor="app-deadline">{t('apps.date')}</label>
            <input className="input" type="date" id="app-deadline" value={form.deadline} onChange={e => setForm({...form, deadline:e.target.value})} /></div>
        </div>
        {err && <p className="err">{err}</p>}
        <div><button className="btn" type="submit">{t('apps.addBtn')}</button></div>
      </form>
    </Cabinet>
  );
}
