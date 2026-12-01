import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { googleEnabled } from '../lib/account.js';
import { KOYAN_URL } from '../lib/koyanClient.js';
import { fmtDate } from '../lib/dates.js';

/* "Ссылка для родителей": shown only when the server says it is available for this account. Off until the student creates it. */
export default function FamilyLink(){
  const { account, idToken, t, lang } = useApp();
  const [st, setSt] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [copied, setCopied] = useState(false);
  const alive = useRef(true);
  const on = !!KOYAN_URL && googleEnabled() && account.status === 'signedIn';

  const call = useCallback(async body => {
    const r = await fetch(KOYAN_URL.replace(/\/$/, '') + '/family/api', {method:'POST', headers:{'Content-Type':'application/json', 'Authorization':'Bearer ' + await idToken()}, body:JSON.stringify(body)});
    const j = await r.json();
    if (!r.ok) throw new Error(j.code || 'error');
    return j;
  }, [idToken]);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (on) call({action:'status'}).then(j => { if (alive.current) setSt(j); }).catch(() => {}); else setSt(null); }, [on, call]);

  if (!on || !st || !(st.available || st.on)) return null;
  const run = async body => {
    setBusy(true); setErr(false); setCopied(false);
    try { const j = await call(body); if (alive.current) setSt(j); } catch (e) { if (alive.current) setErr(true); }
    if (alive.current) setBusy(false);
  };
  const url = st.on ? `${location.origin}/#family/${st.token}` : '';
  const copy = async () => { try { await navigator.clipboard.writeText(url); setCopied(true); } catch (e) { setCopied(false); } };

  return (
    <section className="card">
      <div className="card-h"><h2>{t('fam.h')}</h2>{st.on && <span className="tag ok">{t('fam.active')}</span>}</div>
      <p className="muted">{t('fam.sub')}</p>
      <p className="small muted">{t('fam.see')}</p>
      {st.on ? (
        <>
          <input className="input" readOnly value={url} aria-label={t('fam.h')} onFocus={e => e.target.select()} />
          <div className="row">
            <button type="button" className="btn" onClick={copy}>{copied ? t('fam.copied') : t('fam.copy')}</button>
            <a className="btn ghost" href={url} target="_blank" rel="noopener">{t('fam.open')}</a>
          </div>
          <div className="row">
            <button type="button" className="linkbtn ink" disabled={busy} onClick={() => run({action:'off'})}>{t('fam.off')}</button>
            {st.available && <button type="button" className="linkbtn ink" disabled={busy} onClick={() => run({action:'new', consent:true})}>{t('fam.new')}</button>}
          </div>
          <p className="small muted">{t('fam.until', fmtDate(st.until, lang))}. {t('fam.newHint')}</p>
        </>
      ) : (
        <>
          <p className="small muted">{t('fam.consent')}</p>
          <div className="row"><button type="button" className="btn" disabled={busy} onClick={() => run({action:'on', consent:true})}>{t('fam.on')}</button></div>
        </>
      )}
      {err && <p className="err small" role="alert">{t('fam.err')}</p>}
    </section>
  );
}
