import { useMemo, useState } from 'react';
import { useApp } from '../state/AppState.jsx';
import { Cabinet, PageHead } from '../components/Shell.jsx';
import UniLogo from '../components/UniLogo.jsx';
import { WORLD } from '../data/world.js';
import { findInCatalog } from '../data/catalog.js';
import { foldName as fold, worldRow, worldAlt } from '../lib/worldRows.js';

const LOCALE = {ru:'ru', kz:'kk', en:'en'};
const PAGE = 60;
const POPULAR = ['kz', 'us', 'gb', 'ca', 'de', 'it', 'nl', 'pl', 'hu', 'cz', 'tr', 'kr', 'cn', 'jp', 'my', 'ae'];

/* Every university in the open world list (scripts/build-world.mjs): search by name or site, filter by country,
   logo, link to the site and "+ add to my list". Requirements and dates are not checked here — the page says so. */
export default function Unis(){
  const { state, addApp, t, lang } = useApp();
  const [q, setQ] = useState('');
  const [cc, setCc] = useState('');
  const [shown, setShown] = useState(PAGE);

  const country = useMemo(() => {
    let dn = null;
    try { dn = new Intl.DisplayNames([LOCALE[lang] || 'ru', 'en'], {type:'region'}); } catch (e) { /* old browser */ }
    return c => { try { return (dn && dn.of(c.toUpperCase())) || c.toUpperCase(); } catch (e) { return c.toUpperCase(); } };
  }, [lang]);

  const rows = useMemo(() => WORLD.map(worldRow), []);
  const countries = useMemo(() => {
    const count = {};
    for (const r of rows) count[r.c] = (count[r.c] || 0) + 1;
    return Object.keys(count).map(c => ({c, name:country(c), n:count[c]})).sort((a, b) => a.name.localeCompare(b.name, LOCALE[lang]));
  }, [rows, country, lang]);

  const words = fold(q).split(/\s+/).filter(Boolean);
  /* With a query, names that start with it come first, then names that contain it, then matches by site only. */
  const rank = r => { const all = [r.n, r.ru, r.kk].map(fold); return all.some(n => n.startsWith(words.join(' ')) || n.startsWith('university of ' + words.join(' '))) ? 0 : words.every(w => all.some(n => n.includes(w))) ? 1 : 2; };
  const found = rows.filter(r => (!cc || r.c === cc) && words.every(w => r.s.includes(w)));
  const list = words.length ? found.map(r => [rank(r), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : found;
  const added = r => state.apps.some(a => a.name === r.n);
  const add = r => {
    const c = findInCatalog(r.n);
    addApp({name:r.n, kind:'uni', deadline:c ? c.date : '', url:c ? c.url : r.d ? 'https://' + r.d : '', approx:c ? c.approx : false});
  };
  const pickCountry = c => { setCc(c); setShown(PAGE); };

  return (
    <Cabinet>
      <PageHead pose="backpack" title={t('unis.h1')} sub={t('unis.sub', rows.length, countries.length)} />
      <div className="card stack" style={{gap:12}}>
        <div className="unis-search">
          <label className="small bold" htmlFor="unis-q">{t('unis.search')}</label>
          <input id="unis-q" className="input" type="search" autoComplete="off" maxLength={80} placeholder={t('unis.searchPh')}
            value={q} onChange={e => { setQ(e.target.value); setShown(PAGE); }} />
          <label className="small bold" htmlFor="unis-cc">{t('unis.country')}</label>
          <select id="unis-cc" className="select" value={cc} onChange={e => pickCountry(e.target.value)}>
            <option value="">{t('unis.allCountries')}</option>
            {countries.map(x => <option key={x.c} value={x.c}>{x.name} · {x.n}</option>)}
          </select>
        </div>
        <div className="row" role="group" aria-label={t('unis.popular')}>
          {POPULAR.map(c => <button key={c} type="button" className="pill sm" aria-pressed={cc === c} onClick={() => pickCountry(cc === c ? '' : c)}>{country(c)}</button>)}
        </div>
        <p className="small muted">{t('unis.note')}</p>
      </div>

      <p className="small bold" role="status">{t('unis.found', list.length.toLocaleString(LOCALE[lang]))}</p>
      {list.length ? (
        <ul className="unilist">
          {list.slice(0, shown).map(r => (
            <li key={r.c + r.n}>
              <UniLogo name={r.n} domain={r.d} logo={r.logo} size={36} />
              <div className="grow">
                <b>{r.n}</b>
                {worldAlt(r, lang) && <span className="small">{worldAlt(r, lang)}</span>}
                <span className="small muted">{country(r.c)}{r.d && <> · <a href={'https://' + r.d} target="_blank" rel="noopener">{r.d}</a></>}</span>
              </div>
              {added(r) ? <span className="added">{t('res.added')}</span> : <button type="button" className="addbtn" onClick={() => add(r)}>{t('res.add')}</button>}
            </li>
          ))}
        </ul>
      ) : <p className="empty">{t('unis.empty')}</p>}
      {list.length > shown && <button type="button" className="btn ghost" onClick={() => setShown(s => s + PAGE)}>{t('unis.more', Math.min(PAGE, list.length - shown))}</button>}
      <p className="small muted">{t('unis.source')}</p>
    </Cabinet>
  );
}
