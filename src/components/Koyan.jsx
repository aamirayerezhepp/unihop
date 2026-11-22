import { koyanSource } from '@koyan-source';

/* The mascot Қоян. Poses: idle, joy, question, graduate, support, laptop, travel, celebrate, love, backpack.
   On the website the pictures are WebP files (PNG fallback) in two sizes; in the Claude artifact they are built in.
   width/height stay set so the layout does not jump; `priority` is for Қоян on the first screen of the landing page. */
export default function Koyan({ pose = 'idle', size = 120, alt = '', priority = false }){
  const s = koyanSource(pose);
  const lazy = priority ? {loading:'eager', fetchpriority:'high'} : {loading:'lazy'};
  const img = <img className="koyan" src={s.src} srcSet={s.pngSet || undefined} sizes={s.pngSet ? `${size}px` : undefined}
    width={size} height={size} alt={alt} decoding={priority ? 'auto' : 'async'} {...lazy} />;
  if (!s.webpSet) return img;
  return <picture className="koyan-pic"><source type="image/webp" srcSet={s.webpSet} sizes={`${size}px`} />{img}</picture>;
}
