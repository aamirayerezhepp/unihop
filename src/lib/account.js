/* Google accounts are on when the Firebase web config is set in .env.local (see .env.example),
   except in the Claude-artifact build: Claude pages cannot open Google's sign-in window. */
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || undefined
};

export const googleEnabled = () => !!firebaseConfig.apiKey && import.meta.env.MODE !== 'artifact' && !window.claude;

/* Firebase is a separate chunk, downloaded only when it is needed (see AppState: restore a session or sign in). */
export const loadCloud = () => import('./firebase.js').then(m => m.createCloud(firebaseConfig));
