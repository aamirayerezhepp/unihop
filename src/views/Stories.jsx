import { useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { Public } from '../components/Shell.jsx';
import Koyan from '../components/Koyan.jsx';
import { shownStories, STORY_QUESTIONS, STORY_LINK } from '../data/stories.js';

/* "Истории поступивших". Until there are real stories (with consent, no surnames) it shows three made-up examples, each marked as one. */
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
        {list.every(s => s.example) && <p className="soft">{t('st.why')}</p>}
        <div className="pgrid">
          {list.map(s => (
            <article key={s.id} className={'card story' + (s.example ? ' example' : '')}>
              {s.example && <div><span className="tag soon">{t('st.example')}</span></div>}
              <div><h3>{L(s.title)}</h3><p className="small muted">{L(s.who)}</p></div>
              <dl className="qa">{s.qa.map(([q, a]) => <div key={q}><dt>{L(STORY_QUESTIONS[q])}</dt><dd>{L(a)}</dd></div>)}</dl>
            </article>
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
