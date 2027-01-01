// Bringing books over from Goodreads: reads its export file, shows what would be added, and adds it. Its page opens from the Library and from Settings.
// Loaded before main.js, which shares its variables. Books that are already in the log are left alone.

// ---------- reading the file ----------
// Splits a spreadsheet file (CSV) into rows of cells. Cells in quotes may hold commas, line breaks and doubled quotes.
function csvRows(text) {
  const rows = [];
  let row = [],
    cell = "",
    inside = false;
  text = String(text).replace(/^\uFEFF/, "");
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inside) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') cell += text[++i];
      else inside = false;
    } else if (c === '"') inside = true;
    else if (c === "," || c === "\n" || c === "\r") {
      row.push(cell);
      cell = "";
      if (c === ",") continue;
      if (c === "\r" && text[i + 1] === "\n") i++;
      rows.push(row);
      row = [];
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

// Goodreads has no genre, but people often name their shelves after one.
const GR_SHELF = [
  ["Sci-fi", /sci-?fi|science-fiction|dystopia|litrpg|cyberpunk/],
  ["Fantasy", /fantasy|romantasy/],
  ["Philosophy", /philosophy|stoic/],
  ["Nonfiction", /non-?fiction|memoir|biograph|self-help|business|psychology/],
  ["History", /^history$|histor(y|ical)-non|world-war/],
  ["Science", /^science$|physics|astronomy|biology|popular-science|pop-science|math/],
  ["Fiction", /fiction|novels?$|classics|mystery|thriller|romance|horror|literary/],
];

// One row of the export as a book, or null if there's nothing usable in it. get(name) reads a column.
function grBook(get, n) {
  let title = get("Title").replace(/\s+/g, " ").trim(),
    series = "",
    seriesNo = null;
  // "The Way of Kings (The Stormlight Archive, #1)"
  const s = title.match(/^(.+?)\s*\(([^()#]+?),?\s*#(\d+(?:\.\d+)?)[^()]*\)$/);
  if (s) [title, series, seriesNo] = [s[1], s[2].trim(), +s[3] || null];
  const day = (k) => get(k).trim().replaceAll("/", "-"),
    shelf = get("Exclusive Shelf").trim().toLowerCase(),
    read = bkDay(day("Date Read")),
    status =
      { read: "done", "currently-reading": "reading", "to-read": "want" }[shelf] ||
      (/did.?not.?finish|dnf|abandon|gave-?up|unfinished/.test(shelf)
        ? "dnf"
        : read || +get("Read Count") > 0
          ? "done"
          : "want"),
    over = status === "done" || status === "dnf",
    binding = get("Binding"),
    format = /audi/i.test(binding) ? "audio" : /kindle|e-?book|nook/i.test(binding) ? "ebook" : "print";
  let pages = parseInt(get("Number of Pages")) || null,
    total = null;
  // for many audiobooks that column holds hours
  if (format === "audio" && pages && pages < 60) [total, pages] = [pages, null];
  const unit = format === "audio" && !total ? "percent" : DEFAULT_UNIT[format],
    shelves = get("Bookshelves").toLowerCase().split(/,\s*/),
    note = get("My Review")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, "")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
  const b = cleanBook({
    title: title.slice(0, 120),
    author: get("Author").replace(/\s+/g, " ").trim(),
    status,
    pages,
    total,
    format,
    unit,
    series,
    seriesNo,
    genre: GR_SHELF.find(([, re]) => shelves.some((x) => re.test(x)))?.[0],
    score: over ? (parseInt(get("My Rating")) || 0) * 2 : 0,
    note: over ? (note.length > 400 ? note.slice(0, 399) + "…" : note) : "",
    added: bkDay(day("Date Added")) || todayK(),
    order: Date.now() - n, // keeps Goodreads' own order, newest first
    touched: Date.now() - n,
  });
  if (!b) return null;
  if (status === "done") {
    b.current = totalOf(b) || 0;
    if (read) b.finished = read;
  } else if (status === "dnf") b.stopped = read || b.added;
  else if (status === "reading") b.started = todayK();
  if (over) b.old = true; // read before the game began; see grAdd
  b.guess = true; // the cover look-up may fill in a missing genre or page count
  return b;
}

// Two titles by the same author count as one book if they match, or if one of them only leaves out the subtitle.
const surname = (a) =>
  plain(String(a || "").split(/,| and | & /)[0])
    .split(" ")
    .pop();
const bookKey = (b) => mainTitle(b.title) + "|" + surname(b.author);
function sameBook(a, b) {
  return (
    bookKey(a) === bookKey(b) &&
    (plain(a.title) === plain(b.title) || !/[:(]/.test(a.title) || !/[:(]/.test(b.title))
  );
}

// The book in the log that matches b, as [id, book].
const inLog = (b) => Object.entries(books).find(([, x]) => sameBook(x, b));

// The whole file: {add: books to add, skip: how many are already here}. null if it isn't a Goodreads export.
function readGoodreads(text) {
  const [head, ...rows] = csvRows(text),
    col = Object.fromEntries((head || []).map((h, i) => [h.trim(), i]));
  if (!("Title" in col && "Author" in col && "Exclusive Shelf" in col)) return null;
  const seen = new Map(),
    out = { add: [], skip: 0 },
    note = (b) => seen.set(bookKey(b), [...(seen.get(bookKey(b)) || []), b]);
  Object.values(books).forEach(note);
  rows.slice(0, 10000).forEach((r, n) => {
    const b = grBook((k) => r[col[k]] || "", n);
    if (!b) return;
    if ((seen.get(bookKey(b)) || []).some((x) => sameBook(x, b))) return out.skip++;
    note(b);
    out.add.push(b);
  });
  return out;
}

// ---------- the page ----------
//   grData   the opened file, waiting for a choice      grXp   true to count finished books in the game
let grData = null,
  grXp = false;
const grMsg = (t) => (document.getElementById("grMsg").textContent = t);

function drawGoodreads() {
  const el = document.getElementById("grBox"),
    d = grData;
  if (!d) return (el.innerHTML = "");
  const n = (s) => d.add.filter((b) => b.status === s).length,
    done = n("done"),
    parts = [
      [done, "finished"],
      [n("reading"), "reading now"],
      [n("want"), "for Up next"],
      [n("dnf"), "not finished"],
    ]
      .filter((x) => x[0])
      .map((x) => x.join(" "));
  if (!d.add.length) {
    el.innerHTML = `<div class="card"><p>${d.skip ? `Your log already has all ${bkCount(d.skip, "book")} in this file.` : "There are no books in this file."}</p><button class="btn" type="button" data-gr="cancel">OK</button></div>`;
    return;
  }
  const gain = d.add
      .filter((b) => b.status === "done")
      .reduce((s, b) => s + XP.book + (b.note ? XP.review : 0), 0),
    now = rpgState(),
    then = levelOf(now.xp + gain);
  el.innerHTML = `<div class="card"><h2 class="book-title">${bkCount(d.add.length, "new book")}</h2>
    <p>${parts.join(", ")}.${d.skip ? ` ${d.skip} already in your log will be left alone.` : ""}</p>
    ${
      done
        ? `<div class="gropts" role="group" aria-label="Books you've finished and the game">
      <button type="button" data-gr="fresh" aria-pressed="${!grXp}"><b>Keep my level</b><span>Finished books go in your Library and stats, and you level up from what you read next.</span></button>
      <button type="button" data-gr="count" aria-pressed="${grXp}"><b>Count them in the game</b><span>${gain.toLocaleString()} XP${then > now.lvl ? `, which takes you from level ${now.lvl} to ${then}` : ""}. Their monsters go in your bestiary too.</span></button></div>`
        : ""
    }
    <button class="btn primary" type="button" data-gr="add">Add ${bkCount(d.add.length, "book")}</button><button class="btn ghost" type="button" data-gr="cancel">Cancel</button></div>`;
}

// Put a group of books in place, or take away those set to null, and save them all at once.
function putBooks(bs) {
  rWins = null; // no victory scenes for books that were already finished
  openId = null;
  for (const [id, b] of Object.entries(bs))
    if (b) books[id] = b;
    else delete books[id];
  for (const id in bs) mark(id);
  savePend();
  saveLocal();
  render();
  flushPend();
}

// Adds the books. Ones finished before are marked `old` unless they should count: the game ignores those, the Library doesn't.
function grAdd() {
  const bs = {},
    wasS = JSON.parse(JSON.stringify(settings)),
    done = grData.add.some((b) => b.status === "done");
  for (const b of grData.add) {
    if (grXp) delete b.old;
    bs[newId()] = b;
  }
  grData = null;
  drawGoodreads();
  tab = done ? "finished" : "want";
  putBooks(bs);
  scrollTo(0, 0);
  toast(
    `Added ${bkCount(Object.keys(bs).length, "book")}. Covers fill in while the app is open.`,
    () => {
      settings = wasS;
      persistSettings();
      putBooks(Object.fromEntries(Object.keys(bs).map((id) => [id, null])));
    },
    "Undo",
    12000,
  );
  setTimeout(fillCovers, 1500);
}

// Once Goodreads has been opened, choosing the file is the next thing to do.
document.getElementById("grOpen").addEventListener("click", () => {
  document.getElementById("grOpen").classList.remove("primary");
  document.getElementById("grPick").classList.add("primary");
});

document.getElementById("grFile").addEventListener("change", async (e) => {
  const f = e.target.files?.[0];
  if (!f) return;
  let t = "";
  try {
    t = await f.text();
  } catch (_) {}
  e.target.value = "";
  grData = readGoodreads(t);
  grXp = false;
  grMsg(
    grData ? "" : "That isn't a Goodreads export. Pick goodreads_library_export, the .csv file from step 1.",
  );
  drawGoodreads();
  document.getElementById("grBox").scrollIntoView({ block: "nearest" });
});

// data-gr says what to do.
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-gr]")?.dataset.gr;
  if (!a) return;
  if (a === "pick") {
    if (lab) return grMsg("Exit test mode first.");
    if (!booksReady) return grMsg("Your log is still loading. Try again in a moment.");
    document.getElementById("grFile").click();
  } else if (a === "copy") {
    navigator.clipboard
      .writeText(document.getElementById("grOpen").href)
      .then(() => toast("Link copied."))
      .catch(() => toast("Copying isn't available here. The page is goodreads.com/review/import."));
  } else if (a === "open") {
    // from the first-run guide
    host.hello = true;
    saveHost();
    openPage("goodreads");
  } else if (a === "fresh" || a === "count") {
    grXp = a === "count";
    drawGoodreads();
  } else if (a === "cancel") {
    grData = null;
    drawGoodreads();
  } else if (a === "add" && grData && !lab) grAdd();
});
