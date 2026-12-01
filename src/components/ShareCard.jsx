import { useEffect, useRef, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { koyanSource } from '@koyan-source';
import { cardData, drawCard, CARD_W, CARD_H } from '../lib/shareCard.js';

const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
const FONTS = ['800 72px Unbounded', '700 34px Unbounded', '600 40px "Golos Text"', '500 30px "Golos Text"'];
const SAMPLE = 'UniHop Вузы Қоян ЖОО әіңғүұқөһ';

/* "Поделиться результатом": a 1080×1920 picture, drawn here in the browser. Name and scores are off until the student turns them on. */
export default function ShareCard({ pre }){
  const { state, t, lang } = useApp();
  const [withName, setName] = useState(false);
  const [withScores, setScores] = useState(false);
  const [url, setUrl] = useState('');
  const [err, setErr] = useState(false);
  const blob = useRef(null);
  const picked = JSON.stringify(['dream', 'real', 'safe'].map(k => pre[k].slice(0, 3).map(u => u.n)));

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        if (document.fonts && document.fonts.load) await Promise.race([Promise.all(FONTS.map(f => document.fonts.load(f, SAMPLE))).catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
        const koyan = await loadImg(koyanSource('celebrate').src);
        const cv = document.createElement('canvas'); cv.width = CARD_W; cv.height = CARD_H;
        drawCard(cv.getContext('2d'), cardData({pre, profile:state.profile, name:state.name, lang, withName, withScores}), koyan);
        const b = await new Promise(r => cv.toBlob(r, 'image/png'));
        if (!live) return;
        if (!b) throw new Error('canvas');
        blob.current = b; setUrl(cv.toDataURL('image/png')); setErr(false);
      } catch (e) { if (live) setErr(true); }
    })();
    return () => { live = false; };
  }, [picked, state.profile, state.name, lang, withName, withScores]);

  const file = () => new File([blob.current], 'unihop.png', {type:'image/png'});
  const canShare = (() => { try { return !!(url && blob.current && navigator.canShare && navigator.canShare({files:[file()]})); } catch (e) { return false; } })();
  const share = async () => { try { await navigator.share({files:[file()]}); } catch (e) { /* the student closed the share sheet */ } };
  const save = () => {
    const a = document.createElement('a'), u = URL.createObjectURL(blob.current);
    a.href = u; a.download = 'unihop.png'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 10000);
  };

  return (
    <div className="sharebox">
      {url ? <img className="sharepic" src={url} width={CARD_W} height={CARD_H} alt={t('sc.alt')} /> : !err && <div className="sharepic wait" aria-busy="true" />}
      <div className="stack grow">
        {state.name && <label className="checkrow"><input type="checkbox" checked={withName} onChange={e => setName(e.target.checked)} /><span>{t('sc.name')}</span></label>}
        <label className="checkrow"><input type="checkbox" checked={withScores} onChange={e => setScores(e.target.checked)} /><span>{t('sc.scores')}</span></label>
        <div className="row">
          {canShare && <button type="button" className="btn" onClick={share}>{t('sc.share')}</button>}
          <button type="button" className={'btn' + (canShare ? ' ghost' : '')} disabled={!url} onClick={save}>{t('sc.save')}</button>
        </div>
        <p className="small muted">{t('sc.hold')}</p>
        <p className="small muted">{t('sc.privacy')}</p>
        {err && <p className="err small" role="alert">{t('sc.err')}</p>}
      </div>
    </div>
  );
}
