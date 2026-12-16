import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { empty, loadLocal, saveLocal, migrate } from '../lib/storage.js';
import { hasData, rulesText } from '../lib/logic.js';
import { DOC_STATES } from '../data/docs.js';
import { translate, pick } from '../i18n/strings.js';
import { uid, isoOf, today as todayDate } from '../lib/dates.js';
import { toProfile, freshAnswers } from '../data/questions.js';
import { go } from '../hooks/useHashRoute.js';
import { googleEnabled, loadCloud } from '../lib/account.js';
import { KOYAN_URL, koyanStatus, askKoyan as askKoyanApi } from '../lib/koyanClient.js';
import { evaluate } from '../lib/match.js';
import { track, initAnalytics } from '../lib/analytics.js';
import { programById, LANGS } from '../data/programs.js';
import { COUNTRIES, FIELDS } from '../data/reference.js';
import { isCrisis, CRISIS_TEXT } from '../../server/src/crisis.js';
import { letterPrompt, carePrompt } from '../../server/src/prompt.js';
import { programText } from '../../server/src/retrieve.js';

/* Remembers (in this browser only) that someone signed in with Google here, so Firebase loads on the next visit. */
const SIGNED_KEY = 'unihop-google';
const wasSignedIn = () => { try { return localStorage.getItem(SIGNED_KEY) === '1'; } catch (e) { return false; } };
const markSignedIn = on => { try { if (on) localStorage.setItem(SIGNED_KEY, '1'); else localStorage.removeItem(SIGNED_KEY); } catch (e) { /* private mode */ } };

/* Without the failed question at the end, so "Try again" doesn't repeat it. */
const dropLastQuestion = (turns, text) => {
  const i = turns.map(t => t.role === 'user' && t.content === text).lastIndexOf(true);
  return i >= 0 ? turns.slice(0, i) : turns;
};
/* The site's own matching for the saved programmes, so Қоян explains the result rather than inventing one. */
const matchSummary = st => !st.profile ? [] : st.apps.filter(a => a.programId && programById(a.programId)).slice(0, 5).map(a => {
  const r = evaluate(programById(a.programId), st.profile);
  return {id:a.programId, adm:r.adm.status, fund:r.fund.status, miss:[...r.adm.miss, ...r.fund.miss].map(x => x.ru), improve:[...r.adm.improve, ...r.fund.improve].map(x => x.ru)};
});

/* Inside a Claude artifact there is no server: the letter coach and support use the same instructions, built here. */
const NAMES = {
  home:Object.fromEntries(Object.entries(COUNTRIES).map(([k, v]) => [k, v.ru])),
  fields:Object.fromEntries(FIELDS.map(([k, v]) => [k, {ru:v.ru}])),
  langs:Object.fromEntries(Object.entries(LANGS).map(([k, v]) => [k, {ru:v.ru}]))
};
function artifactRules(st, mode, lastText){
  if (mode === 'koyan') return rulesText(st);
  const day = isoOf(todayDate);
  if (mode === 'care') {
    const lc = st.checkins.length ? st.checkins[st.checkins.length - 1] : null;
    return carePrompt({lang:st.lang, today:day, profile:st.profile, checkin:lc});
  }
  const progs = st.apps.filter(a => a.programId).map(a => programById(a.programId)).filter(Boolean).slice(0, 4);
  return letterPrompt({lang:st.lang, today:day, profile:st.profile, names:NAMES, draftChars:(lastText || '').trim().length,
    apps:st.apps.map(a => ({name:a.name, programId:a.programId, deadline:a.deadline})),
    context:progs.length ? 'ПРОВЕРЕННЫЕ ПРОГРАММЫ:\n' + progs.map(programText).join('\n\n') : 'Ученик ещё не сохранил программы.'});
}

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const clone = o => JSON.parse(JSON.stringify(o));
const DB_FATAL = ['invalid_argument', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'];
const CHAT_OFF = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];

export function AppStateProvider({ children }){
  /* ---- student data: browser copy + private cloud copy when the artifact runtime offers it ---- */
  const [state, setState] = useState(() => loadLocal() || empty());
  const [localOK, setLocalOK] = useState(true);
  const [cloudOn, setCloudOn] = useState(false);
  const cloud = useRef(null), chain = useRef(Promise.resolve()), timer = useRef(null);
  const firstRun = useRef(true), skipCloud = useRef(false);

  const update = useCallback(fn => setState(prev => { const next = clone(prev); fn(next); return next; }), []);

  /* Google account (standalone site only): one Firestore document per student. */
  const gcloud = useRef(null), guid = useRef(null), gtimer = useRef(null);
  const [account, setAccount] = useState({status:'off', user:null, errKey:''});

  useEffect(() => {
    if (firstRun.current) { firstRun.current = false; return; }
    setLocalOK(saveLocal(state));
    if (guid.current && gcloud.current) {
      if (skipCloud.current) { skipCloud.current = false; return; }
      clearTimeout(gtimer.current);
      const uid = guid.current, body = clone(state);
      gtimer.current = setTimeout(() => { gcloud.current.save(uid, body).catch(() => {}); }, 700);
      return;
    }
    if (!cloud.current) return;
    if (skipCloud.current) { skipCloud.current = false; return; }
    clearTimeout(timer.current);
    const body = clone(state);
    timer.current = setTimeout(() => {
      chain.current = chain.current.then(() => cloud.current && cloud.current.set(body)).catch(e => {
        if (e && DB_FATAL.includes(e.code)) { cloud.current = null; setCloudOn(false); }
      });
    }, 700);
  }, [state]);

  /* ---- language ---- */
  const lang = ['kz', 'en'].includes(state.lang) ? state.lang : 'ru';
  useEffect(() => { document.documentElement.lang = lang === 'kz' ? 'kk' : lang; document.title = translate(lang, 'meta.title'); }, [lang]);
  const t = useCallback((key, ...args) => translate(lang, key, ...args), [lang]);
  const L = useCallback(v => pick(lang, v), [lang]);
  const setLang = useCallback(l => update(s => { s.lang = l; }), [update]);

  /* ---- Claude runtime: chat model + private storage. Absent outside an artifact viewer. ---- */
  const [sample, setSample] = useState(null);
  const [chatAvail, setChatAvail] = useState(null); // null = still checking
  /* On the standalone site the chat goes through our server on Render (Kimi); "configured" is asked once, which also wakes the server. */
  const webChat = !!KOYAN_URL && googleEnabled();
  useEffect(() => {
    const c = window.claude;
    if (!c || typeof c.use !== 'function') {
      if (webChat) koyanStatus().then(setChatAvail); else setChatAvail(false);
      return;
    }
    c.use('sample').then(s => { setSample(() => s); setChatAvail(!!s); }).catch(() => setChatAvail(false));
    (async () => {
      try {
        const [user, db] = await Promise.all([c.use('user'), c.use('db')]);
        if (!user || !db) return;
        const id = await user.id();
        if (!id) return;
        const ref = db.doc('data/users/' + id + '/state');
        let tm;
        const snap = await Promise.race([ref.get(), new Promise((_, rej) => { tm = setTimeout(() => rej({code:'timeout'}), 10000); })]);
        clearTimeout(tm);
        cloud.current = ref; setCloudOn(true);
        if (snap.exists) {
          const d = migrate(clone(snap.data()));
          if (d) { skipCloud.current = true; setState(d); return; }
        }
        setState(prev => hasData(prev) ? clone(prev) : prev); // first visit with an account: upload the browser copy
      } catch (e) { /* stays in this browser */ }
    })();
  }, []);

  useEffect(() => { initAnalytics(); }, []);

  /* Firebase (~100 KB) is downloaded only when it is needed: for students who signed in before (to restore the session),
     or when someone reaches for "Sign in with Google" (hover/focus/touch starts the download, the click signs in). */
  const cloudPromise = useRef(null);
  const startCloud = useCallback(() => {
    if (cloudPromise.current) return cloudPromise.current;
    cloudPromise.current = loadCloud().then(c => {
      gcloud.current = c;
      c.onUser(async u => {
        markSignedIn(!!u);
        if (!u) { guid.current = null; setAccount({status:'signedOut', user:null, errKey:''}); return; }
        setAccount({status:'signedIn', user:{name:u.displayName || '', email:u.email || ''}, errKey:''});
        let saved = null;
        try { saved = migrate(await c.load(u.uid)); } catch (e) { /* offline: keep the browser copy */ }
        guid.current = u.uid;
        if (saved && saved.profile) { skipCloud.current = true; setState(saved); return; }
        // New account: keep what the student just did here, add their first name, and upload it.
        setState(prev => { const next = clone(prev); if (!next.name && u.displayName) next.name = u.displayName.split(' ')[0]; return next; });
      });
      return c;
    }).catch(e => { cloudPromise.current = null; throw e; });
    return cloudPromise.current;
  }, []);
  const prepareGoogle = useCallback(() => { if (googleEnabled()) startCloud().catch(() => {}); }, [startCloud]);

  useEffect(() => {
    if (!googleEnabled()) return;
    const restore = () => { setAccount(a => ({...a, status:'loading'})); startCloud().catch(() => setAccount({status:'signedOut', user:null, errKey:''})); };
    if (wasSignedIn()) return restore();
    setAccount({status:'signedOut', user:null, errKey:''});
    // Signed in before this version of the site: Firebase keeps the session in this IndexedDB database.
    try {
      if (indexedDB.databases) indexedDB.databases().then(dbs => { if (dbs.some(d => d.name === 'firebaseLocalStorageDb')) restore(); }).catch(() => {});
    } catch (e) { /* no IndexedDB */ }
  }, []);

  const signInGoogle = useCallback(async () => {
    setAccount(a => ({...a, errKey:''}));
    let c;
    try { c = gcloud.current || await startCloud(); }
    catch (e) { setAccount(a => ({...a, errKey:'acc.err'})); return; }
    try {
      if (await c.currentUser()) return;   // the session was just restored — no need for the Google window
      await c.signIn(); track('sign_in');
    }
    catch (e) {
      const code = (e && e.code) || '';
      if (code.includes('popup-closed') || code.includes('cancelled-popup')) return;
      setAccount(a => ({...a, errKey:code.includes('popup-blocked') ? 'acc.popup' : 'acc.err'}));
    }
  }, [startCloud]);
  /* Signing out also clears this browser, so the next person on a shared computer starts clean. */
  const signOutGoogle = useCallback(async () => {
    if (!gcloud.current) return;
    guid.current = null;
    markSignedIn(false);
    await gcloud.current.signOut().catch(() => {});
    setState(prev => empty(prev.lang));
    setTest(null);
    go('home');
  }, []);

  /* ---- chances test progress (shared by the landing page and #test) ---- */
  const [test, setTest] = useState(null);
  const startTest = useCallback(prefill => setTest({key:null, a:clone(prefill || freshAnswers(state))}), [state]);
  const finishTest = useCallback(a => {
    update(s => { s.profile = toProfile(a); });
    try { sessionStorage.setItem('unihop-test-finished', '1'); } catch (e) { /* private mode */ }
    setTest(null);
    go('result');
  }, [update]);

  /* ---- data actions ---- */
  const toggleTask = useCallback((id, alias) => update(s => { if (s.done[id] || (alias && s.done[alias])) { delete s.done[id]; if (alias) delete s.done[alias]; } else s.done[id] = true; }), [update]);
  const cycleDoc = useCallback(id => update(s => {
    s.docs = s.docs || {};
    const cur = DOC_STATES.indexOf(s.docs[id] || 'todo');
    s.docs[id] = DOC_STATES[(cur + 1) % DOC_STATES.length];
  }), [update]);
  const addApp = useCallback(app => {
    if ((app.kind || 'uni') === 'uni') track('program_save');
    update(s => { s.apps.push({id:uid(), status:'prep', checks:{}, deadline:'', basket:'', kind:'uni', ...app}); });
  }, [update]);
  const resetAll = useCallback(() => { setState(prev => empty(prev.lang)); setTest(null); }, []);

  /* ---- three assistants, one conversation each (kept in memory only):
     koyan — questions about admission; letter — motivation-letter coach; care — support ---- */
  const EMPTY_CHAT = {turns:[], busy:false, errKey:'', retry:''};
  const [chats, setChats] = useState({koyan:EMPTY_CHAT, letter:EMPTY_CHAT, care:EMPTY_CHAT});
  const chatsRef = useRef(chats); chatsRef.current = chats;
  const stateRef = useRef(state); stateRef.current = state;
  const ctlRef = useRef({}), focusRef = useRef([]);

  const sendChat = useCallback(async (raw, {retry = false, mode = 'koyan', focus = null} = {}) => {
    const text = (raw || '').trim();
    const cur = chatsRef.current[mode];
    if (!text || cur.busy) return;
    if (!retry) track('koyan_message', {mode:mode === 'koyan' ? 'chat' : mode});
    const setChat = fn => setChats(all => ({...all, [mode]:fn(all[mode])}));
    // A retry replaces the failed question instead of adding it twice.
    const base = retry ? dropLastQuestion(cur.turns, text) : cur.turns;
    const userTurn = {id:uid(), role:'user', content:text};
    const lang0 = stateRef.current.lang || 'ru';

    /* crisis words: help numbers at once, in the browser — works even when the server is asleep or down */
    if (isCrisis(text)) {
      setChat(c => ({...c, errKey:'', retry:'', turns:[...base, userTurn, {id:uid(), role:'assistant', content:CRISIS_TEXT[lang0] || CRISIS_TEXT.ru, crisis:true, local:true}]}));
      return;
    }
    if (!chatAvail) return;
    const pid = uid();
    let hist = [...base, userTurn].filter(t => !t.pending && !t.local && t.content).slice(-16);
    while (hist.length && hist[0].role !== 'user') hist.shift();
    chatsRef.current = {...chatsRef.current, [mode]:{...cur, busy:true}};
    setChat(c => ({...c, errKey:'', retry:'', busy:true, turns:[...base, userTurn, {id:pid, role:'assistant', content:'', pending:true}]}));
    const patch = p => setChat(c => ({...c, turns:c.turns.map(t => t.id === pid ? {...t, ...p} : t)}));
    const ctl = new AbortController(); ctlRef.current[mode] = ctl;

    if (!sample) {
      /* standalone site: our server -> Kimi */
      let acc = '';
      try {
        const token = await gcloud.current.idToken();
        const st = stateRef.current;
        const lc = st.checkins.length ? st.checkins[st.checkins.length - 1] : null;
        const payload = {mode, lang:st.lang || 'ru', profile:st.profile, apps:st.apps.map(a => ({name:a.name, programId:a.programId || null, deadline:a.deadline || ''})),
          matches:mode === 'koyan' ? matchSummary(st) : undefined, focus:focus || (mode === 'koyan' ? focusRef.current : []),
          checkin:mode === 'care' && lc ? {mood:lc.mood, sleep:lc.sleep, stress:lc.stress, support:lc.support} : undefined,
          messages:hist.map(t => ({role:t.role, content:t.content}))};
        if (mode === 'koyan') focusRef.current = [];
        const r = await askKoyanApi({token, payload, signal:ctl.signal, onDelta:d => { acc += d; patch({content:acc}); }});
        patch({content:acc, pending:false, sources:r.sources, noteKey:r.truncated ? 'chat.truncated' : ''});
      } catch (e) {
        const code = (e && e.code) || 'net';
        if (code === 'cancelled') {
          if (acc) patch({pending:false, noteKey:'chat.stopped'}); else setChat(c => ({...c, turns:c.turns.filter(t => t.id !== pid)}));
        } else {
          if (code === 'not_configured') setChatAvail(false);
          const errKey = 'chat.err.' + (['budget', 'limit', 'busy', 'balance', 'unavailable', 'net', 'concurrent', 'input', 'auth', 'filter'].includes(code) ? code : 'unavailable');
          setChat(c => ({...c, errKey, retry:['input', 'filter', 'budget', 'limit', 'balance'].includes(code) ? '' : text,
            turns:acc ? c.turns.map(t => t.id === pid ? {...t, pending:false, noteKey:'chat.cut'} : t) : c.turns.filter(t => t.id !== pid)}));
        }
      } finally {
        ctlRef.current[mode] = null;
        setChat(c => ({...c, busy:false}));
      }
      return;
    }

    /* inside a Claude artifact: the same instructions, built in the browser */
    const input = [{role:'user', content:artifactRules(stateRef.current, mode, text)}, ...hist.map(t => ({role:t.role, content:t.content}))];
    try {
      const r = await sample(input, {cache:false, signal:ctl.signal, onText:({text}) => patch({content:text})});
      patch({content:r.text, pending:false, noteKey:r.truncated ? 'chat.truncated' : ''});
    } catch (e) {
      const code = e && e.code;
      let content = (e && e.text) || '', errKey = '', extra = {};
      if (code === 'cancelled') { /* keep what was written */ }
      else if (CHAT_OFF.includes(code)) { setChatAvail(false); content = ''; }
      else if (code === 'refused') { content = ''; errKey = 'chat.refused'; }
      else if (code === 'rate_limited') errKey = 'chat.rate';
      else if (code === 'session_expired') errKey = 'chat.session';
      else { errKey = 'chat.net'; if (content) extra.noteKey = 'chat.cut'; }
      setChat(c => ({...c, errKey, retry:errKey && errKey !== 'chat.refused' ? text : '', turns:content ? c.turns.map(t => t.id === pid ? {...t, ...extra, content, pending:false} : t) : c.turns.filter(t => t.id !== pid)}));
    } finally {
      ctlRef.current[mode] = null;
      setChat(c => ({...c, busy:false}));
    }
  }, [sample, chatAvail]);
  const stopChat = useCallback((mode = 'koyan') => { if (ctlRef.current[mode]) ctlRef.current[mode].abort(); }, []);
  const chat = chats.koyan;
  /* "Ask Қоян" buttons elsewhere put a ready question into the chat box (and tell the server which programme it is about). */
  const [chatDraft, setChatDraft] = useState('');
  const askKoyan = useCallback((text, programId) => { setChatDraft(text); focusRef.current = programId ? [programId] : []; go('koyan'); }, []);

  const mode = account.status === 'signedIn' ? 'google' : cloudOn ? 'cloud' : hasData(state) && localOK ? 'local' : 'none';

  const idToken = useCallback(() => gcloud.current ? gcloud.current.idToken() : Promise.reject(new Error('signed-out')), []);

  const value = useMemo(() => ({
    state, update, mode, lang, t, L, setLang,
    toggleTask, cycleDoc, addApp, resetAll,
    test, setTest, startTest, finishTest,
    chat, chats, chatAvail, sendChat, stopChat, chatDraft, setChatDraft, askKoyan,
    account, signInGoogle, signOutGoogle, prepareGoogle, idToken
  }), [state, update, mode, lang, t, L, setLang, toggleTask, cycleDoc, addApp, resetAll, test, startTest, finishTest, chat, chats, chatAvail, sendChat, stopChat, chatDraft, askKoyan, account, signInGoogle, signOutGoogle, prepareGoogle, idToken]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
