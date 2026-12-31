// The only file that talks to Firebase. Bundled into firebase.js and loaded only for people who use sync.
import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  signOut,
  deleteUser,
} from "firebase/auth";
import {
  initializeFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDocFromServer,
  updateDoc,
  query,
  where,
  onSnapshot,
  getDocsFromServer,
  writeBatch,
} from "firebase/firestore";
globalThis.cloudAPI = (cfg) => {
  const app = initializeApp(cfg),
    auth = initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    }),
    db = initializeFirestore(app, { ignoreUndefinedProperties: true });
  const log = (uid) => collection(db, "users", uid, "log"),
    ON = "_on";
  // friendships are stored under both people's ids, the lower one first, as firestore.rules expects
  const pair = (a, b) => (a < b ? a + "_" + b : b + "_" + a),
    mine = (uid) => query(collection(db, "friends"), where("who", "array-contains", uid)),
    dataOf = async (d) => (await getDocFromServer(d)).data() || null;
  const social = {
    claim: (code, uid, name) => setDoc(doc(db, "codes", code), { uid, name }),
    drop: (code) => deleteDoc(doc(db, "codes", code)),
    find: (code) => dataOf(doc(db, "codes", code)),
    publish: (uid, card) => setDoc(doc(db, "profiles", uid), card),
    card: (uid) => dataOf(doc(db, "profiles", uid)),
    ask: (me, to, code, names) =>
      setDoc(doc(db, "friends", pair(me, to)), {
        who: [me, to],
        from: me,
        to,
        code,
        names,
        ok: false,
        at: Date.now(),
      }),
    accept: (me, other) => updateDoc(doc(db, "friends", pair(me, other)), { ok: true }),
    end: (me, other) => deleteDoc(doc(db, "friends", pair(me, other))),
    watch: (uid, cb, err) =>
      onSnapshot(
        mine(uid),
        { includeMetadataChanges: true },
        (s) => {
          if (!s.metadata.fromCache) cb(s.docs.map((d) => d.data()));
        },
        err,
      ),
    // leave: the code first, so nobody can ask any more, then every friendship and the card
    leave: async (uid, code) => {
      if (code) await deleteDoc(doc(db, "codes", code)).catch(() => {});
      for (const d of (await getDocsFromServer(mine(uid))).docs) await deleteDoc(d.ref);
      await deleteDoc(doc(db, "profiles", uid));
    },
  };
  return {
    social,
    onUser: (cb) => onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, email: u.email || "" } : null)),
    signIn: () => {
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      return signInWithPopup(auth, p);
    },
    signOut: () => signOut(auth),
    open: (uid) => setDoc(doc(log(uid), ON), { kind: "on", at: Date.now() }),
    col: (uid) => ({
      doc: (id) => ({ set: (v) => setDoc(doc(log(uid), id), v), delete: () => deleteDoc(doc(log(uid), id)) }),
      // only what the server has confirmed: a phone that starts offline would otherwise see an empty log and believe everything was deleted
      onSnapshot: (cb, err) =>
        onSnapshot(
          log(uid),
          { includeMetadataChanges: true },
          (s) => {
            if (!s.metadata.fromCache)
              cb({ on: s.docs.some((d) => d.id === ON), docs: s.docs.filter((d) => d.id !== ON) });
          },
          err,
        ),
    }),
    // the marker goes first, so other devices stop syncing and keep their own copy
    wipe: async (uid, code) => {
      await social.leave(uid, code);
      await deleteDoc(doc(log(uid), ON));
      const all = (await getDocsFromServer(log(uid))).docs;
      for (let i = 0; i < all.length; i += 400) {
        const b = writeBatch(db);
        all.slice(i, i + 400).forEach((d) => b.delete(d.ref));
        await b.commit();
      }
      if (auth.currentUser) await deleteUser(auth.currentUser).catch(() => signOut(auth));
    },
  };
};
