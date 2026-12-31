// What makes the app stand on its own: saving on the phone, the free look-ups in place of an account, covers, and the welcome steps.
// Loaded last, after the main script; it swaps in its own versions of a few functions the main script defines.
const HOST_LS = "reading-log-host";

// Small facts about this phone, kept apart from the log: whether the welcome was seen, the last backup, and sync.
let host = {};
try {
  host = JSON.parse(localStorage.getItem(HOST_LS) || "{}") || {};
} catch (e) {}
const saveHost = () => {
  try {
    localStorage.setItem(HOST_LS, JSON.stringify(host));
  } catch (e) {}
};

// True when opened from its Home Screen icon.
const onHome = () => navigator.standalone === true || matchMedia("(display-mode:standalone)").matches;

// iPhone or iPad. Newer iPads say they are Macs, so a touch screen settles it.
const isIOS =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// ---------- saving ----------
// localStorage is the log. IndexedDB holds your own cover photos and a second copy of the log, used if the first one ever goes missing
const idb = (() => {
  let p;
  return () =>
    (p =
      p ||
      new Promise((ok, no) => {
        const r = indexedDB.open("reading-log", 1);
        r.onupgradeneeded = () => {
          r.result.createObjectStore("photos");
          r.result.createObjectStore("copy");
        };
        r.onsuccess = () => ok(r.result);
        r.onerror = () => no(r.error);
      }));
})();

// One read or write in IndexedDB, as a promise.
const idbDo = async (store, mode, f) => {
  const d = await idb();
  return new Promise((ok, no) => {
    const t = d.transaction(store, mode),
      q = f(t.objectStore(store));
    t.oncomplete = () => ok(q?.result);
    t.onerror = t.onabort = () => no(t.error);
  });
};
let copyT = null;
const FULL =
  "This phone is out of space for the app, so that change wasn't saved. Make a full backup, then free up some space.";

// Keeps the second copy up to date, a moment after the last change.
function mirror() {
  clearTimeout(copyT);
  copyT = setTimeout(() => {
    if (lab) return;
    idbDo("copy", "readwrite", (s) => s.put(JSON.stringify({ books, words, settings }), "log")).catch(
      () => {},
    );
  }, 400);
}

// Writes to localStorage and tells the reader if the phone is full.
const bareSave = (o) => {
  let ok = true;
  for (const [k, v] of Object.entries(o))
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      ok = false;
    }
  const m = document.getElementById("msg");
  if (!ok) m.textContent = FULL;
  else if (m.textContent === FULL) m.textContent = "";
  mirror();
};

// From here on, functions written as `name = function` replace the versions in main.js, words.js and backup.js.
saveLocal = function () {
  if (!lab) bareSave({ [LS]: books, [LS_SET]: settings });
};
saveWords = function () {
  if (!lab) bareSave({ [LS_WORDS]: words, [LS_WPEND]: wPending });
};
// another tab of the app changed the log
addEventListener("storage", (e) => {
  if (lab || openId || wEdit || ![LS, LS_SET, LS_WORDS].includes(e.key)) return;
  books = {};
  words = {};
  loadLocal();
  loadWords();
  render();
});

// ---------- look-ups ----------
const SRC_ERR = {
  rate_limited: "The library is busy right now. Try again in a minute.",
  offline: "You're offline. Try again when you have a connection.",
  down: "Couldn't reach the library that time. Try again.",
};
// the add form's "Look it up" button asks for JSON; here it comes from Open Library
sampleFn = {
  json: (_, o) =>
    lookupBook(
      document.getElementById("fTitle").value.trim(),
      document.getElementById("fAuthor").value.trim(),
      o?.signal,
    ),
};

// Fills in a word's definition, or explains why it couldn't.
defineWord = async function (id) {
  const w = words[id];
  if (!w || !sampleFn || wBusy[id]) return;
  wBusy[id] = true;
  delete wErr[id];
  render();
  try {
    const r = await lookupWord(w.word, w.sentence),
      c = words[id];
    if (c) {
      if (r) {
        c.def = r.def;
        c.pos = r.pos;
        c.pron = r.pron;
        c.src = "wiktionary";
        c.touched = Date.now();
        persistWord(id);
      } else
        wErr[id] =
          "No definition found. Check the spelling. If the author made this word up, tap Edit to say so and add your own note.";
    }
  } catch (e) {
    wErr[id] = SRC_ERR[e.code] || SRC_ERR.down;
  }
  delete wBusy[id];
  if (words[id] && !wEdit && !wDel) wOpen = id;
  render();
};

// Gets a book's summary, or notes why there is none.
makeRecap = async function (id) {
  const b = books[id];
  if (!b || !sampleFn || recapBusy[id]) return;
  recapBusy[id] = true;
  delete recapErr[id];
  recapCtl[id] = new AbortController();
  render();
  try {
    const r = await lookupSummary(b, recapCtl[id].signal),
      c = books[id];
    if (c) {
      if (r) {
        c.recap = { ...r, at: todayK() };
        persist(id);
      } else recapErr[id] = "unknown";
    }
  } catch (e) {
    recapErr[id] = e.code === "cancelled" ? null : SRC_ERR[e.code] || SRC_ERR.down;
  }
  delete recapBusy[id];
  delete recapCtl[id];
  render();
};

// ---------- covers ----------
let coverRun = null;
// a call made while one is running waits for it, then looks again, so a book added meanwhile isn't missed
function fillCovers() {
  return (coverRun = (coverRun || Promise.resolve()).then(findMissing).catch(() => {}));
}

// Finds a cover for each book that has none. A book with no match is tried again after two weeks.
async function findMissing() {
  if (lab || navigator.onLine === false) return;
  for (const id of Object.keys(books)) {
    const b = books[id];
    if (
      !b ||
      lab ||
      b.cover ||
      b.noAutoCover ||
      !b.title ||
      (b.coverTried && daysBetween(b.coverTried, todayK()) < 14)
    )
      continue;
    let c = "";
    try {
      c = await findCover(b);
    } catch (e) {
      if (e.code !== "down") break;
      continue;
    }
    const now = books[id];
    if (!now || lab || now.cover || now.title !== b.title) continue;
    if (c) now.cover = c;
    else now.coverTried = todayK();
    persist(id);
    if (c && !openId && !goalEdit && !dayEdit) render();
    await new Promise((r) => setTimeout(r, 1100));
  }
} // one at a time, gently

// Makes a stored photo usable as a picture address.
const blobURL = (id, blob) => {
  if (myPhotos[id]) URL.revokeObjectURL(myPhotos[id]);
  myPhotos[id] = URL.createObjectURL(blob);
};

// Where the reader's own cover photos live. The rest of the app only knows upload and delete.
assetsApi = {
  upload: async (blob) => {
    const id = newId();
    await idbDo("photos", "readwrite", (s) => s.put(blob, id));
    blobURL(id, blob);
    return { id: "my:" + id };
  },
  delete: async (c) => {
    if (!String(c).startsWith("my:")) return;
    const id = c.slice(3);
    await idbDo("photos", "readwrite", (s) => s.delete(id));
    if (myPhotos[id]) {
      URL.revokeObjectURL(myPhotos[id]);
      delete myPhotos[id];
    }
  },
};

// Gets all stored photos ready when the app opens.
async function loadPhotos() {
  try {
    const d = await idb();
    await new Promise((ok, no) => {
      const q = d.transaction("photos").objectStore("photos").openCursor();
      q.onsuccess = () => {
        const c = q.result;
        if (!c) return ok();
        blobURL(c.key, c.value);
        c.continue();
      };
      q.onerror = () => no(q.error);
    });
  } catch (e) {}
}

// ---------- saving a file ----------
downloads = {
  save: async ({ filename, data }) => {
    const file = new File([data], filename, {
      type: filename.endsWith(".csv") ? "text/csv" : "application/json",
    });
    if ((isIOS || /Android/.test(navigator.userAgent)) && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
      } catch (e) {
        throw { code: e.name === "AbortError" ? "declined" : "unavailable" };
      }
    } else {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(file);
      a.download = filename;
      document.body.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    }
    if (filename.endsWith(".json")) {
      host.backup = todayK();
      host.later = null;
      saveHost();
      hostUI();
    }
    return { status: "saved" };
  },
};

// ---------- welcome, install and backup reminders ----------
let installEvt = null;

// Android and desktop browsers offer their own install window. Keep it until the reader taps the button.
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  installEvt = e;
  hostUI();
});
addEventListener("appinstalled", () => {
  host.browser = true;
  saveHost();
  installEvt = null;
  hostUI();
});
const shareIcon = `<svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 15V2M6 5.5 10 1.8l4 3.7M6 9.5H3v12h14v-12h-3"/></svg>`;

// The card at the top of Home: how to install, adding a first book, or a backup reminder. Empty when none applies.
function hostCard() {
  if (lab || tab !== "home" || rBeast || !document.getElementById("addCard").hidden) return "";
  const n = Object.keys(books).length,
    mage = heroSprite("Mage", 4);
  // on an iPhone the Home Screen app keeps its own log, apart from Safari's, so installing comes before the first book
  if (!onHome() && !host.browser && !n)
    return `<section class="win hello">${mage}<h2>Welcome to Reading Log</h2><p>Your books become battles. Log the page you're on to fight the monsters inside.</p><p><b>First, put it on your Home Screen.</b> Your log is saved on your phone, and it's safest there.</p>
    ${isIOS ? `<ol><li>Tap Share ${shareIcon} at the bottom or top of Safari. You may need to tap ••• first.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Open Reading Log from its new icon.</li></ol>` : installEvt ? `<button class="btn primary" type="button" data-h="install">Add to Home Screen</button>` : `<p>In your browser's menu, choose <b>Add to Home screen</b> or <b>Install app</b>.</p>`}
    <button class="btn ghost" type="button" data-h="browser">Keep using it in the browser</button></section>`;
  if (!n && !host.hello)
    return `<section class="win hello">${mage}<h2>What are you reading?</h2><p>Add your book and its first monster appears. Type the title and the author, page count and cover are filled in for you.</p><button class="btn primary" type="button" data-act="openAdd" data-status="reading">Add my book</button><button class="btn ghost" type="button" data-h="hello">Look around first</button><button class="btn ghost" type="button" data-h="restore">I have a backup</button><button class="btn ghost" type="button" data-c="open">I use this on another device</button></section>`;
  const since =
    host.backup ||
    Object.values(books)
      .map((b) => b.added || "")
      .filter(Boolean)
      .sort()[0] ||
    todayK();
  if (
    !host.sync &&
    n >= 3 &&
    daysBetween(since, todayK()) >= 30 &&
    !(host.later && daysBetween(host.later, todayK()) < 14)
  )
    return `<section class="win"><h2>Time for a backup</h2><p class="author" style="margin:0">Your log is only on this phone. A backup file lets you bring it back if you lose the phone or get a new one.</p><div class="row"><button class="btn primary" type="button" data-h="backup">Back up now</button><button class="btn ghost" type="button" data-h="later">Later</button></div></section>`;
  return "";
}

// Draws that card. While it is a welcome, or the first book is being added, the empty Home behind it is hidden.
function hostUI() {
  let el = document.getElementById("hostCard");
  if (!el) {
    el = document.createElement("div");
    el.id = "hostCard";
    document.getElementById("v-home").before(el);
  }
  const h = hostCard(),
    hi =
      h.includes('hello"') ||
      (!lab && tab === "home" && !Object.keys(books).length && !document.getElementById("addCard").hidden);
  if (el._h !== h) {
    el._h = h;
    el.innerHTML = h;
  }
  el.hidden = !h;
  document.getElementById("v-home").classList.toggle("under", hi);
}

// The buttons on that card: data-h says what to do.
document.addEventListener("click", async (e) => {
  const a = e.target.closest("[data-h]")?.dataset.h;
  if (!a) return;
  if (a === "install" && installEvt) {
    const ev = installEvt;
    installEvt = null;
    ev.prompt();
    return;
  }
  if (a === "browser") host.browser = true;
  else if (a === "hello") host.hello = true;
  else if (a === "later") host.later = todayK();
  else if (a === "backup") {
    openSettings("backup");
    return document.getElementById("backupBtn").click();
  } else if (a === "restore") {
    host.hello = true;
    openSettings("backup");
    document.getElementById("restoreBtn").click();
  }
  saveHost();
  hostUI();
});

// Opening or closing the Add form can change which card fits.
new MutationObserver(() => hostUI()).observe(document.getElementById("addCard"), {
  attributes: true,
  attributeFilter: ["hidden"],
});

// Every redraw of the app also refreshes the card.
const drawApp = render;
render = function () {
  drawApp();
  hostUI();
};

// ---------- start ----------
const hostReady = (async () => {
  // the log went missing but its second copy didn't
  if (!Object.keys(books).length && !Object.keys(words).length)
    try {
      const c = JSON.parse((await idbDo("copy", "readonly", (s) => s.get("log"))) || "null");
      if (
        c &&
        (Object.keys(c.books || {}).length || Object.keys(c.words || {}).length) &&
        !localStorage.getItem(LS)
      ) {
        books = c.books || {};
        words = c.words || {};
        settings = Object.assign({ goals: {} }, c.settings);
        Object.values(books).forEach(norm);
        saveLocal();
        saveWords();
      }
    } catch (e) {}
  await loadPhotos();
  booksReady = true;
  document.getElementById("exportRow").hidden = false;
  document.getElementById("lookup").hidden = false;
  render();
  fillCovers();
  if (Object.keys(books).length) navigator.storage?.persist?.().catch(() => {});
})();

// After any form is saved, look for a missing cover, and ask the browser not to clear the log when space runs low.
document.addEventListener("submit", () =>
  setTimeout(() => {
    fillCovers();
    navigator.storage?.persist?.().catch(() => {});
  }, 1500),
);
addEventListener("online", () => fillCovers());

// ---------- working offline, and updates ----------
// sw.js keeps a copy of the app on the phone. When a new version arrives it saves that, and then this page has to be
// loaded again to show it. If the app was only just opened and nothing has been touched, that happens by itself.
// Otherwise a message offers it, so nothing is lost in the middle of typing.
let touched = false,
  lastCheck = Date.now();
for (const e of ["pointerdown", "keydown"])
  addEventListener(e, () => (touched = true), { once: true, capture: true });

function newVersion() {
  if (!touched && !popOn && !fxOn && !document.hidden) location.reload();
  else toast("A new version is ready.", () => location.reload(), "Update", 20000);
}
if (("serviceWorker" in navigator && location.protocol === "https:") || location.hostname === "127.0.0.1")
  navigator.serviceWorker
    ?.register("sw.js")
    .then((reg) => {
      const watch = (w) =>
        w?.addEventListener("statechange", () => {
          if (w.state === "activated") newVersion();
        });
      // the very first visit installs a copy too, but that isn't an update
      if (navigator.serviceWorker.controller) {
        watch(reg.installing);
        reg.addEventListener("updatefound", () => watch(reg.installing));
        reg.update().catch(() => {}); // ask now, instead of whenever the browser gets to it
      }
      // an installed app can stay open for days, so look again when it comes back to the screen
      document.addEventListener("visibilitychange", () => {
        if (document.hidden || Date.now() - lastCheck < 600000) return;
        lastCheck = Date.now();
        reg.update().catch(() => {});
      });
    })
    .catch(() => {});

// ---------- backups carry your own cover photos too ----------
const readBackupBase = readBackup,
  doRestoreBase = doRestore,
  backupBase = backupData;

// A photo as text, so it fits in the backup file.
const toDataURL = (blob) =>
  new Promise((ok, no) => {
    const f = new FileReader();
    f.onload = () => ok(f.result);
    f.onerror = () => no(f.error);
    f.readAsDataURL(blob);
  });

// A backup, plus the reader's own cover photos.
backupData = async function () {
  const j = JSON.parse(backupBase());
  j.photos = {};
  for (const b of Object.values(books)) {
    const id = String(b.cover || "").startsWith("my:") && b.cover.slice(3);
    if (id)
      try {
        const p = await idbDo("photos", "readonly", (s) => s.get(id));
        if (p) j.photos[id] = await toDataURL(p);
      } catch (e) {}
  }
  return JSON.stringify(j);
};

// Opening a backup: accept only real pictures of a sensible size.
readBackup = function (t) {
  const o = readBackupBase(t);
  if (o) {
    o.photos = {};
    let p = {};
    try {
      p = JSON.parse(t).photos || {};
    } catch (e) {}
    for (const [k, v] of Object.entries(p))
      if (
        /^[a-z0-9]{1,30}$/.test(k) &&
        typeof v === "string" &&
        v.length < 4e6 &&
        /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v)
      )
        o.photos[k] = v;
  }
  return o;
};

// Restoring: put the photos back first, then the log.
doRestore = async function (all) {
  const ph = restoreData?.photos || {};
  for (const [k, v] of Object.entries(ph))
    if (!myPhotos[k])
      try {
        const bin = atob(v.split(",")[1]),
          a = Uint8Array.from(bin, (c) => c.charCodeAt(0)),
          blob = new Blob([a], { type: v.slice(5, v.indexOf(";")) });
        await idbDo("photos", "readwrite", (s) => s.put(blob, k));
        blobURL(k, blob);
      } catch (e) {}
  doRestoreBase(all);
  host.hello = true;
  saveHost();
  hostUI();
  fillCovers();
};
