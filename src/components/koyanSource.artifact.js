/* Claude-artifact build only (vite --mode artifact): the artifact is a single HTML page, so Қоян is built in as base64. */
import { KOYAN_IMG } from '../data/koyanImages.js';

export function koyanSource(pose){
  return {webpSet:null, pngSet:null, src:KOYAN_IMG[pose] || KOYAN_IMG.idle};
}
