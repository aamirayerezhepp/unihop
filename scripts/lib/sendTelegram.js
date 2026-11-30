/* One Telegram message to one student. Fatal errors (wrong token, sending limit) stop the run at once and are never retried. */
import { reminderParts } from '../../src/lib/reminders.js';
import { translate } from '../../src/i18n/strings.js';

export class TelegramFatalError extends Error { constructor(kind, message){ super(message); this.kind = kind; } }   // config | auth | limit
export class TelegramGoneError extends Error {}                                                                      // blocked the bot or deleted the chat

const STOP = {ru:'Отключить: /stop', kz:'Өшіру: /stop', en:'To switch off: /stop'};

/* Plain text (no markup, so nothing has to be escaped) and one button. No name, no scores, no email. */
export function renderTelegram(state, c, { siteUrl }){
  const { lang, sections, hasApprox } = reminderParts(state, c);
  const t = (k, ...a) => translate(lang, k, ...a);
  const text = [...sections.flatMap(s => [s.h, ...s.items.map(i => '• ' + i), '']), ...(hasApprox ? [t('em.approx'), ''] : []), STOP[lang]].join('\n');
  return {lang, text:text.length > 4000 ? text.slice(0, 3990) + '…' : text, button:{text:t('em.btn'), url:`${siteUrl}/#plan`}};
}

export function createTelegramSender({ token, api = 'https://api.telegram.org', fetchImpl = fetch }){
  if (!token) throw new TelegramFatalError('config', 'TELEGRAM_BOT_TOKEN is not set');
  return {
    async send(chatId, m){
      let r;
      /* e.message may quote the address, and the address contains the token */
      try {
        r = await fetchImpl(`${api || 'https://api.telegram.org'}/bot${token}/sendMessage`, {method:'POST', headers:{'Content-Type':'application/json'}, signal:AbortSignal.timeout(20000),
          body:JSON.stringify({chat_id:chatId, text:m.text, disable_web_page_preview:true, reply_markup:{inline_keyboard:[[m.button]]}})});
      } catch (e) { throw new Error('network error'); }
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) return;
      const why = String(j.description || '');
      if (r.status === 401 || r.status === 404) throw new TelegramFatalError('auth', `Telegram refused the token (${r.status})`);
      if (r.status === 429) throw new TelegramFatalError('limit', 'Telegram sending limit');
      if (r.status === 403 || /chat not found|user is deactivated/i.test(why)) throw new TelegramGoneError(`${r.status}`);
      throw new Error(`Telegram error ${r.status}`);
    }
  };
}
