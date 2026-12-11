// Remain cloud: sign-in, sync, friends, live games and invites, on Firebase (loaded from Google's servers when online).
const V = '10.14.1';
const CDN = (m) => `https://www.gstatic.com/firebasejs/${V}/firebase-${m}.js`;
export const CONFIG = {
  apiKey: 'AIzaSyAfm_3cum6pIyp5Sr4FLmHqm_dCdpa6W78',
  authDomain: 'remain-11c33.firebaseapp.com',
  projectId: 'remain-11c33',
  storageBucket: 'remain-11c33.firebasestorage.app',
  messagingSenderId: '398472529915',
  appId: '1:398472529915:web:44ef7d5f832f1abd43ad5e'
};
export const VAPID = 'BFx72XGqlnGhwi0lfqbyZ0StcMlkE0I3vRmtPI46H8bplsEgpavZuxgAUSuOn3tPUkUPdhAjgH1vMb5312vgc3g';

let A, F, auth, db, ready = null;
export const cloud = { user: null, ok: false, error: '' };

export function load() {
  if (ready) return ready;
  ready = (async () => {
    const [app, a, f] = await Promise.all([import(CDN('app')), import(CDN('auth')), import(CDN('firestore'))]);
    A = a; F = f;
    const fb = app.initializeApp(CONFIG);
    auth = a.getAuth(fb);
    db = f.getFirestore(fb);
    cloud.ok = true;
    try { await a.getRedirectResult(auth); } catch (e) { cloud.error = e.code || e.message; }
    return true;
  })().catch((e) => { cloud.ok = false; cloud.error = 'unavailable'; ready = null; throw e; });
  return ready;
}

export async function onUser(cb) { await load(); A.onAuthStateChanged(auth, (u) => { cloud.user = u ? { uid: u.uid, email: u.email, name: u.displayName || '' } : null; cb(cloud.user); }); }
export async function signInGoogle() {
  await load();
  const p = new A.GoogleAuthProvider();
  const standalone = window.matchMedia && window.matchMedia('(display-mode: standalone)').matches;
  try { await A.signInWithPopup(auth, p); }
  catch (e) { if (standalone || e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') await A.signInWithRedirect(auth, p); else throw e; }
}
export async function signInEmail(email, password, create, name) {
  await load();
  if (create) { const r = await A.createUserWithEmailAndPassword(auth, email, password); if (name) await A.updateProfile(r.user, { displayName: name }); }
  else await A.signInWithEmailAndPassword(auth, email, password);
}
export async function resetPassword(email) { await load(); await A.sendPasswordResetEmail(auth, email); }
export async function signOutNow() { await load(); await A.signOut(auth); }

const d = (...p) => F.doc(db, ...p);
const uid = () => cloud.user && cloud.user.uid;

/* plan headcounts: one marker per person per plan, and a single shared counter */
export async function planCount(id) { try { const s = await F.getDoc(d('planStats', id)); return s.exists() ? (s.data().n || 0) : 0; } catch (e) { return null; } }
export async function joinPlan(id) {
  if (!uid()) return;
  try {
    const m = d('planJoin', id + '_' + uid()); const s = await F.getDoc(m); if (s.exists()) return;
    await F.setDoc(m, { plan: id, uid: uid(), at: Date.now() });
    await F.setDoc(d('planStats', id), { n: F.increment(1) }, { merge: true });
  } catch (e) { /* counting is optional */ }
}

/* sync */
export async function getState() { const s = await F.getDoc(d('users', uid(), 'private', 'state')); return s.exists() ? s.data() : null; }
export async function putState(json, device) { if (!uid()) return; await F.setDoc(d('users', uid(), 'private', 'state'), { json, device, updatedAt: Date.now() }); }
export function watchState(cb) { if (!uid()) return () => {}; return F.onSnapshot(d('users', uid(), 'private', 'state'), (s) => { if (s.exists()) cb(s.data()); }); }

/* profile: what friends may see */
export async function putProfile(p) { if (!uid()) return; await F.setDoc(d('profiles', uid()), { ...p, seen: Date.now() }, { merge: true }); }
export async function getProfile(id) { const s = await F.getDoc(d('profiles', id)); return s.exists() ? { uid: id, ...s.data() } : null; }
export async function findByCode(code) { const q = await F.getDocs(F.query(F.collection(db, 'profiles'), F.where('code', '==', code.toUpperCase().trim()), F.limit(1))); return q.empty ? null : { uid: q.docs[0].id, ...q.docs[0].data() }; }

/* friends */
const pairId = (a, b) => [a, b].sort().join('_');
export async function addFriend(other, myName, otherName) {
  if (!uid() || other === uid()) return false;
  await F.setDoc(d('friendships', pairId(uid(), other)), { members: [uid(), other].sort(), names: { [uid()]: myName, [other]: otherName }, since: Date.now() }, { merge: true });
  return true;
}
export async function removeFriend(other) { await F.deleteDoc(d('friendships', pairId(uid(), other))); }
export function watchFriends(cb) {
  if (!uid()) return () => {};
  return F.onSnapshot(F.query(F.collection(db, 'friendships'), F.where('members', 'array-contains', uid())), async (snap) => {
    const ids = snap.docs.map((x) => x.data().members.find((m) => m !== uid())).filter(Boolean);
    const profiles = await Promise.all(ids.map((id) => getProfile(id).catch(() => null)));
    cb(ids.map((id, i) => profiles[i] || { uid: id, name: snap.docs[i].data().names[id] || 'Friend' }));
  });
}

/* games */
export async function createGame(g) { const ref = F.doc(F.collection(db, 'games')); await F.setDoc(ref, { ...g, host: uid(), createdAt: Date.now() }); return ref.id; }
export async function updateGame(id, patch) { await F.updateDoc(d('games', id), patch); }
export async function setPlayer(id, data) { const p = {}; Object.keys(data).forEach((k) => { p['players.' + uid() + '.' + k] = data[k]; }); await F.updateDoc(d('games', id), p); }
export async function getGame(id) { const s = await F.getDoc(d('games', id)); return s.exists() ? { id: s.id, ...s.data() } : null; }
export async function joinGame(id, name) { await F.updateDoc(d('games', id), { invited: F.arrayUnion(uid()), ['names.' + uid()]: name, ['players.' + uid()]: { joined: true, i: 0, picks: [], done: false, want: null, wantAt: 0 } }); }
export async function removePlayer(id, u) { await F.updateDoc(d('games', id), { invited: F.arrayRemove(u), ['players.' + u]: F.deleteField(), ['names.' + u]: F.deleteField() }); }
export function watchGame(id, cb) { return F.onSnapshot(d('games', id), (s) => { if (s.exists()) cb({ id: s.id, ...s.data() }); }); }
export function watchMyGames(cb) {
  if (!uid()) return () => {};
  let a = [], b = [];
  const emit = () => { const m = new Map(); a.concat(b).forEach((g) => m.set(g.id, g)); cb([...m.values()].sort((x, y) => y.createdAt - x.createdAt)); };
  const u1 = F.onSnapshot(F.query(F.collection(db, 'games'), F.where('invited', 'array-contains', uid()), F.limit(60)), (s) => { a = s.docs.map((x) => ({ id: x.id, ...x.data() })); emit(); }, () => {});
  const u2 = F.onSnapshot(F.query(F.collection(db, 'games'), F.where('host', '==', uid()), F.limit(60)), (s) => { b = s.docs.map((x) => ({ id: x.id, ...x.data() })); emit(); }, () => {});
  return () => { u1(); u2(); };
}

/* notifications queue (read by the reminder service, and shown in the app) */
export async function notify(to, n) { if (!uid()) return; await F.addDoc(F.collection(db, 'notifications'), { ...n, to, from: uid(), createdAt: Date.now() }); }
export async function saveReminderSettings(info) { if (!uid()) return; await F.setDoc(d('users', uid()), { ...info, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, offset: new Date().getTimezoneOffset() }, { merge: true }); }

/* phone notifications (Firebase Cloud Messaging) */
let M = null;
export async function pushSupported() {
  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) return false;
  try { await load(); M = M || await import(CDN('messaging')); return await M.isSupported(); } catch (e) { return false; }
}
export async function enablePush(onMsg) {
  if (!(await pushSupported())) throw { code: 'unsupported' };
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw { code: 'denied' };
  const reg = await navigator.serviceWorker.ready;
  const app = (await import(CDN('app'))).getApp();
  const messaging = M.getMessaging(app);
  const token = await M.getToken(messaging, { vapidKey: VAPID, serviceWorkerRegistration: reg });
  if (!token) throw { code: 'no-token' };
  await F.setDoc(d('users', uid()), { tokens: F.arrayUnion(token) }, { merge: true });
  M.onMessage(messaging, (m) => { const x = m.data || {}, n = m.notification || {}; onMsg && onMsg(n.title || x.title, n.body || x.body); });
  return token;
}
export async function disablePush() {
  if (!uid() || Notification.permission !== 'granted' || !(await pushSupported())) return;
  const app = (await import(CDN('app'))).getApp(); const messaging = M.getMessaging(app); const reg = await navigator.serviceWorker.ready;
  try { const token = await M.getToken(messaging, { vapidKey: VAPID, serviceWorkerRegistration: reg }); if (token) await F.setDoc(d('users', uid()), { tokens: F.arrayRemove(token) }, { merge: true }); } catch (e) { /* ignore */ }
  try { await M.deleteToken(messaging); } catch (e) { /* ignore */ }
}
export async function listenPush(onMsg) {
  if (Notification.permission !== 'granted' || !(await pushSupported())) return false;
  try { const app = (await import(CDN('app'))).getApp(); const messaging = M.getMessaging(app); const reg = await navigator.serviceWorker.ready; const token = await M.getToken(messaging, { vapidKey: VAPID, serviceWorkerRegistration: reg }); if (token) await F.setDoc(d('users', uid()), { tokens: F.arrayUnion(token) }, { merge: true }); M.onMessage(messaging, (m) => { const x = m.data || {}, n = m.notification || {}; onMsg && onMsg(n.title || x.title, n.body || x.body); }); return true; } catch (e) { return false; }
}

/* delete account: removes everything stored online for this person, then the sign-in itself */
export function signedInRecently() { const u = auth && auth.currentUser; if (!u) return false; return Date.now() - Date.parse(u.metadata.lastSignInTime) < 4 * 60 * 1000; }
export async function deleteAccount() {
  const u = auth.currentUser; if (!u) throw { code: 'not-signed-in' };
  const id = u.uid, del = (ref) => F.deleteDoc(ref).catch(() => {});
  const fr = await F.getDocs(F.query(F.collection(db, 'friendships'), F.where('members', 'array-contains', id)));
  await Promise.all(fr.docs.map((x) => del(x.ref)));
  const nt = await F.getDocs(F.query(F.collection(db, 'notifications'), F.where('to', '==', id))).catch(() => ({ docs: [] }));
  await Promise.all(nt.docs.map((x) => del(x.ref)));
  await del(d('users', id, 'private', 'state'));
  await del(d('users', id));
  await del(d('profiles', id));
  await A.deleteUser(u);
}
