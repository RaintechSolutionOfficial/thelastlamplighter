/**
 * Google sign-in and cloud copy of the save, through Firebase.
 * Local storage stays the primary copy: play works offline, and being signed out changes nothing.
 * Until FIREBASE_CONFIG below holds a real project's values, every function here is a quiet no-op
 * and the game falls back to the host database (on claude.ai) or to this browser only.
 * On localhost, add ?emu to the address to talk to the local Firebase emulators instead of the real project.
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
let auth: any = null, db: any = null, sdkReady: Promise<void> | null = null;
/** Whose cloud copy this device has read since the page opened. Until then an upload is merged, never written over what is there. */
let pulled = '';
let pushTimer: ReturnType<typeof setTimeout> | null = null, retryTimer: ReturnType<typeof setTimeout> | null = null, dirty: Save | null = null, pushing = false, lastSent = '', retried = false;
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
/** Set when a player signed out while the library could not be reached: the session it still holds must end before anything else happens. */
const LEFT = 'lamplighter-cloud-left';
const setHint = (u: CloudUser | null): void => { try { u ? localStorage.setItem(HINT, JSON.stringify(u)) : localStorage.removeItem(HINT); } catch { /* private mode */ } };

const loadScript = (src: string): Promise<void> => new Promise((resolve, reject) => {
  const s = document.createElement('script');
  s.async = false; // downloaded side by side, run in order
  s.src = src; s.onload = () => resolve(); s.onerror = () => { s.remove(); reject({ code: 'auth/network-request-failed' }); };
  document.head.append(s);
});
/** Connections drop now and then. A few more tries, each a little later, spare the player most of it. Anything but the connection is passed on at once. */
async function insist<T>(f: () => Promise<T>, tries = 4): Promise<T> {
  for (let i = 1; ; i++) try { return await f(); } catch (e: any) { if (i >= tries || e?.code !== 'auth/network-request-failed') throw e; await new Promise(r => setTimeout(r, 300 * 2 ** i)); }
}
const emu = (): boolean => { try { return /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && new URLSearchParams(location.search).has('emu'); } catch { return false; } };
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
/** Loads Firebase once and waits until it knows who is signed in. From then on `user` follows the session by itself, in every tab. */
function ensureSdk(): Promise<void> {
  if (sdkReady) return sdkReady;
  sdkReady = (async () => {
    const fb = (): any => (window as any).firebase;
    const parts: [string, unknown][] = [['app', fb()?.initializeApp], ['auth', fb()?.auth], ['firestore', fb()?.firestore]];
    for (const [name, there] of parts) if (!there) await insist(() => loadScript(`${SDK}firebase-${name}-compat.js`)); // in order: a half-loaded SDK throws inside itself
    const f = fb();
    if (!f?.auth || !f.firestore) throw { code: 'auth/network-request-failed' };
    if (!f.apps.length) {
      f.initializeApp(FIREBASE_CONFIG);
      if (emu()) { f.auth().useEmulator('http://127.0.0.1:9099'); f.firestore().useEmulator('127.0.0.1', 8080); }
    }
    const a = f.auth();
    try { await a.setPersistence(f.auth.Auth.Persistence.LOCAL); } catch { /* storage unavailable: signed in until the page closes */ }
    await new Promise<void>(known => a.onAuthStateChanged((u: any) => { user = u ? who(u) : null; known(); }, () => known()));
    let left = false; try { left = !!localStorage.getItem(LEFT); } catch { /* private mode */ }
    if (left) { await a.signOut(); user = null; localStorage.removeItem(LEFT); }
    auth = a; db = f.firestore();
  })();
  sdkReady.catch(() => { sdkReady = null; }); // a failed download must not poison every later attempt
  return sdkReady;
}
const who = (u: any): CloudUser => ({ uid: u.uid, name: u.displayName || (typeof u.email === 'string' ? u.email.split('@')[0] : ''), email: u.email || '', provider: u.providerData?.[0]?.providerId });

/** Restores a signed-in session (Firebase persists it). Resolves null when signed out, offline or not configured. Never throws. */
export async function cloudInit(): Promise<{ db: any; uid: string } | null> {
  if (!cloudConfigured() && !emu()) return null;
  if (!sdkReady && !flag() && !emu()) return null;
  try { await ensureSdk(); } catch { return null; } // no connection: the session is still there next time, so nothing is forgotten
  // Another tab has just signed in: this one hears of it a moment later.
  if (!user && flag()) await new Promise<void>(done => { const un = auth.onAuthStateChanged((u: any) => { if (u) end(); }), late = setTimeout(end, 2500); function end(): void { clearTimeout(late); setTimeout(() => un()); done(); } });
  if (!user) { setFlag(false); setHint(null); return null; }
  setFlag(true); setHint(user);
  return { db, uid: user.uid };
}
let helped = false;
/** Google's helper frame, which hears from the sign-in window. On a slow connection it takes many seconds to come. */
const helper = (): Promise<void> => insist(async () => {
  const a = auth._delegate;
  try { await a?._popupRedirectResolver?._initialize?.(a); helped = true; } catch { throw { code: 'auth/network-request-failed' }; } // Firebase calls a dropped connection an internal error here
});
/** Call when a sign-in form appears: what the Google button needs is then usually here before it is pressed. */
export function cloudWarm(): void {
  if (!cloudConfigured() && !emu()) return;
  ensureSdk().then(helper).catch(() => { /* the button tries again and says what is wrong */ });
}
export const cloudUser = (): CloudUser | null => user;

/** The window of the sign-in that is going on. */
let google: Window | null = null;
/** Ends that sign-in. Or its window could still change who is signed in, long after the player chose another way. */
const dropGoogle = (): void => { google?.close(); google = null; };
/** An empty window with a word of comfort in it. Changed through its elements, because writing a new document into it would cut its tie to the game. */
function openWindow(): Window | null {
  const w = window.open('', '_blank', `popup,width=500,height=640,left=${Math.max(0, screenX + (outerWidth - 500) / 2)},top=${Math.max(0, screenY + (outerHeight - 640) / 2)}`);
  try { if (w) { w.document.title = 'Sign in with Google'; const b = w.document.body; b.textContent = 'Opening Google…'; b.style.cssText = 'margin:0;height:100vh;display:grid;place-items:center;background:#0f1828;color:#f6eeda;font:20px "Courier New",monospace'; } } catch { /* it stays empty */ }
  return w;
}
/** Runs Firebase's sign-in with a window that is already open, instead of one it would open itself. */
function inWindow<T>(w: Window, start: () => Promise<T>): Promise<T> {
  const open = window.open, back = (): void => { if (window.open === mine) window.open = open; }; // an older attempt that ends late must not undo a newer one
  const mine: typeof window.open = (url, name) => { back(); if (w.closed) return null; w.name = name ?? ''; w.location.replace(String(url)); return w; };
  window.open = mine;
  const p = start(); p.then(back, back); return p;
}
/**
 * Google sign-in, in Google's own window. Call it straight from the click: browsers let a page open a window only for about five seconds
 * after one, and on a slow connection Firebase is ready much later than that. So the window opens first and Google comes into it. Throws the Firebase error so callers can say what went wrong.
 * There is no full-page redirect to fall back on: the game and the Firebase sign-in page have different addresses,
 * and browsers that keep the storage of different sites apart lose the session on the way back.
 */
export async function cloudSignIn(): Promise<CloudUser | null> {
  if (!cloudConfigured() && !emu()) return null;
  dropGoogle(); // pressed again: the newest window counts
  const own = !(navigator as any).standalone; // on an iPhone's home screen Firebase has a way of its own
  const w = google = own ? openWindow() : null;
  if (own && !w) throw { code: 'auth/popup-blocked' };
  if (!own && !helped) { cloudWarm(); throw { code: 'game/not-ready' }; }
  try {
    await ensureSdk(); await helper();
    if (google !== w) throw { code: 'auth/cancelled-popup-request' };
    if (w?.closed) throw { code: 'auth/popup-closed-by-user' };
    const how = new (window as any).firebase.auth.GoogleAuthProvider();
    how.setCustomParameters({ prompt: 'select_account' }); // always ask which account, or a wrong one can never be changed
    const ask = (): Promise<any> => auth.signInWithPopup(how);
    return signedIn(await (w ? inWindow(w, ask) : ask()));
  } catch (e) { w?.close(); throw e; }
  finally { if (google === w) google = null; }
}
/** What a sign-in failure means, in words a player can act on. */
export function cloudErrorText(e: any): string {
  const code = typeof e?.code === 'string' ? e.code : '';
  if (code === 'game/not-ready') return 'Google is still loading. Press the button again in a moment.';
  if (code === 'auth/operation-not-allowed') return 'This sign-in method is not enabled for this project yet.';
  if (code === 'auth/unauthorized-domain') return 'Sign-in only works on the game’s own page, thelastlamplighter.vercel.app.';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' || code === 'auth/user-cancelled') return 'The Google window was closed before you were signed in.';
  if (code === 'auth/network-request-failed') return 'The sign-in service can’t be reached. Check your internet, or an ad blocker, and try again.';
  if (code === 'auth/popup-blocked') return 'Your browser blocked the Google window. Allow popups for this site, then press the button again.';
  if (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') return 'Google sign-in does not work in this browser. Open the game in Chrome, Edge or Safari, or use an email.';
  if (code === 'auth/wrong-password' || code === 'auth/invalid-credential') return 'Wrong email or password. If you joined with Google, use the Google button.';
  if (code === 'auth/user-not-found') return 'No account with that email yet. Use Create account.';
  if (code === 'auth/email-already-in-use') return 'That email already has an account. Use Sign in, or the Google button if you joined with Google.';
  if (code === 'auth/weak-password') return 'Password is too weak — use at least 6 characters.';
  if (code === 'auth/invalid-email') return 'That email does not look right.';
  if (code === 'auth/too-many-requests') return 'Too many tries. Wait a moment and try again.';
  if (code === 'auth/user-disabled') return 'This account has been disabled.';
  return 'Sign-in did not work' + (code ? ` (${code})` : '') + '. Try again in a moment.';
}
function signedIn(cred: any): CloudUser | null {
  user = cred?.user ? who(cred.user) : null;
  if (user) { setFlag(true); setHint(user); }
  return user;
}
/** Email + password sign-in. Throws the Firebase error on failure. */
export async function cloudSignInEmail(email: string, password: string): Promise<CloudUser | null> {
  if (!cloudConfigured() && !emu()) return null;
  if (throttled()) throw { code: 'auth/too-many-requests' };
  dropGoogle(); await ensureSdk();
  try { const u = signedIn(await insist(() => auth.signInWithEmailAndPassword(email, password), 2)); okTry(); return u; }
  catch (e) { failTry(); throw e; }
}
/** Creates an email account (and signs into it). Throws the Firebase error on failure. */
export async function cloudCreateEmail(email: string, password: string): Promise<CloudUser | null> {
  if (!cloudConfigured() && !emu()) return null;
  if (throttled()) throw { code: 'auth/too-many-requests' };
  dropGoogle(); await ensureSdk();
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
  if (pushTimer) clearTimeout(pushTimer);
  if (retryTimer) clearTimeout(retryTimer);
  retryTimer = null; retried = false;
  dropGoogle(); dirty = null; lastSent = ''; pulled = '';
  // The session has to end in the browser's storage too, even when the library was never loaded on this visit. Or the player would come back signed in.
  if (sdkReady || flag()) try { await ensureSdk(); await auth.signOut(); } catch { try { localStorage.setItem(LEFT, '1'); } catch { /* no storage, so no session either */ } }
  user = null; setFlag(false); setHint(null);
}

/** Queues an upload of the latest save. Debounced; a no-op unless signed in. Failures stay queued for the next store(). */
export function cloudPush(save: Save): void {
  if (!user || !db) return;
  dirty = save;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { pushTimer = null; void upload(); }, 1500);
}
// A call that never answers must not hold the queue shut for the rest of the visit: after twenty seconds it counts as failed, and the save is queued again as usual.
const withTimeout = <T>(p: Promise<T>, ms = 20000): Promise<T> => new Promise<T>((res, rej) => { const t = setTimeout(() => rej({ code: 'game/timeout' }), ms); p.then(v => { clearTimeout(t); res(v); }, e => { clearTimeout(t); rej(e); }); });
async function upload(): Promise<void> {
  if (pushing || !user || !db || !dirty) return;
  pushing = true;
  const s = dirty, { uid } = user; dirty = null;
  let failed = false;
  try {
    const body = JSON.stringify(s);
    if (body !== lastSent) { // unchanged since the last successful upload: spend no writes
      const there = pulled === uid ? null : await withTimeout(cloudCopy(uid)); // another device may have earned something this one has not seen
      if (user?.uid !== uid) return; // signed out in the meantime
      const out = there ? mergeSaves(s, there) : s;
      await withTimeout(db.doc('users/' + uid).set({ save: out, at: out.at }));
      lastSent = body; retried = false;
    }
  }
  catch {
    failed = true;
    if (user?.uid === uid) {
      dirty = s;
      if (!retried) { retried = true; retryTimer = setTimeout(() => { retryTimer = null; void upload(); }, 5000); } // one automatic retry, then wait for the next store()
    }
  }
  finally { pushing = false; if (dirty && !pushTimer && !failed) void upload(); }
}
/** The save in the cloud, or null when there is none of this game. Throws when the cloud can't be reached. */
async function cloudCopy(uid: string): Promise<Save | null> {
  const snap = await db.doc('users/' + uid).get(), text = JSON.stringify(snap.exists ? snap.data()?.save ?? null : null);
  return text === 'null' || text.length > 900_000 ? null : readSave(text);
}
/**
 * Downloads the cloud copy and joins it with the local save, so that nothing earned is lost. `take` puts the result into the local save.
 * That happens in the same moment as the joining, before anything is sent: what is earned or spent while the upload runs is not undone by it.
 */
export async function cloudPullMerge(local: Save, take: (merged: Save) => void): Promise<void> {
  if (!user || !db) return;
  const { uid } = user;
  let there: Save | null;
  try { there = await cloudCopy(uid); } catch { return; } // no connection: the next upload joins the two
  if (user?.uid !== uid) return;
  if (there) take(mergeSaves(local, there));
  pulled = uid; dirty = local; void upload();
}
// A save earned in the last second before the tab closes still gets its upload.
try { addEventListener('pagehide', () => { if (dirty) void upload(); }); } catch { /* not a browser */ }
