/* Google sign-in and per-user storage through Firebase. Loaded only on the standalone site, never inside Claude. */
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';

export function createCloud(config){
  const app = getApps().length ? getApp() : initializeApp(config);   // analytics may have started the app already
  const auth = getAuth(app);
  const db = getFirestore(app);
  return {
    onUser: cb => onAuthStateChanged(auth, cb),
    signIn: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signOut: () => signOut(auth),
    /* The signed-in user once Firebase has restored a saved session (null when nobody is signed in). */
    currentUser: () => auth.authStateReady().then(() => auth.currentUser),
    /* Short-lived proof of sign-in for the Қоян chat function. */
    idToken: () => auth.currentUser ? auth.currentUser.getIdToken() : Promise.reject(new Error('signed-out')),
    /* One document per student: users/{uid}. Firestore rules let only that student read or write it. */
    load: async uid => { const s = await getDoc(doc(db, 'users', uid)); return s.exists() ? s.data() : null; },
    save: (uid, data) => setDoc(doc(db, 'users', uid), data)
  };
}
