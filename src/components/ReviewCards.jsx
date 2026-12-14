import { useApp } from '../state/AppState.jsx';
import { shownStories } from '../data/stories.js';

/* A few reviews in other places of the site (loaded on demand, so the first screen stays light). ids: which ones, in this order. */
export default function ReviewCards({ ids, one = false }){
  const { L } = useApp();
  const all = shownStories(), list = ids.map(id => all.find(s => s.id === id)).filter(Boolean);
  return (
    <div className={one ? 'reviews one' : 'reviews'}>
      {list.map(s => (
        <figure key={s.id} className="card review">
          <blockquote lang={s.lang === 'kz' ? 'kk' : s.lang}>{s.text}</blockquote>
          <figcaption><b>{s.name}</b><span className="small muted">{s.who.map(L).join(' · ')}</span></figcaption>
        </figure>
      ))}
    </div>
  );
}
