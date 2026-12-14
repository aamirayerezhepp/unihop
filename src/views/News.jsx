import { useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { Cabinet, PageHead } from '../components/Shell.jsx';
import ReviewCards from '../components/ReviewCards.jsx';
import { NEWS_TYPES, upcomingNews, dayOf } from '../data/news.js';
import { isoOf, today, parseISO, daysLeft, daysWord } from '../lib/dates.js';

const LOCALE = {ru:'ru', kz:'kk', en:'en'};
const todayIso = isoOf(today);

function fmtWhen(n, lang){
  const loc = LOCALE[lang] || 'ru', approx = n.approx ? '≈ ' : '';
  try {
    if (n.from && n.to) return approx + new Intl.DateTimeFormat(loc, {day:'numeric', month:'long', year:'numeric'}).formatRange(parseISO(n.from), parseISO(n.to));
    if (n.from) return approx + new Intl.DateTimeFormat(loc, {day:'numeric', month:'long', year:'numeric'}).format(parseISO(n.from));
    if (n.month) return approx + new Intl.DateTimeFormat(loc, {month:'long', year:'numeric'}).format(parseISO(n.month + '-01'));
  } catch (e) { /* old browser without formatRange */ }
  return approx + [n.from, n.to].filter(Boolean).join(' – ') || n.month;
}
function fmtDeadline(n, lang){
  const loc = LOCALE[lang] || 'ru', s = n.deadline;
  const txt = s.length === 7
    ? new Intl.DateTimeFormat(loc, {month:'long', year:'numeric'}).format(parseISO(s + '-01'))
    : new Intl.DateTimeFormat(loc, {day:'numeric', month:'long', year:'numeric'}).format(parseISO(s));
  return (n.deadlineApprox ? '≈ ' : '') + txt;
}

/* Olympiads, hackathons, contests, fairs and summer schools: upcoming first, past ones hidden. */
export default function News(){
  const { t, L, lang } = useApp();
  const [type, setType] = useState('all');
  const all = upcomingNews();
  const list = type === 'all' ? all : all.filter(n => n.type === type);

  return (
    <Cabinet>
      <PageHead pose="joy" title={t('news.h1')} sub={t('news.sub')} />
      <div className="row" role="group" aria-label={t('news.filter')}>
        {['all', ...NEWS_TYPES].map(v => (
          <button key={v} type="button" className="pill" aria-pressed={type === v} onClick={() => setType(v)}>
            {t('news.t.' + v)}{v !== 'all' ? ` · ${all.filter(n => n.type === v).length}` : ''}
          </button>
        ))}
      </div>
      {list.length ? list.map(n => {
        const dl = n.deadline && dayOf(n.deadline) >= todayIso ? daysLeft(dayOf(n.deadline)) : null;
        return (
          <article key={n.id} className="card news">
            <div className="row" style={{gap:8}}>
              <span className={'ntype ' + n.type}>{t('news.one.' + n.type)}</span>
              <span className="small bold">{fmtWhen(n, lang)}</span>
            </div>
            <h3>{L(n.title)}</h3>
            <p>{L(n.text)}</p>
            <dl className="kv">
              <dt>{t('news.where')}</dt><dd>{L(n.where)}</dd>
              <dt>{t('news.who')}</dt><dd>{L(n.who)}</dd>
              {n.deadline && <><dt>{t('news.deadline')}</dt><dd><b>{fmtDeadline(n, lang)}</b>{dl !== null && dl <= 60 ? ` · ${t('news.left', daysWord(dl, lang))}` : ''}</dd></>}
            </dl>
            <a href={n.url} target="_blank" rel="noopener" className="bold">{t('news.more')} ↗</a>
          </article>
        );
      }) : <p className="empty">{t('news.empty')}</p>}
      <p className="small muted">{t('news.note')}</p>
      <ReviewCards ids={['aigerim']} one />
    </Cabinet>
  );
}
