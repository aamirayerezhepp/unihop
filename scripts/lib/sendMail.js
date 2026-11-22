/* Sending one email to one recipient. The rest of the reminder code only calls createMailer().send(),
   so moving from personal Gmail to an own domain means changing MAIL_TRANSPORT (and secrets), nothing else.
   MAIL_TRANSPORT=gmail   — personal Gmail over SMTP (smtp.gmail.com:465), GMAIL_USER + GMAIL_APP_PASSWORD (an app password)
   MAIL_TRANSPORT=resend  — Resend API with an own domain, RESEND_API_KEY + MAIL_FROM (prepared for later, not used yet)
   Errors that mean "stop now" (wrong login, sending limit) are thrown as MailFatalError and never retried. */

export class MailFatalError extends Error {
  constructor(kind, message){ super(message); this.kind = kind; }   // kind: config | auth | limit
}

/* a***@gmail.com — addresses in logs are always masked (workflow logs of a public repository are public). */
export const maskEmail = e => {
  const [u, d] = String(e || '').split('@');
  return d ? `${u.slice(0, 1)}***@${d}` : '***';
};

export function classifySmtp(e){
  const code = e && e.responseCode, msg = String((e && (e.response || e.message)) || '');
  if ((e && e.code === 'EAUTH') || code === 534 || code === 535) return new MailFatalError('auth', `SMTP login refused (${code || e.code})`);
  if ([421, 450, 451, 452, 454].includes(code) || ((code === 550 || code === 554) && /quota|limit|rate|too many|suspend|blocked/i.test(msg)))
    return new MailFatalError('limit', `Sending limit or temporary block (${code})`);
  return e;   // a problem with this one message (e.g. a wrong address): skip it, keep going
}

export async function createMailer({transport = process.env.MAIL_TRANSPORT || 'gmail', env = process.env} = {}){
  if (transport === 'gmail') {
    const user = env.GMAIL_USER, pass = env.GMAIL_APP_PASSWORD;
    if (!user || !pass) throw new MailFatalError('config', 'GMAIL_USER and GMAIL_APP_PASSWORD must be set');
    const nodemailer = (await import('nodemailer')).default;
    const tr = nodemailer.createTransport({host:'smtp.gmail.com', port:465, secure:true, auth:{user, pass}});
    try { await tr.verify(); }
    catch (e) { const c = classifySmtp(e); throw c instanceof MailFatalError ? c : new MailFatalError('auth', 'Could not connect to Gmail SMTP'); }
    return {
      from:user,
      // Gmail only lets this account send as itself, so From is always GMAIL_USER.
      async send({to, subject, html, text, headers}){
        try { return await tr.sendMail({from:{name:'UniHop', address:user}, to, subject, html, text, headers}); }
        catch (e) { throw classifySmtp(e); }
      },
      close(){ tr.close(); }
    };
  }
  if (transport === 'resend') {
    const key = env.RESEND_API_KEY, from = env.MAIL_FROM;
    if (!key || !from) throw new MailFatalError('config', 'RESEND_API_KEY and MAIL_FROM must be set');
    return {
      from,
      async send({to, subject, html, text, headers}){
        const r = await fetch('https://api.resend.com/emails', {method:'POST', headers:{'Authorization':`Bearer ${key}`, 'Content-Type':'application/json'},
          body:JSON.stringify({from:`UniHop <${from}>`, to:[to], subject, html, text, headers})});
        if (r.status === 401 || r.status === 403) throw new MailFatalError('auth', `Resend refused the key (${r.status})`);
        if (r.status === 429) throw new MailFatalError('limit', 'Resend rate limit');
        if (!r.ok) throw new Error(`Resend error ${r.status}`);
        return r.json();
      },
      close(){}
    };
  }
  throw new MailFatalError('config', `Unknown MAIL_TRANSPORT: ${transport}`);
}
