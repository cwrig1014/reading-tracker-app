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
  return {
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
    wipe: async (uid) => {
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
