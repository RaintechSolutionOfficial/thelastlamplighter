/**
 * Google sign-in and cloud copy of the save, through Firebase.
 * Local storage stays the primary copy: play works offline, and being signed out changes nothing.
 * Until FIREBASE_CONFIG below holds a real project's values, every function here is a quiet no-op
 * and the game falls back to the host database (on claude.ai) or to this browser only.
 * Add ?emu to the address to talk to the local Firebase emulators instead of the real project.
 */
import { mergeSaves, readSave, type Save } from './save.ts';

/** A web app's Firebase config is public by design; the security rules in firestore.rules are what protect the data.
 *  Fill these in from Firebase console → Project settings → Your apps → Web app (or `firebase apps:sdkconfig web <id>`),
 *  and restrict the API key by HTTP referrer in Google Cloud console. */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyAmaKgvatlWEiZGlLCyDvqvpr5Ug8z_brg',
  authDomain: 'thelastlamplighter-butter.firebaseapp.com',
  projectId: 'thelastlamplighter-butter',
  storageBucket: 'thelastlamplighter-butter.firebasestorage.app',
  messagingSenderId: '172493531942',
  appId: '1:172493531942:web:11b9ed98aaf0e2966a6fe7',
};

export interface CloudUser { uid: string; name: string; email: string; provider?: string }
export const cloudConfigured = (): boolean => !!(FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId);

let user: CloudUser | null = null;
let auth: any = null, db: any = null, sdkReady: Promise<void> | null = null, initReady: Promise<{ db: any; uid: string } | null> | null = null;
let pushTimer: ReturnType<typeof setTimeout> | null = null, dirty: Save | null = null, pushing = false, lastSent = '', retried = false;
// Email sign-in attempts back off locally (Firebase also rate-limits server-side; this keeps the button honest):
// after 4 failures the wait doubles from 1s up to 5 minutes. Persisted so a reload does not reset it.
const THROTTLE = 'lamplighter-cloud-throttle';
type Tries = { n: number; until: number };
const loadTries = (): Tries => { try { const t = JSON.parse(localStorage.getItem(THROTTLE) || 'null'); return t && typeof t.n === 'number' ? { n: t.n, until: +t.until || 0 } : { n: 0, until: 0 }; } catch { return { n: 0, until: 0 }; } };
const saveTries = (t: Tries): void => { try { localStorage.setItem(THROTTLE, JSON.stringify(t)); } catch { /* private mode */ } };
let tries: Tries | null = null;
const throttled = (): boolean => { tries ??= loadTries(); return Date.now() < tries.until; };
const failTry = (): void => { tries ??= loadTries(); tries.n++; if (tries.n >= 4) tries.until = Date.now() + Math.min(300_000, 1000 * 2 ** (tries.n - 3)); saveTries(tries); };
const okTry = (): void => { tries = { n: 0, until: 0 }; saveTries(tries); };
/** Set once a player has signed in here, so later visits restore the session. Without it the SDK is never downloaded. */
const FLAG = 'lamplighter-cloud-on';
const flag = (): boolean => { try { return !!localStorage.getItem(FLAG); } catch { return false; } };
const setFlag = (on: boolean): void => { try { on ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG); } catch { /* private mode */ } };
/** Who was signed in last time, kept only so the buttons can say so at once. Never trusted for data: sync always needs the live session. */
const HINT = 'lamplighter-cloud-user';
export function cloudHint(): CloudUser | null {
  try { const h = JSON.parse(localStorage.getItem(HINT) || 'null'); return h && typeof h.uid === 'string' ? { uid: h.uid, name: String(h.name || ''), email: String(h.email || ''), provider: typeof h.provider === 'string' ? h.provider : undefined } : null; } catch { return null; }
}
const setHint = (u: CloudUser | null): void => { try { u ? localStorage.setItem(HINT, JSON.stringify(u)) : localStorage.removeItem(HINT); } catch { /* private mode */ } };

const loadScript = (src: string): Promise<void> => new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.src = src; s.onload = () => resolve(); s.onerror = () => reject(new Error('script'));
  document.head.append(s);
});
const emu = (): boolean => new URLSearchParams(location.search).has('emu');
function ensureSdk(): Promise<void> {
  if (sdkReady) return sdkReady;
  sdkReady = (async () => {
    const fb: any = (window as any).firebase;
    if (!fb) {
      const v = '10.12.2', base = `https://www.gstatic.com/firebasejs/${v}/`;
      await loadScript(base + 'firebase-app-compat.js');
      await loadScript(base + 'firebase-auth-compat.js');
      await loadScript(base + 'firebase-firestore-compat.js');
    }
    const f: any = (window as any).firebase;
    if (!f?.initializeApp) throw new Error('firebase sdk');
    if (!(f.apps?.length)) {
      f.initializeApp(FIREBASE_CONFIG);
      auth = f.auth(); db = f.firestore();
      try { await auth.setPersistence(f.auth.Auth.Persistence.LOCAL); } catch { /* already chosen, or storage unavailable */ }
      if (emu()) { try { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); } catch { /* already connected */ } }
    } else { auth ??= f.auth(); db ??= f.firestore(); }
  })();
  sdkReady.catch(() => { sdkReady = null; }); // a failed download must not poison every later attempt
  return sdkReady;
}
const who = (u: any): CloudUser => ({ uid: u.uid, name: u.displayName || (typeof u.email === 'string' ? u.email.split('@')[0] : ''), email: u.email || '', provider: u.providerData?.[0]?.providerId });

/** Restores a signed-in session (Firebase persists it). Resolves null when signed out or not configured. Never throws. */
export function cloudInit(): Promise<{ db: any; uid: string } | null> {
  if (!cloudConfigured() && !emu()) return Promise.resolve(null);
  if (!(window as any).firebase && !flag() && !emu()) return Promise.resolve(null);
  initReady ??= (async () => {
    try {
      await ensureSdk();
      return await new Promise<{ db: any; uid: string } | null>(resolve => {
        try { auth.getRedirectResult?.().catch(() => {}); } catch { /* no redirect pending */ }
        let done = false;
        const finish = (u: any): void => { if (done) return; done = true; try { un(); } catch { /* gone */ } user = u ? who(u) : null; if (u) { setFlag(true); setHint(user); } else { setFlag(false); setHint(null); } clearTimeout(timer); resolve(u ? { db, uid: u.uid } : null); };
        // The first emission can be a premature null while persisted storage is still loading: give a real user a moment to arrive.
        const timer = setTimeout(() => finish(null), 2500);
        const un = auth.onAuthStateChanged((u: any) => { if (u) finish(u); }, () => finish(null));
      });
    } catch { return null; }
  })();
  return initReady;
}
export const cloudUser = (): CloudUser | null => user;

/** Google sign-in popup (redirect fallback when the popup is blocked). Throws the Firebase error so callers can say what went wrong. */
export async function cloudSignIn(): Promise<CloudUser | null> {
  if (!cloudConfigured() && !emu()) return null;
  await ensureSdk();
  const f: any = (window as any).firebase;
  try {
    const cred = await auth.signInWithPopup(new f.auth.GoogleAuthProvider());
    user = cred?.user ? who(cred.user) : null;
    if (user) { setFlag(true); setHint(user); }
    initReady = Promise.resolve(user ? { db, uid: user.uid } : null);
    return user;
  } catch (e: any) {
    const code = e?.code || '';
    if (code === 'auth/popup-blocked' || code === 'auth/cancelled-popup-request') {
      try { await auth.signInWithRedirect(new f.auth.GoogleAuthProvider()); } catch { /* the throw below still reports it */ }
    }
    throw e;
  }
}
/** Full-page redirect sign-in (the fallback when no popup or new tab is allowed). Lands back on the game signed in. */
export async function cloudSignInRedirect(): Promise<void> {
  if (!cloudConfigured() && !emu()) return;
  await ensureSdk();
  const f: any = (window as any).firebase;
  try { localStorage.setItem('lamplighter-cloud-redirect', '1'); } catch { /* private mode */ }
  await auth.signInWithRedirect(new f.auth.GoogleAuthProvider());
}
/** What a sign-in failure means, in words a player can act on. */
export function cloudErrorText(e: any): string {
  const code = typeof e?.code === 'string' ? e.code : '';
  if (code === 'auth/operation-not-allowed') return 'This sign-in method is not enabled for this project yet.';
  if (code === 'auth/unauthorized-domain') return 'This site is not authorized for sign-in yet.';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return 'Sign-in cancelled.';
  if (code === 'auth/network-request-failed') return 'No connection to Google. Check your internet and try again.';
  if (code === 'auth/popup-blocked') return 'The sign-in window was blocked. Allowing popups for this site fixes it.';
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') return 'Wrong email or password.';
  if (code === 'auth/user-not-found') return 'No account with that email yet. Use Create account.';
  if (code === 'auth/email-already-in-use') return 'That email already has an account. Use Sign in.';
  if (code === 'auth/weak-password') return 'Password is too weak — use at least 6 characters.';
  if (code === 'auth/invalid-email') return 'That email does not look right.';
  if (code === 'auth/too-many-requests') return 'Too many tries. Wait a moment and try again.';
  if (code === 'auth/user-disabled') return 'This account has been disabled.';
  return 'Sign-in did not work' + (code ? ` (${code})` : '') + '. Try again in a moment.';
}
function signedIn(cred: any): CloudUser | null {
  user = cred?.user ? who(cred.user) : null;
  if (user) { setFlag(true); setHint(user); }
  initReady = Promise.resolve(user ? { db, uid: user.uid } : null);
  return user;
}
/** Email + password sign-in. Throws the Firebase error on failure. */
export async function cloudSignInEmail(email: string, password: string): Promise<CloudUser | null> {
  if (!cloudConfigured() && !emu()) return null;
  if (throttled()) throw { code: 'auth/too-many-requests' };
  await ensureSdk();
  try { const u = signedIn(await auth.signInWithEmailAndPassword(email, password)); okTry(); return u; }
  catch (e) { failTry(); throw e; }
}
/** Creates an email account (and signs into it). Throws the Firebase error on failure. */
export async function cloudCreateEmail(email: string, password: string): Promise<CloudUser | null> {
  if (!cloudConfigured() && !emu()) return null;
  if (throttled()) throw { code: 'auth/too-many-requests' };
  await ensureSdk();
  try {
    const cred = await auth.createUserWithEmailAndPassword(email, password);
    try { await cred.user.updateProfile({ displayName: email.split('@')[0] }); } catch { /* name is cosmetic */ }
    const u = signedIn(cred); okTry(); return u;
  } catch (e) { failTry(); throw e; }
}
/** Sends a password-reset email. Throws the Firebase error on failure. */
export async function cloudResetEmail(email: string): Promise<void> {
  if (!cloudConfigured() && !emu()) throw new Error('not-configured');
  await ensureSdk();
  await auth.sendPasswordResetEmail(email);
}
export async function cloudSignOut(): Promise<void> {
  try { await auth?.signOut(); } catch { /* already out */ }
  user = null; setFlag(false); setHint(null); initReady = Promise.resolve(null);
}

/** Queues an upload of the latest save. Debounced; a no-op unless signed in. Failures stay queued for the next store(). */
export function cloudPush(save: Save): void {
  if (!user || !db) return;
  dirty = save;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { void upload(); }, 1500);
}
async function upload(): Promise<void> {
  if (pushing || !user || !db || !dirty) return;
  pushing = true;
  const s = dirty; dirty = null;
  const body = JSON.stringify(s);
  if (body === lastSent) { pushing = false; return; } // unchanged since the last successful upload: spend no writes
  try { await db.doc('users/' + user.uid).set({ save: s, at: s.at }); lastSent = body; retried = false; }
  catch {
    dirty = s;
    if (!retried) { retried = true; setTimeout(() => { void upload(); }, 5000); } // one automatic retry, then wait for the next store()
  }
  finally { pushing = false; if (dirty && !pushTimer) void upload(); }
}
/** Downloads the cloud copy, merges it with the local save (nothing earned is lost), uploads the merge and returns it. */
export async function cloudPullMerge(local: Save): Promise<Save> {
  if (!user || !db) return local;
  try {
    const ref = db.doc('users/' + user.uid), snap = await ref.get();
    if (!snap.exists) { await ref.set({ save: local, at: local.at }); return local; }
    const data = snap.data() || {};
    if (JSON.stringify(data.save || {}).length > 900_000) return local; // not a save of this game; keep the local one
    const remote = readSave(JSON.stringify(data.save || {}));
    const merged = mergeSaves(local, remote);
    await ref.set({ save: merged, at: merged.at });
    return merged;
  } catch { return local; }
}
// A save earned in the last second before the tab closes still gets its upload.
try { addEventListener('pagehide', () => { if (dirty) void upload(); }); } catch { /* not a browser */ }
