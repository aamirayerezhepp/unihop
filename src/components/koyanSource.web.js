/* Where Қоян's pictures come from on the website: files in public/koyan (WebP, PNG as a fallback), two sizes.
   The Claude-artifact build swaps this module for koyanSource.artifact.js (see vite.config.js). */
const POSES = ['idle', 'joy', 'question', 'graduate', 'support', 'laptop', 'travel', 'celebrate', 'love', 'backpack'];
const base = `${import.meta.env.BASE_URL}koyan/`;

export function koyanSource(pose){
  const p = POSES.includes(pose) ? pose : 'idle';
  const set = ext => `${base}${p}-s.${ext} 128w, ${base}${p}.${ext} 255w`;
  return {webpSet:set('webp'), pngSet:set('png'), src:`${base}${p}.png`};
}
