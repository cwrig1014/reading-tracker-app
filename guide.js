// The first-run guide. Someone new picks a book, sets it up in one short form, and gets a tip for their first battle.
// Loaded before host.js, which shows guideCard() in place of Home while there are no books, and calls coach() after every redraw.
//
// host.guide remembers the last part on this phone: "log" while the first pages aren't logged yet, "done" once they are,
// and empty when the tip has been put away.

// Where the guide is.
//   step   "find" (type a title) or "set" (the details)
//   q      the title typed      busy   looking it up      note   what went wrong, if anything
//   hits   the books found      book   the one chosen; without an author it is being typed in by hand
let gd = { step: "find", q: "" },
  gdRun = null;

// ---------- picking and setting up the first book ----------
// The words that change with the format: the unit, where you are, and the length.
const GD_FORMAT = {
  print: { name: "Print", at: "Page you're on", len: "Pages in the book" },
  ebook: { name: "Ebook", at: "Percent you've read", len: "Pages, if you know" },
  audio: { name: "Audiobook", at: "Hours you've heard", len: "Length in hours" },
};

const guideCard = () => (gd.step === "set" ? guideSet() : guideFind());

// Step 1: type a title and choose from what the library finds.
function guideFind() {
  const found = gd.hits?.length;
  return `<section class="win hello guide">${found ? "" : heroSprite("Mage", 4)}<small class="gstep">Step 1 of 3</small><h2>What are you reading?</h2>
    ${found ? "" : `<p>Your books become battles. Each page you read hits the monster inside.</p>`}
    <form id="gdFind" class="gform" novalidate><label class="f">Book title<input id="gdTitle" maxlength="120" autocomplete="off" enterkeyhint="search" value="${esc(gd.q)}"></label>
    <button class="btn ${found ? "" : "primary"}" type="submit" ${gd.busy ? "disabled" : ""}>${gd.busy ? "Looking…" : found ? "Search again" : "Find my book"}</button>${found || gd.busy ? "" : `<button class="btn" type="button" data-scan="guide">Scan its barcode</button>`}</form>
    <p class="gnote" role="status">${gd.note ? esc(gd.note) : found ? "Tap your book." : ""}</p>
    ${found ? `<div class="gpicks">${gd.hits.map((m, i) => `<button type="button" class="match gpick" data-gd="pick" data-i="${i}">${coverHTML(m, "s")}<span><b>${esc(m.title)}</b>${[m.author, m.pages ? m.pages + " pages" : ""].filter(Boolean).map(esc).join(", ")}</span></button>`).join("")}</div>` : ""}
    ${gd.hits ? `<button class="btn ${found ? "ghost" : "primary"}" type="button" data-gd="hand">${found ? "It's not here, I'll type it in" : "Type it in myself"}</button>` : ""}
    ${found ? "" : `<div class="gmore"><button class="btn ghost" type="button" data-h="hello">Look around first</button><button class="btn ghost" type="button" data-gr="open">Bring my books from Goodreads</button><button class="btn ghost" type="button" data-h="restore">I have a backup</button><button class="btn ghost" type="button" data-c="open">I use this on another device</button></div>`}</section>`;
}

// Step 2: how it's being read, and how far along. The hero shown follows the genre.
function guideSet() {
  const b = gd.book,
    f = GD_FORMAT.print;
  return `<section class="win hello guide"><small class="gstep">Step 2 of 3</small>
    ${b.author ? `<div class="gbook">${coverHTML(b, "m")}<div><h2>${esc(b.title)}</h2><span class="author">${esc(b.author)}</span></div></div>` : `<h2>Add your book</h2>`}
    <form id="gdSet" class="gform" novalidate>
    ${b.author ? "" : `<label class="f">Title<input id="gdT" maxlength="120" autocomplete="off" value="${esc(b.title)}"></label><label class="f">Author<input id="gdA" maxlength="80" autocomplete="off"></label>`}
    <div class="seg gfmt" role="group" aria-label="Format">${Object.entries(GD_FORMAT)
      .map(
        ([k, x]) =>
          `<button type="button" data-gd="format" data-f="${k}" aria-pressed="${k === "print"}">${x.name}</button>`,
      )
      .join("")}</div>
    <div class="grid2 gnums"><label class="f"><span id="gdAtL">${f.at}</span><input id="gdAt" type="number" inputmode="decimal" min="0" step="any" placeholder="0"></label><label class="f"><span id="gdLenL">${f.len}</span><input id="gdLen" type="number" inputmode="decimal" min="0" step="any" value="${b.pages || ""}"></label></div>
    <div class="ghero"><div class="mirror z0" id="gdHero">${heroSprite(classFor(b), 3)}</div><div><p>You'll fight as a <b id="gdCls">${classFor(b)}</b>. Your hero follows the kind of book.</p><label class="f">Genre<select id="gdGenre">${genreOptions(b.genre)}</select></label></div></div>
    <div class="err" id="gdErr" role="alert"></div>
    <button class="btn primary" type="submit">Meet your first monster</button></form>
    <button class="btn ghost" type="button" data-gd="back">Back</button></section>`;
}

const gdFormat = () => document.querySelector('.gfmt [aria-pressed="true"]')?.dataset.f || "print";

// Step 1's button: look the title up.
async function guideLook(q) {
  gdRun?.abort();
  const run = (gdRun = new AbortController());
  gd = { step: "find", q, busy: true };
  hostUI();
  let hits = [],
    note = "";
  try {
    hits = await lookupBook(q, "", run.signal);
    if (!hits.length) note = "Couldn't find that one. Check the spelling, or type it in yourself.";
  } catch (e) {
    note = (SRC_ERR[e.code] || SRC_ERR.down) + " You can also type the book in yourself.";
  }
  if (gdRun !== run || !gd.busy) return; // a newer search took over
  gd = { step: "find", q, hits, note };
  hostUI();
  if (hits.length) scrollTo(0, 0);
}

// The same with a scanned barcode, which leads straight to step 2.
async function guideScan(isbn) {
  gdRun?.abort();
  gdRun = null;
  gd = { step: "find", q: "", busy: true };
  hostUI();
  let note = "That book isn't in the library's records. Type its title instead.";
  try {
    const m = await lookupISBN(isbn);
    if (m) gd = { step: "set", q: m.title, book: m };
  } catch (e) {
    note = SRC_ERR[e.code] || SRC_ERR.down;
  }
  if (gd.step === "find") gd = { step: "find", q: "", note };
  hostUI();
  scrollTo(0, 0);
}

// Step 2's button: check the numbers, then save through the ordinary Add form, so there is one way to make a book.
function guideSave() {
  const v = (id) => document.getElementById(id)?.value.trim() || "",
    set = (id, x) => (document.getElementById(id).value = x),
    b = gd.book,
    fmt = gdFormat(),
    at = parseFloat(v("gdAt")) || 0,
    len = parseFloat(v("gdLen")) || 0,
    title = b.author ? b.title : v("gdT"),
    end = fmt === "ebook" ? 100 : len;
  const wrong = !title
    ? ["gdT", "Add the title."]
    : fmt !== "ebook" && len < 1
      ? [
          "gdLen",
          fmt === "print"
            ? "Add how many pages the book has. It sets the monster's health."
            : "Add how many hours the audiobook is. It sets the monster's health.",
        ]
      : at < 0 || at >= end
        ? ["gdAt", `That should be less than ${end}.`]
        : null;
  if (wrong) {
    document.getElementById("gdErr").textContent = wrong[1];
    return document.getElementById(wrong[0]).focus();
  }
  document.getElementById("addForm").reset();
  set("fTitle", title);
  set("fAuthor", b.author || v("gdA"));
  set("fStatus", "reading");
  set("fFormat", fmt);
  set("fUnit", DEFAULT_UNIT[fmt]);
  set("fPages", fmt === "audio" ? b.pages || "" : len ? Math.round(len) : "");
  set("fLen", fmt === "audio" ? len : "");
  set("fCurrent", at);
  set("fGenre", v("gdGenre"));
  addCoverId = b.cover || null;
  host.guide = "log";
  saveHost();
  gd = { step: "find", q: "" };
  document.getElementById("addForm").requestSubmit();
}

// ---------- the first battle ----------
// Step 3: a tip under the page box on Home, until the first pages are logged. Then one more, and the guide is over.
function coachHTML() {
  const [id, b] = activeBook() || [];
  if (!host.guide || lab || tab !== "home" || !b || openId) return "";
  if (host.guide === "log" && Object.keys(b.reads || {}).length) {
    host.guide = "done";
    saveHost();
  }
  const what = {
    pages: "the page you're on",
    percent: "how far you are",
    hours: "how many hours you've heard",
  }[b.unit];
  if (host.guide === "log")
    return `<small class="gstep">Step 3 of 3</small><b>Go read, then come back</b><p>Type ${what} above and tap Log. The more you've read, the harder you hit.</p><div class="row"><button class="btn" type="button" data-gd="swing" data-id="${id}">Try an attack</button><button class="btn ghost" type="button" data-gd="bye">Got it</button></div>`;
  return `<b>That's how it works</b><p>Log each time you read to win fights and level up. Your gear and achievements are under Hero, and new words you find go in your Journal.</p><div class="row"><button class="btn" type="button" data-gd="bye">Got it</button></div>`;
}

// Puts the tip in the battle, or takes it away. Home is redrawn often, so this runs after every redraw.
function coach() {
  const h = coachHTML(),
    talk = document.querySelector("#v-home .arena .talk");
  let el = document.getElementById("coach");
  if (!h || !talk) return el?.remove();
  if (!el) {
    el = document.createElement("div");
    el.id = "coach";
    talk.append(el);
  }
  if (el._h !== h) el.innerHTML = el._h = h;
}

// ---------- taps ----------
document.addEventListener("submit", (e) => {
  if (e.target.id === "gdFind") {
    e.preventDefault();
    const i = document.getElementById("gdTitle"),
      q = i.value.trim();
    if (!q) return i.focus();
    i.blur(); // puts the keyboard away, so the results can be seen
    guideLook(q);
  } else if (e.target.id === "gdSet") {
    e.preventDefault();
    document.activeElement?.blur();
    guideSave();
  }
});

// data-gd says what to do.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-gd]"),
    a = t?.dataset.gd;
  if (!a) return;
  if (a === "format") {
    const f = t.dataset.f,
      len = document.getElementById("gdLen");
    if (f === gdFormat()) return;
    // the page count belongs to paper and ebooks, not to an audiobook's hours
    len.value = f === "audio" ? "" : len.value && gdFormat() !== "audio" ? len.value : gd.book.pages || "";
    document.querySelectorAll(".gfmt button").forEach((x) => x.setAttribute("aria-pressed", x === t));
    document.getElementById("gdAtL").textContent = GD_FORMAT[f].at;
    document.getElementById("gdLenL").textContent = GD_FORMAT[f].len;
    document.getElementById("gdErr").textContent = "";
    return;
  }
  if (a === "swing") return battleInView(() => strike(t.dataset.id, 1)); // only for show, nothing is logged
  if (a === "bye") {
    host.guide = "";
    saveHost();
    return coach();
  }
  // the button on an empty Home, for someone who looked around first
  if (a === "start") {
    host.hello = false;
    saveHost();
    gd = { step: "find", q: "" };
  } else if (a === "pick") gd = { ...gd, step: "set", book: gd.hits[+t.dataset.i] };
  else if (a === "hand") gd = { ...gd, step: "set", book: { title: gd.q } };
  else if (a === "back") gd = { ...gd, step: "find" };
  hostUI();
  scrollTo(0, 0);
});

// The hero changes with the genre.
document.addEventListener("change", (e) => {
  if (e.target.id !== "gdGenre") return;
  const c = classFor({ genre: e.target.value });
  document.getElementById("gdCls").textContent = c;
  document.getElementById("gdHero").innerHTML = heroSprite(c, 3);
});
