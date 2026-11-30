import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { googleEnabled } from '../lib/account.js';
import { KOYAN_URL } from '../lib/koyanClient.js';

/* "Напоминания в Telegram": shown only when the server says the bot is available for this account. Connecting takes two
   explicit actions — the button here and Start in Telegram; nothing is sent before both. */
export default function TelegramSettings(){
  const { account, idToken, t } = useApp();
  const [st, setSt] = useState(null);          // answer of the server
  const [mode, setMode] = useState('all');
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const alive = useRef(true);
  const on = !!KOYAN_URL && googleEnabled() && account.status === 'signedIn';

  const call = useCallback(async body => {
    const r = await fetch(KOYAN_URL.replace(/\/$/, '') + '/telegram/api', {method:'POST', headers:{'Content-Type':'application/json', 'Authorization':'Bearer ' + await idToken()}, body:JSON.stringify(body)});
    const j = await r.json();
    if (!r.ok) throw new Error(j.code || 'error');
    return j;
  }, [idToken]);
  const refresh = useCallback(() => call({action:'status'}).then(j => { if (!alive.current) return; setSt(j); if (j.linked) { setUrl(''); setMode(j.mode); } }).catch(() => {}), [call]);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => { if (on) refresh(); else setSt(null); }, [on, refresh]);
  /* back from Telegram: ask whether the chat is connected now */
  useEffect(() => {
    if (!on || !url) return;
    const f = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', f); window.addEventListener('focus', f);
    return () => { document.removeEventListener('visibilitychange', f); window.removeEventListener('focus', f); };
  }, [on, url, refresh]);

  if (!on || !st || !(st.available || st.linked)) return null;
  const run = async body => {
    setBusy(true); setErr(false);
    try { const j = await call(body); if (alive.current) { setSt(j); setUrl(j.url || ''); } }
    catch (e) { if (alive.current) setErr(true); }
    if (alive.current) setBusy(false);
  };
  const pick = m => { setMode(m); if (st.linked) run({action:'mode', mode:m}); else setUrl(''); };   // a link carries its mode, so a new choice needs a new link

  return (
    <section className="card">
      <div className="card-h"><h2>{t('tg.h')}</h2>{st.linked && <span className="tag ok">{t('tg.on')}</span>}</div>
      <p className="muted">{t('tg.sub')}</p>
      <div className="row" role="radiogroup" aria-label={t('tg.h')}>
        {['all', 'urgent'].map(x => <button key={x} type="button" role="radio" className="pill" aria-checked={mode === x} aria-pressed={mode === x} disabled={busy} onClick={() => pick(x)}>{t('mail.mode.' + x)}</button>)}
      </div>
      <p className="small muted">{t('mail.modeHint')}</p>
      {!st.linked && <p className="small muted">{t('tg.consent')}</p>}
      <div className="row">
        {st.linked ? <button type="button" className="btn ghost" disabled={busy} onClick={() => run({action:'off'})}>{t('tg.off')}</button>
          : url ? <a className="btn" href={url} target="_blank" rel="noopener">{t('tg.open')}</a>
            : <button type="button" className="btn" disabled={busy} onClick={() => run({action:'link', mode})}>{t('tg.connect')}</button>}
      </div>
      {!st.linked && url && <p className="small muted">{t('tg.openHint')}</p>}
      {err && <p className="err small" role="alert">{t('tg.err')}</p>}
    </section>
  );
}
