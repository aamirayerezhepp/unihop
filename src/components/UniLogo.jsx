import { useEffect, useState } from 'react';
import { LOGOS } from '../data/logos.js';
import { logoDomain } from '../lib/logoDomain.js';

/* University logo. Sources are tried in order until one gives a usable picture:
   1. our own file in public/logos (catalog universities, scripts/gen-logos.mjs);
   2. the logo from Wikidata on Wikimedia Commons (`logo` = file name, from the world list);
   3. the site icon from Google's favicon service (must be at least 24 px, or it looks blurry);
   4. the site icon from DuckDuckGo (16 px is accepted here — better than nothing);
   5. a letter badge. Decorative: the name is always written next to it. */
const STOP = new Set(['university', 'universiti', 'universität', 'universitat', 'universidad', 'universidade', 'université', 'università',
  'universitet', 'college', 'institute', 'of', 'the', 'and', 'for', 'de', 'di', 'del', 'des', 'du', 'la', 'le', 'in', 'at', 'für', '&', '-', '–']);
export function initials(name){
  const words = String(name || '').split(/[\s,()/]+/).filter(w => w && !STOP.has(w.toLowerCase()));
  const pick = words.length ? words : String(name || '?').split(/\s+/);
  return pick.slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
}

function sources(d, logo){
  const list = [];
  if (d && LOGOS.has(d)) list.push({src:`${import.meta.env.BASE_URL}logos/${d}.webp`, min:1});
  if (logo) list.push({src:`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(logo)}?width=96`, min:1});
  if (d) {
    list.push({src:`https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=64`, min:24});
    list.push({src:`https://icons.duckduckgo.com/ip3/${encodeURIComponent(d)}.ico`, min:16});
  }
  return list;
}

export default function UniLogo({ name, url, domain, logo, size = 32 }){
  const d = domain || logoDomain(url);
  const list = sources(d, logo);
  const [i, setI] = useState(0);
  useEffect(() => { setI(0); }, [d, logo]);
  const cur = list[i];
  if (!cur) return <span className="unilogo mono" style={{width:size, height:size, fontSize:Math.round(size * 0.38)}} aria-hidden="true">{initials(name)}</span>;
  const next = () => setI(n => n + 1);
  return (
    <img key={cur.src} className="unilogo" src={cur.src} width={size} height={size} alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer"
      onError={next} onLoad={e => { if (e.currentTarget.naturalWidth < cur.min) next(); }} />
  );
}
