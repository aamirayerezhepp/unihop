/* Loaded on demand by analytics.js after the page has loaded. Google signals and ad personalisation are off. */
import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAnalytics, isSupported, logEvent } from 'firebase/analytics';

export async function startAnalytics(config, debug = false){
  if (!(await isSupported())) return null;
  const app = getApps().length ? getApp() : initializeApp(config);
  const analytics = initializeAnalytics(app, {config:{page_location:location.origin + location.pathname, allow_google_signals:false, allow_ad_personalization_signals:false, ...(debug ? {debug_mode:true} : {})}});
  return (name, params) => logEvent(analytics, name, params);
}
