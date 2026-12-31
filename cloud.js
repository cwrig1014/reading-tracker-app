// Optional sync. Without signing in, nothing here runs and the log stays on this phone.
// The merging itself is the main script's (startSync, applySnap, push): each change carries a time and the later one wins.
const CLOUD_CFG = {
  apiKey: "AIzaSyCiZZBhFQRBQb0GaBnCtC80kmqx4JBSmEI",
  authDomain: "reading-log-39bfb.firebaseapp.com",
  projectId: "reading-log-39bfb",
  appId: "1:919393829402:web:8bfa7502884f45a5b407a3",
};

//   cloud       the functions in firebase.js, once loaded
//   cloudUser   who is signed in: {uid, email}
//   cloudState  off, syncing, on, wait (can't reach it, will retry), or ask (a different account signed in)
//   cloudNote   a message shown in the panel     cloudAsk  "wipe" while asking before deleting
//   cloudRun    goes up each time sync stops, so replies that arrive late are ignored
let cloud = null,
  cloudLoad = null,
  cloudUser = null,
  cloudState = "off",
  cloudNote = "",
  cloudAsk = "",
  cloudRun = 0,
  cloudRetry = null,
  cloudOffListen = null;
const cloudOn = () => ["syncing", "on", "wait"].includes(cloudState);

// Loads Firebase the first time it is needed, then follows who is signed in.
function loadCloud() {
  if (!CLOUD_CFG) return Promise.reject();
  return (cloudLoad =
    cloudLoad ||
    new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = "firebase.js?v=bcbac85963";
      s.onload = ok;
      s.onerror = () => {
        s.remove();
        no(new Error("load"));
      };
      document.head.append(s);
    })
      .then(() => {
        cloud = cloudAPI(CLOUD_CFG);
        cloud.onUser((u) => {
          cloudUser = u;
          if (u) connect();
          else {
            const lost = host.sync;
            stopCloud("off");
            if (lost) {
              host.sync = false;
              host.lost = true; // shows a dot on the gear until they sign in again
              saveHost();
            }
            cloudUI();
          }
        });
        cloudUI();
      })
      .catch((e) => {
        cloudLoad = null;
        if (host.sync) setCloud("wait");
        else cloudNote = "Couldn't reach the sign-in service. Check your connection and try again.";
        cloudUI();
        throw e;
      }));
}

// Change the state and redraw the panel.
function setCloud(s) {
  cloudState = s;
  cloudUI();
}

// Stop syncing. The log on the phone isn't touched.
function stopCloud(s) {
  cloudRun++;
  clearTimeout(cloudRetry);
  clearTimeout(retryT);
  try {
    cloudOffListen?.();
  } catch (e) {}
  cloudOffListen = null;
  col = null;
  if (lab) lab.col = null;
  synced = false;
  coverWorking = false;
  cloudState = s;
  socialStop();
}

// True if this phone has a log at all.
const hasLog = () => Object.keys(books).length + Object.keys(words).length > 0;

// Start syncing for the account that signed in. ok means the reader agreed to add this phone's log to it.
//   phase 0  waiting for the first look at the online copy
//   phase 1  comparing it with this phone, and sending what it's missing
//   phase 2  in step: changes flow both ways as they happen
function connect(ok) {
  if (lab) {
    clearTimeout(cloudRetry);
    cloudRetry = setTimeout(() => connect(ok), 1500);
    return;
  } // test mode holds a copy, never sync that
  if (!cloudUser) return;
  const u = cloudUser,
    fresh = host.uid !== u.uid;
  // someone else's account on this phone: don't mix two people's logs without asking
  if (fresh && host.uid && hasLog() && !ok) {
    stopCloud("ask");
    return cloudUI();
  }
  stopCloud("syncing");
  cloudNote = "";
  const run = cloudRun;
  let phase = 0,
    last = null,
    seen = false;
  cloudUI();
  if (fresh) {
    bKnown = false;
    bPend = {};
    bTime = {};
    wPending = {};
    if (hasLog() || Object.keys(settings.goals || {}).length) mark("settings");
  }
  const c = cloud.col(u.uid);
  col = c;
  const fail = () => {
    if (run !== cloudRun) return;
    stopCloud("wait");
    cloudRetry = setTimeout(() => connect(true), 60000);
    cloudUI();
  };
  cloudOffListen = c.onSnapshot(async (s) => {
    if (run !== cloudRun) return;
    last = s;
    if (s.on) seen = true;
    else if (seen || (!fresh && phase === 0)) {
      // the online copy was deleted from another device
      stopCloud("off");
      host.uid = null;
      host.sync = false;
      saveHost();
      cloudNote = "The online copy was deleted, so sync is off. Your log is still on this phone.";
      cloud.signOut().catch(() => {});
      return cloudUI();
    }
    if (phase === 2) {
      applySnap(s);
      return cloudUI();
    }
    if (phase === 1) return;
    phase = 1;
    coverWorking = true;
    try {
      if (!s.on) await cloud.open(u.uid);
      if (run !== cloudRun) return;
      if (fresh) {
        const rw = readSnap(s).rw;
        for (const id of Object.keys(words)) if (!rw[id]) wPending[id] = 1;
      }
      const up = await startSync(s);
      if (run !== cloudRun) return;
      coverWorking = false;
      if (!up) return fail();
      host.uid = u.uid;
      host.sync = true;
      host.lost = false;
      saveHost();
      phase = 2;
      applySnap(last);
      setCloud("on");
      socialStart();
      fillCovers();
    } catch (e) {
      fail();
    }
  }, fail);
}

// main.js calls this when saving online is refused. Here connect() handles that, so it does nothing.
goDeviceOnly = function () {};

// How many changes are still waiting to be sent.
const pendN = () => Object.keys(bPend).length + Object.keys(wPending).length;

// What the panel says in each state.
function cloudHTML() {
  const b = (a, t, c = "ghost", x = "") =>
      `<button class="btn ${c}" type="button" data-c="${a}" ${x}>${t}</button>`,
    say =
      cloudNote ||
      (host.lost ? "You've been signed out. Your log is still on this phone. Sign in to keep syncing." : ""),
    note = say ? `<p class="cnote" role="status">${esc(say)}</p>` : "";
  if (cloudAsk === "wipe")
    return `<p>Delete the online copy of your log, and your friends list? Your log stays on this phone, and sync turns off on all your devices. This can't be undone.</p><div class="row">${b("wipeYes", "Delete online copy", "danger")}${b("no", "Keep it")}</div>`;
  if (cloudState === "ask")
    return `<p>This phone's log was synced with a different account. Add it to <b>${esc(cloudUser?.email)}</b> as well?</p><div class="row">${b("mix", "Add this log", "primary")}${b("out", "Cancel")}</div>`;
  if (cloudOn())
    return `<p>Signed in as <b>${esc(cloudUser?.email || "your account")}</b>.<br>${cloudState === "syncing" ? "Syncing your log…" : cloudState === "wait" || navigator.onLine === false ? "Can't reach your online copy right now. Changes are saved on this phone and sent when you're back online." : pendN() ? "Saving your latest changes…" : "Everything is saved online."}</p>${note}<div class="row">${b("out", "Sign out")}${b("wipe", "Delete online copy")}</div>`;
  return `${note}<p>Sign in to keep a copy of your log online and use it on any phone or computer. It's free and optional.</p>${cloud ? b("in", "Sign in with Google", "primary") : cloudLoad ? b("load", "Getting ready…", "primary", "disabled") : b("load", "Turn on sync", "primary")}<p class="inline-note">Your books, pages, notes, scores and words are stored in this app's Firebase project, run by Google. Other readers can't see them unless you join Friends and share something. The person who runs this app could. Your own cover photos stay on this phone.</p>`;
}

// Redraws the panel if it changed.
function cloudUI() {
  const el = document.getElementById("cloudBody");
  if (!el) return;
  const h = cloudHTML();
  if (el._h !== h) {
    el._h = h;
    el.innerHTML = h;
  }
  document.getElementById("cloudSum").textContent = cloudOn() ? "Sync is on" : "Sync across devices";
  document
    .querySelector('.tabs [data-bar="settings"]')
    .classList.toggle("alert", !!host.lost || cloudState === "ask");
  hostUI();
  if (tab === "friends") renderFriends();
}
document.getElementById("cloud").hidden = !CLOUD_CFG;

// The panel's buttons: data-c says what to do.
document.addEventListener("click", async (e) => {
  const a = e.target.closest("[data-c]")?.dataset.c;
  if (!a) return;
  if (lab) {
    cloudNote = "Exit test mode first.";
    return cloudUI();
  }
  if (a === "open") {
    host.hello = true;
    saveHost();
    openSettings("cloud");
  }
  // Google is only contacted once someone asks for sync. It loads first, and the sign-in button follows,
  // because phones block a sign-in window that doesn't open straight from a tap.
  if (a === "open" || a === "load") {
    cloudNote = "";
    if (!cloud) loadCloud().catch(() => {});
    return cloudUI();
  }
  if (a === "in") {
    cloudNote = "";
    try {
      await cloud.signIn();
    } catch (x) {
      const c = String(x?.code || "");
      cloudNote = /popup-closed|cancelled/.test(c)
        ? ""
        : /blocked/.test(c)
          ? "Your browser blocked the sign-in window. Allow pop-ups for this site and try again."
          : /network/.test(c)
            ? "You seem to be offline. Try again when you have a connection."
            : "Sign-in didn't work that time. Try again.";
    }
    return cloudUI();
  }
  if (a === "mix") return connect(true);
  if (a === "out") {
    host.sync = false;
    saveHost();
    stopCloud("off");
    cloudNote = "Signed out. Your log is still on this phone.";
    cloudUser = null;
    await cloud.signOut().catch(() => {});
    return cloudUI();
  }
  if (a === "wipe") {
    cloudAsk = "wipe";
    return cloudUI();
  }
  if (a === "no") {
    cloudAsk = "";
    return cloudUI();
  }
  if (a === "wipeYes") {
    cloudAsk = "";
    const uid = cloudUser?.uid;
    if (!uid || !cloud || navigator.onLine === false) {
      cloudNote = "You need a connection to delete the online copy.";
      return cloudUI();
    }
    stopCloud("off");
    host.uid = null;
    host.sync = false;
    saveHost();
    cloudNote = "Deleting the online copy…";
    cloudUI();
    try {
      await cloud.wipe(uid, settings.social?.uid === uid ? settings.social.code : "");
      delete settings.social;
      persistSettings();
      cloudNote = "The online copy is deleted. Your log is still on this phone.";
    } catch (x) {
      host.uid = uid;
      host.sync = true;
      saveHost();
      cloudNote = "Couldn't delete all of it. Try again.";
      connect(true);
    }
    cloudUI();
  }
});

// Whenever the list of unsent changes changes, so may "Everything is saved online".
const savePendBase = savePend;
savePend = function () {
  savePendBase();
  cloudUI();
};

// Try again when the connection returns or the app is opened again.
addEventListener("online", () => {
  if (host.sync) {
    if (!cloud) loadCloud().catch(() => {});
    else if (cloudState === "wait") connect(true);
  }
  cloudUI();
});
addEventListener("offline", cloudUI);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && host.sync && cloudState === "wait") {
    if (cloud) connect(true);
    else loadCloud().catch(() => {});
  }
});

// Someone who had sync on stays signed in, so carry on by itself.
if (host.sync) hostReady.then(() => loadCloud()).catch(() => {});
cloudUI();
