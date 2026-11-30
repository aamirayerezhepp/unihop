import { useApp } from '../state/AppState.jsx';
import { fmtPart, fmtKzt } from '../lib/costs.js';

/* "Tuition ≈ … · living ≈ … · total ≈ … a year" under a university, with the budget tag. */
export default function CostLine({ c, tag }){
  const { t, L, lang } = useApp();
  const why = x => x.what ? ` (${L(x.what)})` : '';   // the caveat that belongs to the amount
  const part = (k, x) => x && x.max === 0 ? `${t(k)}: ${t('cost.free')}` : x ? `${t(k)} ≈ ${fmtPart(x, lang)}${why(x)}` : `${t(k)}: ${t('cost.none')}`;
  if (!c.tuition && !c.living) return <span className="muted cost">{t('cost.noneAll')}</span>;
  return (
    <span className="muted cost">
      {part('cost.tuition', c.tuition)} · {part('cost.living', c.living)}{c.kzt && <> · <b>{t('cost.total')} ≈ {fmtKzt(c.kzt, lang)}</b></>}
      {tag && tag !== 'unknown' && <span className={'afford ' + tag}>{t(tag === 'tuition' ? 'cost.tuition.tag' : 'cost.' + tag)}</span>}
    </span>
  );
}
