// Full backup and restore. A backup is one .json file with every book (daily pages, notes, recaps), every word, goals and game progress.
// Restoring never deletes anything. Loaded before the main script; uses its globals.
// The backup that was opened and is waiting for a choice.
let restoreData = null;

// A message under the buttons.
const bkMsg = (t) => {
  document.getElementById("msg").textContent = t;
};

// The whole log as text. host.js adds the reader's own cover photos.
function backupData() {
  return JSON.stringify({ app: "reading-log", v: 1, at: todayK(), books, words, settings }, null, 1);
}

// a file is just text from anywhere, so take only the fields and shapes the app knows
const bkStr = (v, n) => (typeof v === "string" ? v.slice(0, n) : "");
const bkNum = (v, max = 1e15) => (typeof v === "number" && isFinite(v) && v > 0 ? Math.min(v, max) : null);
const bkDay = (v) => (typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(fromKey(v)) ? v : null);
const bkId = (k) => /^[A-Za-z0-9_-]{1,60}$/.test(k) && k !== "settings" && k !== "__proto__";
const bkObj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});

// Rebuilds a book from a backup using only known fields, each checked and cut to length. null if it isn't usable.
function cleanBook(x) {
  x = bkObj(x);
  const title = bkStr(x.title, 120).trim();
  if (!title || !["want", "reading", "done", "dnf"].includes(x.status)) return null;
  const b = {
    title,
    author: bkStr(x.author, 80),
    status: x.status,
    pages: bkNum(x.pages, 20000),
    format: FORMAT_LABEL[x.format] ? x.format : "print",
    unit: ["pages", "percent", "hours"].includes(x.unit) ? x.unit : "pages",
    total: bkNum(x.total, 500),
    current: bkNum(x.current, 20000) || 0,
    reads: {},
  };
  for (const [k, n] of Object.entries(bkObj(x.reads))) if (bkDay(k) && bkNum(n, 20000)) b.reads[k] = n;
  for (const k of ["added", "started", "finished", "stopped"]) if (bkDay(x[k])) b[k] = x[k];
  for (const k of ["order", "touched", "soon", "seriesNo"]) if (bkNum(x[k])) b[k] = x[k];
  const sits = (Array.isArray(x.sits) ? x.sits : [])
    .filter((s) => bkDay(s?.d) && bkNum(s.m, 1440))
    .slice(-3000)
    .map((s) => ({ d: s.d, m: bkNum(s.m, 1440), ...(bkNum(s.p, 20000) ? { p: bkNum(s.p, 20000) } : {}) }));
  if (sits.length) b.sits = sits;
  if (typeof x.base === "number" && isFinite(x.base)) b.base = Math.max(0, x.base);
  if (bkNum(x.score)) b.score = Math.min(10, Math.max(1, Math.round(x.score)));
  for (const [k, n] of [
    ["note", 400],
    ["series", 80],
    ["cover", 60],
  ])
    if (bkStr(x[k], n)) b[k] = bkStr(x[k], n);
  if (GENRES.includes(x.genre)) b.genre = x.genre;
  if (x.rec && typeof x.rec === "object") b.rec = { t: bkStr(x.rec.t, 200) };
  for (const k of ["old", "guess"]) if (x[k] === true) b[k] = true;
  const qs = (Array.isArray(x.quotes) ? x.quotes : [])
    .filter((q) => bkStr(q?.t, Q_MAX).trim())
    .slice(0, 2000)
    .map((q) => ({
      id: typeof q.id === "string" && bkId(q.id) ? q.id : newId(),
      t: bkStr(q.t, Q_MAX),
      ...(bkNum(q.p, 20000) ? { p: Math.round(bkNum(q.p, 20000)) || 1 } : {}),
      at: bkNum(q.at) || 0,
    }));
  if (qs.length) b.quotes = qs;
  if (x.noAutoCover === true) b.noAutoCover = true;
  if (!coverOk(b.cover)) delete b.cover;
  const r = bkObj(x.recap),
    pts = (Array.isArray(r.points) ? r.points : [])
      .slice(0, 40)
      .map((p) => ({ h: bkStr(p?.h, 90), d: bkStr(p?.d, 1600) }))
      .filter((p) => p.h || p.d);
  if (pts.length)
    b.recap = {
      type: r.type === "nonfiction" ? "nonfiction" : "fiction",
      points: pts,
      at: bkDay(r.at) || todayK(),
      ...(r.edited === true ? { edited: true } : {}),
      ...(srcLink(r.src) ? { src: { from: r.src.from, title: r.src.title.slice(0, 200) } } : {}),
      ...(r.about === true ? { about: true } : {}),
    };
  return norm(b);
}

// The same for a word.
function cleanWord(x) {
  x = bkObj(x);
  const word = wCap(bkStr(x.word, 80).trim());
  if (!word) return null;
  return {
    kind: "word",
    word,
    def: bkStr(x.def, 600),
    pos: bkStr(x.pos, 40),
    pron: bkStr(x.pron, 80),
    sentence: bkStr(x.sentence, 500),
    page: bkNum(x.page, 20000),
    book: typeof x.book === "string" && bkId(x.book) ? x.book : "",
    bookTitle: bkStr(x.bookTitle, 120),
    made: x.made === true,
    box: Math.min(5, Math.floor(bkNum(x.box) || 0)),
    due: bkDay(x.due) || todayK(),
    added: bkDay(x.added) || todayK(),
    order: bkNum(x.order) || 0,
    touched: bkNum(x.touched) || 0,
    ...(x.mastered === true ? { mastered: true } : {}),
    ...(x.src === "wiktionary" ? { src: "wiktionary" } : {}),
  };
}

// The same for goals and game progress.
function cleanSettings(x) {
  x = bkObj(x);
  const s = { goals: {} },
    r = bkObj(x.rpg);
  for (const [y, n] of Object.entries(bkObj(x.goals)))
    if (/^\d{4}$/.test(y) && bkNum(n, 999)) s.goals[y] = Math.round(n);
  if (bkNum(r.lvl)) {
    s.rpg = {
      lvl: Math.floor(r.lvl),
      q: Math.floor(bkNum(r.q) || 0),
      ach: (Array.isArray(r.ach) ? r.ach : [])
        .filter((a) => typeof a === "string" && /^\w{1,20}$/.test(a))
        .slice(0, 200),
      foes: {},
      mobs: {},
      ...(bkNum(r.av) ? { av: Math.floor(r.av) } : {}),
      ...Object.fromEntries(
        ["owl", "early", "poke", "friend"].filter((k) => r[k] === true).map((k) => [k, true]),
      ),
      ...(r.kit
        ? {
            kit: {
              on: cleanKit(r.kit.on),
              // what each class wears, and the colors picked for class pieces
              by: Object.fromEntries(
                Object.values(CLASSES).flatMap(([c]) =>
                  r.kit.by?.[c] ? [[c, cleanKit(r.kit.by[c], c)]] : [],
                ),
              ),
              col: Object.fromEntries(
                Object.entries(bkObj(r.kit.col)).filter(
                  ([g, c]) => Object.hasOwn(GEAR_BY, g) && typeof c === "string" && Object.hasOwn(TINTS, c),
                ),
              ),
              ...Object.fromEntries(
                ["seen", "new"].map((k) => [
                  k,
                  (Array.isArray(r.kit[k]) ? r.kit[k] : []).filter((g) => Object.hasOwn(GEAR_BY, g)),
                ]),
              ),
              fits: (Array.isArray(r.kit.fits) ? r.kit.fits : [])
                .map((f) => cleanKit(f))
                .filter((f) => kitIds(f).length)
                .slice(0, FITS),
            },
          }
        : {}),
    };
    for (const [k, f] of Object.entries(bkObj(r.foes)))
      if (bkId(k) && typeof f === "string" && Object.hasOwn(BEAST, f)) s.rpg.foes[k] = f;
    for (const [k, m] of Object.entries(bkObj(r.mobs)))
      if (bkId(k) && Array.isArray(m) && m.every((i) => BEASTS[i] && Number.isInteger(i)))
        s.rpg.mobs[k] = m.slice(0, 300);
  }
  const f = bkObj(x.social);
  if (cleanName(f.name) && codeOf(f.code) && /^\w{1,128}$/.test(f.uid))
    s.social = { uid: f.uid, name: cleanName(f.name), code: codeOf(f.code), book: f.book === true };
  return s;
}

// Opens a backup file. null if it isn't one.
function readBackup(text) {
  let j;
  try {
    j = JSON.parse(text);
  } catch (_) {
    return null;
  }
  if (!j || j.app !== "reading-log") return null;
  const out = { at: bkDay(j.at), books: {}, words: {}, settings: cleanSettings(j.settings) };
  for (const [k, v] of Object.entries(bkObj(j.books))) {
    const b = bkId(k) && cleanBook(v);
    if (b) out.books[k] = b;
  }
  for (const [k, v] of Object.entries(bkObj(j.words))) {
    const w = bkId(k) && cleanWord(v);
    if (w) out.words[k] = w;
  }
  return Object.keys(out.books).length || Object.keys(out.words).length ? out : null;
}

// "1 book", "3 books"
const bkCount = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

// Shows what is in the backup and the ways to restore it.
function drawRestore() {
  const el = document.getElementById("restoreBox"),
    d = restoreData;
  if (!d) {
    el.innerHTML = "";
    return;
  }
  const nb = Object.keys(d.books),
    nw = Object.keys(d.words),
    mb = nb.filter((k) => !books[k]).length,
    mw = nw.filter((k) => !words[k]).length,
    same = nb.length - mb + nw.length - mw;
  el.innerHTML = `<div class="card"><h2 class="book-title">Restore this backup?</h2><p class="author" style="margin:0">${d.at ? `From ${fmtDate(d.at)}. ` : ""}It holds ${bkCount(nb.length, "book")} and ${bkCount(nw.length, "word")}. ${bkCount(mb, "book")} and ${bkCount(mw, "word")} aren't in your log now.</p>
    ${mb + mw ? `<button class="btn primary" type="button" data-b="add">Add only what's missing</button>` : ""}
    ${same ? `<button class="btn" type="button" data-b="replace">${mb + mw ? "Add missing and change the rest back" : "Change my log back to this backup"}</button><p class="inline-note" style="margin:0">Changing back replaces your newer progress on the ${same} you already have. Books and words added since the backup stay.</p>` : ""}
    <button class="btn ghost" type="button" data-b="cancel">Cancel</button></div>`;
}
// put a set of books, words and settings in place, and save each one
function putBack(bs, ws, st) {
  rWins = null;
  openId = null;
  wOpen = wEdit = wDel = wPrac = null;
  for (const [k, b] of Object.entries(bs))
    if (b) books[k] = b;
    else delete books[k];
  for (const [k, w] of Object.entries(ws))
    if (w) words[k] = w;
    else delete words[k];
  settings = st;
  render();
  persistSettings();
  for (const k in bs) persist(k);
  for (const k in ws) persistWord(k);
}

// Restore the backup. With all, it also replaces books that are already here. Undo puts everything back.
function doRestore(all) {
  const d = restoreData;
  if (!d) return;
  const cp = (x) => (x ? JSON.parse(JSON.stringify(x)) : null),
    wasB = {},
    wasW = {},
    bs = {},
    ws = {},
    wasS = cp(settings);
  for (const k in d.books)
    if (all || !books[k]) {
      wasB[k] = cp(books[k]);
      bs[k] = d.books[k];
    }
  for (const k in d.words)
    if (all || !words[k]) {
      wasW[k] = cp(words[k]);
      ws[k] = d.words[k];
    }
  const s = mergeSettings(d.settings, settings);
  s.goals = all ? { ...settings.goals, ...d.settings.goals } : { ...d.settings.goals, ...settings.goals };
  if (all && s.rpg)
    for (const k of ["foes", "mobs"])
      s.rpg[k] = { ...(settings.rpg?.[k] || {}), ...(d.settings.rpg?.[k] || {}) };
  restoreData = null;
  drawRestore();
  putBack(bs, ws, s);
  bkMsg("");
  toast(
    `Restored ${bkCount(Object.keys(bs).length, "book")} and ${bkCount(Object.keys(ws).length, "word")}`,
    () => putBack(wasB, wasW, wasS),
  );
}

// Save a full backup.
document.getElementById("backupBtn").addEventListener("click", async () => {
  if (lab) return bkMsg("Exit test mode first, so the backup is of your real log.");
  if (!Object.keys(books).length && !Object.keys(words).length)
    return bkMsg("Add a book first, then you can back it up.");
  try {
    await downloads.save({ filename: `reading-log-backup-${todayK()}.json`, data: await backupData() });
    bkMsg("Backup saved. Keep the file somewhere safe.");
  } catch (e) {
    const c = e && e.code;
    bkMsg(
      c === "declined"
        ? ""
        : c === "rate_limited"
          ? "A save is already open. Finish that one first."
          : "Saving isn't available here.",
    );
  }
});

// Choose a backup file, which is then opened and checked.
document.getElementById("restoreBtn").addEventListener("click", () => {
  if (lab) return bkMsg("Exit test mode first, then restore.");
  if (!booksReady) return bkMsg("Your log is still loading. Try again in a moment.");
  document.getElementById("restoreFile").click();
});
document.getElementById("restoreFile").addEventListener("change", async (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  let t = "";
  try {
    t = await f.text();
  } catch (_) {}
  e.target.value = "";
  restoreData = readBackup(t);
  bkMsg(restoreData ? "" : "That isn't a Reading Log backup. Pick the .json file saved by Full backup.");
  drawRestore();
  document.getElementById("restoreBox").scrollIntoView({ block: "nearest" });
});

// The choices under an opened backup.
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-b]")?.dataset.b;
  if (!a) return;
  if (a === "cancel") {
    restoreData = null;
    drawRestore();
  } else if (!lab) doRestore(a === "replace");
});
