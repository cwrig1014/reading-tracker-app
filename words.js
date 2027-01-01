// New-word tracker. Loaded before the main script; shares its globals (books, col, sampleFn, esc, paint, render...).
// word: {kind:"word",word,def,pos,pron,sentence,page,book (book id),bookTitle,made (invented for the book),
//        box (0-5, practice level),due (next practice day),added,touched}. Stored beside the books, told apart by kind.
const LS_WORDS = "reading-log-words",
  LS_WPEND = "reading-log-words-unsynced";

// Practice timing: days until a word returns, by practice level. From level W_KNOWN on, a word counts as known.
const W_DAYS = [1, 3, 7, 16, 35, 90],
  W_KNOWN = 4;

// The words, then what this tab is showing.
//   wPending words not yet confirmed online     wOpen, wEdit, wDel  the word that is open, being edited, or about to be deleted
//   wQ, wBook, wShow, wSort  the search box, the two filters, and the order     wPrac  the practice round in progress
//   wBusy, wErr  look-ups under way, and what went wrong with the last one
let words = {},
  wPending = {},
  wOpen = null,
  wEdit = null,
  wDel = null,
  wAdd = false,
  wQ = "",
  wBook = "",
  wShow = "all",
  wSort = "new",
  wMore = false,
  wPrac = null,
  wBusy = {},
  wErr = {},
  wSaved = { r: "", w: "" };

// ---------- storage ----------
// words always show with a capital first letter, however they were typed
const wCap = (s) => {
  const c = [...String(s || "")];
  return c.length ? c[0].toLocaleUpperCase() + c.slice(1).join("") : "";
};

// Tidy up every word after loading.
function capWords() {
  for (const w of Object.values(words)) w.word = wCap(w.word);
}

// Save the words on the phone. host.js replaces this with a version that also reports a full phone.
function saveWords() {
  if (lab) return;
  try {
    localStorage.setItem(LS_WORDS, JSON.stringify(words));
    localStorage.setItem(LS_WPEND, JSON.stringify(wPending));
  } catch (e) {}
}

// Read the words back when the app opens.
function loadWords() {
  try {
    words = JSON.parse(localStorage.getItem(LS_WORDS) || "{}") || {};
    wPending = JSON.parse(localStorage.getItem(LS_WPEND) || "{}") || {};
  } catch (e) {
    words = {};
    wPending = {};
  }
  capWords();
}

// Save one word after changing it, or remove it online if it was deleted.
async function persistWord(id) {
  wPending[id] = 1;
  saveWords();
  if (!col) return;
  try {
    if (words[id]) await col.doc(id).set(words[id]);
    else await col.doc(id).delete();
    delete wPending[id];
    saveWords();
  } catch (e) {
    syncErr();
  }
}
// only words this device never managed to save go up, so a word deleted elsewhere stays deleted
async function pushLocalWords(remote) {
  for (const id of Object.keys(wPending)) {
    if (words[id]) await col.doc(id).set(words[id]);
    else if (remote[id]) await col.doc(id).delete();
    delete wPending[id];
  }
}

// The online copy changed: take its words, but keep changes made here that it doesn't have yet.
function applyWords(remote) {
  for (const id of Object.keys(wPending)) {
    if (words[id]) remote[id] = words[id];
    else delete remote[id];
  }
  words = JSON.parse(JSON.stringify(remote));
  capWords();
  saveWords();
}

// ---------- helpers ----------
// The title of the book a word came from. It is kept with the word in case the book is deleted.
const wBookName = (w) => books[w.book]?.title || w.bookTitle || "";

// "The Hobbit, p. 32"
const wWhere = (w) => [wBookName(w), w.page ? "p. " + w.page : ""].filter(Boolean).join(", ");
const wKnown = (w) => (w.box || 0) >= W_KNOWN;

// Only real words with a definition can be practiced.
const wDrill = (w) => !w.made && w.def;

// Words ready to practice today.
const wDue = () => Object.entries(words).filter(([, w]) => wDrill(w) && (w.due || "") <= todayK());

// How many words came from one book.
const wCount = (id) => Object.values(words).filter((w) => w.book === id).length;

// A "Made-up" or "Known" label.
const wChip = (w) =>
  w.made ? `<span class="chipfmt">Made-up</span>` : wKnown(w) ? `<span class="chipfmt">Known</span>` : "";

// The sentence, with the word highlighted.
function wMark(w) {
  const s = esc(w.sentence),
    k = esc(w.word).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return s.replace(new RegExp(k + "[\\p{L}]*", "giu"), (m) => `<mark>${m}</mark>`);
}

// Pronunciation, part of speech, definition and where it came from.
function wMeaning(w) {
  return `${w.pron || w.pos ? `<div class="wpron">${[w.pron && esc(w.pron), w.pos && `<i>${esc(w.pos)}</i>`].filter(Boolean).join(" · ")}</div>` : ""}<p>${esc(w.def)}</p>${w.src === "wiktionary" ? `<div class="credit">From <a href="https://en.wiktionary.org/wiki/${encodeURIComponent(w.word.toLowerCase())}" target="_blank" rel="noopener">Wiktionary</a></div>` : ""}`;
}

// ---------- definitions: see defineWord in host.js ----------
function defineWord() {}

// ---------- pieces ----------
// s is "r" on a book's card and "w" on the Words page, so the two forms never share an id
function wordForm(s, bookId) {
  const pick =
    s === "w"
      ? `<label class="f">Book<select id="w-book" data-keep><option value="">No book</option>${Object.entries(
          books,
        )
          .filter(([, b]) => b.status !== "want")
          .sort(
            (a, b) =>
              (a[1].status === "reading" ? 0 : 1) - (b[1].status === "reading" ? 0 : 1) ||
              (b[1].touched || 0) - (a[1].touched || 0),
          )
          .map(
            ([id, b], i) =>
              `<option value="${id}" ${i === 0 && b.status === "reading" ? "selected" : ""}>${esc(b.title)}</option>`,
          )
          .join("")}</select></label>`
      : "";
  return `<form class="wform" data-wform="${s}" data-book="${bookId || ""}" novalidate>
    <div class="two"><label class="f">New word<input id="${s}-word" data-keep maxlength="80" autocomplete="off" autocapitalize="sentences" spellcheck="true"></label>
      <label class="f">Page<input id="${s}-page" data-keep type="number" inputmode="numeric" min="0" value="${(s === "r" && books[bookId]?.unit === "pages" && books[bookId].current) || ""}"></label></div>
    ${pick}
    <button class="wmenu" type="button" data-w="more" aria-expanded="${wMore}"><span class="chev" aria-hidden="true">›</span><span>Add sentence or your own definition</span></button>
    <div class="wform" ${wMore ? "" : "hidden"}>
    <label class="f">Sentence you found it in<textarea id="${s}-sent" data-keep rows="2" maxlength="500"></textarea></label>
    <label class="f">${sampleFn ? "Definition (leave blank to fill it in automatically)" : "Definition"}<textarea id="${s}-def" data-keep rows="2" maxlength="600"></textarea></label>
    <label class="wcheck"><input id="${s}-made" data-keep type="checkbox"><span>Made-up word from this book</span></label></div>
    <div class="err" id="${s}-err" role="alert"></div>
    <div class="row"><button class="btn primary" type="submit">Save word</button><button class="btn" type="button" data-w="${s === "r" ? "closePanel" : "closeAdd"}">Done</button><span class="author" role="status">${esc(wSaved[s])}</span></div>
  </form>`;
}

// One word in the list, which opens when tapped.
function wordRow(id, w) {
  const open = wOpen === id;
  return `<div><button class="entry" type="button" data-w="toggle" data-id="${id}" aria-expanded="${open}"><span class="meta"><span class="wword">${esc(w.word)}</span>${wChip(w)}<br><span class="s">${esc(wWhere(w)) || "No book"}</span></span><span class="chev" aria-hidden="true">›</span></button>${open ? `<div class="wbody">${wordBody(id, w)}</div>` : ""}</div>`;
}

// The inside of an opened word: its meaning, the edit form, or the delete question.
function wordBody(id, w) {
  if (wDel === id)
    return `<div class="row"><span class="author">Delete “${esc(w.word)}” for good?</span><button class="btn danger" type="button" data-w="delete" data-id="${id}">Delete</button><button class="btn" type="button" data-w="keep">Keep</button></div>`;
  return `${wBusy[id] ? `<div class="working"><i></i><span>Looking it up…</span></div>` : w.def ? wMeaning(w) : `<p class="author">${esc(wErr[id] || (w.made ? "No note yet. Tap Edit to write your own." : "No definition yet."))}</p>`}
    ${w.def && wErr[id] ? `<p class="err">${esc(wErr[id])}</p>` : ""}
    ${w.sentence ? `<p class="wsent">${wMark(w)}</p>` : ""}
    <div class="row">${sampleFn && !wBusy[id] && (!w.def || wErr[id]) && !w.made ? `<button class="btn primary" type="button" data-w="define" data-id="${id}">Look it up</button>` : ""}<button class="btn" type="button" data-w="edit" data-id="${id}">Edit</button><button class="btn ghost" type="button" style="color:var(--warn)" data-w="askDelete" data-id="${id}">Delete</button></div>`;
}

// The form for changing a word.
function wordEditForm(id, w) {
  const v = (k) => esc(w[k]);
  return `<form class="wform" style="padding:14px" data-wform="edit" data-id="${id}" novalidate>
    <div class="two"><label class="f">Word<input id="we-word-${id}" data-keep value="${v("word")}" maxlength="80" autocapitalize="sentences"></label><label class="f">Page<input id="we-page-${id}" data-keep type="number" inputmode="numeric" min="0" value="${v("page")}"></label></div>
    <label class="f">Definition<textarea id="we-def-${id}" data-keep rows="3" maxlength="600">${v("def")}</textarea></label>
    <div class="grid2"><label class="f">Pronunciation<input id="we-pron-${id}" data-keep value="${v("pron")}" maxlength="80"></label><label class="f">Part of speech<input id="we-pos-${id}" data-keep value="${v("pos")}" maxlength="40"></label></div>
    <label class="f">Sentence<textarea id="we-sent-${id}" data-keep rows="2" maxlength="500">${v("sentence")}</textarea></label>
    <label class="wcheck"><input id="we-made-${id}" data-keep type="checkbox" ${w.made ? "checked" : ""}><span>Made-up word (left out of practice)</span></label>
    <div class="err" id="we-err-${id}" role="alert"></div>
    <div class="row"><button class="btn primary" type="submit">Save changes</button><button class="btn" type="button" data-w="cancelEdit">Cancel</button></div></form>`;
}
// on a book's card: a "New words" row that opens to show the book's words, with "+ Word" at its end
const W_STRIP = 8,
  wStrips = new Set(); // books whose row is open

// The words saved from one book, for its panel on Home.
function wordStrip(id) {
  const mine = Object.entries(words)
      .filter(([, w]) => w.book === id)
      .sort((a, b) => (b[1].order || 0) - (a[1].order || 0)),
    adding = openId === id + ":word";
  const open = wStrips.has(id) && mine.length > 0,
    top = mine.slice(0, W_STRIP),
    cur = open && top.find(([k]) => k === wOpen);
  return `<div class="panel wstrip"><div class="wline">${mine.length ? `<button class="wmenu" type="button" data-w="strip" data-id="${id}" aria-expanded="${open}"><span class="chev" aria-hidden="true">›</span><span>New words</span><span class="author">${mine.length}</span></button>` : `<span class="wmenu">New words</span>`}<button class="btn" type="button" data-w="panel" data-id="${id}" aria-expanded="${adding}">+ Word</button></div>
    ${adding ? wordForm("r", id) : ""}${open ? `<div class="wchips">${top.map(([k, w]) => `<button type="button" data-w="toggle" data-id="${k}" aria-expanded="${k === wOpen}">${esc(w.word)}</button>`).join("")}${mine.length > W_STRIP ? `<button type="button" class="more" data-w="seeBook" data-id="${id}">See all ${mine.length}</button>` : ""}</div>` : ""}
    ${cur ? `<div class="wbody">${cur[1].page ? `<div class="author">p. ${esc(cur[1].page)}</div>` : ""}${wordBody(cur[0], cur[1])}</div>` : ""}</div>`;
}

// ---------- the Words page, in Journal ----------
function renderWords() {
  const el = document.getElementById("v-words");
  if (wPrac) return renderPractice(el);
  const all = Object.entries(words),
    due = wDue().length,
    drill = all.filter(([, w]) => wDrill(w) && !wKnown(w)).length;
  let h = `<div class="addbar"><button class="btn primary" type="button" data-w="openAdd">+ Add a word</button>${due || drill ? `<button class="btn ${due ? "stamp" : ""}" type="button" data-w="practice">${due ? `Practice ${due} word${due === 1 ? "" : "s"}` : "Practice early"}</button>` : ""}</div>`;
  if (wAdd) h += `<div class="card">${wordForm("w")}</div>`;
  if (!all.length) {
    paint(
      el,
      h +
        `<div class="empty"><h2>No words yet</h2><p>When you meet a word you don't know, tap “+ Word” on the book you're reading, or add it here. The definition is filled in for you, and you can practice your words as cards.</p></div>`,
    );
    return;
  }
  const seen = new Map();
  for (const [, w] of all) {
    const k = w.book || "";
    if (k && !seen.has(k)) seen.set(k, wBookName(w) || "Untitled");
  }
  if (wBook && !seen.has(wBook)) wBook = "";
  const q = wQ.trim().toLowerCase();
  const items = all
    .filter(
      ([, w]) =>
        (!wBook || w.book === wBook) &&
        (wShow === "all" || (wShow === "made" ? w.made : !w.made && (wShow === "known") === wKnown(w))) &&
        (!q ||
          [w.word, w.def, w.sentence].some((x) =>
            String(x || "")
              .toLowerCase()
              .includes(q),
          )),
    )
    .sort((a, b) =>
      wSort === "az" ? a[1].word.localeCompare(b[1].word) : (b[1].order || 0) - (a[1].order || 0),
    );
  const o = (v, l, c) => `<option value="${esc(v)}" ${v === c ? "selected" : ""}>${esc(l)}</option>`;
  h += `<div class="wfind"><input id="w-q" type="search" value="${esc(wQ)}" placeholder="Search your words" aria-label="Search your words">
    <select id="w-fbook" aria-label="Book">${o("", "All books", wBook)}${[...seen].map(([k, t]) => o(k, t, wBook)).join("")}</select>
    <select id="w-fshow" aria-label="Show">${o("all", "All words", wShow)}${o("learning", "Still learning", wShow)}${o("known", "Known", wShow)}${o("made", "Made-up words", wShow)}</select></div>
  <div class="sortbar"><span class="eyebrow">${items.length} word${items.length === 1 ? "" : "s"}</span><div class="seg"><button type="button" data-w="sort" data-v="new" aria-pressed="${wSort === "new"}">Newest</button><button type="button" data-w="sort" data-v="az" aria-pressed="${wSort === "az"}">A–Z</button></div></div>`;
  h += items.length
    ? `<div class="wlist">${items.map(([id, w]) => (wEdit === id ? `<div>${wordEditForm(id, w)}</div>` : wordRow(id, w))).join("")}</div>`
    : `<div class="empty"><p>No words match. Try a different search or filter.</p></div>`;
  paint(el, h);
}

// ---------- practice ----------
function startPractice() {
  let ids = wDue()
    .sort((a, b) => (a[1].due || "").localeCompare(b[1].due || ""))
    .map((x) => x[0]);
  if (!ids.length)
    ids = Object.entries(words)
      .filter(([, w]) => wDrill(w) && !wKnown(w))
      .map((x) => x[0]);
  ids = ids.slice(0, 20);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  if (ids.length) wPrac = { queue: ids, at: 0, show: false, got: 0, missed: new Set() };
  wAdd = false;
}

// Draws one practice card: the word first, then its meaning once you ask to see it.
function renderPractice(el) {
  while (wPrac.at < wPrac.queue.length && !words[wPrac.queue[wPrac.at]]) wPrac.at++;
  const id = wPrac.queue[wPrac.at],
    w = words[id];
  if (!w) {
    const m = [...wPrac.missed].map((k) => words[k]?.word).filter(Boolean);
    paint(
      el,
      `<div class="pcard"><div class="mid"><div class="big">All done</div><p>${wPrac.got} word${wPrac.got === 1 ? "" : "s"} practiced.${m.length ? ` Coming back tomorrow: ${m.map(esc).join(", ")}.` : ""}</p></div><div class="row"><button class="btn primary" type="button" data-w="endPractice">Back to my words</button></div></div>`,
    );
    return;
  }
  paint(
    el,
    `<div class="sortbar"><span class="eyebrow">${wPrac.queue.length - wPrac.at} left</span><button class="btn ghost" type="button" data-w="endPractice">Stop</button></div>
    <div class="pcard"><div class="mid"><div class="big">${esc(w.word)}</div>${wPrac.show ? wMeaning(w) : ""}${w.sentence ? `<p class="wsent">${wMark(w)}</p>` : ""}${wPrac.show && wWhere(w) ? `<p class="author">${esc(wWhere(w))}</p>` : ""}</div>
    <div class="row">${wPrac.show ? `<button class="btn" type="button" data-w="miss">Still learning</button><button class="btn primary" type="button" data-w="got">Got it</button>` : `<button class="btn primary" type="button" data-w="reveal">Show definition</button>`}</div></div>`,
  );
}
// Got it: next level, longer wait. Still learning: back to the start, again this session and again tomorrow.
function grade(ok) {
  const id = wPrac.queue[wPrac.at],
    w = words[id];
  if (!w) return;
  sfx(ok ? "right" : "wrong");
  if (ok) {
    const again = wPrac.missed.has(id);
    if (!again) {
      w.box = Math.min(5, (w.box || 0) + 1);
      w.due = key(addDays(new Date(), W_DAYS[w.box - 1]));
      if (w.box >= W_KNOWN) w.mastered = true;
    }
    wPrac.got++;
  } else {
    w.box = 0;
    w.due = key(addDays(new Date(), 1));
    wPrac.missed.add(id);
    wPrac.queue.push(id);
  }
  w.touched = Date.now();
  wPrac.at++;
  wPrac.show = false;
  persistWord(id);
}

// ---------- actions ----------
document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-wform]");
  if (!f) return;
  e.preventDefault();
  const s = f.dataset.wform,
    g = (x) => document.getElementById(x);
  if (s === "edit") {
    const id = f.dataset.id,
      w = words[id];
    if (!w) return;
    const v = (k) => g(`we-${k}-${id}`).value.trim();
    if (!v("word")) {
      g("we-err-" + id).textContent = "A word needs at least one letter.";
      return;
    }
    if (v("def") !== w.def) delete w.src;
    w.word = wCap(v("word"));
    w.def = v("def");
    w.pron = v("pron");
    w.pos = v("pos");
    w.sentence = v("sent");
    w.page = parseInt(v("page")) || null;
    w.made = g("we-made-" + id).checked;
    w.touched = Date.now();
    delete wErr[id];
    wEdit = null;
    wOpen = id;
    render();
    persistWord(id);
    return;
  }
  const word = wCap(g(s + "-word").value.trim()),
    err = g(s + "-err");
  if (!word) {
    err.textContent = "Type the word first.";
    return;
  }
  const dup = Object.values(words).find((w) => w.word.toLowerCase() === word.toLowerCase());
  if (dup) {
    err.textContent = `“${dup.word}” is already in your list${wBookName(dup) ? `, from ${wBookName(dup)}` : ""}.`;
    return;
  }
  const book = s === "r" ? f.dataset.book : g("w-book").value,
    id = "w" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    now = Date.now(),
    def = g(s + "-def").value.trim(),
    made = g(s + "-made").checked;
  words[id] = {
    kind: "word",
    word,
    def,
    pos: "",
    pron: "",
    sentence: g(s + "-sent").value.trim(),
    page: parseInt(g(s + "-page").value) || null,
    book,
    bookTitle: books[book]?.title || "",
    made,
    box: 0,
    due: todayK(),
    added: todayK(),
    order: now,
    touched: now,
  };
  for (const k of ["word", "sent", "def"]) g(s + "-" + k).value = "";
  g(s + "-made").checked = false;
  err.textContent = "";
  wSaved[s] = `Saved “${word}”`;
  wOpen = null;
  if (s === "r") wStrips.add(book); // open, so the new definition can be read
  render();
  persistWord(id);
  g(s + "-word")?.focus();
  if (!def && !made) defineWord(id);
});

// Every button in this file: data-w says what to do.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-w]");
  if (!t) return;
  const a = t.dataset.w,
    id = t.dataset.id;
  if (a === "panel") {
    openId = openId === id + ":word" ? null : id + ":word";
    wSaved.r = "";
    wMore = false;
    wOpen = null;
    wDel = null;
  } else if (a === "closePanel") {
    wStrips.delete((openId || "").split(":")[0]);
    openId = null;
    wOpen = null;
  } else if (a === "strip") {
    if (!wStrips.delete(id)) wStrips.add(id);
    wOpen = null;
    wDel = null;
  } else if (a === "more") wMore = !wMore;
  else if (a === "openAdd") {
    wAdd = !wAdd;
    wSaved.w = "";
  } else if (a === "closeAdd") wAdd = false;
  else if (a === "toggle") {
    wOpen = wOpen === id ? null : id;
    wDel = null;
    wEdit = null;
  } else if (a === "define") {
    defineWord(id);
    return;
  } else if (a === "edit") {
    wEdit = id;
    wOpen = id;
    wDel = null;
    if (tab !== "words") {
      tab = "words";
      openId = null;
      wQ = "";
      wShow = "all";
      wBook = words[id]?.book || "";
      wPrac = null;
    }
  } else if (a === "cancelEdit") wEdit = null;
  else if (a === "askDelete") wDel = id;
  else if (a === "keep") wDel = null;
  else if (a === "delete") {
    delete words[id];
    wDel = null;
    wOpen = null;
    persistWord(id);
  } else if (a === "sort") wSort = t.dataset.v;
  else if (a === "seeBook") {
    tab = "words";
    openId = null;
    wBook = id;
    wQ = "";
    wShow = "all";
    wPrac = null;
    wOpen = null;
  } else if (a === "practice") startPractice();
  else if (a === "reveal") wPrac.show = true;
  else if (a === "got" || a === "miss") grade(a === "got");
  else if (a === "endPractice") wPrac = null;
  render();
  if (a === "edit" || a === "seeBook")
    document.getElementById(a === "edit" ? "we-word-" + id : "v-words")?.scrollIntoView({ block: "center" });
  if (a === "panel" && openId) document.getElementById("r-word")?.focus();
  if (a === "openAdd" && wAdd) document.getElementById("w-word")?.focus();
});

// Search as you type.
document.addEventListener("input", (e) => {
  if (e.target.id === "w-q") {
    wQ = e.target.value;
    render();
  }
});

// The two filter menus.
document.addEventListener("change", (e) => {
  if (e.target.id === "w-fbook") {
    wBook = e.target.value;
    render();
  } else if (e.target.id === "w-fshow") {
    wShow = e.target.value;
    render();
  }
});

// The word list as a spreadsheet.
function buildWordsCSV() {
  const rows = [
    [
      "Word",
      "Definition",
      "Pronunciation",
      "Part of speech",
      "Book",
      "Page",
      "Sentence",
      "Made-up",
      "Level",
      "Added",
    ],
  ];
  Object.values(words)
    .sort((a, b) => a.word.localeCompare(b.word))
    .forEach((w) =>
      rows.push([
        w.word,
        w.def,
        w.pron,
        w.pos,
        wBookName(w),
        w.page || "",
        w.sentence,
        w.made ? "Yes" : "",
        w.made ? "" : wKnown(w) ? "Known" : "Learning",
        w.added,
      ]),
    );
  return rows.map((r) => r.map(csvCell).join(",")).join("\n");
}
