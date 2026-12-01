/* What the parent link shows: the plan and its dates, nothing else. Runs on the server (server/family.js), so the student's
   profile, scores, budget, check-ins and letters never leave it. Details of plan steps are left out on purpose: some of them
   quote the student's score. */
import { buildPlan, isDone } from './plan.js';
import { migrate, empty } from './storage.js';

/* Steps whose title contains the student's own result. */
const SAFE_TITLE = {'ielts-retake':{ru:'Пересдать IELTS', kz:'IELTS қайта тапсыру', en:'Retake IELTS'}};
const https = u => typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null;
const cut = v => String(v || '').slice(0, 160);
const text = v => v && typeof v === 'object' ? {ru:cut(v.ru), kz:cut(v.kz), en:cut(v.en)} : cut(v);

export function familyView(raw){
  const st = migrate(raw && typeof raw === 'object' ? JSON.parse(JSON.stringify(raw)) : null);
  if (!st || !st.profile) return {lang:'ru', intake:null, items:[]};
  const state = {...empty('ru'), ...st, done:st.done || {}};
  return {
    lang:['ru', 'kz', 'en'].includes(state.lang) ? state.lang : 'ru',
    intake:Number(state.profile.intake) || null,
    items:buildPlan(state).filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x.date || '')).slice(0, 120).map(x => ({
      kind:x.kind === 'official' ? 'official' : 'prep', title:SAFE_TITLE[x.id] || text(x.title), date:x.date,
      approx:!!x.approx, done:isDone(state, x), info:!!x.info, asap:!!x.asap, src:x.own ? null : https(x.src)
    }))
  };
}
