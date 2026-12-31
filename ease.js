// Small conveniences shared by the lists: undo, "Reading soon" pins, and starting the next book in a series.
// Loaded before the main script; uses its globals (books, tab, openId, esc, render, persist...).
let toastTimer = null,
  toastUndo = null;

// A message at the bottom of the screen that goes away by itself, with an Undo button when there is something to undo.
// label and ms change what the button says and how long the message stays.
function toast(msg, undo, label = "Undo", ms = undo ? 8000 : 4000) {
  let t = document.getElementById("toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "toast";
    t.setAttribute("role", "status");
    document.body.append(t);
  }
  toastUndo = undo || null;
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button" data-e="undo">${label}</button>` : ""}`;
  t.classList.add("on");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, ms);
}
function hideToast() {
  document.getElementById("toast")?.classList.remove("on");
  toastUndo = null;
}
// call just before changing a book: remembers it as it is now and offers to put it back
function undoable(id, msg) {
  const was = JSON.parse(JSON.stringify(books[id])),
    from = tab;
  toast(msg, () => {
    books[id] = was;
    tab = from;
    openId = null;
    render();
    persist(id);
  });
}

// How many books can be pinned to "Reading soon".
const SOON_MAX = 3;

// The pinned books, oldest pin first.
const soonBooks = () =>
  Object.entries(books)
    .filter(([, b]) => b.status === "want" && b.soon)
    .sort((a, b) => a[1].soon - b[1].soon);

// The star that pins a book.
const starBtn = (id, b) =>
  `<button type="button" class="star" data-e="pin" data-id="${id}" aria-pressed="${!!b.soon}" aria-label="Keep ${esc(b.title)} in Reading soon">${b.soon ? "★" : "☆"}</button>`;

// The "Reading soon" list at the top of Up next.
function soonBlock() {
  const s = soonBooks();
  return `<h2 class="ghead"><span class="gn">Reading soon</span></h2>${
    s.length
      ? `<div class="ledger">${s.map(([id, b]) => `<div class="entry" style="cursor:default">${coverHTML(b, "s", id)}<span class="meta"><span class="t">${esc(b.title)}</span><br><span class="s">${b.series ? `${esc(b.series)}${b.seriesNo ? ` #${b.seriesNo}` : ""}` : esc(b.author)}</span></span>${starBtn(id, b)}<button class="btn primary" data-act="start" data-id="${id}">Start</button></div>`).join("")}</div>`
      : `<p class="author" style="margin:0">Tap ☆ on up to ${SOON_MAX} books below to keep them here.</p>`
  }`;
}
// after finishing a book: the next unread one in its series, unless another is already being read
function nextInSeries(id, b) {
  if (!b.series) return "";
  const m = seriesBooks(b.series);
  if (m.some(([, x]) => x.status === "reading")) return "";
  const n = m.find(([k, x]) => k !== id && x.status === "want" && (x.seriesNo || 999) > (b.seriesNo || 0));
  return n
    ? `<button class="btn primary" type="button" data-act="start" data-id="${n[0]}">Start next: ${esc(n[1].title)}</button>`
    : "";
}

// Undo, and the pin stars.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-e]");
  if (!t) return;
  if (t.dataset.e === "undo") {
    const u = toastUndo;
    hideToast();
    u && u();
    return;
  }
  const id = t.dataset.id,
    b = books[id];
  if (!b) return;
  if (!b.soon && soonBooks().length >= SOON_MAX)
    return toast(`Reading soon holds ${SOON_MAX}. Tap a ★ to make room.`);
  if (b.soon) delete b.soon;
  else b.soon = Date.now();
  render();
  persist(id);
});
