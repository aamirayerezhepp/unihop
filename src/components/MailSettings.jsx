import { useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { GoogleButton } from './Account.jsx';
import { googleEnabled } from '../lib/account.js';
import { mailSettings, validEmail, MAIL_MODES } from '../lib/reminders.js';

/* "Напоминания на почту": off by default; only an explicit choice switches them on (students are minors).
   Settings live in the student's data (users/{uid}.mail) and are read by the daily reminder script. */
export default function MailSettings(){
  const { state, update, account, t } = useApp();
  const m = mailSettings(state);
  const [parent, setParent] = useState((state.mail && state.mail.parentEmail) || '');
  const parentOk = validEmail(parent);

  const head = <div className="card-h"><h2>{t('mail.h')}</h2></div>;
  if ((typeof window !== 'undefined' && window.claude) || !googleEnabled())
    return <section className="card">{head}<p className="muted">{t('mail.artifact')}</p></section>;
  if (account.status !== 'signedIn')
    return <section className="card">{head}<p className="muted">{t('mail.sub')}</p><p>{t('mail.signin')}</p><div><GoogleButton /></div></section>;

  const now = () => new Date().toISOString();
  const setMail = patch => update(s => { s.mail = {...(s.mail || {}), ...patch}; });
  const setMode = mode => setMail({mode, ...(mode !== 'off' && m.mode === 'off' ? {consentAt:now()} : {})});
  const saveParent = () => {
    const v = parent.trim();
    if (!v) setMail({parentEmail:'', parentConsent:false});
    else if (validEmail(v)) setMail({parentEmail:v, ...(v !== m.parentEmail ? {parentConsent:false} : {})});
  };

  return (
    <section className="card">
      {head}
      <p className="muted">{t('mail.sub')}</p>
      {account.user && account.user.email && <p className="small"><b>{t('mail.to', account.user.email)}</b></p>}
      <div className="row" role="radiogroup" aria-label={t('mail.h')}>
        {MAIL_MODES.map(x => <button key={x} type="button" role="radio" className="pill" aria-checked={m.mode === x} aria-pressed={m.mode === x} onClick={() => setMode(x)}>{t('mail.mode.' + x)}</button>)}
      </div>
      <p className="small muted">{m.enabled ? t('mail.modeHint') : t('mail.offNote')}</p>
      <p className="small muted">{t('mail.consent')}</p>
      {m.enabled && (
        <div className="stack" style={{gap:8}}>
          <div className="field" style={{maxWidth:420}}>
            <label htmlFor="mail-parent">{t('mail.parent')}</label>
            <input id="mail-parent" className="input" type="email" autoComplete="off" maxLength={254} value={parent}
              onChange={e => setParent(e.target.value)} onBlur={saveParent} />
            {parent.trim() && !parentOk && <span className="err small">{t('mail.parentBad')}</span>}
          </div>
          <label className="checkrow">
            <input type="checkbox" disabled={!parentOk || parent.trim() !== m.parentEmail} checked={m.parentConsent && parent.trim() === m.parentEmail}
              onChange={e => setMail({parentConsent:e.target.checked, ...(e.target.checked ? {parentConsentAt:now()} : {})})} />
            <span>{t('mail.parentConsent')}</span>
          </label>
          <p className="small muted">{t('mail.parentHint')}</p>
        </div>
      )}
    </section>
  );
}
