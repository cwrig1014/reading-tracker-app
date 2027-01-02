// The parts every tab shares: the scene banner, tab icons, the monster strip on a book, and test mode.
// Loaded after rpg.js and before the main script.

// ---------- banner and tabs ----------
// The bar has six parts. Some hold more than one page: tab is always the page that's open.
const BAR = {
  home: ["home"],
  books: ["want", "finished", "stats", "goodreads"],
  words: ["words", "quotes"],
  hero: ["hero", "awards", "beasts"],
  friends: ["friends"],
  settings: ["settings"],
};
const barOf = (t) => Object.keys(BAR).find((k) => BAR[k].includes(t));
const BAR_ICON = {
  home: "home",
  books: "book",
  words: "scroll",
  hero: "helmet",
  friends: "friends",
  settings: "gear",
};

// Pages with a Back button, and their title. Back goes to wherever you came from.
const SUB = { goodreads: "Bring books from Goodreads" };
let subFrom = "finished";

const pageY = {}; // how far down each page was when it was left

// Shows which part is open, and what goes at the top of the page. Called by render() in main.js.
function drawNav() {
  const part = barOf(tab);
  // Books and Journal come back to the list you left. Hero always opens on your gear
  if (!SUB[tab] && (part === "books" || part === "words"))
    document.querySelector(`.tabs [data-bar="${part}"]`).dataset.tab = tab;
  document
    .querySelectorAll(".tabs button")
    .forEach((b) => b.setAttribute("aria-selected", b.dataset.bar === part));
  const s = SUB[tab];
  document.getElementById("subhead").hidden = !s;
  if (s) {
    document.getElementById("backBtn").dataset.tab = subFrom;
    document.getElementById("subTitle").textContent = s;
  }
  document.querySelectorAll("[data-switch]").forEach((x) => (x.hidden = !!s || x.dataset.switch !== part));
  document
    .querySelectorAll("[data-switch] button")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.tab === tab));
  // the banner is for pages without a big picture of their own
  document.querySelector(".wrap>header").hidden = !!s || part === "home" || part === "hero";
}

// Each page keeps its place. Tapping the part you're already in goes back to its top.
// The first listener notes where you were. The second runs last, once the new page is drawn.
let navFrom = null;
addEventListener(
  "click",
  (e) => {
    navFrom = e.target.closest?.("[data-tab]") ? tab : null;
    if (navFrom) pageY[navFrom] = scrollY;
    if (navFrom && !SUB[navFrom]) subFrom = navFrom;
  },
  true,
);
addEventListener("click", (e) => {
  const t = navFrom && e.target.closest?.("[data-tab]");
  if (!t) return;
  const again = t.dataset.bar && barOf(navFrom) === t.dataset.bar,
    keep = !again && (t.dataset.bar || t.id === "backBtn");
  if (navFrom === tab && again) scrollTo({ top: 0, behavior: fxCalm() ? "auto" : "smooth" });
  else scrollTo(0, keep ? pageY[tab] || 0 : 0);
});

// Opens a page from code, as if its button had been tapped.
function openPage(t) {
  const b = document.getElementById("backBtn");
  b.dataset.tab = t;
  b.click();
  scrollTo(0, 0);
}

// The bar gets out of the way of the phone's keyboard.
document.addEventListener("focusin", (e) => {
  if (
    matchMedia("(pointer: coarse)").matches &&
    e.target.matches("input:not([type=checkbox], [type=range]), textarea")
  )
    document.documentElement.classList.add("typing");
});
document.addEventListener("focusout", () => document.documentElement.classList.remove("typing"));

// Dresses up the top of each tab: icons, the banner with your hero and XP, and the test mode bar.
function dress() {
  labSeal();
  const hd = document.querySelector(".wrap>header");
  if (!hd.classList.contains("hd")) {
    hd.classList.add("hd");
    document.getElementById("subhead").after(hd);
    hd.insertAdjacentHTML("afterbegin", `<span id="hdHero"></span>`);
    hd.insertAdjacentHTML("beforeend", `<div class="seg8 xp" id="hdXp"><i></i></div>`);
    document.querySelectorAll(".tabs button").forEach((b) => {
      b.innerHTML = `${icon(BAR_ICON[b.dataset.bar], 3, true)}<span>${b.textContent}</span>`;
    });
  }
  let bar = document.getElementById("labbar");
  if (lab && !bar) {
    bar = document.createElement("div");
    bar.id = "labbar";
    bar.innerHTML = `<span><b>Test mode</b> Nothing here is saved.</span><button type="button" data-l="exit">Exit</button>`;
    document.querySelector(".wrap").prepend(bar);
  } else if (!lab && bar) bar.remove();
  if (hd.hidden) return;
  const s = rpgState(),
    kit = myKit(s.cls),
    k = s.lvl + s.cls + JSON.stringify(kit);
  if (hd.dataset.k !== k) {
    hd.dataset.k = k;
    hd.style.backgroundImage = `url(${ART.bg[regionOf(s.lvl)]})`;
    document.getElementById("hdHero").innerHTML = heroSprite(s.cls, 2, kit);
    hd.querySelector(".eyebrow").textContent = `Level ${s.lvl} ${s.cls}`;
  }
  hd.querySelector("#hdXp i").style.width = ((s.xp - s.lo) / (s.hi - s.lo)) * 100 + "%";
}

// the monster in a book, for its page in the Library
function foeStrip(id) {
  const b = books[id],
    last = foeOf(id);
  if (!b || !last) return "";
  const n = lesser(b),
    w = beaten(b),
    over = w > n,
    k = Math.min(n, w),
    m = over ? last : foeAt(id, k);
  const trail = n
    ? `<div class="trail" aria-hidden="true">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i < w ? "won" : i === k && b.status === "reading" ? "now" : ""} ${i === n ? "end" : ""}"></i>`).join("")}</div>`
    : "";
  const note = over
    ? n
      ? `You beat ${n} ${n === 1 ? "other" : "others"} on the way.`
      : "Beaten in one fight."
    : b.status === "dnf"
      ? "It got away."
      : k < n
        ? `Win it at ${b.unit === "pages" ? `page ${Math.round(fightEnd(b, k))}` : `${r1(fightEnd(b, k))}${b.unit === "percent" ? "%" : " h"}`}.`
        : "Finish the book to win.";
  return `<div class="rfoe">${tile(foeImg(m, 2, b.status === "reading"), b.status === "reading" ? zoneNow() : m[2], "md")}<div><div class="qt"><span>${m[1]}</span><b>${over ? "Defeated" : n ? `Fight ${k + 1} of ${n + 1}` : m[3] ? "Boss" : ""}</b></div>${trail}<small>${note}</small></div></div>`;
}

// How long a book will be to beat: "4 fights + boss".
const fightsText = (b) =>
  totalOf(b) && b.pages
    ? `${lesser(b) + 1} ${lesser(b) ? "fights" : "fight"}${b.pages >= BOSS ? " + boss" : ""}`
    : "";

// ---------- test mode ----------
// Works on copies. While it is on, the real log is parked in `lab` untouched: nothing is written to this
// device, incoming changes wait in lab.snap, and look-ups and photos are put away.
let lab = null;
const copy = (x) => JSON.parse(JSON.stringify(x));

// Puts anything that could save or go online out of reach during test mode.
function labSeal() {
  if (!lab) return; // some of these can arrive after test mode opened
  if (col) {
    lab.col = col;
    col = null;
  }
  if (coverCol) {
    lab.coverCol = coverCol;
    coverCol = null;
  }
  if (assetsApi) {
    lab.assetsApi = assetsApi;
    assetsApi = null;
  }
  if (mcpApi) {
    lab.mcpApi = mcpApi;
    mcpApi = null;
  }
  if (sampleFn) {
    lab.sampleFn = sampleFn;
    sampleFn = null;
  }
}
// close anything half-done, so nothing started on one side can finish on the other
function labQuiet() {
  hideToast();
  fxQ.length = 0;
  popQ.length = 0;
  if (fxOn) document.getElementById("fx")?.click();
  openId = null;
  wOpen = wEdit = wDel = wPrac = null;
  wAdd = false;
  confirmDel = null;
  goalEdit = dayEdit = false;
  hmSel = null;
  finishScore = {};
  recapEdit = {};
  recapErr = {};
  rWins = null;
  rPct = null;
  rPick = rBeastPick = null;
  document.getElementById("addCard").hidden = true;
}

// Start test mode: set the real log aside and carry on with a copy.
function labEnter() {
  if (lab || !booksReady) return;
  if (
    coverQueueBusy ||
    coverBusy ||
    coverWorking ||
    Object.keys(wBusy).length ||
    Object.keys(recapBusy).length
  )
    return toast("Something is still loading. Try again in a moment.");
  labQuiet();
  lab = {
    books,
    words,
    wPending,
    settings,
    col,
    coverCol,
    assetsApi,
    mcpApi,
    sampleFn,
    snap: null,
    xp: 0,
    all: false,
  };
  labFresh();
  render();
  window.scrollTo(0, 0);
}

// A new copy of the real log to play with.
function labFresh() {
  books = copy(lab.books);
  words = copy(lab.words);
  wPending = {};
  settings = copy(lab.settings);
  lab.xp = 0;
  lab.all = false;
  labSeal();
}

// Throw the copy away and bring the real log back, along with any changes that arrived meanwhile.
function labExit() {
  if (!lab) return;
  labQuiet();
  const l = lab;
  lab = null;
  ({ books, words, wPending, settings, col, coverCol, assetsApi, mcpApi, sampleFn } = l);
  tab = "home";
  if (l.snap) applySnap(l.snap);
  else render();
  window.scrollTo(0, 0);
  flushPend();
}

// The test controls on Home.
function labPanel(s) {
  const cur = reading(),
    here = regionOf(s.lvl),
    b = (l, a, c = "") => `<button class="btn ${c}" type="button" data-l="${a}">${l}</button>`;
  return `<section class="win lab"><div class="wh"><h2>Test controls</h2></div>
    ${cur.length ? `<label class="f">Book<select id="lab-book" data-keep>${cur.map(([id, x]) => `<option value="${id}">${esc(x.title)}</option>`).join("")}</select></label><div class="labrow">${b("+25 pages", "pages")}${b("Win this fight", "win")}${b("Go to last fight", "last")}${b("Finish the book", "finish")}</div>` : ""}
    <label class="f">Region<select id="lab-region" data-keep>${REGIONS.map((r, i) => `<option value="${i}" ${i === Math.min(7, here + 1) ? "selected" : ""}>${r[0]}, level ${r[1]}</option>`).join("")}</select></label><div class="labrow">${b("Go to region", "region")}${b("Level up", "level")}</div>
    <div class="grid2"><label class="f">Class<select id="lab-class" data-keep>${Object.keys(FXC)
      .map((c) => `<option ${c === s.cls ? "selected" : ""}>${c}</option>`)
      .join("")}</select></label><label class="f">Monster<select id="lab-foe" data-keep>${REGIONS.map(
      (r, i) =>
        `<optgroup label="${r[0]}">${BEASTS.filter((m) => m[2] === i)
          .map((m) => `<option value="${m[0]}">${m[1]}</option>`)
          .join("")}</optgroup>`,
    ).join(
      "",
    )}</select></label></div><div class="labrow">${b("Play the fight", "fight")}${b("Play the level-up", "show")}</div>
    <div class="labrow">${b(lab.all ? "Hide unmet monsters" : "Reveal all monsters", "all")}${b("Show an achievement", "ach")}${b("Start over", "reset")}</div></section>`;
}

// Runs before any other tap handling, so nothing slips through.
document.addEventListener("click", () => labSeal(), true);
document.addEventListener("submit", () => labSeal(), true);

// Every button in test mode: data-l says what to do.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-l]");
  if (!t) return;
  const a = t.dataset.l;
  if (a === "enter") return labEnter();
  if (!lab) return;
  if (a === "exit") return labExit();
  const v = (x) => document.getElementById("lab-" + x)?.value,
    s = rpgState(),
    id = v("book"),
    b = books[id];
  if (["pages", "win", "last", "finish"].includes(a)) {
    if (!b) return;
    const t = totalOf(b);
    if (!t) return toast("This book has no page count to test with.");
    const k = beaten(b),
      n = lesser(b),
      to =
        a === "pages"
          ? (b.current || 0) + (b.pages ? (25 / b.pages) * t : 25)
          : a === "win"
            ? Math.ceil(fightEnd(b, k) * 10 - 1e-6) / 10
            : a === "last"
              ? n
                ? Math.ceil(fightEnd(b, n - 1) * 10 - 1e-6) / 10
                : 0
              : t;
    if (to <= (b.current || 0) && a === "last") return toast("You're already at the last fight.");
    setActive(id);
    setProgress(id, b.unit === "pages" ? Math.ceil(to) : to, todayK());
    if (openId === id + ":finish") {
      tab = "home";
      render();
      showPanel(id);
    }
    return;
  }
  if (a === "level") lab.xp += need(s.lvl + 1) - s.xp;
  else if (a === "region") {
    const l = REGIONS[+v("region")][1],
      r = settings.rpg || {};
    lab.xp += need(l) - s.xp;
    // land there as if you had just leveled up, with new monsters in the books you are reading
    const foes = { ...(r.foes || {}) },
      mobs = { ...(r.mobs || {}) };
    for (const [k] of list("reading")) {
      delete foes[k];
      delete mobs[k];
    }
    settings.rpg = { ...r, lvl: l - 1, foes, mobs };
  } else if (a === "fight") {
    const m = BEAST[v("foe")];
    playFx({
      kind: "fight",
      cls: v("class"),
      region: m[2],
      foe: m[5],
      anim: animSrc(m[0]),
      head: `${m[1]} defeated`,
      boss: !!m[3],
      text: "Test fight",
    });
    return;
  } else if (a === "show") {
    playFx({
      kind: "level",
      cls: v("class"),
      region: regionOf(s.lvl),
      head: `Level ${s.lvl}`,
      text: v("class"),
    });
    return;
  } else if (a === "ach") {
    const x = s.ach[Math.floor(Math.random() * s.ach.length)];
    achPop(x);
    return;
  } else if (a === "all") lab.all = !lab.all;
  else if (a === "reset") {
    labQuiet();
    labFresh();
    toast("Back to a fresh copy of your log.");
  }
  render();
});
