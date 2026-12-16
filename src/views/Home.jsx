import { lazy, Suspense } from 'react';
import { useApp } from '../state/AppState.jsx';
import { Public } from '../components/Shell.jsx';
import Koyan from '../components/Koyan.jsx';
import TestCard from '../components/TestCard.jsx';
import Loading from '../components/Loading.jsx';
import { PRESETS } from '../data/reference.js';
import { analyticsOn } from '../lib/analytics.js';

/* The personal-account home is loaded only after the test; a first visit downloads just the landing page. */
const Dashboard = lazy(() => import('./Dashboard.jsx'));
const ReviewCards = lazy(() => import('../components/ReviewCards.jsx'));   // the reviews are not part of the first screen

export default function Home(){
  const { state } = useApp();
  return state.profile ? <Suspense fallback={<Loading />}><Dashboard /></Suspense> : <Landing />;
}

/* First visit: design C's landing with the test right in the hero. Kept short on purpose. */
function Landing(){
  const { t, L, lang } = useApp();
  const hero = (
    <section className="wrap hero">
      <div className="hero-text">
        <div className="kchip"><Koyan pose="joy" size={56} priority /><span>{t('land.chip')}</span></div>
        <h1>{t('land.h1')}</h1>
        <p className="lead">{t('land.lead')}</p>
        <span className="bold">{t('land.meta')}</span>
        <nav className="phone-links" aria-label="UniHop"><a className="btn ghost" href="#news">{t('nav.news')}</a><a className="btn ghost" href="#unis">{t('nav.unis')}</a></nav>
      </div>
      <div className="hero-side"><TestCard /></div>
    </section>
  );
  return (
    <Public hero={hero}>
      <section className="wrap section">
        <div className="row between" style={{alignItems:'baseline'}}>
          <div className="row" style={{gap:16}}><Koyan pose="graduate" size={88} /><h2>{t('land.resultH')}</h2></div>
          <span className="tag dash">{t('example')}</span>
        </div>
        <div className="card pcard" style={{maxWidth:640}}>
          <p className="small muted">Eötvös Loránd University (ELTE) · Budapest</p>
          <h3>Psychology BA</h3>
          <ul className="bullets" style={{fontSize:15}}>{['land.ex1', 'land.ex2', 'land.ex3'].map(k => <li key={k}>{t(k)}</li>)}</ul>
        </div>
      </section>

      <section className="assist">
        <div className="wrap section split">
          <div className="stack" style={{flex:'1 1 340px', minWidth:0}}>
            <Koyan pose="support" size={160} />
            <h2>{t('land.assistH')}</h2>
            <ul className="bullets">{['land.a1', 'land.a2', 'land.a3', 'land.a4', 'land.a5'].map(k => <li key={k}>{t(k)}</li>)}</ul>
          </div>
          <div className="bcard chat" style={{flex:'1 1 400px', minWidth:0}}>
            <div className="chat-head"><Koyan pose="idle" size={40} /><b>{t('koyan.name')}</b><span>{t('aiHelper')}</span></div>
            <div className="chat-log" style={{minHeight:0}}>
              <div className="bubble me">{L(PRESETS[0].q)}</div>
              <div className="msg"><Koyan pose="laptop" size={44} /><div className="bubble">{L(PRESETS[0].a)}<p className="note">{L(PRESETS[0].src)}</p></div></div>
            </div>
            <div className="chat-form"><a className="btn" href="#koyan" style={{flex:1}}>{t('askKoyan')}</a></div>
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="row between" style={{alignItems:'baseline'}}><h2>{t('land.reviewsH')}</h2><a className="bold" href="#stories">{t('land.reviewsAll')} →</a></div>
        <Suspense fallback={null}><ReviewCards ids={['kamila', 'nurlan', 'tomiris']} /></Suspense>
      </section>

      <section className="wrap section">
        <h2>{t('land.moreH')}</h2>
        <nav className="row" aria-label={t('land.moreH')}>
          <a className="btn ghost" href="#stories">{t('land.stories')}</a>
          {import.meta.env.MODE !== 'artifact' && <a className="btn ghost" href={lang === 'kz' ? '/kk/study' : lang === 'en' ? '/en/study' : '/study'}>{t('land.guides')}</a>}
        </nav>
      </section>

      <footer className="wrap foot"><a className="bold" href="#about">{t('nav.about')}</a><br />{t('land.foot')}{analyticsOn() && <><br />{t('an.note')}</>}</footer>
    </Public>
  );
}
