// The Library: what you are reading and what you have finished, as a pixel bookcase, a wall of covers or a list. All three share
// one search, one filter and one order, and open a tapped book in place. Loaded after shell.js.
// Things that stand on empty shelf space: [width, height, picture].
const DECOR = {
  candle: [
    7,
    13,
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAcAAAANCAYAAABlyXS1AAAAbElEQVR42mNgQAL/u/T+I/OZUCQ8dVAUMDEQC/5fjvqPU1JcUBtFkhHG+PvpDlyCmU+FEaudty8dYSDKQRRKIjuGgYGB4caRBf8ZGBgYGHe06eH0GyMDAwPDjja9/1bWCnDBY0cfMHhUXWIEAFDCJAdavkmZAAAAAElFTkSuQmCC",
  ],
  potion: [
    8,
    12,
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAMCAYAAABfnvydAAAAjElEQVR42mNgQAJVPnr/q3z0/iOLMTEQACwwxv1v///v3rQTwl7l/l+Ri5ERQ/X9b///3//2/z9Wo5AlMBRh0wUTg7vhkI0JVqOZ7n/7//+xmymGxGo9Q4b73/7/R/Gm9bYVmCYgc456RTAwMDAwnHjxBy7GCHPQaj1DFJ2hl84zKHIxIgID3SewgAIASEpAy2DKr7YAAAAASUVORK5CYII=",
  ],
  skull: [
    9,
    9,
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAkAAAAJCAYAAADgkQYQAAAAbklEQVR42mNkgIIXdw78Z0ADEioOjAwMDAxMuBQgizPiUoAMWBgYGBj0TbMZGBgYGC6engqXgInNmRwPsY4QwLBO3zQbxcTTJ04xMOJy+OkTpxgYGBgYfGPKGFF8Ii6o/R+ZhsmhuGnO5HgUGgYAlGc0HrBFg4EAAAAASUVORK5CYII=",
  ],
  orb: [
    10,
    9,
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAJCAYAAAALpr0TAAAAiElEQVR42mNkQAInV/z/j8w3j2BkhLFZkBXtWX8drujWvesMJ1f8/w9TzISsqGI2G1yhmpImw7TedXBbmJCt6kj9hWIiMkBRiEsRAwMDAyOyG6f1rkORzCoOgnuIkVhfwxk72vT+W1kroJh47OgDBo+qSwhfY1PEwMDAYGWtwLCjTe8/AwMDAwDTrzvR4Wi6HAAAAABJRU5ErkJggg==",
  ],
  glass: [
    8,
    10,
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAKCAYAAACJxx+AAAAAUklEQVR42mOs8tH7z0AI3P/2/z8uMRaYwP/LUSiKHmDT8f9y1P//l6P+YzMRRRGyGBMh9zEh61bkYmREdzQTsiTMeEUuRkaYIiZsvkBmMxIKKAAqmD30WDKIaAAAAABJRU5ErkJggg==",
  ],
  plant: [
    8,
    10,
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAKCAYAAACJxx+AAAAAjklEQVR42nWOvQ3CMBBG31lMkDUipaJEqa9zn0EoMoALD5IZUqMUFClQpHQMQOUJkJyGGAPmVafvTwcv+rGLpfuwC+sSkrEuIQVNP3bR6SB7Y10CdVNhvUangxing+STeQjAAOQLAHVT/WgAWK/Rev1YE4DL6Rgp0E6zGP5wfTzfP7TTLN/m+X6TFCg1dzY8TDsTvzNI9wAAAABJRU5ErkJggg==",
  ],
};
// view: shelf, covers or list. by: the order. show: "all", "reading", "done" or "dnf" or "g:<genre>"
const LIB_VIEWS = { shelf: "Shelf", covers: "Covers", list: "List" };
let lib = { view: "shelf", by: "recent", show: "all" },
  libFind = ""; // what's typed in the search box. It isn't remembered
try {
  const v = JSON.parse(localStorage.getItem("reading-library") || "{}");
  lib = { view: LIB_VIEWS[v.view] ? v.view : "shelf", by: v.by || "recent", show: v.show || "all" };
} catch (_) {}

// Compares text for sorting, ignoring capitals and reading numbers as numbers.
const cmp = (a, b) =>
  String(a || "").localeCompare(String(b || ""), undefined, { sensitivity: "base", numeric: true });

// A title without a leading "The" or "A", for sorting.
const bare = (t) => String(t || "").replace(/^(the|a|an)\s+/i, "");

// The first author's last name, for sorting. Books without an author go last.
const lastName = (b) => {
  const n = String(b.author || "")
    .split(/,| and | & /)[0]
    .trim()
    .split(/\s+/);
  return n.length && n[0] ? n[n.length - 1] + " " + n.join(" ") : "\uffff";
};

// Sorts by series, then by number in the series, then by title.
const bySeries = (a, b) =>
  cmp(bare(a.series || a.title), bare(b.series || b.title)) ||
  (a.seriesNo || 999) - (b.seriesNo || 999) ||
  cmp(bare(a.title), bare(b.title));
// spines are colored by genre. Each series or lone book is a slightly lighter or darker shade, so neighbors don't blur together
const GENRE_CLOTH = {
  Fantasy: "#5f3f94",
  "Sci-fi": "#2a5f9e",
  Fiction: "#96303f",
  Philosophy: "#946616",
  Science: "#26744f",
  History: "#74492c",
  Nonfiction: "#25707a",
  Other: "#5a5f6c",
};
const genreColor = (g) => GENRE_CLOTH[g] || GENRE_CLOTH.Other;

// The color of a book's spine.
const cloth = (b) => {
  const n = hashStr(b.series || b.title) % 4;
  return `color-mix(in srgb,${genreColor(genreOf(b))} ${[100, 86, 90, 80][n]}%,${n % 2 ? "#000" : "#fff"})`;
};
try {
  localStorage.removeItem("reading-spine-art-1");
} catch (_) {} // left over from when spines showed cover art

// What "most recent" sorts by. Books being read come first.
const when = (b) =>
  b.status === "reading" ? "9999" + String(b.touched || 0).padStart(15, "0") : b.finished || b.stopped || "";

// The orders to choose from: [label, how to compare two books, what group a book is in]. Groups get a brass plate on the shelf
// and a heading in the other views.
const yearOf = (d) => (d ? d.slice(0, 4) : "No date");
const ARRANGE = {
  recent: [
    "Most recent",
    (a, b) => cmp(when(b), when(a)),
    (b) => (b.status === "reading" ? "Reading now" : yearOf(b.finished || b.stopped)),
  ],
  title: ["Title", (a, b) => cmp(bare(a.title), bare(b.title))],
  author: [
    "Author",
    (a, b) => cmp(lastName(a), lastName(b)) || bySeries(a, b),
    (b) => String(b.author || "No author").split(/,| and | & /)[0],
  ],
  series: [
    "Series",
    (a, b) => (a.series ? 0 : 1) - (b.series ? 0 : 1) || bySeries(a, b),
    (b) => b.series || "Not in a series",
  ],
  genre: [
    "Genre",
    (a, b) => genreRank(genreOf(a)) - genreRank(genreOf(b)) || bySeries(a, b),
    (b) => genreOf(b),
  ],
  score: [
    "My score",
    (a, b) => (b.score || 0) - (a.score || 0) || cmp(when(b), when(a)),
    (b) => (b.score ? `Score ${b.score}` : "No score"),
  ],
  long: ["Longest first", (a, b) => (b.pages || 0) - (a.pages || 0)],
  short: ["Shortest first", (a, b) => (a.pages || 1e9) - (b.pages || 1e9)],
};

// Does a book match the search? Every word has to be somewhere in its title, author, series or genre.
const searchText = (t) =>
  String(t || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .toLowerCase();
function libHas(b, words) {
  const t = searchText([b.title, b.author, b.series, genreOf(b)].join(" "));
  return words.every((w) => t.includes(w));
}

// The title without its subtitle.
const shortTitle = (b) => String(b.title).split(": ")[0];
// What's printed at the foot of a spine: a star for a score of 9 or 10, or its number in the series.
const spineFoot = (b) => (b.score >= 9 ? "★" : b.seriesNo && b.seriesNo < 100 ? b.seriesNo : "");
// thicker for more pages, and wide enough for its title
const spineW = (b) => {
  const n = shortTitle(b).length + (spineFoot(b) ? 5 : 0);
  return Math.round(Math.max(n > 20 ? 46 : n > 11 ? 35 : 27, Math.min(58, 19 + (b.pages || 300) / 27)));
};
const spineH = (b) => 98 + (hashStr((b.series || b.title) + "h") % 5) * 4; // books of one series are the same height

// How far through a book you are, in percent.
const pctOf = (b) => {
  const t = totalOf(b);
  return t ? Math.min(100, Math.round(((b.current || 0) / t) * 100)) : 0;
};

// What's said about a book where its picture can't.
const bookSay = (b) =>
  `${b.title}, ${b.status === "reading" ? `reading, ${pctOf(b)}%` : b.status === "dnf" ? "didn't finish" : `finished${b.score ? `, scored ${b.score}` : ""}`}`;
const isOpen = (id) => !!openId && openId.startsWith(id + ":");

// One book on the shelf, as a spine. Books of one series share a pattern of bands and show their number. A ribbon hangs further
// down the more you've read, and a score of 9 or 10 earns a gold star.
function shelfBook(id, b) {
  const now = b.status === "reading",
    on = isOpen(id),
    h = spineH(b),
    look = hashStr((b.series || b.title) + "b") % 4,
    foot = spineFoot(b);
  return `<button type="button" class="spine b${look} ${foot ? "foot" : ""} ${b.status === "dnf" ? "quit" : ""} ${on ? "on" : ""}" style="--cloth:${cloth(b)};width:${spineW(b)}px;height:${h}px" data-act="toggleEntry" data-id="${id}" aria-expanded="${on}" aria-label="${esc(bookSay(b))}"><span>${esc(shortTitle(b))}</span>${foot ? `<em aria-hidden="true">${foot}</em>` : ""}${now ? `<i class="ribbon" aria-hidden="true" style="height:${Math.round(16 + (pctOf(b) / 100) * (h - 30))}px"></i>` : ""}</button>`;
}

// What opens when you tap a book
function shelfOpen(id, b) {
  if (openId === id + ":edit")
    return `<div class="libopen"><div class="editbox">${editPanel(id, b)}</div></div>`;
  if (b.status !== "reading") return `<div class="libopen">${detailPanel(id, b)}</div>`;
  return `<div class="libopen"><div class="detail"><div class="dhero">${coverHTML(b, "l", id)}<div class="meta"><div class="book-title">${esc(b.title)}</div><div class="s">${esc(b.author || "")}</div><div class="s">Started ${fmtDate(b.started)}</div>${b.sits ? `<div class="s">${timedText(b)}</div>` : ""}</div></div>
    <div class="prog"><div class="track"><div class="fill" style="width:${pctOf(b)}%"></div></div><div class="progline"><span>${progText(b)}</span><span class="left">${leftText(b)}</span></div></div>${foeStrip(id)}
    <button class="btn primary" type="button" data-tab="home">Log pages on Home</button></div></div>`;
}

// ---------- the three views ----------
// Each takes the books in order as [id, book], name, which gives a book's group ("" for none), and the width there is.
// The bookcase: as many books on a shelf as fit, with a plate under each group, and a last shelf for beaten monsters.
function shelfView(items, name, room) {
  const lines = [];
  let used = room;
  for (const it of items) {
    const w = spineW(it[1]);
    if (used + w > room) {
      lines.push([]);
      used = 0;
    }
    used += w;
    lines.at(-1).push(it);
  }
  let h = "";
  for (const line of lines) {
    let plates = "",
      x = 8; // the shelf's own padding
    for (let i = 0; i < line.length;) {
      const g = name(line[i][1]),
        from = x;
      while (i < line.length && name(line[i][1]) === g) x += spineW(line[i++][1]);
      // the last group on a shelf can run on into the empty space, and a plate that wouldn't fit is left off
      const wide = (i === line.length ? room + 8 : x) - from - 4;
      if (g && g.length * 6.6 + 14 <= wide)
        plates += `<span class="plate" style="left:${from + 2}px" aria-hidden="true">${esc(g)}</span>`;
    }
    h += `<div class="shelf">${line.map(([id, b]) => shelfBook(id, b)).join("")}${plates}</div>`;
    const o = line.find(([id]) => isOpen(id));
    if (o) h += shelfOpen(...o);
  }
  return `<div class="case">${h}${trophyShelf(items, room)}</div>`;
}

// The monsters those books ended in, bosses first, as far as there's room. Tapping them opens the bestiary.
function trophyShelf(items, room) {
  const won = [
    ...new Set(
      items
        .filter(([, b]) => b.status === "done")
        .map(([id]) => foeOf(id))
        .filter(Boolean),
    ),
  ].sort((a, b) => b[3] - a[3] || b[2] - a[2]);
  let x = "",
    free = room;
  for (const m of won) {
    const w = m[5][0] * 2 + 10;
    if (free < w) continue;
    x += img(m[5], 2, "trophy");
    free -= w;
  }
  const odds = Object.values(DECOR).filter((d) => {
    const w = d[0] * 3 + 24;
    if (free < w || (won.length && free < room / 3)) return false;
    free -= w;
    return true;
  });
  return `<div class="shelf prizes">${won.length ? `<button type="button" class="won" data-tab="beasts" aria-label="Beaten monsters. Open the bestiary">${x}</button>` : ""}<span class="odds" aria-hidden="true">${odds.map((d) => img(d, 3)).join("")}</span><span class="plate mid" aria-hidden="true">${won.length ? `${won.length} ${won.length === 1 ? "trophy" : "trophies"}` : "Beaten monsters go here"}</span></div>`;
}

// Books under a heading for each group. draw turns one group's books into HTML.
function grouped(items, name, draw) {
  let h = "";
  for (let i = 0; i < items.length;) {
    const g = name(items[i][1]),
      part = [];
    while (i < items.length && name(items[i][1]) === g) part.push(items[i++]);
    h += `${g ? `<div class="lgroup"><h3>${esc(g)}</h3><span>${part.length}</span></div>` : ""}${draw(part)}`;
  }
  return h;
}

// Covers in rows, one after another without headings, so no row is left half empty. A tapped book opens under its row.
function coverView(items, name, room) {
  const n = Math.max(3, Math.floor((room + 52) / 120));
  let h = "";
  for (let i = 0; i < items.length; i += n) {
    const row = items.slice(i, i + n),
      o = row.find(([id]) => isOpen(id));
    h += row
      .map(
        ([id, b]) =>
          `<button type="button" class="lcover ${isOpen(id) ? "on" : ""} ${b.status === "dnf" ? "quit" : ""}" data-act="toggleEntry" data-id="${id}" aria-expanded="${isOpen(id)}" aria-label="${esc(bookSay(b))}">${coverHTML(b, "l", id)}${b.score ? `<b>${b.score}</b>` : ""}${b.status === "reading" ? `<i><u style="width:${pctOf(b)}%"></u></i>` : ""}</button>`,
      )
      .join("");
    if (o) h += `<div class="lopen">${shelfOpen(...o)}</div>`;
  }
  return `<div class="lcovers" style="--n:${n}">${h}</div>`;
}

// One line a book.
function listView(items, name) {
  // the year is in the heading when they are sorted by date
  const day = (d) => (ARRANGE.recent[2] === name ? fmtDate(d).replace(/, \d{4}$/, "") : fmtDate(d));
  const line = ([id, b]) => {
    const t = totalOf(b),
      bits =
        b.status === "reading"
          ? [b.author, t ? `${pctOf(b)}% read` : "Reading"]
          : b.status === "dnf"
            ? [b.author, t ? `stopped at ${pctOf(b)}%` : "", day(b.stopped)]
            : [b.author, b.pages && b.pages + " pp", day(b.finished)],
      end =
        b.status === "reading"
          ? `<span class="badge now">${pctOf(b)}%</span>`
          : b.status === "dnf"
            ? `<span class="badge dnf">DNF</span>`
            : `<span class="badge ${b.score ? "" : "none"}">${b.score || "–"}</span>`;
    return `<div><button type="button" class="entry" data-act="toggleEntry" data-id="${id}" aria-expanded="${isOpen(id)}">${coverHTML(b, "s", id)}<span class="meta"><span class="t">${esc(b.title)}${fmtChip(b)}</span><br><span class="s">${bits
      .filter(Boolean)
      .map(esc)
      .join(" · ")}</span></span>${end}</button>${isOpen(id) ? shelfOpen(id, b) : ""}</div>`;
  };
  return grouped(items, name, (part) => `<div class="ledger">${part.map(line).join("")}</div>`);
}

// ---------- the page ----------
function renderLibrary() {
  const el = document.getElementById("v-finished"),
    room = Math.min(540, document.querySelector(".wrap").clientWidth) - 40,
    all = [...list("reading"), ...list("done")],
    quit = list("dnf"),
    words = searchText(libFind).split(/\s+/).filter(Boolean),
    genres = [...byGenre(all)].sort((a, b) => genreRank(a[0]) - genreRank(b[0])),
    // [what to show, label, how many]. Genres carry the color of their spines
    chips = [
      ["all", "All", all.length],
      ["reading", "Reading", list("reading").length],
      ["done", "Finished", list("done").length],
      ...(quit.length ? [["dnf", "Didn't finish", quit.length]] : []),
      ...(genres.length > 1 ? genres.map(([g, l]) => ["g:" + g, g, l.length]) : []),
    ].filter((c) => c[2] || c[0] === "all"),
    show = chips.some((c) => c[0] === lib.show) ? lib.show : "all",
    by = ARRANGE[lib.by] ? lib.by : "recent",
    name = ARRANGE[by][2] || (() => "");
  // a search looks through everything, and a book you have just opened always shows
  const items = [...all, ...quit]
    .filter(([id, b]) =>
      words.length
        ? libHas(b, words)
        : isOpen(id) ||
          b.status === show ||
          (b.status !== "dnf" && (show === "all" || show === "g:" + genreOf(b))),
    )
    .sort((a, b) => ARRANGE[by][1](a[1], b[1]) || cmp(a[1].title, b[1].title));
  let h = "";
  if (all.length + quit.length > 7 || libFind)
    h += `<div class="lfind"><input type="search" id="lib-find" data-keep placeholder="Search title, author or series" aria-label="Search your library" autocomplete="off" enterkeyhint="search" value="${esc(libFind)}">${libFind ? `<button type="button" class="btn" data-libfind="">Clear</button>` : ""}</div>`;
  if (all.length + quit.length && !words.length)
    h += `<div class="lchips" role="group" aria-label="Which books">${chips.map(([v, l, n]) => `<button type="button" data-libshow="${esc(v)}" aria-pressed="${v === show}">${v.startsWith("g:") ? `<i style="background:${genreColor(l)}"></i>` : ""}${esc(l)} <small>${n}</small></button>`).join("")}</div>`;
  h += `<div class="lbar"><label><select id="lib-by" aria-label="Sort by">${Object.entries(ARRANGE)
    .map(([k, v]) => `<option value="${k}" ${k === by ? "selected" : ""}>${v[0]}</option>`)
    .join("")}</select></label><div class="seg" role="group" aria-label="Library view">${Object.entries(
    LIB_VIEWS,
  )
    .map(([v, l]) => `<button type="button" data-lib="${v}" aria-pressed="${lib.view === v}">${l}</button>`)
    .join("")}</div></div>`;
  if (words.length)
    h += `<p class="lsaid" role="status">${items.length ? `${items.length} ${items.length === 1 ? "book" : "books"} found` : "No books match. Try fewer words."}</p>`;
  if (items.length || lib.view === "shelf")
    h += { shelf: shelfView, covers: coverView, list: listView }[lib.view](items, name, room);
  else if (!words.length)
    h += `<div class="empty"><h2>Your library is empty</h2><p>Books land here when you start reading them, and stay with your score when you finish.</p></div>`;
  h += `<div class="addbar"><button class="btn" data-act="openAdd" data-status="done">+ Add a book I've read</button><button class="btn ghost" type="button" data-tab="goodreads">Bring books from Goodreads</button></div>`;
  const at = el.querySelector(".lchips")?.scrollLeft;
  paint(el, h);
  const row = el.querySelector(".lchips");
  if (row && at) row.scrollLeft = at;
}

// Remember the chosen view and order.
const libSave = () => {
  try {
    localStorage.setItem("reading-library", JSON.stringify(lib));
  } catch (_) {}
};

// Change the view, the filter or the order, and remember it.
function libSet(o) {
  Object.assign(lib, o);
  openId = null;
  confirmDel = null;
  render();
  libSave();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-lib], [data-libshow], [data-libfind]")?.dataset;
  if (!t) return;
  if (t.lib) libSet({ view: t.lib });
  else if (t.libshow) libSet({ show: t.libshow === lib.show ? "all" : t.libshow });
  else {
    document.getElementById("lib-find").value = libFind = "";
    libSet({});
  }
});
document.addEventListener("change", (e) => e.target.id === "lib-by" && libSet({ by: e.target.value }));
document.addEventListener("input", (e) => {
  if (e.target.id !== "lib-find") return;
  libFind = e.target.value;
  openId = null;
  render();
});

// Refit the shelves when the screen changes width, such as when a phone is turned.
let libW = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === libW) return;
  libW = innerWidth;
  if (tab === "finished" && !openId) render();
});
