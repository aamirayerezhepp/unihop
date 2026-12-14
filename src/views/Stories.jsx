import { useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { Public } from '../components/Shell.jsx';
import Koyan from '../components/Koyan.jsx';
import { shownStories, STORY_QUESTIONS, STORY_LINK } from '../data/stories.js';

/* "Отзывы и истории": real reviews, each in the language it was written in, with consent. Below: how to send one. */
export default function Stories(){
  const { t, L } = useApp();
  const [copied, setCopied] = useState(false);
  const list = shownStories();
  const copy = async () => { try { await navigator.clipboard.writeText(STORY_QUESTIONS.map((q, i) => `${i + 1}. ${L(q)}`).join('\n')); setCopied(true); } catch (e) { setCopied(false); } };
  const hero = (
    <section className="wrap hero hero-sm"><Koyan pose="celebrate" size={140} />
      <div className="hero-text"><h1 className="sm fit">{t('st.h1')}</h1><p className="lead">{t('st.sub')}</p></div></section>
  );
  return (
    <Public hero={hero}>
      <div className="wrap section">
        <div className="reviews">
          {list.map(s => (
            <figure key={s.id} className="card review">
              <blockquote lang={s.lang === 'kz' ? 'kk' : s.lang}>{s.text}</blockquote>
              {s.qa && <dl className="qa">{s.qa.map(([q, a]) => <div key={q}><dt>{L(STORY_QUESTIONS[q])}</dt><dd>{L(a)}</dd></div>)}</dl>}
              <figcaption><b>{s.name}</b><span className="small muted">{s.who.map(L).join(' · ')}</span></figcaption>
            </figure>
          ))}
        </div>
        <section className="card">
          <h2>{t('st.tplH')}</h2>
          <p>{t('st.tpl')}</p>
          <ol className="bullets qlist">{STORY_QUESTIONS.map((q, i) => <li key={i}>{L(q)}</li>)}</ol>
          <div className="row">
            <button type="button" className="btn ghost" onClick={copy}>{copied ? t('st.copied') : t('st.copy')}</button>
            {STORY_LINK && <a className="btn" href={STORY_LINK} target="_blank" rel="noopener">{t('st.send')}</a>}
          </div>
          {!STORY_LINK && <p className="small muted">{t('st.soon')}</p>}
          <h3>{t('st.rulesH')}</h3>
          <ul className="bullets qlist">{['st.r1', 'st.r2', 'st.r3'].map(k => <li key={k}>{t(k)}</li>)}</ul>
        </section>
      </div>
    </Public>
  );
}
