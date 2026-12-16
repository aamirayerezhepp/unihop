import { useApp } from '../state/AppState.jsx';
import { Public } from '../components/Shell.jsx';
import Koyan from '../components/Koyan.jsx';
import { CREATOR, hasCreator } from '../data/about.js';
import { PROGRAMS } from '../data/programs.js';
import { UNIS } from '../data/unis.js';
import { RATE_DATE } from '../data/costs.js';
import { fmtDate } from '../lib/dates.js';

/* The size of the world list is fixed here (it is in a separate large file the page must not download); test-about checks it. */
export const WORLD_COUNT = 31921;
const checked = PROGRAMS.map(p => p.checked).filter(Boolean).sort();
const num = (n, lang) => n.toLocaleString(lang === 'en' ? 'en-US' : lang === 'kz' ? 'kk-KZ' : 'ru-RU');

/* "О проекте" (#about): what UniHop is, who made it, why, how the data is checked, what is next. */
export default function About(){
  const { t, L, lang } = useApp();
  const c = CREATOR, show = v => v && (typeof v === 'string' ? v.trim() : L(v).trim());
  const contact = /^(https:\/\/|mailto:)/.test(c.contact || '') ? c.contact : '';
  const hero = (
    <section className="wrap hero hero-sm"><Koyan pose="laptop" size={140} />
      <div className="hero-text"><h1 className="sm fit">{t('ab.h1')}</h1><p className="lead">{t('ab.lead')}</p></div></section>
  );
  return (
    <Public hero={hero}>
      <div className="wrap section about">
        <section className="stack"><h2>{t('ab.whatH')}</h2><p className="measure">{t('ab.what')}</p></section>

        {hasCreator() && (
          <section className="card about-who">
            <h2>{t('ab.whoH')}</h2>
            <p><b>{c.name}</b>{[c.city, c.school].map(show).filter(Boolean).map(x => ` · ${x}`).join('')}</p>
            {show(c.bio) && <p className="muted">{L(c.bio)}</p>}
          </section>
        )}

        <section className="stack"><h2>{t('ab.whyH')}</h2><p className="measure">{t('ab.why')}</p>{show(c.why) && <p className="measure">{L(c.why)}</p>}</section>

        <section className="stack">
          <h2>{t('ab.dataH')}</h2>
          <ul className="bullets measure about-list">
            <li>{t('ab.d1', PROGRAMS.length)}</li>
            <li>{t('ab.d2')}</li>
            <li>{t('ab.d3', UNIS.length)}</li>
            <li>{t('ab.d4')}</li>
            <li>{t('ab.d5', num(WORLD_COUNT, lang))}</li>
          </ul>
          <p className="small muted measure">{t('ab.dates', fmtDate(checked[0], lang), fmtDate(checked[checked.length - 1], lang), fmtDate(RATE_DATE, lang))}</p>
        </section>

        <section className="stack">
          <h2>{t('ab.nextH')}</h2>
          <ul className="bullets measure about-list">{['ab.n1', 'ab.n2', 'ab.n3'].map(k => <li key={k}>{t(k)}</li>)}</ul>
        </section>

        <section className="stack"><h2>{t('ab.stackH')}</h2><p>{t('ab.stack')}</p></section>

        {contact && (
          <section className="card about-who"><h2>{t('ab.contactH')}</h2><p><a className="bold" href={contact} target="_blank" rel="noopener">{c.contactLabel || contact.replace(/^mailto:/, '')}</a></p></section>
        )}
      </div>
    </Public>
  );
}
