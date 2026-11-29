import { useState } from 'react';
import { LOGOS } from '../data/logos.js';
import { logoDomain } from '../lib/logoDomain.js';

/* University logo: catalog universities use the icons in public/logos (scripts/gen-logos.mjs); any other university
   (the world list) asks Google's favicon service for its site icon. If there is no icon, it fails to load or it is
   too small to look sharp, a letter badge is shown instead. Decorative: the name is always written next to it. */
const STOP = new Set(['university', 'universiti', 'universität', 'universitat', 'universidad', 'universidade', 'université', 'università',
  'universitet', 'college', 'institute', 'of', 'the', 'and', 'for', 'de', 'di', 'del', 'des', 'du', 'la', 'le', 'in', 'at', 'für', 'and', '&', '-', '–']);
export function initials(name){
  const words = String(name || '').split(/[\s,()/]+/).filter(w => w && !STOP.has(w.toLowerCase()));
  const pick = words.length ? words : String(name || '?').split(/\s+/);
  return pick.slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
}

export default function UniLogo({ name, url, domain, size = 32 }){
  const d = domain || logoDomain(url);
  const [bad, setBad] = useState(false);
  const local = d && LOGOS.has(d);
  if (!d || bad) return <span className="unilogo mono" style={{width:size, height:size, fontSize:Math.round(size * 0.38)}} aria-hidden="true">{initials(name)}</span>;
  const src = local ? `${import.meta.env.BASE_URL}logos/${d}.webp` : `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=64`;
  return (
    <img className="unilogo" src={src} width={size} height={size} alt="" aria-hidden="true" loading="lazy" decoding="async" referrerPolicy="no-referrer"
      onError={() => setBad(true)} onLoad={e => { if (e.currentTarget.naturalWidth < 24) setBad(true); }} />
  );
}
