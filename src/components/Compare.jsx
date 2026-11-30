import { useApp } from '../state/AppState.jsx';
import UniLogo from './UniLogo.jsx';
import { UNIS, NOTES } from '../data/unis.js';
import { UNI_COUNTRY } from '../data/reference.js';
import { programById, LANGS } from '../data/programs.js';
import { findInCatalog } from '../data/catalog.js';
import { costOf, costOfProgram, affordable, fmtPart, fmtKzt } from '../lib/costs.js';
import { untVerdict, untText } from '../lib/unt.js';
import { fmtDate } from '../lib/dates.js';

/* Two or three universities of "Мой список" side by side: price, requirements, deadline, scholarships, language.
   Only what is known is filled in; the rest says "not confirmed". */
export default function Compare({ apps, onClose }){
  const { state, t, L, lang } = useApp();
  const p = state.profile;
  const cols = apps.map(a => {
    const pr = a.programId ? programById(a.programId) : null;
    const u = UNIS.find(x => x.n === a.name || (pr && x.n === pr.uni)), cat = findInCatalog(a.name);
    const c = pr ? costOfProgram(pr, u ? u.n : pr.uni) : u ? costOf(u) : cat ? costOf({n:cat.n, c:cat.c}) : {tuition:null, living:null, kzt:null};
    const unt = u && u.c === 'kz' && p ? untText(untVerdict(u.n, p)) : null;
    const eng = pr && pr.req.english;
    const req = [eng && `IELTS ${eng.ielts}`, ...(pr ? (pr.req.exams || []).map(e => L(e.name)) : []), unt && L(unt)].filter(Boolean);
    const gr = pr ? (pr.funding || []).map(f => L(f.name)) : u ? [L(NOTES[u.note])] : [];
    const tag = p ? affordable(c, p) : null;
    return {a, c, tag, req, gr, country:u ? L(UNI_COUNTRY[u.c]) : cat ? L(UNI_COUNTRY[cat.c]) : pr ? L(UNI_COUNTRY[pr.country]) : '', langs:pr ? pr.lang.map(x => L(LANGS[x])) : []};
  });
  const amount = x => x ? <>{fmtPart(x, lang)}{x.what && <span className="small muted cmp-why">{L(x.what)}</span>}</> : <span className="muted">{t('cost.none')}</span>;
  const none = <span className="muted">{t('cmp.none')}</span>;
  const rows = [
    ['cmp.country', x => x.country || none],
    ['cost.tuition', x => x.c.tuition && x.c.tuition.max === 0 ? t('cost.free') : amount(x.c.tuition)],
    ['cost.living', x => amount(x.c.living)],
    ['cost.total', x => <>{x.c.kzt ? <b>≈ {fmtKzt(x.c.kzt, lang)}</b> : none}{x.tag && x.tag !== 'unknown' && <span className={'afford ' + x.tag}>{t(x.tag === 'tuition' ? 'cost.tuition.tag' : 'cost.' + x.tag)}</span>}</>],
    ['cmp.req', x => x.req.length ? x.req.join('; ') : none],
    ['cmp.deadline', x => x.a.deadline ? (x.a.approx ? '≈ ' : '') + fmtDate(x.a.deadline, lang) : none],
    ['cmp.grants', x => x.gr.length ? x.gr.join('; ') : none],
    ['cmp.lang', x => x.langs.length ? x.langs.join(', ') : none]
  ];
  return (
    <section className="card compare" aria-label={t('cmp.h')}>
      <div className="row between"><h2>{t('cmp.h')}</h2><button type="button" className="btn ghost sm" onClick={onClose}>{t('cmp.close')}</button></div>
      <div className="cmp-scroll" tabIndex={0} role="region" aria-label={t('cmp.h')}>
        <table>
          <thead><tr><th scope="col"><span className="vh">{t('cmp.h')}</span></th>{cols.map(x => <th key={x.a.id} scope="col"><UniLogo name={x.a.name} url={x.a.url} size={28} /><span>{x.a.name}</span></th>)}</tr></thead>
          <tbody>{rows.map(([k, f]) => <tr key={k}><th scope="row">{t(k)}</th>{cols.map(x => <td key={x.a.id}>{f(x)}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="small muted">{t('cmp.note')}</p>
    </section>
  );
}
