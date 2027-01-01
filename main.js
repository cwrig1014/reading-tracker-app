// The main script: the log itself, saving and syncing, every screen that isn't in its own file,
// and what happens when you tap something. It loads after the other scripts, which share its variables.
//
// Reading guide
//   b, id     a book and its key in `books`
//   k, dk     a day written as "2026-12-31"
//   el, h     a page element, and the HTML text about to be put in it
//   t, a      the button that was tapped, and the action named in its data-act
// How the app updates: change `books`, call render() to redraw, then persist(id) to save.
//
// Where things are kept on the phone (localStorage names)
const LS = "reading-log-v1",
  LS_SET = "reading-log-settings";

// The whole log: every book by its id, and the settings (yearly goals and game progress). Words are in words.js.
//
// What a book holds
//   title, author, pages     series, seriesNo   its series and number in it     genre
//   status     want (Up next), reading, done, or dnf (didn't finish)
//   format     print, ebook or audio
//   unit       how progress is counted: pages, percent or hours.  total is an audiobook's length in hours
//   current    where the reader is now, in that unit.  base is where they were when tracking began
//   reads      pages read each day, such as {"2026-12-31": 25}.  Ebooks and audiobooks are converted to pages
//   added, started, finished, stopped   days
//   sits       readings timed with the timer (timer.js)     quotes   lines saved from it (quotes.js)
//   old        true for a book finished before the reader came here, so it earns nothing in the game (import.js)
//   guess      true for an imported book whose genre and page count the cover look-up may fill in
//   score      1 to 10     note   the reader's own words
//   cover      "ol:<number>" from Open Library, or "my:<id>" for the reader's own photo
//   noAutoCover  true after removing a cover, so the app doesn't add it back     coverTried  the day a search found none
//   recap      the summary: {type: fiction or nonfiction, points: [{h: heading, d: text}], at: day, edited, src: where it's from}
//   order      place in Up next     soon   when it was pinned to Reading soon
//   rec        {t: a few words} when it is recommended to friends
//   touched, at  when it last changed, in milliseconds
let books = {},
  settings = { goals: {} };

// What the app is showing right now. None of this is saved with the log.
//   col        the online copy (Firestore) when sync is on, otherwise null
//   tab        home, want (Up next), words, finished (Library), stats, gear, friends or settings
//   openId     the open panel, as "<book id>:<panel>": view, edit, finish or dnf (didn't finish)
//   confirmDel the book waiting for "Delete for good?"
//   hmY, hmM   the year and month shown in the daily reading calendar; hmSel is the day tapped in it
let col = null,
  tab = "home",
  openId = null,
  confirmDel = null,
  sortBy = "recent",
  statYear = new Date().getFullYear(),
  addScore = null,
  finishScore = {},
  goalEdit = false,
  hmY = new Date().getFullYear(),
  hmM = new Date().getMonth(),
  hmSel = null,
  dayEdit = false;

// ---------- helpers ----------
// A date as the text used throughout the log: 2026-12-31, in the reader's own time zone.
function key(d) {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
const todayK = () => key(new Date());

// Back from text to a date. Noon avoids slipping a day when clocks change.
const fromKey = (k) => new Date(k + "T12:00:00");
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

// Whole days from day a to day b.
function daysBetween(a, b) {
  return Math.round((fromKey(b) - fromKey(a)) / 864e5);
}

// Makes text safe to place in HTML. Everything typed by a person or fetched from the web goes through this.
function esc(s) {
  return String(s ?? "").replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
}

// "Dec 31, 2026", or without the year when y is false.
function fmtDate(k, y = true) {
  if (!k) return "";
  return fromKey(k).toLocaleDateString(
    undefined,
    y ? { month: "short", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" },
  );
}

// Round to one decimal.
const r1 = (n) => Math.round(n * 10) / 10;

// A key for a new book or word: the time plus a few random letters.
function newId() {
  return "b" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
const FORMAT_LABEL = { print: "Print", ebook: "Ebook", audio: "Audio" };

// How progress is tracked for each format, unless the reader picks something else.
const DEFAULT_UNIT = { print: "pages", ebook: "percent", audio: "hours" };

// Fills in anything missing from an older or restored book. `base` is where the book stood when tracking began,
// so pages read before that don't count toward pace.
function norm(b) {
  b.format = b.format || "print";
  b.unit = b.unit || "pages";
  b.reads = b.reads || {};
  b.current = +b.current || 0;
  if (b.status === "reading" && b.base == null) {
    const logged = Object.values(b.reads).reduce((s, n) => s + (+n || 0), 0);
    b.base = b.unit === "pages" ? Math.max(0, b.current - logged) : 0;
  }
  return b;
}

// The book's full length in its own unit (pages, 100 percent, or hours). null when unknown.
function totalOf(b) {
  return b.unit === "pages" ? b.pages || null : b.unit === "percent" ? 100 : b.total || null;
}

// Turns progress in the book's own unit into pages, so ebooks and audiobooks count alongside print.
function pageEq(b, du) {
  if (b.unit === "pages") return du;
  const t = totalOf(b);
  return t && b.pages ? (du / t) * b.pages : 0;
}

// Where you are, in words: "p. 120 of 400", "30% read" or "4 of 11 h".
function progText(b) {
  const t = totalOf(b),
    c = b.current || 0;
  if (b.unit === "percent") return `${r1(c)}% read`;
  if (b.unit === "hours") return `${r1(c)} of ${t ? r1(t) : "?"} h`;
  return `p. ${c}${t ? ` of ${t}` : ""}`;
}

// How much is left, in words.
function leftText(b) {
  const t = totalOf(b);
  if (!t) return "";
  const l = Math.max(0, t - (b.current || 0));
  return b.unit === "pages"
    ? `${Math.round(l)} pages left`
    : b.unit === "percent"
      ? `${r1(l)}% left`
      : `${r1(l)} h left`;
}
const unitWord = (u) => (u === "pages" ? "pages" : u === "percent" ? "%" : "h");

// How fast a book is going and when it should be done: {rate, days, date, usual}. null until there's something to go on.
// Uses the last 30 days of this book. Until it has been read on 3 of them, it uses your usual pace across all your books instead
// (usual is then true), because one page on the first day says nothing yet.
function pace(b) {
  const left = totalOf(b) - (b.current || 0);
  if (!(left > 0)) return null;
  const today = todayK(),
    from = key(addDays(new Date(), -29)),
    // amount read, on how many days, and from when, for some of the books
    tally = (list) => {
      let sum = 0,
        first = today,
        before = false; // the month counts in full if there was reading before it
      const days = new Set();
      for (const x of list)
        for (const [k, n] of Object.entries(x.reads || {})) {
          if (!(n > 0) || k > today) continue;
          if (k < from) before = true;
          else {
            sum += n;
            days.add(k);
            if (k < first) first = k;
          }
        }
      return { n: days.size, rate: sum / (daysBetween(before ? from : first, today) + 1) };
    },
    own = tally([b]),
    all = tally(Object.values(books).filter((x) => !x.old && x.unit === b.unit)),
    usual = own.n < 3 && all.n > own.n,
    rate = (usual ? all : own).rate;
  if (!(rate > 0)) return null;
  const days = Math.ceil(left / rate);
  return { rate, days, usual, date: days < 3650 ? key(addDays(new Date(), days)) : null };
}
// "Mar 3", with the year when it isn't this one
const doneBy = (p) =>
  p.days > 730 || !p.date
    ? "in over 2 years"
    : "around " + fmtDate(p.date, p.date.slice(0, 4) !== todayK().slice(0, 4));

// Every day with any reading, across all books.
function allReadDays() {
  const s = new Set();
  for (const b of Object.values(books))
    for (const [k, n] of Object.entries(b.reads || {})) if (n > 0) s.add(k);
  return s;
}

// Days in a row with reading: cur is the current run (today may still be empty), best is the longest ever.
function readingStreak() {
  const s = allReadDays();
  let d = new Date(),
    n = 0;
  if (!s.has(key(d))) d = addDays(d, -1);
  while (s.has(key(d))) {
    n++;
    d = addDays(d, -1);
  }
  const ks = [...s].sort();
  let best = 0,
    run = 0,
    prev = null;
  for (const k of ks) {
    run = prev && daysBetween(prev, k) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { cur: n, best };
}
// draw a view only when its HTML changed, and carry loaded cover images over so they don't reload and flicker
// text typed into [data-keep] fields, and the focused field, survive the redraw too
function paint(el, h) {
  if (el._h === h) return;
  const old = {},
    keep = {},
    act = document.activeElement,
    foc = act && act.id && el.contains(act) ? act : null;
  let sel = null;
  try {
    sel = foc && [foc.selectionStart, foc.selectionEnd];
  } catch (_) {}
  el.querySelectorAll("[data-keep]").forEach((i) => {
    keep[i.id] = i.type === "checkbox" ? i.checked : i.value;
  });
  el.querySelectorAll(".cover img").forEach((i) => {
    if (i.complete && i.naturalWidth) {
      const s = i.getAttribute("src");
      (old[s] = old[s] || []).push(i);
    }
  });
  el._h = h;
  el.innerHTML = h;
  el.querySelectorAll("[data-keep]").forEach((i) => {
    if (i.id in keep) {
      if (i.type === "checkbox") i.checked = keep[i.id];
      else i.value = keep[i.id];
    }
  });
  const nf = foc && document.getElementById(foc.id);
  if (nf) {
    nf.focus({ preventScroll: true });
    try {
      if (sel && sel[0] != null) nf.setSelectionRange(sel[0], sel[1]);
    } catch (_) {}
  }
  el.querySelectorAll(".cover img").forEach((i) => {
    const o = (old[i.getAttribute("src")] || []).pop();
    if (o) i.replaceWith(o);
  });
}

// All books with one status, as [id, book] pairs. "want" is Up next; "dnf" is didn't finish.
const list = (st) => Object.entries(books).filter(([, b]) => b.status === st);

// Books finished in year y.
const finishedIn = (y) =>
  list("done")
    .map(([, b]) => b)
    .filter((b) => b.finished && +b.finished.slice(0, 4) === y);

// ---------- storage ----------
function saveLocal() {
  if (lab) return;
  try {
    localStorage.setItem(LS, JSON.stringify(books));
    localStorage.setItem(LS_SET, JSON.stringify(settings));
  } catch (e) {}
}

// Reads the log back when the app opens. Damaged data is skipped, not fatal.
function loadLocal() {
  try {
    const v = JSON.parse(localStorage.getItem(LS) || "{}");
    if (v && typeof v === "object") books = v;
  } catch (e) {}
  try {
    const s = JSON.parse(localStorage.getItem(LS_SET) || "null");
    if (s && typeof s === "object") settings = Object.assign({ goals: {} }, s);
  } catch (e) {}
  for (const id of Object.keys(books)) if (books[id]?.kind === "word") delete books[id];
  Object.values(books).forEach(norm);
}
const SYNC_MSG =
  "Couldn't sync that change. It's saved on this device and will be sent when the connection is back.";
let retryT = null;

// A save to the online copy failed: say so, and try again in 30 seconds.
function syncErr() {
  document.getElementById("msg").textContent = SYNC_MSG;
  clearTimeout(retryT);
  retryT = setTimeout(flushPend, 30000);
}
// Every change is noted in bPend (id -> time) until the account confirms it, so an unsent change survives closing the app.
// Each saved document carries that time in "at". When a device and the account disagree, the later change wins.
const LS_PEND = "reading-log-unsynced";

//   bPend  changes the online copy hasn't confirmed yet; kept on the phone
//   bTime  changes made since the app opened
//   bKnown this device has kept bPend before, so its list can be trusted
//   bLast  the last time stamp given out, so two changes never share one
//   bBusy  documents being sent right now
//   synced the first comparison with the online copy is done
let bPend = {},
  bTime = {},
  bKnown = false,
  bLast = 0,
  bBusy = {},
  synced = false; // bTime: changes made since the app opened. bKnown: this device has kept bPend before
try {
  const p = JSON.parse(localStorage.getItem(LS_PEND) || "null");
  if (p && typeof p === "object") {
    bPend = p;
    bKnown = true;
  }
} catch (e) {}

// Remember the unsent changes, in case the app closes first.
function savePend() {
  try {
    localStorage.setItem(LS_PEND, JSON.stringify(bPend));
  } catch (e) {}
}

// When a copy was last changed. Used to decide which of two copies is newer.
const stampOf = (d) => (d ? Math.max(+d.at || 0, +d.touched || 0) : 0);

// What gets saved online under an id: a book, or the settings.
const docOf = (id) => (id === "settings" ? { ...settings, kind: "settings" } : books[id]);

// Note that something changed, and when.
function mark(id) {
  const t = (bLast = Math.max(Date.now(), bLast + 1));
  const d = id === "settings" ? settings : books[id];
  if (d) d.at = t;
  bPend[id] = bTime[id] = t;
}
// one write at a time per document; if it changed again meanwhile, send the newer one too
function push(id) {
  return (bBusy[id] =
    bBusy[id] ||
    (async () => {
      try {
        while (bPend[id] && col && !lab) {
          const t = bPend[id],
            d = docOf(id);
          if (d) await col.doc(id).set(JSON.parse(JSON.stringify(d)));
          else await col.doc(id).delete();
          if (bPend[id] === t) {
            delete bPend[id];
            savePend();
          }
        }
        return true;
      } catch (e) {
        syncErr();
        return false;
      } finally {
        delete bBusy[id];
      }
    })());
}

// Save one book after changing it: on the phone right away, then online if sync is on.
async function persist(id) {
  if (lab) return;
  mark(id);
  savePend();
  saveLocal();
  if (col && synced) await push(id);
}
async function persistSettings() {
  return persist("settings");
}

// Send everything that is still waiting.
async function flushPend() {
  if (lab || !col || !synced) return;
  let ok = true;
  for (const id of Object.keys(bPend)) ok = (await push(id)) && ok;
  for (const id of Object.keys(wPending)) if (!lab) await persistWord(id);
  const m = document.getElementById("msg");
  if (ok && !Object.keys(wPending).length && m.textContent === SYNC_MSG) m.textContent = "";
}
addEventListener("online", () => flushPend());
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) flushPend();
});
// two copies of the settings: goals from "mine", game progress from whichever is further along
function mergeSettings(other, mine) {
  const a = other || {},
    s = { ...a, ...mine, goals: mine.rpg?.lvl == null ? { ...a.goals, ...mine.goals } : { ...mine.goals } },
    x = a.rpg,
    y = mine.rpg;
  delete s.kind;
  if (x && y)
    s.rpg = {
      ...x,
      ...y,
      foes: { ...x.foes, ...y.foes },
      mobs: { ...x.mobs, ...y.mobs },
      ach: [...new Set([...(x.ach || []), ...(y.ach || [])])],
      q: Math.max(x.q || 0, y.q || 0),
      ...(x.kit || y.kit
        ? {
            kit: {
              ...x.kit,
              ...y.kit,
              by: { ...x.kit?.by, ...y.kit?.by },
              col: { ...x.kit?.col, ...y.kit?.col },
              seen: [...new Set([...(x.kit?.seen || []), ...(y.kit?.seen || [])])],
            },
          }
        : {}),
      ...(x.lvl || y.lvl ? { lvl: Math.max(x.lvl || 0, y.lvl || 0) } : {}),
    };
  return JSON.parse(JSON.stringify(s));
}

// The row of 1 to 10 buttons. attr says which form they belong to.
function scoreButtons(sel, attr) {
  let s = "";
  for (let i = 1; i <= 10; i++)
    s += `<button type="button" ${attr}="${i}" aria-pressed="${sel === i}" aria-label="Score ${i}">${i}</button>`;
  return s;
}

// ---------- covers ----------
let assetsApi = null,
  addCoverId = null,
  coverFor = null,
  coverBusy = null;

// Colors for a stand-in cover when a book has no picture.
const CLOTH = [
  "#2f4a6d",
  "#6b2f3a",
  "#2f5d50",
  "#7a5a1f",
  "#4a3b6b",
  "#5b4636",
  "#30535f",
  "#6d3f5a",
  "#3d5a2f",
];

// Turns text into a number, always the same one for the same text. Used to pick a color or monster that never changes.
function hashStr(s) {
  let h = 7;
  for (const c of String(s || "")) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

// A cover picture, or a colored stand-in with the title. size is "s" (small) or "l" (large).
// With tap, a book without a cover becomes a button for adding a photo.
function coverHTML(b, size, id, tap) {
  const pick = tap && assetsApi && !coverSrc(b.cover),
    tag = pick ? "button" : "span",
    busy = coverBusy === id;
  const txt =
    size === "s"
      ? esc(
          (b.title || "?")
            .replace(/^(the|a|an)\s+/i, "")
            .trim()
            .charAt(0)
            .toUpperCase(),
        )
      : esc(b.title);
  return `<${tag} class="cover ${size} ${busy ? "busy" : ""}" style="--cloth:${CLOTH[hashStr(b.title) % CLOTH.length]}" ${pick ? `type="button" data-act="coverPick" data-id="${id}" aria-label="Add a cover photo for ${esc(b.title)}"` : `aria-hidden="true"`}><span class="ct">${txt}</span>${coverSrc(b.cover) ? `<img src="${esc(coverSrc(b.cover))}" alt="" loading="lazy" onerror="this.remove()">` : ""}${pick && size !== "s" ? `<span class="addph">+ Photo</span>` : ""}</${tag}>`;
}

// The cover part of the Edit form: change or remove.
function coverControls(id, b) {
  if (!assetsApi) return "";
  return `<div class="coverrow">${coverHTML(b, "s", id)}<div class="row"><button class="btn" type="button" data-act="coverPick" data-id="${id}">${b.cover ? "Change cover photo" : "Add a cover photo"}</button>${b.cover ? `<button class="btn ghost" type="button" data-act="coverRemove" data-id="${id}">Remove</button>` : ""}</div></div>`;
}
// shrink a phone photo to a small JPEG before storing it
async function shrinkImage(file) {
  let src;
  try {
    src = await createImageBitmap(file);
  } catch (e) {
    src = await new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = no;
      i.src = URL.createObjectURL(file);
    });
  }
  const w = src.width,
    h = src.height,
    sc = Math.min(1, 900 / Math.max(w, h)),
    c = document.createElement("canvas");
  c.width = Math.round(w * sc);
  c.height = Math.round(h * sc);
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  return await new Promise((ok, no) =>
    c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", 0.85),
  );
}

// Delete a stored cover photo that is no longer used.
function dropAsset(aid) {
  if (aid && assetsApi) assetsApi.delete(aid).catch(() => {});
}
// Missing covers are found on Open Library by fillCovers in host.js
let booksReady = false,
  coverCol = null,
  mcpApi = null,
  coverWorking = false,
  coverQueueBusy = false;

// A place for a message above the shelves. Not used in this version, because covers fill in by themselves.
function coverBar() {
  return "";
}

// The small cover preview in the Add form.
function renderAddCover() {
  const el = document.getElementById("addCoverPrev");
  if (!el) return;
  el.innerHTML = coverHTML(
    { title: document.getElementById("fTitle").value || "New book", cover: addCoverId },
    "s",
    "__add",
  );
  const btn = document.querySelector('#addCoverRow [data-act="coverPick"]');
  if (btn) btn.textContent = addCoverId ? "Change cover photo" : "Add a cover photo";
}

// A photo was chosen: shrink it, store it, and attach it to the book (or to the Add form).
document.getElementById("coverFile").addEventListener("change", async (e) => {
  const file = e.target.files && e.target.files[0],
    id = coverFor;
  e.target.value = "";
  if (!file || !id || !assetsApi) return;
  const msg = document.getElementById("msg");
  coverBusy = id;
  if (id === "__add") renderAddCover();
  else render();
  try {
    const blob = await shrinkImage(file),
      res = await assetsApi.upload(blob, { type: "image/jpeg" });
    if (id === "__add") {
      dropAsset(addCoverId);
      addCoverId = res.id;
      coverBusy = null;
      renderAddCover();
      return;
    }
    const b = books[id];
    if (!b) {
      dropAsset(res.id);
      return;
    }
    const old = b.cover;
    b.cover = res.id;
    delete b.noAutoCover;
    b.touched = Date.now();
    dropAsset(old);
    msg.textContent = "";
    persist(id);
  } catch (err) {
    const c = err && err.code;
    msg.textContent =
      c === "quota_exceeded"
        ? "Photo storage is full. Remove a few cover photos and try again."
        : c === "unsupported_type" || err?.message === "encode" || err?.type === "error"
          ? "That file couldn't be read as a photo. Try a JPEG or PNG."
          : c === "not_granted"
            ? "Adding photos isn't available here."
            : "Couldn't add that photo. Try again in a moment.";
  }
  coverBusy = null;
  if (id === "__add") renderAddCover();
  else render();
});

// ---------- recaps (story beats for fiction, key ideas for nonfiction) ----------
let recapBusy = {},
  recapErr = {},
  recapEdit = {},
  recapCtl = {};

// A summary as plain lines for editing, and textToPoints turns those lines back into a summary.
function recapToText(r) {
  return (r?.points || []).map((p) => (p.h && p.d ? `${p.h}: ${p.d}` : p.h || p.d || "")).join("\n");
}

// One point per line. "Heading: details" becomes a heading with details; bullets and numbers are dropped.
function textToPoints(t) {
  return t
    .split("\n")
    .map((l) => l.trim().replace(/^(?:[-•*]|\d{1,2}[.)])\s*/, ""))
    .filter(Boolean)
    .slice(0, 30)
    .map((l) => {
      const i = l.indexOf(": ");
      return i > 0 && i < 70 ? { h: l.slice(0, i).trim(), d: l.slice(i + 2).trim() } : { h: "", d: l };
    });
}

// Gets a summary for a book. host.js replaces this with the Wikipedia look-up.
async function makeRecap(id) {
  const b = books[id];
  if (!b || !sampleFn || recapBusy[id]) return;
  recapBusy[id] = true;
  delete recapErr[id];
  recapCtl[id] = new AbortController();
  render();
  const prompt = "";
  try {
    const res = await sampleFn.json(prompt, { modelTier: "default", signal: recapCtl[id].signal });
    const type = ["fiction", "nonfiction", "unknown"].includes(res?.type) ? res.type : "unknown";
    const points = (Array.isArray(res?.points) ? res.points : [])
      .filter((p) => p && (p.h || p.d))
      .slice(0, 14)
      .map((p) => ({ h: String(p.h || "").slice(0, 90), d: String(p.d || "").slice(0, 400) }));
    const cur = books[id];
    if (cur) {
      if (type === "unknown" || !points.length) recapErr[id] = "unknown";
      else {
        cur.recap = { type, points, at: todayK() };
        persist(id);
      }
    }
  } catch (e) {
    const c = e && e.code;
    recapErr[id] =
      c === "cancelled"
        ? null
        : c === "rate_limited"
          ? "Too many requests right now. Try again in a minute."
          : [
                "not_granted",
                "sampling_disabled",
                "not_declared",
                "capability_disabled",
                "capability_removed",
              ].includes(c)
            ? "Recaps aren't available here. You can still write your own."
            : c === "session_expired"
              ? "Try again in a moment."
              : "Couldn't write the recap that time. Tap Try again.";
  }
  delete recapBusy[id];
  delete recapCtl[id];
  render();
}

// The summary on a book's page: the text, the editor, a progress note, or the button to get one.
function recapSection(id, b) {
  const r = b.recap,
    err = recapErr[id],
    dnf = b.status === "dnf";
  if (recapEdit[id] != null)
    return `<div class="recap"><h4>${r?.type === "nonfiction" ? "Key ideas" : r?.type === "fiction" ? "The story, in order" : "Your recap"}</h4>
    <label class="f">One point per line. Start with a short label and a colon if you like.<textarea id="rc-${id}" rows="10" maxlength="6000">${esc(recapEdit[id])}</textarea></label>
    ${r ? "" : `<div class="row"><label class="f" style="flex-direction:row;align-items:center;gap:8px">This book is<select id="rct-${id}"><option value="fiction">Fiction</option><option value="nonfiction">Nonfiction</option></select></label></div>`}
    <div class="row"><button class="btn primary" data-act="recapSave" data-id="${id}">Save recap</button><button class="btn" data-act="recapCancel" data-id="${id}">Cancel</button></div></div>`;
  if (recapBusy[id])
    return `<div class="recap"><div class="working"><i></i><span>Finding a summary of ${esc(b.title)}…</span><button class="btn ghost" data-act="recapStop" data-id="${id}" style="margin-left:auto">Stop</button></div></div>`;
  if (r && r.points?.length) {
    const fic = r.type === "fiction";
    return `<div class="recap"><h4>${fic ? "The story, in order" : "Key ideas"}</h4>
    <ol class="beats ${fic ? "story" : "ideas"}">${r.points.map((p) => `<li><div>${p.h ? `<b>${esc(p.h)}</b>` : ""}<span>${esc(p.d)}</span></div></li>`).join("")}</ol>
    <div class="recapfoot"><span class="inline-note">${r.edited ? "Edited by you" : ((k) => (k ? `${r.about ? "About the book, from" : "From"} <a href="${esc(k.url)}" target="_blank" rel="noopener">${k.name}</a>${k.lic}` : "Your recap"))(srcLink(r.src))}.</span>
      <div class="row">${sampleFn ? `<button class="btn ghost" data-act="recapMake" data-id="${id}">Redo</button>` : ""}<button class="btn ghost" data-act="recapEditOpen" data-id="${id}">Edit</button></div></div></div>`;
  }
  const unknown = err === "unknown";
  return `<div class="recap"><h4>${dnf ? "What happens" : "Recap"}</h4>
    <p class="author" style="margin:0">${
      unknown
        ? "No summary found for this book. You can write your own points instead."
        : err
          ? esc(err)
          : dnf
            ? "See the main story beats or key ideas, including the parts you didn't get to. Spoilers past where you stopped."
            : sampleFn
              ? "Get the main story beats in order (for fiction) or the key ideas (for nonfiction) so you can jog your memory later."
              : "Write down the main story beats or key ideas so you can jog your memory later."
    }</p>
    <div class="row">${sampleFn && !unknown ? `<button class="btn primary" data-act="recapMake" data-id="${id}">${err ? "Try again" : dnf ? "Show the recap" : "Get a summary"}</button>` : ""}<button class="btn ghost" data-act="recapEditOpen" data-id="${id}">Write my own</button></div></div>`;
}

// A finished or stopped book, opened: cover, dates, score, note, monsters, next in series, and summary.
function detailPanel(id, b) {
  const done = b.status === "done";
  const sub = [
    b.author && esc(b.author),
    b.pages && b.pages + " pages",
    FORMAT_LABEL[b.format] && b.format !== "print" ? FORMAT_LABEL[b.format] : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const when = done
    ? b.finished
      ? `Finished ${fmtDate(b.finished)}${b.started && b.started !== b.finished ? ` · took ${daysBetween(b.started, b.finished) + 1} days` : ""}`
      : ""
    : b.stopped
      ? `Stopped ${fmtDate(b.stopped)}`
      : "";
  return `<div class="detail">
    <div class="dhero">${coverHTML(b, "l", id, true)}<div class="meta"><div class="book-title">${esc(b.title)}</div><div class="s">${sub}</div><div class="s">${when}</div>${b.sits ? `<div class="s">${timedText(b)}</div>` : ""}
      ${done ? `<div class="row" style="gap:10px;margin-top:4px"><span class="badge ${b.score ? "" : "none"}">${b.score || "–"}</span><span class="s">${b.score ? "Your score" : "No score yet"}</span></div>` : ""}</div></div>
    ${b.note ? `<div class="note">“${esc(b.note)}”</div>` : ""}
    ${foeStrip(id)}
    ${done ? nextInSeries(id, b) : ""}
    ${quoteStrip(id, b)}
    ${recapSection(id, b)}
    <div class="row" style="justify-content:flex-end">${done && socialOn() ? `<button class="btn" data-f="recThis" data-id="${id}">${b.rec ? "Change recommendation" : "Recommend to friends"}</button>` : ""}<button class="btn" data-act="editOpen" data-id="${id}">Edit details</button></div>
  </div>`;
}

// A small "Ebook" or "Audio" label. Print books get none.
const fmtChip = (b) =>
  b.format && b.format !== "print" ? `<span class="chipfmt">${FORMAT_LABEL[b.format]}</span>` : "";

// The Delete button, which turns into "Delete this book for good?" after the first tap.
function deleteRow(id) {
  return `<div class="row" style="justify-content:flex-end">${
    confirmDel === id
      ? `<span class="author">Delete this book for good?</span><button class="btn danger" data-act="delete" data-id="${id}">Delete</button><button class="btn" data-act="noDelete">Keep</button>`
      : `<button class="btn ghost" style="color:var(--warn)" data-act="askDelete" data-id="${id}">Delete book</button>`
  }</div>`;
}

// ---------- panels on a book (its card is drawn by renderHome in rpg.js) ----------
function finishPanel(id, b) {
  const t = totalOf(b),
    leftUnits = t ? Math.max(0, t - (b.current || 0)) : 0,
    leftPages = Math.round(pageEq(b, leftUnits));
  const ask = leftPages > 0;
  return `<div class="panel">
    <div class="f" style="font-size:13px;color:var(--muted);font-weight:600">Your score (1–10)<div class="scores">${scoreButtons(finishScore[id] ?? null, "data-fscore")}</div></div>
    ${ask ? `<label class="f">Pages read in this last session<input id="fl-${id}" data-keep type="number" inputmode="numeric" min="0" max="${leftPages}" value="${leftPages <= 60 ? leftPages : ""}" placeholder="0"><span class="inline-note">${leftPages} pages weren't logged yet. Leave this blank if you read them earlier without logging, so one day doesn't look huge in your stats.</span></label>` : ""}
    <label class="f">Note (optional)<textarea id="fn-${id}" data-keep rows="2" maxlength="400" placeholder="What stuck with you?"></textarea></label>
    <label class="f">Date finished<input id="fd-${id}" data-keep type="date" value="${todayK()}" max="${todayK()}"></label>
    <div class="row"><button class="btn stamp" data-act="finishSave" data-id="${id}">Move to finished</button><button class="btn" data-act="closePanel">Cancel</button></div>
  </div>`;
}

// The "Didn't finish" form.
function dnfPanel(id, b) {
  return `<div class="panel">
    <div class="author">Shelve it as “Didn't finish.” It won't count toward your books finished or average score, but your logged pages still count.</div>
    <label class="f">Why you stopped (optional)<textarea id="dn-${id}" data-keep rows="2" maxlength="400"></textarea></label>
    <div class="row"><button class="btn primary" data-act="dnfSave" data-id="${id}">Mark as didn't finish</button><button class="btn" data-act="closePanel">Cancel</button></div>
  </div>`;
}

// The Edit form. Which fields appear depends on the book's status.
function editPanel(id, b) {
  const done = b.status === "done",
    dnf = b.status === "dnf",
    reading = b.status === "reading";
  return `<div class="panel">
    ${coverControls(id, b)}
    <label class="f">Title<input id="et-${id}" value="${esc(b.title)}" maxlength="120"></label>
    <label class="f">Author<input id="ea-${id}" value="${esc(b.author)}" maxlength="80"></label>
    <div class="grid2">
      <label class="f">Series (optional)<input id="es-${id}" value="${esc(b.series)}" maxlength="80"></label>
      <label class="f">Number in series<input id="eo-${id}" type="number" inputmode="decimal" min="0" step="any" value="${b.seriesNo || ""}"></label>
    </div>
    <label class="f">Genre${b.series ? " (applies to the whole series)" : ""}<select id="eg-${id}">${genreOptions(genreOf(b))}</select></label>
    <div class="grid2">
      <label class="f">Page count<input id="ep-${id}" type="number" inputmode="numeric" min="1" value="${b.pages || ""}"></label>
      <label class="f">Format<select id="ef-${id}">${["print", "ebook", "audio"].map((f) => `<option value="${f}" ${b.format === f ? "selected" : ""}>${FORMAT_LABEL[f] === "Audio" ? "Audiobook" : FORMAT_LABEL[f]}</option>`).join("")}</select></label>
    </div>
    ${
      reading || b.status === "want"
        ? `<div class="grid2">
      <label class="f">Track progress by<select id="eu-${id}">${["pages", "percent", "hours"].map((u) => `<option value="${u}" ${b.unit === u ? "selected" : ""}>${u === "hours" ? "Hours listened" : u[0].toUpperCase() + u.slice(1)}</option>`).join("")}</select></label>
      <label class="f">Audiobook length (h)<input id="el-${id}" type="number" inputmode="decimal" step="0.1" min="0.1" value="${b.total || ""}"></label>
    </div>${reading ? `<span class="inline-note">Changing how you track resets your progress number to match, so check it after saving.</span>` : ""}`
        : ""
    }
    ${
      done || dnf
        ? `${done ? `<div class="f" style="font-size:13px;color:var(--muted);font-weight:600">Score<div class="scores">${scoreButtons(finishScore[id] ?? b.score ?? null, "data-fscore")}</div></div>` : ""}
      <label class="f">Note<textarea id="en-${id}" rows="2" maxlength="400">${esc(b.note)}</textarea></label>
      <label class="f">${done ? "Date finished" : "Date stopped"}<input id="ed-${id}" type="date" value="${(done ? b.finished : b.stopped) || ""}" max="${todayK()}"></label>`
        : ""
    }
    <div class="row"><button class="btn primary" data-act="editSave" data-id="${id}">Save changes</button><button class="btn" data-act="closePanel">Cancel</button>
      ${done || dnf ? `<button class="btn ghost" data-act="reopen" data-id="${id}">Move back to reading</button>` : ""}
      ${reading ? `<button class="btn ghost" data-act="dnfOpen" data-id="${id}">Didn't finish</button>` : ""}</div>
    ${deleteRow(id)}
  </div>`;
}

// ---------- Up next ----------
// books sharing a series name fold into one expandable row, listed by seriesNo (reading order)
const openSeries = new Set();
// genres: a book's own genre, else the one set on any book in its series, else "Other"
const GENRES = ["Fantasy", "Sci-fi", "Fiction", "Philosophy", "Science", "History", "Nonfiction"];

// Which genre groups are folded, remembered between visits.
const closedGenres = new Set();
try {
  JSON.parse(localStorage.getItem("reading-closed-genres") || "[]").forEach((g) => closedGenres.add(g));
} catch (_) {}
function genreOf(b) {
  if (b.genre) return b.genre;
  const m = b.series && Object.values(books).find((x) => x.series === b.series && x.genre);
  return m ? m.genre : "Other";
}

// A genre's place in the fixed order above; unknown ones go last.
function genreRank(g) {
  const i = GENRES.indexOf(g);
  return i < 0 ? GENRES.length : i;
}

// Sorts [id, book] pairs into groups by genre.
function byGenre(items) {
  const m = new Map();
  for (const it of items) {
    const g = genreOf(it[1]);
    if (!m.has(g)) m.set(g, []);
    m.get(g).push(it);
  }
  return m;
}

// The choices in a Genre menu, with the current one selected.
function genreOptions(sel) {
  return (
    `<option value="">Other</option>` +
    GENRES.map((g) => `<option value="${g}" ${g === sel ? "selected" : ""}>${g}</option>`).join("")
  );
}

// All books in a series, in reading order.
function seriesBooks(name) {
  return Object.entries(books)
    .filter(([, b]) => b.series === name)
    .sort((a, b) => (a[1].seriesNo || 999) - (b[1].seriesNo || 999) || (a[1].order || 0) - (b[1].order || 0));
}

// A series in Up next: one row that opens to list its books.
function seriesBlock(name, mates) {
  const open = openSeries.has(name),
    next = mates.find(([, b]) => b.status === "want"),
    author = mates[0][1].author;
  const now = mates.find(([, b]) => b.status === "reading");
  let h = `<div><button class="entry" type="button" data-act="seriesToggle" data-series="${esc(name)}" aria-expanded="${open}">
    ${coverHTML((now || next)[1], "s", (now || next)[0])}<span class="meta"><span class="t">${esc(name)}</span><br><span class="s">${[author && esc(author), mates.length + " books"].filter(Boolean).join(" · ")}<br>${now ? "Reading" : "Next"}: ${esc((now || next)[1].title)}</span></span><span class="chev" aria-hidden="true">›</span></button>`;
  if (!open) return h + `</div>`;
  h += `<ol class="slist">`;
  for (const [id, b] of mates) {
    const want = b.status === "want",
      isNext = id === next[0],
      ed = openId === id + ":edit";
    const state = { reading: "Reading now", done: "Finished", dnf: "Didn't finish" }[b.status];
    h += `<li><div class="srow"><span class="snum ${isNext ? "next" : ""}">${b.seriesNo || "–"}</span><${want ? `button type="button" data-act="editOpen" data-id="${id}" aria-expanded="${ed}" class="meta metab"` : `span class="meta"`}><span class="t">${esc(b.title)}${fmtChip(b)}</span><br><span class="s">${[state, b.pages && b.pages + " pp", want && fightsText(b)].filter(Boolean).join(" · ")}</span></${want ? "button" : "span"}>
      ${want ? `${starBtn(id, b)}<button class="btn ${isNext ? "primary" : ""}" data-act="start" data-id="${id}" aria-label="Start ${esc(b.title)}">Start</button>` : ""}</div>${want && ed ? `<div class="editbox">${editPanel(id, b)}</div>` : ""}</li>`;
  }
  return h + `</ol></div>`;
}

// Draws the Up next tab.
function renderWant() {
  const el = document.getElementById("v-want");
  const items = list("want").sort((a, b) => (a[1].order || 0) - (b[1].order || 0));
  let h =
    `<div class="addbar"><button class="btn primary" data-act="openAdd" data-status="want">+ Add to Up next</button></div>` +
    coverBar();
  if (!items.length) {
    paint(
      el,
      h +
        `<div class="empty"><h2>Your Up next shelf is empty</h2><p>Save books you want to read here. When you're ready, tap Start and it moves to Home.</p></div>`,
    );
    return;
  }
  const shown = new Set(),
    groups = [...byGenre(items)].sort((a, b) => genreRank(a[0]) - genreRank(b[0]));
  h += soonBlock();
  for (const [genre, inGenre] of groups) {
    // genres here start closed: the saved set holds "open:<genre>" for the ones opened
    const shut = !closedGenres.has("open:" + genre);
    h += `<button class="ghead" type="button" data-act="genreToggle" data-genre="open:${esc(genre)}" aria-expanded="${!shut}"><span class="gn">${esc(genre)}</span><span class="gc">${inGenre.length} book${inGenre.length === 1 ? "" : "s"}</span><span class="chev" aria-hidden="true">›</span></button>`;
    if (shut) continue;
    h += `<div class="ledger">`;
    for (const [id, b] of inGenre) {
      const mates = b.series ? seriesBooks(b.series) : [];
      if (mates.length > 1) {
        if (!shown.has(b.series)) {
          shown.add(b.series);
          h += seriesBlock(b.series, mates);
        }
        continue;
      }
      const open = openId === id + ":edit";
      h += `<div><div class="entry" style="cursor:default">
      ${coverHTML(b, "s", id)}<button type="button" class="meta metab" data-act="editOpen" data-id="${id}" aria-expanded="${open}"><span class="t">${esc(b.title)}${fmtChip(b)}</span><br><span class="s">${[b.author && esc(b.author), b.pages && b.pages + " pp", fightsText(b)].filter(Boolean).join(" · ")}</span></button>
      ${starBtn(id, b)}<button class="btn" data-act="start" data-id="${id}">Start</button>
    </div>${open ? `<div class="editbox">${editPanel(id, b)}</div>` : ""}</div>`;
    }
    h += `</div>`;
  }
  paint(el, h);
}

// ---------- Finished ----------
function renderFinished() {
  const el = document.getElementById("v-finished");
  const dnfMode = sortBy === "dnf";
  let items = dnfMode ? list("dnf") : list("done");
  if (sortBy === "score")
    items.sort(
      (a, b) =>
        (b[1].score || 0) - (a[1].score || 0) || (b[1].finished || "").localeCompare(a[1].finished || ""),
    );
  else if (dnfMode) items.sort((a, b) => (b[1].stopped || "").localeCompare(a[1].stopped || ""));
  else items.sort((a, b) => (b[1].finished || "").localeCompare(a[1].finished || ""));
  let h =
    libSwitch() +
    `<div class="addbar"><button class="btn primary" data-act="openAdd" data-status="done">+ Add a book I've read</button></div>
  ${coverBar()}
  <div class="sortbar"><span class="eyebrow">${items.length} ${dnfMode ? "not finished" : "book" + (items.length === 1 ? "" : "s") + " finished"}</span>
    <div class="seg"><button data-sort="recent" aria-pressed="${sortBy === "recent"}">Recent</button><button data-sort="score" aria-pressed="${sortBy === "score"}">Top rated</button><button data-sort="dnf" aria-pressed="${dnfMode}">Didn't finish</button></div></div>`;
  if (!items.length) {
    h += dnfMode
      ? `<div class="empty"><h2>No abandoned books</h2><p>If you stop reading a book, open Edit on it and tap “Didn't finish.” It lands here without counting against your stats.</p></div>`
      : `<div class="empty"><h2>Your finished shelf is empty</h2><p>Books land here with your score when you tap “I finished it.” To add books you read before you started tracking, tap “Add a book I've read” above.</p></div>`;
    paint(el, h);
    return;
  }
  for (const [genre, inGenre] of [...byGenre(items)].sort((a, b) => genreRank(a[0]) - genreRank(b[0]))) {
    // a section holding the open book always shows, so a book you just finished is never hidden
    const shut =
      closedGenres.has("done:" + genre) && !inGenre.some(([id]) => openId && openId.startsWith(id + ":"));
    h += `<button class="ghead" type="button" data-act="genreToggle" data-genre="done:${esc(genre)}" aria-expanded="${!shut}"><span class="gn">${esc(genre)}</span><span class="gc">${inGenre.length} book${inGenre.length === 1 ? "" : "s"}</span><span class="chev" aria-hidden="true">›</span></button>`;
    if (shut) continue;
    h += `<div class="ledger">`;
    for (const [id, b] of inGenre) {
      const t = totalOf(b),
        pct = t ? Math.round(((b.current || 0) / t) * 100) : null;
      const sub = dnfMode
        ? [b.author && esc(b.author), pct != null && `stopped at ${pct}%`, fmtDate(b.stopped)]
        : [b.author && esc(b.author), b.pages && b.pages + " pp", fmtDate(b.finished)];
      const isOpen = openId === id + ":edit" || openId === id + ":view";
      h += `<div><button class="entry" data-act="toggleEntry" data-id="${id}" aria-expanded="${isOpen}">
      ${coverHTML(b, "s", id)}
      <span class="meta"><span class="t">${esc(b.title)}${fmtChip(b)}</span><br><span class="s">${sub.filter(Boolean).join(" · ")}</span></span>
      ${dnfMode ? `<span class="badge dnf">DNF</span>` : `<span class="badge ${b.score ? "" : "none"}">${b.score || "–"}</span>`}
    </button>
    ${openId === id + ":view" ? detailPanel(id, b) : ""}
    ${openId === id + ":edit" ? `<div class="editbox">${editPanel(id, b)}</div>` : ""}</div>`;
    }
    h += `</div>`;
  }
  paint(el, h);
}

// ---------- Stats ----------
// How the yearly goal is going. frac is how much of the year has passed, and diff is books ahead of (or behind) that pace.
function goalInfo(y) {
  const g = +settings.goals?.[y] || 0;
  if (!g) return null;
  const n = finishedIn(y).length,
    nowY = new Date().getFullYear();
  let frac = 1;
  if (y === nowY) {
    const s = new Date(y, 0, 1),
      e = new Date(y + 1, 0, 1);
    frac = (Date.now() - s) / (e - s);
  } else if (y > nowY) frac = 0;
  const expected = g * frac,
    diff = n - Math.floor(expected);
  return { g, n, frac, expected, diff, past: y < nowY };
}

// The yearly goal: progress, or the form for setting it.
function goalCard(y) {
  const gi = goalInfo(y),
    nowY = new Date().getFullYear();
  if (goalEdit || !gi) {
    if (!goalEdit && y < nowY) return "";
    return `<div class="card goal"><div class="eyebrow">${y} reading goal</div>
      <form class="goalform" id="goalForm"><span>Read</span><input id="goalIn" type="number" inputmode="numeric" min="1" max="999" value="${gi ? gi.g : ""}" placeholder="24" aria-label="Books goal"><span>books in ${y}</span>
      <button class="btn primary" type="submit">Set goal</button>${gi ? `<button class="btn ghost" type="button" data-act="goalCancel">Cancel</button><button class="btn ghost" type="button" data-act="goalClear" style="color:var(--warn)">Remove</button>` : ""}</form></div>`;
  }
  const pct = Math.min(100, (gi.n / gi.g) * 100),
    mark = Math.min(100, gi.frac * 100);
  const pill =
    gi.n >= gi.g
      ? `<span class="pill ok">Goal reached</span>`
      : gi.past
        ? `<span class="pill behind">Missed by ${gi.g - gi.n}</span>`
        : gi.diff >= 0
          ? `<span class="pill ok">${gi.diff > 0 ? gi.diff + " ahead of pace" : "On track"}</span>`
          : `<span class="pill behind">${-gi.diff} behind pace</span>`;
  return `<div class="card goal"><div class="gl"><span class="eyebrow">${y} reading goal</span>${pill}</div>
    <div class="gl"><span class="gv">${gi.n} of ${gi.g} books</span><button class="btn ghost" data-act="goalEdit">Change</button></div>
    <div class="gtrack"><div class="fill" style="width:${pct}%"></div>${!gi.past && gi.n < gi.g ? `<div class="mark" style="left:calc(${mark}% - 1px)" title="Where you'd be on an even pace"></div>` : ""}</div>
    ${!gi.past && gi.n < gi.g ? `<div class="inline-note">The line marks where an even pace would put you today. ${gi.g - gi.n} to go${y === nowY ? `: about one book ${Math.max(1, Math.round(((1 - gi.frac) * 365) / (gi.g - gi.n))) === 1 ? "a day" : `every ${Math.max(1, Math.round(((1 - gi.frac) * 365) / (gi.g - gi.n)))} days`} from here` : ""}.</div>` : ""}
  </div>`;
}
// pages logged per day across all books, plus which books
function dayReads() {
  const m = {};
  for (const [id, b] of Object.entries(books))
    for (const [k, n] of Object.entries(b.reads || {}))
      if (n > 0) {
        m[k] = m[k] || { total: 0, books: [] };
        m[k].total += n;
        m[k].books.push([b.title, n, id]);
      }
  return m;
}
// where a book stood at the end of day k, in its own unit, counted back from where it is now
function uPer(b) {
  if (b.unit === "pages") return 1;
  const t = totalOf(b);
  return t && b.pages ? t / b.pages : null;
}

// Rounds a position to suit the book: whole pages, otherwise one decimal.
function rU(b, v) {
  return b.unit === "pages" ? Math.round(v) : r1(v);
}

// Works out where a book started and ended on day k. Only the amount read each day is stored, so this takes today's
// position and removes everything read later. next is the following day with reading, which limits how far k can be moved.
function dayPos(b, k) {
  if (!b) return null;
  const f = uPer(b);
  if (f == null) return null;
  const reads = b.reads || {};
  let after = 0,
    next = null;
  for (const [d, n] of Object.entries(reads))
    if (d > k && n > 0) {
      after += n;
      if (!next || d < next) next = d;
    }
  const end = Math.max(0, (b.current || 0) - after * f),
    read = (reads[k] || 0) * f;
  return { f, start: Math.max(0, end - read), end, next, nextEnd: next ? end + reads[next] * f : null };
}

// A position with its unit.
function fmtPos(b, v) {
  v = rU(b, v);
  return b.unit === "pages" ? `p. ${v}` : b.unit === "percent" ? `${v}%` : `${v} h`;
}
const unitPh = (b) => (b.unit === "pages" ? "Page" : b.unit === "percent" ? "Percent" : "Hours");

// Pages read for a change of du, shown while typing in the day editor.
function readHint(b, du) {
  const pg = Math.round(du / uPer(b));
  return pg > 0 ? `${pg} pp` : "0 pp";
}

// The daily reading calendar: one month, darker squares for more pages. Tapping a day shows it, and Edit corrects it.
function heatCard() {
  const y = hmY,
    m = hmM,
    now = new Date(),
    tk = todayK(),
    first = new Date(y, m, 1, 12),
    n = new Date(y, m + 1, 0).getDate(),
    dr = dayReads();
  let max = 0,
    tot = 0,
    daysRead = 0;
  for (let i = 1; i <= n; i++) {
    const v = dr[key(new Date(y, m, i, 12))]?.total || 0;
    max = Math.max(max, v);
    tot += v;
    if (v > 0) daysRead++;
  }
  const isNow = y === now.getFullYear() && m === now.getMonth(),
    st0 = appStart();
  const heads = [];
  for (let i = 0; i < 7; i++)
    heads.push(new Date(2026, 0, 4 + i).toLocaleDateString(undefined, { weekday: "narrow" }));
  let cells = "";
  for (let i = 0; i < first.getDay(); i++) cells += `<span class="hcell blank"></span>`;
  for (let i = 1; i <= n; i++) {
    const k = key(new Date(y, m, i, 12)),
      v = dr[k]?.total || 0,
      fut = k > tk;
    // 4 steps so light days still show; scaled to this month's busiest day
    const p = v <= 0 ? 0 : max ? Math.max(0.22, Math.ceil((v / max) * 4) / 4) : 0;
    cells += `<button class="hcell ${fut ? "future" : ""} ${k < st0 ? "pre" : ""} ${k === tk ? "today" : ""} ${k === hmSel ? "sel" : ""} ${p > 0.55 ? "hi" : ""}" style="--p:${p}" ${fut ? "disabled" : ""} data-hday="${k}" aria-label="${fromKey(k).toLocaleDateString()}: ${Math.round(v)} pages">${i}</button>`;
  }
  let detail = "Tap a day to see what you read.";
  if (hmSel && hmSel.startsWith(key(first).slice(0, 7))) {
    const d = dr[hmSel];
    const lbl = fromKey(hmSel).toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
    if (!dayEdit)
      detail = `<div class="hdhead"><span><b>${lbl}:</b> ${
        d
          ? d.books
              .map(([t, v, id]) => {
                const ps = dayPos(books[id], hmSel);
                return `${esc(t)} (${ps ? `${fmtPos(books[id], ps.start)} → ${fmtPos(books[id], ps.end)}, ` : ""}${Math.round(v)} pp)`;
              })
              .join(", ")
          : "no reading logged"
      }</span><button class="btn ghost" data-act="dayEdit">Edit</button></div>`;
    else {
      const have = new Set((d?.books || []).map((x) => x[2]));
      const others = Object.entries(books)
        .filter(([id, b]) => !have.has(id) && b.status !== "want" && uPer(b) != null)
        .sort(
          (a, b) =>
            (a[1].status === "reading" ? 0 : 1) - (b[1].status === "reading" ? 0 : 1) ||
            (b[1].touched || 0) - (a[1].touched || 0),
        );
      detail = `<div class="dayedit"><b>Where you ended on ${lbl}</b>
        ${(d?.books || [])
          .filter(([, , id]) => dayPos(books[id], hmSel))
          .map(([t, v, id]) => {
            const b = books[id],
              ps = dayPos(b, hmSel);
            return `<div class="drow"><label class="meta" for="dr-${id}">${esc(t)}<span class="dsub">Started the day at ${fmtPos(b, ps.start)}</span></label><input id="dr-${id}" data-dr="${id}" type="number" inputmode="decimal" min="0" step="any" value="${rU(b, ps.end)}" placeholder="${unitPh(b)}" aria-label="${unitPh(b)} for ${esc(t)}"><span class="dhint" id="dh-${id}">${readHint(b, ps.end - ps.start)}</span></div>`;
          })
          .join("")}
        ${others.length ? `<div class="drow"><div class="meta"><select id="drAddBook" aria-label="Add another book"><option value="">${d ? "Add another book…" : "Pick a book…"}</option>${others.map(([id, b]) => `<option value="${id}">${esc(b.title)}</option>`).join("")}</select><span class="dsub" id="drAddSub"></span></div><input id="drAddN" data-dr="" type="number" inputmode="decimal" min="0" step="any" placeholder="Ended on" aria-label="Where you ended"><span class="dhint" id="dh-add"></span></div>` : ""}
        <div class="err" id="drErr"></div>
        <span class="inline-note">Type the page you were on at the end of the day and the pages read are worked out for you. Your next logged day keeps its page, so its count adjusts. Clear a book's number to remove it from this day.</span>
        <div class="row"><button class="btn primary" data-act="daySave">Save</button><button class="btn" data-act="dayCancel">Cancel</button></div></div>`;
    }
  }
  return `<div class="card">
    <div class="hmnav"><button class="navbtn sm" data-hm="-1" aria-label="Previous month">‹</button>
      <div><div class="eyebrow">Daily reading</div><div class="hmtitle">${first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</div></div>
      <button class="navbtn sm" data-hm="1" ${isNow ? "disabled" : ""} aria-label="Next month">›</button></div>
    <div class="hmsum"><span><b>${Math.round(tot).toLocaleString()}</b> pages</span><span><b>${daysRead}</b> day${daysRead === 1 ? "" : "s"} read</span><span><b>${daysRead ? Math.round(tot / daysRead) : 0}</b> pages/reading day</span></div>
    <div class="hgrid">${heads.map((h) => `<span class="hh">${h}</span>`).join("")}${cells}</div>
    <div class="legend"><span>Less</span><i style="--p:.22"></i><i style="--p:.5"></i><i style="--p:.75"></i><i style="--p:1"></i><span>More</span></div>
    <div class="hdetail">${detail}</div>
  </div>`;
}
// first day the log has anything in it (earliest book added or day logged); days before it are shown greyed out
function appStart() {
  let m = null;
  for (const b of Object.values(books)) {
    if (b.added && (!m || b.added < m)) m = b.added;
    for (const [k, n] of Object.entries(b.reads || {})) if (n > 0 && (!m || k < m)) m = k;
  }
  return m || todayK();
}
// year view: one column per week, Sunday at the top; colors rank each day against this year's other reading days
function yearCard() {
  const Y = statYear,
    tk = todayK(),
    dr = dayReads(),
    jan1 = new Date(Y, 0, 1, 12),
    dec31 = new Date(Y, 11, 31, 12),
    start = addDays(jan1, -jan1.getDay());
  const weeks = Math.ceil((daysBetween(key(start), key(dec31)) + 1) / 7);
  const vals = [],
    st0 = appStart();
  let tot = 0,
    days = 0,
    best = null,
    run = 0,
    longest = 0;
  for (let d = new Date(jan1); d <= dec31; d = addDays(d, 1)) {
    const k = key(d),
      v = dr[k]?.total || 0;
    if (v > 0) {
      vals.push(v);
      tot += v;
      days++;
      run++;
      longest = Math.max(longest, run);
      if (!best || v > best.v) best = { k, v };
    } else run = 0;
  }
  vals.sort((a, b) => a - b);
  const q = (f) => vals[Math.floor(f * (vals.length - 1))];
  const lvl = (v) => (v <= 0 ? 0 : v <= q(0.25) ? 0.3 : v <= q(0.5) ? 0.5 : v <= q(0.75) ? 0.75 : 1);
  let cells = "";
  for (let i = 0; i < weeks * 7; i++) {
    const d = addDays(start, i),
      k = key(d),
      v = dr[k]?.total || 0;
    if (d.getFullYear() !== Y) {
      cells += `<span class="yc out"></span>`;
      continue;
    }
    cells += `<span class="yc ${k > tk ? "future" : ""} ${k < st0 ? "pre" : ""} ${k === tk ? "today" : ""} ${k === hmSel ? "sel" : ""}" style="--p:${lvl(v)}"></span>`;
  }
  let months = "";
  for (let m = 0; m < 12; m++) {
    const w = Math.floor(daysBetween(key(start), key(new Date(Y, m, 1, 12))) / 7);
    months += `<span style="grid-column:${w + 1}/span 4;grid-row:1">${new Date(Y, m, 1).toLocaleDateString(undefined, { month: "short" })}</span>`;
  }
  let detail = "Tap a day to see it.";
  if (hmSel && +hmSel.slice(0, 4) === Y) {
    const d = dr[hmSel];
    detail = `<b>${fromKey(hmSel).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}:</b> ${d ? `${Math.round(d.total)} pages · ${d.books.map(([t]) => esc(t)).join(", ")}` : "no reading logged"}`;
  }
  return `<div class="card ycard">
    <div class="yhead"><span class="eyebrow">${Y} in reading days</span><span class="hmsum"><span><b>${days}</b> day${days === 1 ? "" : "s"} · <b>${Math.round(tot).toLocaleString()}</b> pages · longest streak <b>${longest}</b></span></span></div>
    <div class="ywrap"><div class="ymonths" style="grid-template-columns:repeat(${weeks},1fr)">${months}</div>
      <div class="ygrid" data-ystart="${key(start)}" data-weeks="${weeks}" role="img" aria-label="${days} reading days in ${Y}, ${Math.round(tot)} pages">${cells}</div></div>
    <div class="ydetail">${detail}</div>
    <div class="yfoot"><span class="inline-note">${best ? `Best day: <b class="ybest">${Math.round(best.v)} pages</b> on ${fmtDate(best.k, false)}` : "Stronger color means more pages."}</span><div class="legend"><span>Less</span><i class="z"></i><i style="--p:.3"></i><i style="--p:.5"></i><i style="--p:.75"></i><i style="--p:1"></i><span>More</span></div></div>
  </div>`;
}

// Draws the Stats page: totals, goal, calendar, year grid and charts.
function renderStats() {
  const el = document.getElementById("v-stats"),
    Y = statYear,
    nowY = new Date().getFullYear();
  const done = finishedIn(Y),
    scored = done.filter((b) => b.score);
  const avg = scored.length ? (scored.reduce((s, b) => s + b.score, 0) / scored.length).toFixed(1) : "–";
  const pagesFinished = done.reduce((s, b) => s + (b.pages || 0), 0);
  const dnfN = list("dnf").filter(([, b]) => b.stopped && +b.stopped.slice(0, 4) === Y).length;
  const perMonthBooks = Array(12).fill(0),
    perMonthPages = Array(12).fill(0);
  done.forEach((b) => perMonthBooks[+b.finished.slice(5, 7) - 1]++);
  for (const b of Object.values(books))
    for (const [k, n] of Object.entries(b.reads || {}))
      if (+k.slice(0, 4) === Y && n > 0) perMonthPages[+k.slice(5, 7) - 1] += n;
  const logged = Math.round(perMonthPages.reduce((a, b) => a + b, 0));
  const longest = done.reduce((m, b) => ((b.pages || 0) > (m?.pages || 0) ? b : m), null);
  const top = [...scored].sort((a, b) => b.score - a.score).slice(0, 3);
  const st = readingStreak(),
    curM = Y === nowY ? new Date().getMonth() : -1;
  const mx = Math.max(1, ...perMonthBooks),
    mp = Math.max(1, ...perMonthPages);
  const ml = (i) => new Date(2026, i, 1).toLocaleDateString(undefined, { month: "narrow" });
  const fmtK = (v) => {
    v = Math.round(v);
    return v >= 1000 ? (v / 1000).toFixed(1) + "k" : v;
  };
  let h = `<div class="yearnav"><button class="navbtn" data-year="-1" aria-label="Previous year">‹</button><h2>${Y}</h2><button class="navbtn" data-year="1" ${Y >= nowY ? "disabled" : ""} aria-label="Next year">›</button></div>
  ${goalCard(Y)}
  <div class="stats">
    <div class="stat"><div class="v">${done.length}</div><div class="l">Books finished${dnfN ? ` · ${dnfN} not finished` : ""}</div></div>
    <div class="stat"><div class="v">${pagesFinished.toLocaleString()}</div><div class="l">Pages in finished books</div></div>
    <div class="stat"><div class="v">${avg}</div><div class="l">Average score</div></div>
    ${
      Y === nowY
        ? `<div class="stat"><div class="v">${st.cur}</div><div class="l">Day reading streak · best ${st.best}</div></div>`
        : `<div class="stat"><div class="v">${logged.toLocaleString()}</div><div class="l">Pages logged</div></div>`
    }
    ${timeStats(Y)}
  </div>
  ${yearCard()}
  ${heatCard()}
  <div class="card"><div class="eyebrow">Pages logged by month</div><div class="chart">${perMonthPages.map((v, i) => `<div class="ccol ${i === curM ? "cur" : ""}"><span class="cv">${v >= 1 ? fmtK(v) : ""}</span><div class="cb pg" style="height:${(v / mp) * 110}px"></div><span class="cl">${ml(i)}</span></div>`).join("")}</div>
    <div class="author">Counts progress you log on Home${logged ? ` (${logged.toLocaleString()} pages in ${Y})` : ""}. Ebook and audiobook progress counts when the book has a page count.</div></div>
  <div class="card"><div class="eyebrow">Books finished by month</div><div class="chart">${perMonthBooks.map((v, i) => `<div class="ccol ${i === curM ? "cur" : ""}"><span class="cv">${v || ""}</span><div class="cb" style="height:${(v / mx) * 110}px"></div><span class="cl">${ml(i)}</span></div>`).join("")}</div></div>`;

  const byG = {};
  for (const b of Object.values(books)) {
    let pg = 0;
    for (const [k, n] of Object.entries(b.reads || {})) if (+k.slice(0, 4) === Y && n > 0) pg += n;
    const fin = b.status === "done" && b.finished && +b.finished.slice(0, 4) === Y ? 1 : 0;
    if (pg || fin) {
      const g = genreOf(b),
        x = (byG[g] = byG[g] || { pg: 0, fin: 0 });
      x.pg += pg;
      x.fin += fin;
    }
  }
  const gRows = Object.entries(byG).sort((a, b) => b[1].pg - a[1].pg || b[1].fin - a[1].fin),
    gMax = Math.max(1, ...gRows.map((r) => r[1].pg));
  if (gRows.length)
    h += `<div class="card"><div class="eyebrow">By genre</div>${gRows.map(([g, x]) => `<div class="prog"><div class="progline"><b>${esc(g)}</b><span class="left">${Math.round(x.pg).toLocaleString()} pages · ${x.fin} finished</span></div><div class="track"><div class="fill" style="width:${(x.pg / gMax) * 100}%"></div></div></div>`).join("")}<div class="author">Pages you logged in ${Y}, and books you finished.</div></div>`;

  if (top.length)
    h += `<div class="card"><div class="eyebrow">Highest rated in ${Y}</div>${top.map((b) => `<div class="toprow">${coverHTML(b, "s")}<div class="meta"><div class="book-title" style="font-size:17px">${esc(b.title)}</div>${b.author ? `<div class="author">${esc(b.author)}</div>` : ""}</div><span class="badge">${b.score}</span></div>`).join("")}</div>`;
  if (longest && longest.pages)
    h += `<div class="card"><div class="eyebrow">Longest book</div><div class="toprow">${coverHTML(longest, "s")}<div class="meta"><div class="book-title" style="font-size:17px">${esc(longest.title)}</div><div class="author">${longest.pages} pages</div></div></div></div>`;
  if (!done.length && !logged)
    h += `<div class="empty"><h2>No reading logged for ${Y}</h2><p>Finish a book or update your progress on Home and your stats fill in here.</p></div>`;
  paint(el, h);
}

// Redraws the open tab from the log. Called after every change. paint() skips parts that came out the same.
function render() {
  timerTidy();
  const y = new Date().getFullYear(),
    n = finishedIn(y).length,
    g = +settings.goals?.[y] || 0;
  document.getElementById("yc").textContent = g ? `${n}/${g}` : n;
  document.getElementById("ycl").textContent = g
    ? `book goal ${y}`
    : (n === 1 ? "book" : "books") + " in " + y;
  document.getElementById("headline").textContent = {
    want: "Up next",
    words: "Words",
    quotes: "Quotes",
    home: "Home",
    finished: "Library",
    stats: "Stats",
    friends: "Friends",
    settings: "Settings",
  }[tab];
  if (!["home", "want", "words", "finished"].includes(tab)) document.getElementById("addCard").hidden = true;
  drawNav();
  for (const t of Object.values(BAR).flat()) document.getElementById("v-" + t).hidden = t !== tab;
  ({
    home: renderHome,
    want: renderWant,
    words: renderWords,
    quotes: renderQuotes,
    finished: renderLibrary,
    stats: renderStats,
    hero: renderHero,
    awards: renderAwards,
    beasts: renderBeasts,
    goodreads: drawGoodreads,
    friends: renderFriends,
    settings: renderSettings,
  })[tab]();
  rpgCheck();
  if (booksReady && settings.rpg?.lvl != null) gearCheck(rpgState());
  document
    .querySelector('.tabs [data-bar="hero"]')
    .classList.toggle("alert", !!settings.rpg?.kit?.fresh && tab !== "hero");
  shareSoon();
}

// ---------- actions ----------
// Add pages to a day. A negative number takes them away, and an empty day is removed.
function logRead(b, k, pages) {
  if (!pages) return;
  b.reads = b.reads || {};
  const v = r1((b.reads[k] || 0) + pages);
  if (v > 0) b.reads[k] = v;
  else delete b.reads[k];
}
// going back to a lower page means an earlier entry was too high: take the extra off the latest days that logged it
function takeBack(b, n) {
  for (const k of Object.keys(b.reads || {})
    .sort()
    .reverse()) {
    if (n <= 0.05) break;
    const cut = Math.min(n, b.reads[k]);
    logRead(b, k, -cut);
    n -= cut;
  }
}

// You typed the page you're on. Works out how many pages that adds, logs them on day dk, and opens the finish panel
// when the book is done. A lower page than before counts as a correction. min is the minutes from the timer, if it was used.
function setProgress(id, v, dk, min) {
  rSay = null;
  const b = books[id];
  if (!b) return;
  const t = totalOf(b);
  dk = dk || todayK();
  v = Math.max(0, +v || 0);
  if (t) v = Math.min(v, t);
  v = b.unit === "pages" ? Math.round(v) : r1(v);
  const moved = pageEq(b, v - (b.current || 0)),
    fast = min >= 5 && moved > 0 && b.unit !== "hours" ? `, ${speedText(moved / (min / 60))}` : "";
  undoable(id, min ? `${minText(min)} saved${fast}` : "Progress saved");
  rpgLogged();
  if (min) addSit(b, dk, min, moved);
  if (v < (b.current || 0)) {
    takeBack(b, -moved);
    if (b.base > v) b.base = v;
    toast("Corrected. The extra pages came off the days they were logged.", toastUndo);
  } else {
    logRead(b, dk, moved);
    if (b.started && dk < b.started) b.started = dk;
  }
  b.current = v;
  b.touched = Date.now();
  if (t && v >= t) {
    openId = id + ":finish";
    confirmDel = null;
  }
  render();
  persist(id);
}

// Open an empty Add form, set to a status.
function openAdd(status) {
  const c = document.getElementById("addCard");
  c.hidden = false;
  document.getElementById("addForm").reset();
  addScore = null;
  document.getElementById("fErr").textContent = "";
  lookupCtl?.abort();
  document.getElementById("matches").innerHTML = "";
  resetLookup();
  document.getElementById("fStatus").value = status;
  syncAddForm();
  dropAsset(addCoverId);
  addCoverId = null;
  document.getElementById("addCoverRow").hidden = !assetsApi;
  renderAddCover();
  document.getElementById("fDate").value = todayK();
  document.getElementById("fDate").max = todayK();
  document.getElementById("fScores").innerHTML = scoreButtons(null, "data-ascore");
  c.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => document.getElementById("fTitle").focus(), 300);
}

// Show only the fields that fit the chosen status, format and unit.
function syncAddForm(e) {
  const st = document.getElementById("fStatus").value,
    fmt = document.getElementById("fFormat").value;
  if (e && e.target.id === "fFormat") document.getElementById("fUnit").value = DEFAULT_UNIT[fmt];
  const unit = document.getElementById("fUnit").value;
  document.getElementById("fDoneBits").hidden = st !== "done";
  document.getElementById("fReadingBits").hidden = st !== "reading";
  document.getElementById("fLenWrap").hidden = !(fmt === "audio" || (st === "reading" && unit === "hours"));
  document.getElementById("fCurLabel").textContent =
    unit === "pages" ? "Page I'm on" : unit === "percent" ? "Percent read" : "Hours listened";
  document.getElementById("addTitle").textContent = {
    reading: "Start a book",
    want: "Add to Up next",
    done: "Log a finished book",
  }[st];
}

// The stand-in cover follows the title as it is typed.
document.getElementById("fTitle").addEventListener("input", () => {
  if (!addCoverId) renderAddCover();
});
["fStatus", "fFormat", "fUnit"].forEach((id) =>
  document.getElementById(id).addEventListener("change", syncAddForm),
);

// Save the Add form: check it, then create the book.
document.getElementById("addForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = (id) => document.getElementById(id).value;
  const title = v("fTitle").trim(),
    pages = parseInt(v("fPages")) || null,
    status = v("fStatus"),
    format = v("fFormat");
  const unit = status === "reading" ? v("fUnit") : DEFAULT_UNIT[format],
    len = parseFloat(v("fLen")) || null;
  const err = document.getElementById("fErr");
  if (!title) {
    err.textContent = "Add a title to save the book.";
    return;
  }
  if (status === "reading" && unit === "hours" && !len) {
    err.textContent = "Add the audiobook's length in hours, or track by percent instead.";
    return;
  }
  const id = newId(),
    k = todayK();
  const b = {
    title,
    author: v("fAuthor").trim(),
    pages,
    format,
    unit,
    total: len,
    status,
    added: k,
    order: Date.now(),
    touched: Date.now(),
    reads: {},
    current: 0,
  };
  if (status === "reading") {
    b.started = k;
    let cur = Math.max(0, parseFloat(v("fCurrent")) || 0);
    const t = totalOf(b);
    if (t) cur = Math.min(cur, t);
    b.current = unit === "pages" ? Math.round(cur) : r1(cur);
    b.base = b.current;
  } else if (status === "done") {
    const t = totalOf(b);
    b.current = t || 0;
    b.finished = v("fDate") || k;
    b.started = b.finished;
    b.score = addScore;
    b.note = v("fNote").trim();
  }
  if (v("fGenre")) b.genre = v("fGenre");
  if (addCoverId) {
    b.cover = addCoverId;
    addCoverId = null;
  }
  if (status === "reading") setActive(id);
  books[id] = b;
  if (status === "want") closedGenres.add("open:" + genreOf(b));
  document.getElementById("addCard").hidden = true;
  tab = status === "done" ? "finished" : status === "want" ? "want" : "home";
  if (status === "done") {
    if (sortBy === "dnf") sortBy = "recent";
    if (lib.show === "dnf") lib.show = "all";
  }
  if (status === "done") openId = id + ":view";
  render();
  persist(id);
  const row = status === "done" && document.querySelector(`[data-act="toggleEntry"][data-id="${id}"]`);
  if (row) row.scrollIntoView({ behavior: "smooth", block: "start" });
  else window.scrollTo({ top: 0, behavior: "smooth" });
  if (status === "done" && sampleFn) makeRecap(id);
});

// Save the yearly goal.
document.addEventListener("submit", (e) => {
  if (e.target.id === "goalForm") {
    e.preventDefault();
    const g = parseInt(document.getElementById("goalIn").value);
    if (g > 0) {
      settings.goals = settings.goals || {};
      settings.goals[statYear] = g;
      goalEdit = false;
      render();
      persistSettings();
    }
    return;
  }
});

// Every button in the main screens comes through here. data-act on the button says what to do, and data-id says which
// book. The other files handle their own: data-w (words), data-g (game), data-e (undo, pins), data-l (test mode),
// data-b (backup), data-h (welcome) and data-c (sync).
document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const id = t.dataset.id,
    a = t.dataset.act,
    b = books[id];
  if (t.dataset.tab) {
    // Switch tabs, closing anything that was open.
    tab = t.dataset.tab;
    openId = null;
    wOpen = null;
    wDel = null;
    dayEdit = false;
    confirmDel = null;
    goalEdit = false;
    render();
    try {
      localStorage.setItem("reading-tab", tab);
    } catch (_) {}
    return;
  }
  if (t.dataset.sort) {
    sortBy = t.dataset.sort;
    openId = null;
    render();
    return;
  }
  if (t.dataset.year) {
    statYear += +t.dataset.year;
    goalEdit = false;
    render();
    return;
  }
  if (t.dataset.ascore) {
    addScore = +t.dataset.ascore;
    document.getElementById("fScores").innerHTML = scoreButtons(addScore, "data-ascore");
    return;
  }
  if (t.dataset.fscore) {
    const oid = (openId || "").split(":")[0];
    finishScore[oid] = +t.dataset.fscore;
    t.parentElement.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === t));
    return;
  }
  if (a === "genreToggle") {
    const s = t.dataset.genre;
    if (!closedGenres.delete(s)) closedGenres.add(s);
    openId = null;
    confirmDel = null;
    render();
    try {
      localStorage.setItem("reading-closed-genres", JSON.stringify([...closedGenres]));
    } catch (_) {}
  } else if (a === "seriesToggle") {
    const s = t.dataset.series;
    if (!openSeries.delete(s)) openSeries.add(s);
    openId = null;
    confirmDel = null;
    render();
  } else if (a === "openAdd") openAdd(t.dataset.status);
  else if (a === "closeAdd") {
    document.getElementById("addCard").hidden = true;
    dropAsset(addCoverId);
    addCoverId = null;
  } else if (a === "coverPick") {
    if (!assetsApi || coverBusy) return;
    coverFor = id;
    document.getElementById("coverFile").click();
  } else if (a === "coverRemove") {
    // noAutoCover stops the app from finding the same cover again.
    const old = b.cover;
    delete b.cover;
    b.noAutoCover = true;
    b.touched = Date.now();
    dropAsset(old);
    render();
    persist(id);
  } else if (a === "recapMake") makeRecap(id);
  else if (a === "recapStop") recapCtl[id]?.abort();
  else if (a === "recapEditOpen") {
    recapEdit[id] = recapToText(b.recap);
    render();
    setTimeout(() => document.getElementById("rc-" + id)?.focus(), 50);
  } else if (a === "recapCancel") {
    delete recapEdit[id];
    render();
  } else if (a === "recapSave") {
    const pts = textToPoints(document.getElementById("rc-" + id)?.value || "");
    if (pts.length)
      b.recap = {
        type: b.recap?.type || document.getElementById("rct-" + id)?.value || "fiction",
        points: pts,
        at: todayK(),
        edited: true,
      };
    else delete b.recap;
    delete recapEdit[id];
    delete recapErr[id];
    b.touched = Date.now();
    render();
    persist(id);
  } else if (a === "finishOpen") {
    openId = openId === id + ":finish" ? null : id + ":finish";
    confirmDel = null;
    render();
  } else if (a === "toggleEntry") {
    const open = openId === id + ":view" || openId === id + ":edit";
    openId = open ? null : id + ":view";
    confirmDel = null;
    delete finishScore[id];
    delete recapEdit[id];
    render();
    if (!open && b.status === "done" && !b.recap && !recapErr[id] && sampleFn) makeRecap(id);
  } else if (a === "editOpen") {
    const fin = b && (b.status === "done" || b.status === "dnf");
    openId = openId === id + ":edit" ? (fin ? id + ":view" : null) : id + ":edit";
    confirmDel = null;
    delete finishScore[id];
    render();
  } else if (a === "dnfOpen") {
    openId = id + ":dnf";
    render();
  } else if (a === "closePanel") {
    const oid = (openId || "").split(":")[0],
      ob = books[oid];
    openId =
      ob && (ob.status === "done" || ob.status === "dnf") && openId.endsWith(":edit") ? oid + ":view" : null;
    confirmDel = null;
    render();
  } else if (a === "finishSave") {
    // Finish a book: log the last pages, then move it to the Library and get its summary.
    undoable(id, "Moved to Finished");
    delete b.soon;
    const fd = document.getElementById("fd-" + id)?.value || todayK(),
      last = parseInt(document.getElementById("fl-" + id)?.value);
    if (last > 0) logRead(b, fd, last);
    const tt = totalOf(b);
    if (tt) b.current = tt;
    b.status = "done";
    b.score = finishScore[id] ?? null;
    b.note = (document.getElementById("fn-" + id)?.value || "").trim();
    b.finished = fd;
    b.touched = Date.now();
    delete b.base;
    delete finishScore[id];
    openId = id + ":view";
    tab = "finished";
    sortBy = sortBy === "dnf" ? "recent" : sortBy;
    if (lib.show === "dnf") lib.show = "all";
    render();
    persist(id);
    if (!b.recap && sampleFn) makeRecap(id);
  } else if (a === "dnfSave") {
    // Stop a book. Its logged pages still count.
    b.status = "dnf";
    b.stopped = todayK();
    b.note = (document.getElementById("dn-" + id)?.value || "").trim();
    b.touched = Date.now();
    openId = id + ":view";
    tab = "finished";
    if (lib.view === "list") sortBy = "dnf";
    else lib.show = "dnf";
    render();
    persist(id);
    document.querySelector(".libopen")?.scrollIntoView({ block: "center" });
  } else if (a === "editSave") {
    // Save the Edit form. A genre belongs to the whole series, so changing it on one book changes it for all.
    const g = (x) => document.getElementById(x + "-" + id);
    b.title = g("et").value.trim() || b.title;
    b.author = g("ea").value.trim();
    const og = genreOf(b),
      ng = g("eg").value || "Other";
    const sr = g("es").value.trim(),
      sn = parseFloat(g("eo").value);
    if (sr) b.series = sr;
    else delete b.series;
    if (sr && sn > 0) b.seriesNo = sn;
    else delete b.seriesNo;
    if (ng !== og) {
      if (sr)
        for (const [k, x] of Object.entries(books))
          if (k !== id && x.series === sr && x.genre) {
            delete x.genre;
            persist(k);
          }
      if (ng === "Other") delete b.genre;
      else b.genre = ng;
    } else if (ng !== "Other" && genreOf(b) !== ng) b.genre = ng;
    const p = parseInt(g("ep").value);
    b.pages = p > 0 ? p : null;
    b.format = g("ef").value;
    if (g("eu")) {
      const nu = g("eu").value,
        len = parseFloat(g("el").value) || null;
      b.total = len;
      if (nu !== b.unit) {
        // carry progress over as a fraction where we can
        const ot = totalOf(b),
          frac = ot ? (b.current || 0) / ot : 0;
        b.unit = nu;
        const nt = totalOf(b);
        b.current = nt ? (nu === "pages" ? Math.round(frac * nt) : r1(frac * nt)) : 0;
        b.base = b.current;
      }
    }
    const tt = totalOf(b);
    if (tt && b.current > tt) b.current = tt;
    if (b.status === "done") {
      if (finishScore[id] != null) b.score = finishScore[id];
      b.note = g("en").value.trim();
      b.finished = g("ed").value || b.finished;
    }
    if (b.status === "dnf") {
      b.note = g("en").value.trim();
      b.stopped = g("ed").value || b.stopped;
    }
    delete finishScore[id];
    openId = b.status === "done" || b.status === "dnf" ? id + ":view" : null;
    render();
    persist(id);
  } else if (a === "reopen") {
    // Back to reading. base starts from here, so the pace isn't skewed by the break.
    b.status = "reading";
    delete b.old;
    delete b.finished;
    delete b.stopped;
    b.started = b.started || todayK();
    b.base = b.current || 0;
    b.touched = Date.now();
    setActive(id);
    openId = null;
    tab = "home";
    render();
    persist(id);
    window.scrollTo(0, 0);
  } else if (a === "start") {
    // From Up next to reading now.
    undoable(id, `Started ${b.title}`);
    setActive(id);
    delete b.soon;
    b.status = "reading";
    b.started = todayK();
    b.current = 0;
    b.base = 0;
    b.unit = b.unit || DEFAULT_UNIT[b.format || "print"];
    if (b.unit === "hours" && !b.total) b.unit = "percent";
    b.touched = Date.now();
    openId = null;
    tab = "home";
    render();
    persist(id);
    window.scrollTo(0, 0);
  } else if (t.dataset.hm) {
    const d = new Date(hmY, hmM + +t.dataset.hm, 1);
    hmY = d.getFullYear();
    hmM = d.getMonth();
    hmSel = null;
    dayEdit = false;
    render();
  } else if (t.dataset.hday) {
    hmSel = hmSel === t.dataset.hday ? null : t.dataset.hday;
    dayEdit = false;
    render();
  } else if (a === "dayEdit") {
    dayEdit = true;
    render();
  } else if (a === "dayCancel") {
    dayEdit = false;
    render();
  } else if (a === "daySave") {
    // Correct a day in the calendar. Every entry is checked first (plan), and nothing changes if one is wrong.
    // The next logged day absorbs the difference, so later positions stay true.
    const k = hmSel;
    if (!k) return;
    const err = document.getElementById("drErr"),
      plan = [];
    const check = (id, raw) => {
      const b = books[id],
        ps = dayPos(b, k);
      if (!ps) return null;
      let P = raw.trim() === "" ? ps.start : parseFloat(raw);
      if (isNaN(P)) return `Enter a number for ${b.title}.`;
      P = rU(b, P);
      const st = rU(b, ps.start);
      if (P < st)
        return `${b.title}: you started that day at ${fmtPos(b, ps.start)}, so the end can't be lower.`;
      if (ps.next && P > rU(b, ps.nextEnd))
        return `${b.title}: you were at ${fmtPos(b, ps.nextEnd)} on ${fmtDate(ps.next, false)}, so this day can't end past that.`;
      const t = totalOf(b);
      if (!ps.next && t && P > t) P = t;
      plan.push({ id, b, ps, P });
      return null;
    };
    let msg = null;
    document.querySelectorAll('[id^="dr-"]').forEach((i) => {
      msg = msg || check(i.id.slice(3), i.value);
    });
    const ab = document.getElementById("drAddBook")?.value,
      an = document.getElementById("drAddN")?.value || "";
    if (!msg && ab && an.trim() !== "") {
      msg = check(ab, an);
      if (!msg && plan.at(-1).P === rU(books[ab], plan.at(-1).ps.start))
        msg = `${books[ab].title}: you were already at ${fmtPos(books[ab], plan.at(-1).ps.start)} by then, so that's 0 pages. Enter where you ended that day.`;
    }
    if (msg) {
      err.textContent = msg;
      return;
    }
    const changed = new Set();
    for (const { id, b, ps, P } of plan) {
      const f = ps.f,
        old = b.reads[k] || 0,
        nw = r1((P - ps.start) / f),
        delta = nw - old;
      if (Math.abs(delta) < 0.05) continue;
      if (nw > 0) b.reads[k] = nw;
      else delete b.reads[k];
      if (ps.next) {
        const v = r1((b.reads[ps.next] || 0) - delta);
        if (v > 0) b.reads[ps.next] = v;
        else delete b.reads[ps.next];
      } else {
        const t = totalOf(b);
        let c = (b.current || 0) + delta * f;
        c = Math.max(0, t ? Math.min(c, t) : c);
        b.current = rU(b, c);
      }
      if (b.status === "reading" && b.started && nw > 0 && k < b.started) b.started = k;
      changed.add(id);
    }
    dayEdit = false;
    render();
    changed.forEach((id) => persist(id));
  } else if (a === "askDelete") {
    confirmDel = id;
    render();
  } else if (a === "noDelete") {
    confirmDel = null;
    render();
  } else if (a === "delete") {
    if (!b) return;
    undoable(id, `Deleted ${b.title}`); // the cover image is kept so Undo can bring it back
    if (b.series && b.genre) {
      const m = Object.entries(books).find(([k, x]) => k !== id && x.series === b.series && !x.genre);
      if (m) {
        m[1].genre = b.genre;
        persist(m[0]);
      }
    } // the series keeps its genre
    delete books[id];
    confirmDel = null;
    openId = null;
    render();
    persist(id);
  } else if (a === "goalEdit") {
    goalEdit = true;
    render();
    setTimeout(() => document.getElementById("goalIn")?.focus(), 50);
  } else if (a === "goalCancel") {
    goalEdit = false;
    render();
  } else if (a === "goalClear") {
    delete settings.goals[statYear];
    goalEdit = false;
    render();
    persistSettings();
  }
});

// In the day editor, show the pages read as you type.
document.addEventListener("input", (e) => {
  const i = e.target;
  if (i.dataset.dr === undefined && i.id !== "drAddBook") return;
  const id = i.dataset.dr || document.getElementById("drAddBook")?.value,
    b = books[id],
    hint = document.getElementById(i.dataset.dr ? "dh-" + id : "dh-add");
  if (!hint) return;
  if (!b) {
    hint.textContent = "";
    return;
  }
  const ps = dayPos(b, hmSel);
  if (!ps) return;
  const inp = i.dataset.dr ? i : document.getElementById("drAddN"),
    v = inp.value.trim();
  if (!i.dataset.dr)
    document.getElementById("drAddSub").textContent = `Started the day at ${fmtPos(b, ps.start)}`;
  if (v === "") {
    hint.textContent = i.dataset.dr ? "removed" : "";
    return;
  }
  const du = parseFloat(v) - ps.start;
  hint.textContent = du < 0 ? "too low" : readHint(b, du);
});

// Choosing another book in the day editor updates the same hint.
document.addEventListener("change", (e) => {
  if (e.target.id === "drAddBook") e.target.dispatchEvent(new Event("input", { bubbles: true }));
});
// tap anywhere on the year grid: pick the nearest day, and open it in the month view below
document.addEventListener("click", (e) => {
  const g = e.target.closest(".ygrid");
  if (!g) return;
  const r = g.getBoundingClientRect(),
    w = +g.dataset.weeks,
    col = Math.min(w - 1, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * w))),
    row = Math.min(6, Math.max(0, Math.floor(((e.clientY - r.top) / r.height) * 7)));
  const d = addDays(fromKey(g.dataset.ystart), col * 7 + row),
    k = key(d);
  if (d.getFullYear() !== statYear || k > todayK()) return;
  hmSel = hmSel === k ? null : k;
  hmY = d.getFullYear();
  hmM = d.getMonth();
  dayEdit = false;
  render();
});

// ---------- export ----------
function csvCell(v) {
  v = String(v ?? "");
  return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}
function buildCSV() {
  const order = { reading: 0, want: 1, done: 2, dnf: 3 },
    label = { reading: "Reading", want: "Up next", done: "Finished", dnf: "Didn't finish" };
  const rows = [
    [
      "Status",
      "Title",
      "Author",
      "Format",
      "Pages",
      "Progress",
      "Added",
      "Started",
      "Finished",
      "Stopped",
      "Score",
      "Note",
      "Pages logged",
      "Series",
      "Series number",
      "Genre",
      "Minutes timed",
    ],
  ];
  Object.values(books)
    .sort(
      (a, b) =>
        order[a.status] - order[b.status] ||
        String(b.finished || b.added || "").localeCompare(String(a.finished || a.added || "")),
    )
    .forEach((b) => {
      const t = totalOf(b);
      rows.push([
        label[b.status] || b.status,
        b.title,
        b.author,
        FORMAT_LABEL[b.format] || "",
        b.pages || "",
        t ? Math.round(((b.current || 0) / t) * 100) + "%" : "",
        b.added || "",
        b.started || "",
        b.finished || "",
        b.stopped || "",
        b.score || "",
        b.note || "",
        Math.round(Object.values(b.reads || {}).reduce((s, n) => s + n, 0)) || "",
        b.series || "",
        b.seriesNo || "",
        genreOf(b),
        (b.sits || []).reduce((s, x) => s + x.m, 0) || "",
      ]);
    });
  return rows.map((r) => r.map(csvCell).join(",")).join("\n");
}

// How files are saved; filled in by host.js.
let downloads = null;

// Save a spreadsheet of books, words or quotes. data-csv on the button says which.
document.getElementById("exportRow").addEventListener("click", async (e) => {
  const which = e.target.closest("[data-csv]")?.dataset.csv;
  if (!which) return;
  const msg = document.getElementById("msg"),
    [one, file, build, any] = {
      books: ["book", "reading-log", buildCSV, Object.keys(books).length],
      words: ["word", "new-words", buildWordsCSV, Object.keys(words).length],
      quotes: ["quote", "quotes", buildQuotesCSV, allQuotes().length],
    }[which];
  if (!any) {
    msg.textContent = `Add a ${one} first, then you can save your list.`;
    return;
  }
  try {
    await downloads.save({
      filename: `${file}-${todayK()}.csv`,
      data: build(),
    });
    msg.textContent = `Saved. One row per ${one}.`;
  } catch (e) {
    const c = e && e.code;
    if (c === "declined") msg.textContent = "";
    else if (c === "rate_limited") msg.textContent = "A save is already open. Finish that one first.";
    else {
      msg.textContent = "Saving isn't available here.";
      document.getElementById("exportRow").hidden = true;
    }
  }
});

// ---------- Look up book details ----------
let sampleFn = null,
  lookupCtl = null,
  lookupResults = [];

// The line beside the Look it up button.
const HINT = "Type a title, then fill in the author and page count automatically.";
// Look-ups go to Open Library (see sources.js)
function resetLookup() {
  const b = document.getElementById("lookupBtn");
  b.disabled = false;
  b.textContent = "Look it up";
  document.getElementById("lookupHint").textContent = HINT;
}

// Copy a look-up result into the Add form.
function fillFrom(m) {
  document.getElementById("fTitle").value = m.title || document.getElementById("fTitle").value;
  if (m.author) document.getElementById("fAuthor").value = m.author;
  if (m.pages) document.getElementById("fPages").value = m.pages;
  if (m.genre) document.getElementById("fGenre").value = m.genre;
  if (!String(addCoverId || "").startsWith("my:")) {
    addCoverId = m.cover || null;
    renderAddCover();
  }
  if (m.hours && document.getElementById("fFormat").value === "audio")
    document.getElementById("fLen").value = m.hours;
}

// Look it up: fetch up to three matching books, fill in the best, and list the rest.
document.getElementById("lookupBtn").addEventListener("click", async () => {
  const btn = document.getElementById("lookupBtn"),
    hint = document.getElementById("lookupHint"),
    box = document.getElementById("matches");
  if (btn.textContent === "Stop") {
    lookupCtl?.abort();
    return;
  }
  const title = document.getElementById("fTitle").value.trim(),
    author = document.getElementById("fAuthor").value.trim();
  if (!title) {
    hint.textContent = "Type at least part of the title first.";
    document.getElementById("fTitle").focus();
    return;
  }
  const audio = document.getElementById("fFormat").value === "audio";
  lookupCtl = new AbortController();
  btn.textContent = "Stop";
  hint.textContent = "Looking it up…";
  box.innerHTML = "";
  const prompt = "";
  try {
    const res = await sampleFn.json(prompt, {
      modelTier: "quick",
      signal: lookupCtl.signal,
      cache: { gcTime: 86400000 },
    });
    const arr = (Array.isArray(res) ? res : [])
      .filter((m) => m && typeof m.title === "string")
      .slice(0, 3)
      .map((m) => ({
        title: String(m.title).slice(0, 120),
        author: m.author ? String(m.author).slice(0, 80) : "",
        pages: Number.isFinite(+m.pages) && +m.pages > 0 ? Math.round(+m.pages) : null,
        hours: Number.isFinite(+m.hours) && +m.hours > 0 ? r1(+m.hours) : null,
        cover: coverOk(m.cover) ? m.cover : "",
        year: Number.isFinite(+m.year) && +m.year > 0 ? +m.year : null,
        genre: GENRES.includes(m.genre) ? m.genre : "",
        series: m.series ? String(m.series).slice(0, 60) : "",
      }));
    lookupResults = arr;
    if (!arr.length) {
      hint.textContent =
        "Couldn't find that book. Check the spelling or add the author, or just fill it in yourself.";
      btn.textContent = "Look it up";
      return;
    }
    fillFrom(arr[0]);
    box.innerHTML = arr
      .map(
        (m, i) =>
          `<button type="button" class="match" data-match="${i}" aria-pressed="${i === 0}"><b>${esc(m.title)}</b><span>${[m.author, m.series, m.year, m.pages ? m.pages + " pages" : "", m.hours ? m.hours + " h audio" : ""].filter(Boolean).map(esc).join(" · ")}</span></button>`,
      )
      .join("");
    hint.textContent =
      arr.length > 1
        ? "Filled in the best match. Tap another if it's the wrong book. Page counts vary by edition, so adjust if yours differs."
        : "Filled in. Page counts vary by edition, so adjust if yours differs.";
    btn.textContent = "Look it up";
  } catch (e) {
    btn.textContent = "Look it up";
    const c = e && e.code;
    if (c === "cancelled") {
      hint.textContent = HINT;
    } else if (
      [
        "not_granted",
        "sampling_disabled",
        "not_declared",
        "capability_disabled",
        "capability_removed",
      ].includes(c)
    ) {
      document.getElementById("lookup").hidden = true;
    } else if (c === "rate_limited") {
      hint.textContent = "Too many lookups right now. Try again in a minute, or fill it in yourself.";
    } else if (c === "session_expired") {
      hint.textContent = "Try again in a moment.";
    } else {
      hint.textContent = "Lookup didn't work that time. Tap to try again, or fill it in yourself.";
    }
  }
});

// Tapping another match fills in that one instead.
document.getElementById("matches").addEventListener("click", (e) => {
  const t = e.target.closest("[data-match]");
  if (!t) return;
  fillFrom(lookupResults[+t.dataset.match]);
  document.querySelectorAll("#matches .match").forEach((x) => x.setAttribute("aria-pressed", x === t));
});

// ---------- start ----------
tab = "home"; // always open on Home, where pages are logged
loadLocal();
loadWords();
render(); // host.js takes it from here
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && !openId && !goalEdit && !dayEdit) render();
});

// ---------- account sync ----------
let syncUnsub = null,
  deviceOnly = false;
// the account refused a save (e.g. no save access on a shared link): keep the log on this device instead of replacing it with an empty one
function goDeviceOnly() {
  clearTimeout(retryT);
  deviceOnly = true;
  col = null;
  try {
    if (typeof syncUnsub === "function") syncUnsub();
  } catch (_) {}
  syncUnsub = null;
  booksReady = true;
  document.getElementById("msg").textContent =
    "Your log is saved on this device only, so keep using it here and back it up now and then.";
  saveLocal();
  render();
}

// Sorts what came from the online copy into books, settings and words.
function readSnap(snap) {
  const remote = {},
    rw = {};
  let rs = null;
  snap.docs.forEach((doc) => {
    const d = doc.data();
    if (doc.id === "settings") rs = d;
    else if (d && d.kind === "word") rw[doc.id] = d;
    else remote[doc.id] = d;
  });
  return { remote, rs, rw };
}

// The online copy changed: take its version, but keep changes made here that it doesn't have yet.
function applySnap(snap) {
  if (lab) {
    lab.snap = snap;
    return;
  } // test mode: hold it until the real log is back
  const { remote, rs, rw } = readSnap(snap);
  applyWords(rw);
  // changes made here that this snapshot doesn't have yet stay in place
  const mine = { ...bTime, ...bPend };
  let keepSet = false;
  for (const [id, t] of Object.entries(mine)) {
    const r = id === "settings" ? rs : remote[id];
    if (r && stampOf(r) >= t) {
      delete bTime[id];
      if (stampOf(r) > t) delete bPend[id];
      continue;
    }
    if (id === "settings") keepSet = true;
    else if (books[id]) remote[id] = books[id];
    else delete remote[id];
  }
  savePend();
  books = JSON.parse(JSON.stringify(remote));
  Object.values(books).forEach(norm);
  if (rs && !keepSet) {
    const { kind, ...rest } = rs;
    settings = Object.assign({ goals: {} }, JSON.parse(JSON.stringify(rest)));
  }
  saveLocal();
  booksReady = true;
  if (!openId && !goalEdit && !dayEdit) render();
}
// first contact: send what this device never managed to save, and check the account actually accepts saves
async function startSync(snap) {
  const { remote, rs, rw } = readSnap(snap),
    empty = !rs && !Object.keys(remote).length;
  // an account with nothing in it, or a device from before changes were tracked: send whatever the account is missing.
  // Otherwise a book that is only here was deleted on another device, and stays deleted.
  if (empty || !bKnown)
    for (const id of Object.keys(books))
      if (!bPend[id] && (!remote[id] || stampOf(books[id]) > stampOf(remote[id]))) mark(id);
  for (const [id, t] of Object.entries(bPend))
    if (stampOf(id === "settings" ? rs : remote[id]) > t) {
      delete bPend[id];
      delete bTime[id];
    } // changed later elsewhere
  if (bPend.settings && rs) settings = mergeSettings(rs, settings);
  if (
    !rs &&
    !bPend.settings &&
    (Object.keys(settings.goals || {}).length || (empty && !Object.keys(bPend).length))
  )
    mark("settings");
  savePend();
  synced = true;
  for (const id of Object.keys(bPend)) if (!(await push(id))) return false;
  try {
    await pushLocalWords(rw);
  } catch (e) {
    return false;
  }
  bKnown = true;
  savePend();
  saveLocal();
  return true;
}
