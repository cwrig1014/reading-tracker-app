// The Library tab: a pixel bookcase of what you are reading and what you have finished, spines out, in any order you pick.
// "List" is the older Finished screen (renderFinished in the main script). Loaded after shell.js.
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
// view: shelf or list. by: how the shelf is arranged. show: "all", "reading", "done" or "dnf" or "g:<genre>"
let lib = { view: "shelf", by: "recent", show: "all" };
try {
  const v = JSON.parse(localStorage.getItem("reading-library") || "{}");
  lib = { view: v.view === "list" ? "list" : "shelf", by: v.by || "recent", show: v.show || "all" };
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

// The choices in the Arrange by menu: [label, how to compare two books].
const ARRANGE = {
  recent: ["Most recent", (a, b) => cmp(when(b), when(a))],
  title: ["Title", (a, b) => cmp(bare(a.title), bare(b.title))],
  author: ["Author", (a, b) => cmp(lastName(a), lastName(b)) || bySeries(a, b)],
  series: ["Series", (a, b) => (a.series ? 0 : 1) - (b.series ? 0 : 1) || bySeries(a, b)],
  genre: ["Genre", (a, b) => genreRank(genreOf(a)) - genreRank(genreOf(b)) || bySeries(a, b)],
  score: ["My score", (a, b) => (b.score || 0) - (a.score || 0) || cmp(when(b), when(a))],
  long: ["Longest first", (a, b) => (b.pages || 0) - (a.pages || 0)],
  short: ["Shortest first", (a, b) => (a.pages || 1e9) - (b.pages || 1e9)],
};

// The line above the shelves, with the Bookcase and List buttons.
function libSwitch() {
  const n = list("done").length,
    r = list("reading").length;
  return `<div class="sortbar"><span class="eyebrow">${n} finished, ${r} reading</span><div class="seg" role="group" aria-label="Library view">${[
    ["shelf", "Bookcase"],
    ["list", "List"],
  ]
    .map(([v, l]) => `<button type="button" data-lib="${v}" aria-pressed="${lib.view === v}">${l}</button>`)
    .join("")}</div></div>`;
}

// The title without its subtitle.
const shortTitle = (b) => String(b.title).split(": ")[0];
const spineW = (b) =>
  Math.round(
    Math.max(
      shortTitle(b).length > 20 ? 46 : shortTitle(b).length > 11 ? 35 : 27,
      Math.min(58, 19 + (b.pages || 300) / 27),
    ),
  ); // thicker for more pages, and wide enough for its title
const spineH = (b) => 98 + (hashStr((b.series || b.title) + "h") % 5) * 4; // books of one series are the same height

// How far through a book you are, in percent.
const pctOf = (b) => {
  const t = totalOf(b);
  return t ? Math.min(100, Math.round(((b.current || 0) / t) * 100)) : 0;
};

// One book on the shelf, as a spine.
function shelfBook(id, b) {
  const now = b.status === "reading",
    on = !!openId && openId.startsWith(id + ":"),
    say = `${esc(b.title)}, ${now ? `reading, ${pctOf(b)}%` : b.status === "dnf" ? "didn't finish" : `finished${b.score ? `, scored ${b.score}` : ""}`}`;
  return `<button type="button" class="spine ${on ? "on" : ""}" style="--cloth:${cloth(b)};width:${spineW(b)}px;height:${spineH(b)}px" data-act="toggleEntry" data-id="${id}" aria-expanded="${on}" aria-label="${say}"><span>${esc(shortTitle(b))}</span>${now ? `<i class="ribbon" aria-hidden="true"></i>` : ""}</button>`;
}

// what opens under the shelf when you tap a book
function shelfOpen(id, b) {
  if (openId === id + ":edit")
    return `<div class="libopen"><div class="editbox">${editPanel(id, b)}</div></div>`;
  if (b.status !== "reading") return `<div class="libopen">${detailPanel(id, b)}</div>`;
  return `<div class="libopen"><div class="detail"><div class="dhero">${coverHTML(b, "l", id)}<div class="meta"><div class="book-title">${esc(b.title)}</div><div class="s">${esc(b.author || "")}</div><div class="s">Started ${fmtDate(b.started)}</div>${b.sits ? `<div class="s">${timedText(b)}</div>` : ""}</div></div>
    <div class="prog"><div class="track"><div class="fill" style="width:${pctOf(b)}%"></div></div><div class="progline"><span>${progText(b)}</span><span class="left">${leftText(b)}</span></div></div>${foeStrip(id)}
    <button class="btn primary" type="button" data-tab="home">Log pages on Home</button></div></div>`;
}

// Draws the bookcase: fits books onto shelves by width, adds beaten monsters at the end, and opens the tapped book
// just below its shelf.
function renderLibrary() {
  if (lib.view === "list") return renderFinished();
  const el = document.getElementById("v-finished"),
    room = Math.min(540, document.querySelector(".wrap").clientWidth) - 40,
    decor = Object.values(DECOR);
  const all = [...list("reading"), ...list("done")],
    quit = list("dnf"),
    genres = [...byGenre(all).keys()].sort((a, b) => genreRank(a) - genreRank(b)),
    shows = [
      ["all", "All books"],
      ["reading", "Reading now"],
      ["done", "Finished"],
      ...(quit.length ? [["dnf", "Didn't finish"]] : []),
      ...genres.map((g) => ["g:" + g, g]),
    ];
  const show = shows.some((x) => x[0] === lib.show) ? lib.show : "all",
    by = ARRANGE[lib.by] ? lib.by : "recent";
  // a book you have just opened always shows, whatever the filter
  const items = [...all, ...quit]
    .filter(
      ([id, b]) =>
        (b.status !== "dnf" && show === "all") ||
        b.status === show ||
        (b.status !== "dnf" && show === "g:" + genreOf(b)) ||
        (openId && openId.startsWith(id + ":")),
    )
    .sort((a, b) => ARRANGE[by][1](a[1], b[1]) || cmp(a[1].title, b[1].title));
  const pick = (id, label, opts, sel) =>
    `<label class="f">${label}<select id="lib-${id}" data-libsel="${id}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
  let h =
      libSwitch() +
      `<div class="grid2 libpick">${pick(
        "by",
        "Arrange by",
        Object.entries(ARRANGE).map(([k, v]) => [k, v[0]]),
        by,
      )}${pick("show", "Show", shows, show)}</div>` +
      coverBar(),
    dn = 0;
  const key = [...byGenre(items).keys()].sort((a, b) => genreRank(a) - genreRank(b));
  if (key.length > 1)
    h += `<div class="spinekey">${key.map((g) => `<span><i style="background:${genreColor(g)}"></i>${esc(g)}</span>`).join("")}</div>`;
  // beaten monsters and odds and ends stand in the space the last shelf has left
  const extras = (free, foes) => {
    let x = "",
      n = 0;
    for (const m of foes) {
      const w = m[5][0] * 2 + 8;
      if (n < 3 && free >= w) {
        x += img(m[5], 2, "trophy");
        free -= w;
        n++;
      }
    }
    while (n < 3 && free >= 52) {
      const d = decor[dn++ % decor.length];
      x += img(d, 3);
      free -= d[0] * 3 + 14;
      n++;
    }
    return x ? `<span class="odds" aria-hidden="true">${x}</span>` : "";
  };
  const lines = [];
  let cur = [],
    used = 0;
  for (const it of items) {
    const w = spineW(it[1]);
    if (cur.length && used + w > room) {
      lines.push([cur, used]);
      cur = [];
      used = 0;
    }
    used += w;
    cur.push(it);
  }
  if (cur.length) lines.push([cur, used]);
  const foes = [
    ...new Set(
      items
        .filter(([, b]) => b.status === "done")
        .map(([id]) => foeOf(id))
        .filter(Boolean),
    ),
  ].sort((a, b) => b[3] - a[3] || b[2] - a[2]);
  h += `<div class="case">`;
  lines.forEach(([line, w], i) => {
    h += `<div class="shelf">${line.map(([id, b]) => shelfBook(id, b)).join("")}${i === lines.length - 1 ? extras(room - w - 12, foes) : ""}</div>`;
    const o = line.find(([id]) => openId && openId.startsWith(id + ":"));
    if (o) h += shelfOpen(...o);
  });
  for (let r = lines.length; r < 3; r++)
    h += `<div class="shelf">${extras(r % 2 ? 60 : 150, [])}${!lines.length && !r ? `<span class="plate">${all.length ? "Nothing here yet" : "Empty for now"}</span>` : ""}</div>`;
  h += `</div><div class="addbar"><button class="btn" data-act="openAdd" data-status="done">+ Add a book I've read</button><button class="btn ghost" type="button" data-tab="goodreads">Bring books from Goodreads</button></div>`;
  paint(el, h);
}

// Remember the chosen view and order.
const libSave = () => {
  try {
    localStorage.setItem("reading-library", JSON.stringify(lib));
  } catch (_) {}
};

// The Bookcase and List buttons.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-lib]");
  if (!t) return;
  lib.view = t.dataset.lib;
  if (lib.view !== "list" && sortBy === "dnf") sortBy = "recent";
  openId = null;
  confirmDel = null;
  render();
  libSave();
});

// The Arrange by and Show menus.
document.addEventListener("change", (e) => {
  const k = e.target.dataset.libsel;
  if (!k) return;
  lib[k] = e.target.value;
  openId = null;
  confirmDel = null;
  render();
  libSave();
});

// Refit the shelves when the screen changes width, such as when a phone is turned.
let libW = innerWidth;
addEventListener("resize", () => {
  if (innerWidth === libW) return;
  libW = innerWidth;
  if (tab === "finished" && lib.view !== "list" && !openId) render();
});
