// Quotes: lines worth keeping, saved with their book. Add one from the book you're reading or on the Quotes page beside Words.
// Loaded before main.js, which shares its variables.
//
// They are kept in the book's `quotes`, as {id, t: the words, p: page, at: when it was saved}.
const Q_MAX = 1000; // letters in one quote

// What the Quotes page is showing: the search, the book chosen, whether the add form is open, and the quote being edited.
let qFind = "",
  qBook = "",
  qAdd = false,
  qEdit = null,
  qSaved = "";

// Every quote as {q, id: its book's id, b: the book}, the newest first.
const allQuotes = () =>
  Object.entries(books)
    .flatMap(([id, b]) => (b.quotes || []).map((q) => ({ q, id, b })))
    .sort((a, b) => (b.q.at || 0) - (a.q.at || 0));

// ---------- pieces ----------
// The form for adding. s is "r" in a book's panel on Home and "q" on the Quotes page.
function quoteForm(s, bookId) {
  const b = books[bookId],
    pick =
      s === "q"
        ? `<label class="f">Book<select id="q-book" data-keep>${Object.entries(books)
            .filter(([, x]) => x.status !== "want")
            .sort(
              (x, y) =>
                (x[1].status === "reading" ? 0 : 1) - (y[1].status === "reading" ? 0 : 1) ||
                (y[1].touched || 0) - (x[1].touched || 0),
            )
            .map(([id, x]) => `<option value="${id}">${esc(x.title)}</option>`)
            .join("")}</select></label>`
        : "";
  return `<form class="wform" data-qform="${s}" data-book="${bookId || ""}" novalidate>
    <label class="f">Quote<textarea id="${s}q-text" data-keep rows="3" maxlength="${Q_MAX}"></textarea></label>${pick}
    <label class="f qpage">Page (optional)<input id="${s}q-page" data-keep type="number" inputmode="numeric" min="0" value="${(s === "r" && b?.unit === "pages" && b.current) || ""}"></label>
    <div class="err" id="${s}q-err" role="alert"></div>
    <div class="row"><button class="btn primary" type="submit">Save quote</button><button class="btn" type="button" data-q="close">Done</button><span class="author" role="status">${esc(qSaved)}</span></div></form>`;
}

// The panel under the book on Home.
function quotePanel(id) {
  const n = books[id].quotes?.length || 0;
  return `<div class="panel">${quoteForm("r", id)}${n ? `<button class="btn ghost" type="button" data-q="see" data-id="${id}">See ${n === 1 ? "the quote" : `all ${n} quotes`} from this book</button>` : ""}</div>`;
}

// One quote, with its book unless that's already clear.
function quoteCard({ q, id, b }, named = true) {
  const d = `data-id="${id}" data-qid="${q.id}"`;
  if (qEdit === q.id)
    return `<form class="quote wform" data-qform="edit" ${d} novalidate><label class="f">Quote<textarea id="eq-text" data-keep rows="4" maxlength="${Q_MAX}">${esc(q.t)}</textarea></label><label class="f qpage">Page (optional)<input id="eq-page" data-keep type="number" inputmode="numeric" min="0" value="${q.p || ""}"></label><div class="err" id="eq-err" role="alert"></div><div class="row"><button class="btn primary" type="submit">Save changes</button><button class="btn" type="button" data-q="cancel">Cancel</button></div></form>`;
  const from = [named && esc(b.title), q.p && "p. " + q.p].filter(Boolean).join(", ");
  return `<figure class="quote"><blockquote>${esc(q.t)}</blockquote>${from ? `<figcaption>${from}</figcaption>` : ""}<div class="row"><button class="btn" type="button" data-q="share" ${d}>Share</button><button class="btn ghost" type="button" data-q="edit" ${d}>Edit</button><button class="btn ghost" type="button" data-q="delete" ${d}>Delete</button></div></figure>`;
}

// On a book's page in the Library: its latest quotes.
function quoteStrip(id, b) {
  const qs = [...(b.quotes || [])].sort((x, y) => (y.at || 0) - (x.at || 0));
  if (!qs.length) return "";
  return `<div class="panel"><h4 class="qhead">Quotes</h4>${qs
    .slice(0, 2)
    .map(
      (q) =>
        `<figure class="quote plain"><blockquote>${esc(q.t)}</blockquote>${q.p ? `<figcaption>p. ${q.p}</figcaption>` : ""}</figure>`,
    )
    .join(
      "",
    )}<button class="btn" type="button" data-q="see" data-id="${id}">${qs.length > 2 ? `See all ${qs.length} quotes` : "Share or edit"}</button></div>`;
}

// ---------- the Quotes page ----------
function renderQuotes() {
  const el = document.getElementById("v-quotes"),
    all = allQuotes(),
    from = new Map(all.map((x) => [x.id, x.b.title])),
    any = Object.values(books).some((b) => b.status !== "want");
  if (qBook && !from.has(qBook)) qBook = "";
  let h = any
    ? `<div class="addbar"><button class="btn primary" type="button" data-q="add" aria-expanded="${qAdd}">+ Add a quote</button></div>`
    : "";
  if (qAdd && any) h += `<div class="card">${quoteForm("q")}</div>`;
  if (!all.length) {
    h += `<div class="empty"><h2>No quotes yet</h2><p>${any ? "When a line stays with you, tap “+ Quote” on the book you're reading, or add it here." : "Start a book first. Then you can save lines from it here."}</p></div>`;
    return paint(el, h);
  }
  const q = plain(qFind),
    show = all.filter((x) => (!qBook || x.id === qBook) && (!q || plain(x.q.t).includes(q)));
  if (all.length > 3 || qBook || qFind)
    h += `<div class="wfind"><input id="q-find" type="search" value="${esc(qFind)}" placeholder="Search your quotes" aria-label="Search your quotes"><select id="q-fbook" class="qwide" aria-label="Book"><option value="">All books</option>${[...from].map(([id, t]) => `<option value="${id}" ${id === qBook ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>`;
  h += show.length
    ? show.map((x) => quoteCard(x)).join("")
    : `<div class="empty"><p>No quotes match. Try a different search or book.</p></div>`;
  paint(el, h);
}

// ---------- actions ----------
document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-qform]");
  if (!f) return;
  e.preventDefault();
  const s = f.dataset.qform,
    p = s === "edit" ? "eq" : s + "q",
    box = document.getElementById(p + "-text"),
    t = box.value.replace(/[ \t]+/g, " ").trim(),
    page = Math.min(20000, parseInt(document.getElementById(p + "-page").value) || 0),
    id = s === "q" ? document.getElementById("q-book").value : f.dataset.book || f.dataset.id,
    b = books[id];
  if (!b) return;
  if (!t) {
    document.getElementById(p + "-err").textContent = "Type the quote first.";
    return box.focus();
  }
  if (s === "edit") {
    b.quotes = (b.quotes || []).map((q) => {
      if (q.id !== f.dataset.qid) return q;
      const { p: _, ...rest } = q;
      return { ...rest, t, ...(page > 0 ? { p: page } : {}) };
    });
    qEdit = null;
  } else {
    b.quotes = [...(b.quotes || []), { id: newId(), t, ...(page > 0 ? { p: page } : {}), at: Date.now() }];
    box.value = "";
    document.getElementById(p + "-err").textContent = "";
    qSaved = "Saved";
    if (s === "q") document.getElementById("qq-page").value = "";
  }
  render();
  persist(id);
});

// data-q says what to do.
document.addEventListener("click", async (e) => {
  const d = e.target.closest("[data-q]")?.dataset;
  if (!d) return;
  const a = d.q,
    b = books[d.id],
    q = b?.quotes?.find((x) => x.id === d.qid);
  if (a === "panel") {
    openId = openId === d.id + ":quote" ? null : d.id + ":quote";
    qSaved = "";
  } else if (a === "close") {
    if (tab === "quotes") qAdd = false;
    else openId = null;
  } else if (a === "add") {
    qAdd = !qAdd;
    qSaved = "";
  } else if (a === "see") {
    qBook = d.id;
    qFind = "";
    qAdd = false;
    qEdit = null;
    return openPage("quotes");
  } else if (a === "edit") qEdit = d.qid;
  else if (a === "cancel") qEdit = null;
  else if (a === "delete" && q) {
    undoable(d.id, "Quote deleted");
    b.quotes = b.quotes.filter((x) => x !== q);
    if (!b.quotes.length) delete b.quotes;
    persist(d.id);
  } else if (a === "share" && q) {
    const text = `“${q.t}”\n${[b.title, b.author].filter(Boolean).join(", ")}`;
    try {
      if (navigator.share) return await navigator.share({ text });
    } catch (x) {
      if (x.name === "AbortError") return; // they closed the menu
    }
    try {
      await navigator.clipboard.writeText(text);
      toast("Copied. Paste it wherever you like.");
    } catch (_) {
      toast("Sharing isn't available here.");
    }
    return;
  }
  render();
  if (a === "panel" && openId) document.getElementById("rq-text")?.focus();
  if (a === "add" && qAdd) document.getElementById("qq-text")?.focus();
});

document.addEventListener("input", (e) => {
  if (e.target.id !== "q-find") return;
  qFind = e.target.value;
  render();
});
document.addEventListener("change", (e) => {
  if (e.target.id !== "q-fbook") return;
  qBook = e.target.value;
  render();
});

// The quotes as a spreadsheet.
const buildQuotesCSV = () =>
  [["Quote", "Book", "Author", "Page"], ...allQuotes().map(({ q, b }) => [q.t, b.title, b.author, q.p || ""])]
    .map((r) => r.map(csvCell).join(","))
    .join("\n");
