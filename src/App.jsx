import { lazy, Suspense } from 'react';
import { RouteContext, useHashRoute } from './hooks/useHashRoute.js';
import Home from './views/Home.jsx';
import TestView from './views/TestView.jsx';
import Loading from './components/Loading.jsx';

/* The landing page and the test load at once; every other screen downloads its code when it is opened. */
const Result = lazy(() => import('./views/Result.jsx'));
const Plan = lazy(() => import('./views/Plan.jsx'));
const List = lazy(() => import('./views/List.jsx'));
const Docs = lazy(() => import('./views/Docs.jsx'));
const Grants = lazy(() => import('./views/Grants.jsx'));
const Care = lazy(() => import('./views/Care.jsx'));
const Chat = lazy(() => import('./views/Chat.jsx'));
const Letter = lazy(() => import('./views/Letter.jsx'));
const Alerts = lazy(() => import('./views/Alerts.jsx'));
const News = lazy(() => import('./views/News.jsx'));
const Stories = lazy(() => import('./views/Stories.jsx'));
const About = lazy(() => import('./views/About.jsx'));
const Family = lazy(() => import('./views/Family.jsx'));   // #family/<token>: the parent's read-only page
const Unis = lazy(() => import('./views/Unis.jsx'));   // carries the ~10 000-university world list, so only on demand

/* home = landing before the test, personal account after it. */
const VIEWS = {home:Home, test:TestView, result:Result, plan:Plan, list:List, docs:Docs, grants:Grants, care:Care, koyan:Chat, letter:Letter, alerts:Alerts,
  news:News, unis:Unis, stories:Stories, family:Family, about:About};
const NAMES = Object.keys(VIEWS);

export default function App(){
  const view = useHashRoute(NAMES);
  const View = VIEWS[view];
  return <RouteContext.Provider value={view}><Suspense fallback={<Loading />}><View /></Suspense></RouteContext.Provider>;
}
