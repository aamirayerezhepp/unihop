import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import Koyan from '../components/Koyan.jsx';
import Logo from '../components/Logo.jsx';
import { LangSwitch } from '../components/Shell.jsx';
import { KOYAN_URL } from '../lib/koyanClient.js';
import { familyGroups } from '../lib/familyGroups.js';
import { isoOf, today, daysLeft, daysWord, fmtDate } from '../lib/dates.js';

const tokenNow = () => (location.hash.match(/^#family\/([A-Za-z0-9_-]{32})$/) || [])[1] || '';

/* The parent's page (#family/<token>): the plan and dates of the student who shared the link. View only; nothing is saved here,
   and nothing from this device's own UniHop data is shown. */
export default function Family(){
  const { t, L, lang } = useApp();
  const [token, setToken] = useState(tokenNow);
  const [s, setS] = useState({status:'load', d:null});
  useEffect(() => { const f = () => setToken(tokenNow()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);

  const load = useCallback(async signal => {
    if (!token || !KOYAN_URL) return setS({status:'gone', d:null});
    setS({status:'load', d:null});
    try {
      const r = await fetch(KOYAN_URL.replace(/\/$/, '') + '/family/view', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({token}), signal});
      if (r.status === 404) return setS({status:'gone', d:null});
      if (!r.ok) throw new Error('status');
      setS({status:'ok', d:await r.json()});
    } catch (e) { if (!signal || !signal.aborted) setS({status:'net', d:null}); }
  }, [token]);
  useEffect(() => { const c = new AbortController(); load(c.signal); return () => c.abort(); }, [load]);

  const items = s.d && Array.isArray(s.d.items) ? s.d.items : [];
  const gr = familyGroups(items, isoOf(today)), steps = items.filter(x => !x.info), doneN = steps.filter(x => x.done).length;
  const row = (x, i) => {
    const d = daysLeft(x.date);
    return (
      <div key={i} className="drow">
        {x.kind === 'official' && !x.done && d >= 0 && <span className={'dchip' + (d <= 14 ? ' urgent' : '')}>{d === 0 ? t('today') : daysWord(d, lang)}</span>}
        <div className="grow"><b className={x.done ? 'struck' : ''}>{L(x.title)}</b>
          <span className="small muted">{x.asap && !x.done ? t('fv.soon') : `${x.approx ? '≈ ' : ''}${fmtDate(x.date, lang)}`}{x.src ? <> · <a href={x.src} target="_blank" rel="noopener noreferrer">{t('card.src')} ↗</a></> : null}</span></div>
      </div>
    );
  };
  const block = (key, list) => list.length > 0 && <section className="card" key={key}><div className="card-h"><h2>{t('fv.' + key)}</h2><span className="small bold muted">{list.length}</span></div>{list.map(row)}</section>;

  return (
    <>
      <div className="band">
        <div className="wrap topbar"><span className="brand"><Logo variant="pub" onYellow /></span><div className="top-right"><LangSwitch /></div></div>
        <section className="wrap hero hero-sm"><Koyan pose="travel" size={120} /><div className="hero-text"><h1 className="sm fit">{t('fv.h1')}{s.d && s.d.intake ? ` ${s.d.intake}` : ''}</h1><p>{t('fv.sub')}</p></div></section>
      </div>
      <main className="pub-main"><div className="wrap section famview">
        {s.status === 'load' && <p className="muted" role="status">{t('fv.load')}</p>}
        {s.status === 'gone' && <p className="empty">{t('fv.gone')}</p>}
        {s.status === 'net' && <div className="stack"><p className="err" role="alert">{t('fv.net')}</p><div><button type="button" className="btn" onClick={() => load()}>{t('fv.retry')}</button></div></div>}
        {s.status === 'ok' && (items.length ? <>
          <div className="stack" style={{gap:8}}><b>{t('fv.progress', doneN, steps.length)}</b>
            <div className="progress"><span style={{width:(steps.length ? doneN / steps.length * 100 : 0) + '%'}} /></div></div>
          {['next', 'missed', 'prep', 'done'].map(k => block(k, gr[k]))}
          <p className="small muted">{t('fv.note')}</p>
        </> : <p className="empty">{t('fv.empty')}</p>)}
        <p className="small"><a className="bold" href="#home">{t('fv.more')}</a></p>
      </div></main>
    </>
  );
}
