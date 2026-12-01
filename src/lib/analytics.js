/* Anonymous usage statistics (Firebase Analytics / GA4). Only these six events, only these parameters —
   never names, emails, scores, message or letter texts, or user ids.
   Off when VITE_FIREBASE_MEASUREMENT_ID is not set and in the Claude-artifact build. The analytics code itself
   (Firebase + Google's gtag) downloads after the page has loaded, so it never slows down the first screen. */
import { firebaseConfig } from './account.js';

const EVENTS = {
  test_start:[],                              // started the test
  test_finish:['verified', 'preliminary'],    // reached the matches: number of verified programmes and preliminary options
  program_save:[],                            // saved a university / programme to "My list"
  sign_in:[],                                 // signed in with Google
  koyan_message:['mode'],                     // sent a message to Қоян: chat | letter | care
  result_feedback:['value']                   // 👍 / 👎 under the matches: up | down
};
const ALLOWED = {mode:['chat', 'letter', 'care'], value:['up', 'down']};

export const analyticsOn = () => !!(firebaseConfig.measurementId && firebaseConfig.apiKey)
  && import.meta.env.MODE !== 'artifact' && typeof window !== 'undefined' && !window.claude;

/* The parent's page (#family/<token>) is never counted, and its address (with the token) never reaches the statistics:
   ga-disable-… is Google's own switch, set before gtag hears about the address change. */
const isFamily = () => /^#family(\/|$)/.test(location.hash);
const guard = () => { window['ga-disable-' + firebaseConfig.measurementId] = isFamily(); };
if (analyticsOn()) { guard(); window.addEventListener('hashchange', guard); }

let send = null, queue = [], started = false;

function start(){
  if (started) return;
  started = true;
  const debug = /[?&]ga_debug=1\b/.test(location.search);   // https://unihop-88ba6.web.app/?ga_debug=1 → Firebase DebugView
  const go = () => import('./firebaseAnalytics.js')
    .then(m => m.startAnalytics(firebaseConfig, debug))
    .then(fn => { if (!fn) { queue = []; return; } send = fn; queue.splice(0).forEach(([n, p]) => fn(n, p)); })
    .catch(() => { queue = []; });
  const later = cb => (window.requestIdleCallback ? window.requestIdleCallback(cb, {timeout:4000}) : setTimeout(cb, 1500));
  if (document.readyState === 'complete') later(go); else window.addEventListener('load', () => later(go), {once:true});
}

/* Counts a visit (GA4 page view) without blocking anything. Called once at start-up. */
export function initAnalytics(){ if (analyticsOn() && !isFamily()) start(); }

export function track(name, params = {}){
  if (!analyticsOn() || !EVENTS[name] || isFamily()) return;
  const clean = {};
  for (const k of EVENTS[name]) {
    const v = params[k];
    if (ALLOWED[k] ? ALLOWED[k].includes(v) : Number.isFinite(v)) clean[k] = ALLOWED[k] ? v : Math.max(0, Math.round(v));
  }
  if (send) send(name, clean); else { queue.push([name, clean]); start(); }
}

/* Once per browser tab session, e.g. "started the test". */
export function trackOnce(name, params){
  try { if (sessionStorage.getItem('ev-' + name)) return; sessionStorage.setItem('ev-' + name, '1'); } catch (e) { /* private mode: send anyway */ }
  track(name, params);
}
