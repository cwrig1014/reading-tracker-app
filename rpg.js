// Home tab: levels, classes, quests and achievements. Loaded before the main script; uses its globals.
// Everything is worked out from the books and words themselves, so nothing can drift out of step.
// settings.rpg remembers what has been announced and which monsters live in each book:
// {lvl, ach:[ids], av:which list of achievements they are from, q:number of quests done, owl/early/poke/friend:true, foes:{bookId:key of its last monster}, mobs:{bookId:[places in BEASTS of the ones before it]}}
// What each thing earns: a page, a day with reading, a finished book, a note on it, a word, a mastered word, a quest.
const XP = { page: 1, day: 5, book: 100, review: 25, word: 5, master: 20, quest: 50 };
const Q_START = "2026-12-27"; // first quest week (weeks start on Sunday)
const need = (n) => 50 * n * (n - 1); // total XP to reach level n

// The level you are at with x XP.
const levelOf = (x) => {
  let n = 1;
  while (need(n + 1) <= x) n++;
  return n;
};

// The title for reaching a level.
const TITLES = [
  [1, "Novice"],
  [5, "Apprentice"],
  [10, "Adept"],
  [15, "Loremaster"],
  [20, "Archmage"],
  [25, "Legend"],
  [30, "Mythic"],
  [40, "Immortal"],
];
const titleOf = (l) => TITLES.filter((t) => t[0] <= l).pop()[1];

// Your class follows the genre of the book you're reading.
const CLASSES = {
  Fantasy: ["Mage"],
  "Sci-fi": ["Starfarer"],
  Philosophy: ["Sage"],
  Science: ["Scholar"],
  History: ["Chronicler"],
  Fiction: ["Bard"],
  Nonfiction: ["Tactician"],
  Other: ["Wanderer"],
};

// ---------- pixel art: rows of characters, one color each ----------
function pix(rows, pal, px, cls = "") {
  let r = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x];
      let n = 1;
      while (row[x + n] === c) n++;
      if (pal[c]) r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${pal[c]}"/>`;
      x += n;
    }
  });
  return `<svg class="pix ${cls}" width="${rows[0].length * px}" height="${rows.length * px}" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
}
const img = ([w, h, src], px, cls = "") =>
  `<img class="pix ${cls}" src="${src}" width="${w * px}" height="${h * px}" alt="">`;
// plays an 8-frame strip from anim.js. Its frames have 3 pixels of room at each side and 4 above, which hang outside the sprite's own box
const strip8 = (src, w, h, px, cls = "", n = 8, dress = "") =>
  `<span class="spr pix ${cls}" style="width:${w * px}px;height:${h * px}px"><span class="fr" style="left:${-3 * px}px;top:${-4 * px}px;width:${(w + 6) * px}px;height:${(h + 4) * px}px"><img src="${src}" width="${(w + 6) * px * n}" height="${(h + 4) * px}" alt="" ${dress ? `data-dress="${dress}"` : ""}></span></span>`;

// The hero, moving. The Mage's strip has 16 frames, the others 8. kit is the gear they wear, and pet adds their companion.
const heroSprite = (cls, px, kit, pet) => {
  const mage = cls === "Mage",
    h = strip8(heroStrip(cls, kit), 24, 24, px, mage ? "hero n16" : "hero", mage ? 16 : 8, dressId(cls, kit));
  // particles only where the hero is big enough to show them
  const more = pet && kit ? (kit.pet ? petHTML(kit.pet, px) : "") + (px > 3 ? auraHTML(kit, px) : "") : "";
  return more ? h.replace(/<\/span>$/, more + "</span>") : h;
};
const regionOf = (l) => REGIONS.filter((r) => r[1] <= l).length - 1; // the furthest region open at this level

// The background picture for a level.
const SCENE = (l) => `background-image:url(${ART.bg[regionOf(l)]})`;

// The campfire that shows whether you've read today.
const fire = (lit) =>
  lit ? `<span class="fire">${img(ART.f[0], 3)}${img(ART.f[1], 3)}</span>` : img(ART.f[2], 3);
// every book is a dungeon: a lesser monster about every 100 pages, then the book's own monster at the end.
// Your level when you reach a monster picks its region. Longer books end in tougher ones, and 700 pages or more in a boss.
// Monsters by name.
const BEAST = Object.fromEntries(BEASTS.map((b) => [b[0], b]));

// Pages per fight, and the length at which a book ends in a boss.
const FIGHT = 100,
  BOSS = 700;
const lesser = (b) => (totalOf(b) ? Math.max(0, Math.round((b.pages || 300) / FIGHT) - 1) : 0); // how many come before the last one
const fightEnd = (b, k) =>
  k >= lesser(b) ? totalOf(b) : (((k + 1) * FIGHT) / (b.pages || 300)) * totalOf(b); // where fight k ends, in the book's own unit

// How many of a book's monsters are beaten, counting the last one once the book is finished.
function beaten(b) {
  const n = lesser(b),
    t = totalOf(b),
    c = b.current || 0;
  if (b.status === "done" || (t && c >= t)) return n + 1;
  if (!t) return 0;
  let k = 0;
  while (k < n && c >= fightEnd(b, k) - 1e-6) k++;
  return k;
}

// Chooses the monster at the end of a book, preferring one you haven't met: weaker for short books, a boss for long ones.
// The book's id decides between equals, so the same book always gets the same one.
function pickFoe(id, b, lvl, used) {
  const r = regionOf(lvl),
    all = BEASTS.filter((m) => m[2] === r),
    p = b.pages || 300,
    boss = p >= BOSS,
    mobs = all.filter((m) => !m[3]);
  const band = boss
      ? all.filter((m) => m[3])
      : mobs.slice(...(p < 250 ? [0, 4] : p < 450 ? [2, 7] : [5, 10])),
    free = (x) => x.filter((m) => !used.has(m[0]));
  const from = [free(band), boss ? [] : free(mobs), band].find((x) => x.length);
  return from[hashStr(id + b.title) % from.length][0];
}
// lesser monsters: new ones first, weakest first; then any you missed in earlier regions; then old foes return
function pickMob(id, k, lvl, used, last) {
  const r = regionOf(lvl),
    here = BEASTS.filter((m) => m[2] === r && !m[3]),
    fresh = here.filter((m) => !used.has(m[0])).slice(0, 4),
    missed = BEASTS.filter((m) => m[2] < r && !m[3] && !used.has(m[0]));
  const from = fresh.length ? fresh : missed.length ? missed : here.filter((m) => m[0] !== last);
  return from[hashStr(id + "#" + k) % from.length];
}

// Gives each book its monsters as you reach them, and remembers them so they never change.
function assignFoes(lvl) {
  if (!booksReady) return;
  const foes = { ...(settings.rpg?.foes || {}) },
    mobs = { ...(settings.rpg?.mobs || {}) },
    used = new Set(Object.values(foes));
  let ch = false;
  for (const l of Object.values(mobs)) for (const i of l) if (BEASTS[i]) used.add(BEASTS[i][0]);
  const fill = (id, b, l) => {
    if (!BEAST[foes[id]]) {
      used.add((foes[id] = pickFoe(id, b, l, used)));
      ch = true;
    }
    const n = Math.min(lesser(b), beaten(b) + (b.status === "reading" ? 1 : 0)),
      m = [...(mobs[id] || [])];
    if (m.length >= n) return;
    while (m.length < n) {
      const x = pickMob(id, m.length, l, used, BEASTS[m[m.length - 1]]?.[0]);
      used.add(x[0]);
      m.push(BEASTS.indexOf(x));
    }
    mobs[id] = m;
    ch = true;
  };
  // books finished before the bestiary existed get monsters from around the level you were then
  let x = 0;
  for (const [id, b] of Object.entries(books)
    .filter((e) => ["done", "dnf"].includes(e[1].status) && !e[1].old)
    .sort((a, b) => ((a[1].finished || "") < (b[1].finished || "") ? -1 : 1))) {
    fill(id, b, BEAST[foes[id]] ? lvl : Math.min(lvl, levelOf(x)));
    x += (b.pages || 0) + XP.book;
  }
  for (const [id, b] of list("reading").sort((a, b) =>
    (a[1].started || "") < (b[1].started || "") ? -1 : 1,
  ))
    fill(id, b, lvl);
  if (ch) {
    settings.rpg = { ...(settings.rpg || {}), foes, mobs };
    persistSettings();
  }
}

// The monster at the end of a book, and foeAt gives the one in fight k.
const foeOf = (id) => BEAST[settings.rpg?.foes?.[id]];
const foeAt = (id, k) =>
  k >= lesser(books[id]) ? foeOf(id) : BEASTS[settings.rpg?.mobs?.[id]?.[k]] || foeOf(id);
document.head.insertAdjacentHTML(
  "beforeend",
  `<style>${ART.bg.map((b, i) => `.tile.z${i}{background-image:url(${b})}.mirror.z${i}{background:url(${b}) center bottom/588px 168px repeat-x}.field.z${i}{background-image:url(data:image/png;base64,${FIELD[i]})}.field.z${i} .ground{background-image:url(data:image/png;base64,${GROUND[i]})}`).join("")}</style>`,
);

// A picture standing on the background of region r.
const tile = (art, r, cls = "") => `<span class="tile z${r} ${cls}">${art}</span>`;
// a monster's picture. With move it plays its idle strip
const foeImg = (m, px, move = true) => {
  const [w, h] = m[5],
    s = move && animSrc(m[0]);
  return s ? strip8(s, w, h, px) : img(m[5], px);
};

// The region you're in.
const zoneNow = () => regionOf(settings.rpg?.lvl || 1);

// Small icons drawn as text: each letter is one pixel, and ICOL gives its two colors. A dot is empty.
const ICON = {
  book: ["aaaaaaa.", "aAwwwwa.", "aAwwwwa.", "aAaaaaa.", "aAaaaaa.", "aAaaaaa.", "awwwwww.", "aaaaaaa."],
  sword: ["......ww", ".....www", "....www.", "a..www..", "aaww....", ".aaa....", "kA.aa...", "kk......"],
  flame: ["...a....", "..aa.a..", ".aAa.aa.", ".aAAaAa.", "aaAAAAa.", "aAAwwAa.", ".aAwwa..", "..aaa..."],
  star: ["...aa...", "...aa...", "aaaaaaaa", ".aaaaaa.", "..aaaa..", ".aaaaaa.", ".aa..aa.", "a......a"],
  scroll: [".aaaaaaa", "aAwwwwa.", ".awkkwa.", ".awwwwa.", ".awkkwa.", ".awwwwa.", "aaaaaaAa", "aAAAAAa."],
  gem: ["..aaaa..", ".awaaAa.", "awaaaaAa", "aaaaaaAa", ".aaaaAa.", "..aaAa..", "...aa...", "........"],
  crown: ["........", "a..aa..a", "aa.aa.aa", "aaaaaaaa", "aAaAAaAa", "aaaaaaaa", "AAAAAAAA", "........"],
  moon: ["..aaa...", ".aa.....", "aa....w.", "aa......", "aa...w..", ".aa....a", "..aaaaa.", "........"],
  shield: ["aaaaaaaa", "aAAwwAAa", "aAAwwAAa", "awwwwwwa", "aAAwwAAa", ".aAwwAa.", "..aAAa..", "...aa..."],
  boot: [".aaaa...", ".aaaa...", ".aAaa...", ".aaaa...", ".aAaaaa.", ".aaaaaaa", ".kkkkkkk", "........"],
  helmet: ["....AA..", "...AA...", "..aaaa..", ".awaaaa.", ".akkkka.", ".aaakaa.", ".aaakaa.", "..aa.aa."],
  armor: ["aa....aa", "aaaaaaaa", "aaAwwAaa", "a.aAAa.a", "..aaaa..", "..AAAA..", "..aaaa..", ".aa..aa."],
  friends: [".aa.....", ".aa..AA.", "aaaa.AA.", "aaaaAAAA", "aaaaAAAA", "aaaaAAAA", ".aa.AAAA", ".aa..AA."],
  gear: ["...aa...", ".aaaaaa.", ".aAAAAa.", "aaA..Aaa", "aaA..Aaa", ".aAAAAa.", ".aaaaaa.", "...aa..."],
};
const ICOL = {
  book: ["#4d7bd6", "#2d4f99"],
  sword: ["#c98d4b", "#8a5a28"],
  flame: ["#f0642b", "#ffb52e"],
  star: ["#f2c14e", "#c98d1e"],
  scroll: ["#c98d4b", "#8a5a28"],
  gem: ["#39b8c9", "#1f7f8f"],
  crown: ["#f2c14e", "#d2452f"],
  moon: ["#9fb1ff", "#6b7bd0"],
  shield: ["#8b5cf6", "#5b35b5"],
  boot: ["#b0573a", "#7a3520"],
  helmet: ["#b0bdd6", "#e5563c"],
  armor: ["#b0bdd6", "#6b7a9c"],
  friends: ["#4fb58a", "#c77bd1"],
  gear: ["#94a6cc", "#64759f"],
};

// Draws an icon, grayed out when on is false.
const icon = (k, px, on = true) =>
  pix(
    ICON[k],
    on
      ? { a: ICOL[k][0], A: ICOL[k][1], w: "#fff", k: "#2a2433" }
      : { a: "var(--off)", A: "var(--off)", w: "var(--off2)", k: "var(--off2)" },
    px,
  );

// ---------- the numbers ----------
const Q_HABIT = [
  ["Read on 3 days", 3, (w) => w.days],
  ["Read on 4 days", 4, (w) => w.days],
  ["Read 3 days in a row", 3, (w) => w.run],
  ["Read on 5 days", 5, (w) => w.days],
];

// Three quests a week, one from each list, taken in turn. Each is [text, target, how to measure it from the week's totals].
const Q_TASK = [
  ["Add 5 new words", 5, (w) => w.words],
  ["Read 75 pages", 75, (w) => w.pages],
  ["Read 30 pages in one day", 30, (w) => w.best],
  ["Add 3 new words", 3, (w) => w.words],
  ["Read 100 pages", 100, (w) => w.pages],
];
const Q_EXPLORE = [
  ["Read 10 pages of philosophy", 10, (w) => w.genre.Philosophy || 0],
  ["Read from 2 different books", 2, (w) => w.books],
  ["Read 20 pages of sci-fi", 20, (w) => w.genre["Sci-fi"] || 0],
  ["Read from 2 genres", 2, (w) => Object.keys(w.genre).length],
  ["Read 40 pages of fantasy", 40, (w) => w.genre.Fantasy || 0],
];

// Works out the whole game from the log: XP, level, class, this week's quests and every achievement.
// Nothing here is stored, so correcting a page also corrects the game.
function rpgState() {
  const all = Object.values(books).filter((b) => !b.old), // books finished before coming here don't count
    ws = Object.values(words),
    done = all.filter((b) => b.status === "done"),
    day = {},
    gx = {};
  for (const [id, b] of Object.entries(books)) {
    if (b.old) continue;
    const g = genreOf(b);
    for (const [k, n] of Object.entries(b.reads || {}))
      if (n > 0) {
        const d = (day[k] = day[k] || { p: 0, b: new Set(), g: {} });
        d.p += n;
        d.b.add(id);
        d.g[g] = (d.g[g] || 0) + n;
        gx[g] = (gx[g] || 0) + n;
      }
    if (b.status === "done") gx[g] = (gx[g] || 0) + XP.book;
  }
  const keys = Object.keys(day).sort(),
    pages = Math.round(keys.reduce((s, k) => s + day[k].p, 0)),
    best = Math.max(0, ...keys.map((k) => day[k].p));
  // quests, week by week since the start
  const weeks = [],
    today = todayK();
  for (let i = 0, s = Q_START; s <= today; i++, s = key(addDays(fromKey(s), 7))) {
    const w = { days: 0, run: 0, words: 0, pages: 0, best: 0, books: 0, genre: {} },
      bs = new Set();
    let run = 0;
    for (let j = 0; j < 7; j++) {
      const k = key(addDays(fromKey(s), j)),
        d = day[k];
      w.words += ws.filter((x) => x.added === k).length;
      if (d) {
        w.days++;
        run++;
        w.run = Math.max(w.run, run);
        w.pages += d.p;
        w.best = Math.max(w.best, d.p);
        d.b.forEach((x) => bs.add(x));
        for (const g in d.g) w.genre[g] = (w.genre[g] || 0) + d.g[g];
      } else run = 0;
    }
    w.books = bs.size;
    weeks.push({
      start: s,
      q: [Q_HABIT[i % 4], Q_TASK[i % 5], Q_EXPLORE[i % 5]].map(([t, n, f]) => ({
        t,
        n,
        have: Math.min(n, Math.floor(f(w))),
      })),
    });
  }
  const qDone = weeks.reduce((s, w) => s + w.q.filter((q) => q.have >= q.n).length, 0),
    clear = weeks.some((w) => w.q.every((q) => q.have >= q.n));
  const reviews = done.filter((b) => b.note).length,
    mastered = ws.filter((w) => w.mastered || (w.box || 0) >= 4).length;
  const xp =
    pages * XP.page +
    keys.length * XP.day +
    done.length * XP.book +
    reviews * XP.review +
    ws.length * XP.word +
    mastered * XP.master +
    qDone * XP.quest +
    (lab ? lab.xp : 0);
  const lvl = levelOf(xp),
    skills = Object.entries(gx)
      .map(([g, x]) => ({ g, x: Math.round(x), l: levelOf(x), name: (CLASSES[g] || CLASSES.Other)[0] }))
      .sort((a, b) => b.x - a.x);
  const st = readingStreak(),
    ach = achievements({
      all,
      done,
      ws,
      day,
      keys,
      pages,
      best,
      reviews,
      mastered,
      lvl,
      qDone,
      weeks,
      st,
      skills,
    });
  return {
    xp,
    lvl,
    lo: need(lvl),
    hi: need(lvl + 1),
    skills,
    cls: ((b) => (b ? classFor(b[1]) : skills[0]?.name || "Wanderer"))(activeBook()),
    week: weeks[weeks.length - 1],
    qDone,
    ach,
    streak: st,
    today: !!day[today],
  };
}

// ---------- Home ----------
// the book in battle: the one you picked with Switch, else the one read last. rSay is what the message box says after a hit
let rActive = null,
  rSay = null;
try {
  rActive = localStorage.getItem("reading-active");
} catch (_) {}

// Books you're reading, the latest first.
const reading = () => list("reading").sort((a, b) => (b[1].touched || 0) - (a[1].touched || 0));
function activeBook() {
  const cur = reading(),
    open = (openId || "").split(":")[0];
  return cur.find(([id]) => id === open) || cur.find(([id]) => id === rActive) || cur[0] || null;
}

// Choose which book is in battle.
function setActive(id) {
  rActive = id;
  rSay = null;
  try {
    localStorage.setItem("reading-active", id);
  } catch (_) {}
}

// What Home is showing.
//   rBeast     the bestiary is open, and rBeastPick is the monster tapped in it
//   rAll, rPick  all achievements shown, and the one tapped (its place, then its id: see medalGrid in medals.js)
let rBeast = false,
  rBeastPick = null,
  rAll = false,
  rPick = null,
  rPct = null;

// A bar split into blocks: have out of n.
const seg = (have, n, cls = "") =>
  `<div class="seg8 ${cls}" role="img" aria-label="${have} of ${n}"><i style="width:${Math.min(100, (have / n) * 100)}%"></i></div>`;

// Draws Home: the battle and its book, then quests, bestiary, achievements and skills.
function renderHome() {
  const el = document.getElementById("v-home"),
    s = rpgState();
  assignFoes(s.lvl);
  const pct = ((s.xp - s.lo) / (s.hi - s.lo)) * 100;
  const act = activeBook(),
    zone = regionOf(s.lvl);
  let them = "",
    say = `No foe in sight. Choose a book to begin your next battle.`,
    below = "",
    ask2 = "";
  if (act) {
    const [id, b] = act,
      t = totalOf(b),
      c = b.current || 0,
      n = lesser(b),
      k = Math.min(n, beaten(b)),
      m = foeAt(id, k),
      boss = k === n && foeOf(id)?.[3],
      from = k ? fightEnd(b, k - 1) : 0,
      to = t ? fightEnd(b, k) : 0,
      left = t ? Math.max(0, to - c) : null,
      u = b.unit === "pages" ? (r1(left) === 1 ? " page" : " pages") : b.unit === "percent" ? "%" : " h";
    const p = pace(b),
      mode = openId && openId.startsWith(id + ":") ? openId.slice(id.length + 1) : null,
      at =
        b.unit === "pages"
          ? `page <b>${Math.round(to)}</b>`
          : b.unit === "percent"
            ? `<b>${r1(to)}%</b>`
            : `hour <b>${r1(to)}</b>`;
    const ask =
      b.unit === "pages"
        ? "What page are you on?"
        : b.unit === "percent"
          ? "How far are you?"
          : "How many hours in?";
    if (m) {
      them = `<div class="plate2 them"><h2>${m[1]}</h2><div class="gauge hpg">HP<i role="img" aria-label="${t ? r1(left) + u + " left" : ""}"><u style="width:${t ? Math.min(100, (left / (to - from)) * 100) : 100}%"></u></i></div><div class="ln"><span>${boss ? "Boss" : n ? `Fight ${k + 1} of ${n + 1}` : "One fight"}</span><b>${t ? r1(left) + u : ""}</b></div></div>
      <button type="button" class="mon" data-mon="${id}" data-g="poke" data-id="${m[0]}" aria-label="Poke ${m[1]}">${foeImg(m, 4)}</button>`;
      say =
        rSay && rSay.id === id
          ? esc(rSay.text)
          : `${m[1]} ${k < n ? `guards ${at}.` : "waits on the last page."} ${ask}`;
    } else say = ask;
    const box = timerBox(id, b);
    if (box) say = box.say;
    ask2 =
      box?.ask ||
      `<form class="hform" data-hform="${id}"><input id="hg-${id}" data-keep type="number" inputmode="decimal" step="any" min="0" ${t ? `max="${t}"` : ""} placeholder="${b.unit === "pages" ? `Page (at ${c})` : b.unit === "percent" ? `% (at ${r1(c)})` : `Hours (at ${r1(c)})`}" aria-label="Progress for ${esc(b.title)}"><button class="btn primary" type="submit">Log</button>${box ? box.form : `<label class="when"><input id="hy-${id}" data-keep type="checkbox">I read this yesterday</label>`}</form>${box ? "" : timerStart(id)}`;
    below = `<div class="bk"><div class="bktop">${coverHTML(b, "m", id, true)}<div class="foemid"><h3>${esc(b.title)}</h3>${b.author ? `<div class="author">${esc(b.author)}</div>` : ""}
      <div class="facts"><b>${progText(b)}</b>${t ? `<span>${b.unit === "percent" ? "" : Math.min(100, Math.round((c / t) * 100)) + "%, "}${leftText(b)}${timeLeft(b)}</span>` : ""}${p ? `<span class="eta">Finish <b>${doneBy(p)}</b></span><span>${r1(p.rate)}${b.unit === "percent" ? "%" : " " + unitWord(b.unit)} a day, ${p.usual ? "your usual pace" : "your pace lately"}</span>` : `<span>${t ? "Log some reading to see a finish date" : `Started ${fmtDate(b.started, false)}`}</span>`}</div></div></div>
      ${n ? `<div class="trail" role="img" aria-label="Fight ${k + 1} of ${n + 1}">${Array.from({ length: n + 1 }, (_, i) => `<i class="${i < k ? "won" : i === k ? "now" : ""} ${i === n ? "end" : ""}"></i>`).join("")}</div>` : ""}
      <div class="acts3"><button class="btn" type="button" data-act="finishOpen" data-id="${id}" aria-expanded="${mode === "finish"}">Finished</button><button class="btn" type="button" data-w="panel" data-id="${id}" aria-expanded="${mode === "word"}">+ Word</button><button class="btn" type="button" data-q="panel" data-id="${id}" aria-expanded="${mode === "quote"}">+ Quote</button><button class="btn" type="button" data-act="editOpen" data-id="${id}" aria-expanded="${mode === "edit"}">Edit</button></div>
      <div id="bp-${id}">${mode === "finish" ? finishPanel(id, b) : mode === "edit" ? editPanel(id, b) : mode === "dnf" ? dnfPanel(id, b) : mode === "quote" ? quotePanel(id) : ""}</div>${mode === "word" || wCount(id) ? wordStrip(id) : ""}</div>`;
  } else if (!Object.keys(books).length) {
    say = "No foe in sight. Add a book to begin your first battle.";
    ask2 = `<button class="btn primary" type="button" data-gd="start">Add my first book</button>`;
  } else if (list("want").length)
    ask2 = `<button class="btn primary" type="button" data-tab="want">Choose a book</button>`;
  else {
    say = "No foe in sight. Start a book to begin your next battle.";
    ask2 = `<button class="btn primary" type="button" data-act="openAdd" data-status="reading">Start a book</button>`;
  }
  if (s.cls === "Mage") heroStrip("Mage", myKit("Mage"), true); // dress the casting pose too, so the first attack has it ready
  let h = `<section class="arena"><div class="field z${zone}"><span class="ground g1"></span><span class="ground g2"></span>${them}
    <div class="campfire">${s.today ? `<span class="fire">${img(ART.f[0], 2)}${img(ART.f[1], 2)}</span>` : img(ART.f[2], 2)}<span>${s.today ? `${s.streak.cur}-day streak` : "Not yet today"}</span></div>
    <span class="fighter you" id="you">${heroSprite(s.cls, 4, myKit(s.cls), true)}</span>
    <div class="plate2 us"><div class="ln"><h2>${titleOf(s.lvl)} ${esc(s.cls)}</h2><b>Lv&nbsp;${s.lvl}</b></div><div class="gauge xpg">XP<i role="img" aria-label="${Math.round(pct)}% of the way to level ${s.lvl + 1}"><u id="xpfill" style="width:${pct}%"></u></i></div><div class="ln"><span>${(s.hi - s.xp).toLocaleString()} to level ${s.lvl + 1}</span></div></div></div>
    <div class="talk"><p class="say" role="status">${say}</p>${ask2}</div>${below}</section>`;
  if (lab) h += labPanel(s);
  for (const [id, b] of reading()) {
    if (act && id === act[0]) continue;
    const k = Math.min(lesser(b), beaten(b)),
      m = foeAt(id, k),
      t = totalOf(b),
      left = t ? r1(Math.max(0, fightEnd(b, k) - (b.current || 0))) : null;
    h += `<section class="win bench">${m ? tile(foeImg(m, 2), zone, "sm") : ""}<div><b>${esc(b.title)}</b><small>${[m && m[1], left != null && left + (b.unit === "pages" ? " pages" : b.unit === "percent" ? "%" : " h") + " left"].filter(Boolean).join(", ")}</small>${((p) => (p ? `<small>Finish <b>${doneBy(p)}</b></small>` : ""))(pace(b))}</div><button class="btn" type="button" data-g="switch" data-id="${id}" aria-label="Switch to ${esc(b.title)}">Switch</button></section>`;
  }
  // the battle offers it already when there's nothing to choose from
  if (act || list("want").length)
    h += `<button class="btn" type="button" data-act="openAdd" data-status="reading">+ Start a book</button>`;
  h += coverBar();
  const end = addDays(fromKey(s.week.start), 6),
    dl = daysBetween(todayK(), key(end)) + 1;
  h += `<section class="win"><div class="wh"><h2>Weekly quests</h2><span>${dl === 1 ? "Last day" : dl + " days left"}</span></div>${s.week.q
    .map((q) => {
      const ok = q.have >= q.n;
      return `<div class="quest ${ok ? "ok" : ""}"><span class="box" aria-hidden="true">${ok ? "✓" : ""}</span><div><div class="qt"><span>${esc(q.t)}</span><b>${ok ? "Done" : "+" + XP.quest + " XP"}</b></div>${seg(q.have, q.n)}<small>${q.have} of ${q.n}</small></div></div>`;
    })
    .join("")}</section>`;
  h += `<div class="homefoot"><button class="btn" type="button" data-tab="stats">Full stats</button></div>`;
  paint(el, h);
  timerTick();
  const f = document.getElementById("xpfill");
  if (f && rPct != null && rPct !== pct && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    f.style.transition = "none";
    f.style.width = (pct < rPct ? 0 : rPct) + "%";
    f.offsetWidth;
    f.style.transition = "";
    f.style.width = pct + "%";
  }
  rPct = pct;
}

// ---------- Hero ----------
// You: your hero with its level and gear, then achievements, the bestiary and skills.
function renderHero() {
  const el = document.getElementById("v-hero"),
    s = rpgState();
  if (rBeast) return paint(el, beastPage(s));
  const kit = myKit(s.cls),
    own = gearState(s).filter((g) => g.own).length;
  let h = `<section class="win"><button type="button" class="mirror z${regionOf(s.lvl)}" data-cu="hero" aria-label="Close-up of your hero">${heroSprite(s.cls, 5, kit, true)}${ZOOM}</button>
    <div class="wh"><h2>${titleOf(s.lvl)} ${esc(s.cls)}</h2><b class="lv">Lv ${s.lvl}</b></div>
    <div class="herolvl">${seg(s.xp - s.lo, s.hi - s.lo)}<small>${(s.hi - s.xp).toLocaleString()} XP to level ${s.lvl + 1}</small></div>
    <button class="btn ${settings.rpg?.kit?.fresh ? "alert" : ""}" type="button" data-tab="gear">Change gear <small>${own} of ${GEAR.length}</small></button></section>`;
  h += achSection(s);
  const met = beastLog(),
    seen = [...met.keys()].slice(-4).reverse();
  h += `<section class="win"><div class="wh"><h2>Bestiary</h2><span>${met.size} of ${BEASTS.length} met</span></div>${seen.length ? `<div class="beasts recent">${seen.map((k) => beastTile(BEAST[k], met)).join("")}</div>` : ""}<p class="region">You are in <b>${REGIONS[regionOf(s.lvl)][0]}</b>.${REGIONS[regionOf(s.lvl) + 1] ? ` New monsters at level ${REGIONS[regionOf(s.lvl) + 1][1]}.` : ""}</p><button class="btn ghost" type="button" data-g="beasts">Open the bestiary</button></section>`;
  if (s.skills.length)
    h += `<section class="win"><div class="wh"><h2>Skills</h2></div>${s.skills.map((k) => `<button type="button" class="skill" data-g="show" data-id="${k.name}" aria-label="Play the ${k.name} animation">${tile(heroSprite(k.name, 2), regionOf(s.lvl), "sm")}<div><div class="qt"><span>${k.name} <small>${esc(k.g)}</small></span><b>Lv ${k.l}</b></div>${seg(k.x - need(k.l), need(k.l + 1) - need(k.l))}</div></button>`).join("")}</section>`;
  paint(el, h);
}

// ---------- bestiary ----------
// key -> [{b:book, id, st:"won"|"now"|"fled"}], oldest meeting first. Only monsters you have reached: the one at the end of a book stays hidden until its fight
function beastLog() {
  const m = new Map(),
    add = (k, x) => {
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(x);
    };
  for (const id of Object.keys(settings.rpg?.foes || {})) {
    const b = books[id];
    if (!b || !["reading", "done", "dnf"].includes(b.status)) continue;
    const n = lesser(b),
      w = beaten(b);
    for (let k = 0; k <= n; k++) {
      const f = foeAt(id, k);
      if (f && k <= w && (k < n || f === foeOf(id)))
        add(f[0], { b, id, st: k < w ? "won" : b.status === "dnf" ? "fled" : "now", last: k === n });
    }
  }
  if (lab?.all) for (const b of BEASTS) if (!m.has(b[0])) m.set(b[0], []);
  return m;
}

// True if any of these meetings was a win.
const beatenBy = (l) => (l || []).some((x) => x.st === "won");

// One monster in the bestiary. Those you haven't met are only a dark shape.
function beastTile(m, met) {
  const l = met.get(m[0]),
    on = !!l,
    w = beatenBy(l);
  return `<button type="button" class="beast ${on ? "on" : ""}" data-g="beast" data-id="${m[0]}" aria-pressed="${rBeast && rBeastPick === m[0]}" aria-label="${on ? m[1] + (w ? ", defeated" : "") : "Not met yet"}">${tile(foeImg(m, 2, on && (!rBeast || rBeastPick === m[0])), m[2])}<span>${on ? m[1] : "???"}</span>${w ? `<i aria-hidden="true">✓</i>` : ""}</button>`;
}

// What the bestiary says about the monster you tapped.
function beastInfo(m, met) {
  const l = met.get(m[0]);
  if (!l)
    return `<div class="binfo" role="status"><b>???</b>${m[3] ? "A boss. " : ""}Lives in ${REGIONS[m[2]][0]}, from level ${REGIONS[m[2]][1]}.</div>`;
  const won = l.filter((x) => x.st === "won"),
    now = l.find((x) => x.st === "now"),
    fled = l.find((x) => x.st === "fled"),
    in_ = [...new Set(won.map((x) => x.b.title))];
  return `<div class="binfo" role="status"><b>${m[1]}${m[3] ? " · Boss" : ""}</b>${m[4]}${won.length ? `<small>Defeated${won.length > 1 ? ` ${won.length} times` : ""} in ${esc(in_.slice(-2).join(" and "))}</small>` : ""}${now ? `<small>${now.last && beaten(now.b) < lesser(now.b) ? "Waits at the end of" : "Fighting now in"} ${esc(now.b.title)}</small>` : ""}${fled ? `<small>Got away in ${esc(fled.b.title)}</small>` : ""}<div class="bbtns"><button class="btn" type="button" data-cu="beast" data-id="${m[0]}" aria-label="Close-up of ${m[1]}">Close-up</button>${won.length ? `<button class="btn" type="button" data-g="replay" data-id="${m[0]}" data-book="${won[won.length - 1].id}">Watch the win</button>` : ""}</div></div>`;
}

// The full bestiary, region by region.
function beastPage(s) {
  const met = beastLog(),
    here = regionOf(s.lvl),
    beat = [...met.values()].filter(beatenBy).length;
  let h = `<div class="bhead"><button class="btn" type="button" data-g="beasts">Back</button><div><h2>Bestiary</h2><small>${met.size} of ${BEASTS.length} met, ${beat} defeated</small></div></div>`;
  REGIONS.forEach((r, i) => {
    const all = BEASTS.filter((m) => m[2] === i),
      n = all.filter((m) => met.has(m[0])).length,
      p = all.find((m) => m[0] === rBeastPick);
    h += `<section class="win ${i > here ? "shut" : ""}"><div class="wh"><h2>${r[0]}</h2><span>${i > here ? `Level ${r[1]}` : `${n} of ${all.length}`}</span></div><div class="beasts">${all.map((m) => beastTile(m, met)).join("")}</div>${p ? beastInfo(p, met) : ""}</section>`;
  });
  return h;
}

// ---------- effects ----------
// Messages waiting to appear at the top, one at a time. They wait for a scene to finish.
let popQ = [],
  popOn = false;
function pop(x) {
  popQ.push(x);
  if (!popOn && !fxOn) nextPop();
}

// Show the next message.
function nextPop() {
  if (fxOn) {
    popOn = false;
    return;
  }
  const x = popQ.shift();
  popOn = !!x;
  if (!x) return;
  let d = document.getElementById("pop");
  if (!d) {
    d = document.createElement("div");
    d.id = "pop";
    d.setAttribute("role", "status");
    document.body.append(d);
  }
  d.className = "";
  d.innerHTML = `${x.art}<div><b>${esc(x.head)}</b><span>${esc(x.text)}</span></div>${x.big ? `<span class="conf">${Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 53) % 100}%;--d:${(i % 6) * 70}ms;--c:${["#f2c14e", "#f0642b", "#39b8c9", "#8b5cf6"][i % 4]}"></i>`).join("")}</span>` : ""}`;
  d.offsetWidth;
  d.className = "on";
  if (x.snd) sfx(x.snd);
  setTimeout(
    () => {
      d.className = "";
      setTimeout(nextPop, 250);
    },
    x.big ? 3600 : 2800,
  );
}
// play a fight when a book moves past the end of one (or several) of its monsters. The first look only takes note.
let rWins = null;

// The class for a book's genre.
const classOf = (genre) => (CLASSES[genre] || CLASSES.Other)[0];
const classFor = (b) => classOf(genreOf(b));

// Plays a victory, or shows it as a message when motion is reduced. end is true for the last monster in a book.
function winScene(m, b, head, text, zone = m[2], end = false) {
  const x = {
    kind: "fight",
    cls: classFor(b),
    region: zone,
    foe: m[5],
    anim: animSrc(m[0]),
    head,
    text,
    end,
    boss: !!m[3],
  };
  if (fxCalm())
    pop({ head, text, snd: m[3] ? "boss" : end ? "finish" : "kill", art: tile(img(m[5], 2), zone) });
  else playFx(x);
}

// Compares each book with last time, and plays a victory for any monster passed since.
function checkWins() {
  const was = rWins;
  rWins = {};
  for (const [id, b] of Object.entries(books)) {
    if (b.status === "want") {
      rWins[id] = 0;
      continue;
    }
    if (!foeOf(id)) continue;
    const w = (rWins[id] = beaten(b)),
      o = was?.[id];
    if (!was || o == null || w <= o || b.status === "dnf") continue;
    const n = lesser(b),
      m = foeAt(id, w - 1),
      more = w - o - 1,
      end = w > n;
    winScene(
      m,
      b,
      `${m[1]} defeated`,
      end
        ? `You finished ${b.title}`
        : more
          ? `Plus ${more} more along the way`
          : `${n + 1 - w} ${n + 1 - w === 1 ? "fight" : "fights"} left in this book`,
      zoneNow(),
      end,
    );
  }
}
// announce anything new since last time; the very first run just takes note of where things stand
function rpgCheck() {
  dress();
  if (!booksReady) return;
  const s = rpgState();
  assignFoes(s.lvl);
  checkWins();
  const on = s.ach.filter((a) => a.on),
    r = settings.rpg;
  if (!r || r.lvl == null) {
    settings.rpg = { ...(r || {}), lvl: s.lvl, ach: on.map((a) => a.id), av: ACH_SET, q: s.qDone };
    persistSettings();
    return;
  }
  const fresh = on.filter((a) => !(r.ach || []).includes(a.id));
  if (s.lvl <= r.lvl && !fresh.length && s.qDone <= (r.q || 0)) return;
  if (s.lvl > r.lvl) {
    const n = regionOf(s.lvl),
      nr = n > regionOf(r.lvl),
      nt = titleOf(s.lvl) !== titleOf(r.lvl),
      x = {
        kind: "level",
        cls: s.cls,
        region: n,
        head: `Level ${s.lvl}`,
        text: nr
          ? `New region: ${REGIONS[n][0]}`
          : nt
            ? `New title: ${titleOf(s.lvl)}`
            : `${titleOf(s.lvl)} ${s.cls}`,
      };
    if (fxCalm())
      pop({
        big: true,
        snd: "level",
        head: `Level up! ${x.head}`,
        text: x.text,
        art: tile(heroSprite(s.cls, 3, myKit(s.cls)), n),
      });
    else playFx(x);
  }
  if (s.qDone > (r.q || 0))
    pop({
      snd: "quest",
      head: "Quest complete",
      text: `+${(s.qDone - (r.q || 0)) * XP.quest} XP`,
      art: icon("scroll", 4),
    });
  // when the list itself has grown, one message covers everything already earned
  // the same goes for a restored backup, or a first sync
  if ((r.av !== ACH_SET && fresh.length > 1) || fresh.length > 3)
    pop({
      snd: "achievement",
      head: `${fresh.length} new achievements`,
      text: "Your reading already earned them.",
      art: medal(fresh.sort((a, b) => b.grade - a.grade)[0], 2),
    });
  else fresh.forEach(achPop);
  settings.rpg = {
    ...r,
    lvl: Math.max(r.lvl, s.lvl),
    ach: [...new Set([...(r.ach || []), ...on.map((a) => a.id)])],
    av: ACH_SET,
    q: Math.max(r.q || 0, s.qDone),
  };
  persistSettings();
}
// called whenever pages are logged, from any tab
function rpgLogged() {
  const h = new Date().getHours();
  if (h < 4) achMark("owl");
  if (h >= 5 && h < 7) achMark("early");
}

// Scroll to a book's open panel.
const showPanel = (id) => document.getElementById("bp-" + id)?.scrollIntoView({ block: "center" });

// Logging pages on Home: save the page, then show the hit with its damage. The Mage casts a spell, and the others lunge.
document.addEventListener("submit", (e) => {
  const f = e.target.closest("[data-hform]");
  if (!f) return;
  e.preventDefault();
  const id = f.dataset.hform,
    b = books[id],
    i = document.getElementById("hg-" + id),
    y = document.getElementById("hy-" + id),
    v = parseFloat(i.value),
    off = y?.checked ? -1 : 0;
  if (!b || isNaN(v)) return;
  i.value = "";
  if (y) y.checked = false;
  i.blur();
  setActive(id);
  const was = b.current || 0,
    foe = foeAt(id, beaten(b)),
    hitBy = beaten(b);
  const took = timerTake(id);
  setProgress(id, v, key(addDays(new Date(), off)), took?.m);
  timerUndo(took);
  const d = r1((books[id].current || 0) - was);
  if (openId === id + ":finish") {
    showPanel(id);
    return;
  }
  if (d > 0 && foe && beaten(books[id]) === hitBy) {
    const cls = rpgState().cls;
    rSay = {
      id,
      text: `${cls} hits ${foe[1]} for ${d}${b.unit === "percent" ? "%" : b.unit === "hours" ? " h" : d === 1 ? " page" : " pages"}!`,
    };
    render();
  }
  if (d > 0 && !fxOn) battleInView(() => strike(id, d));
});

// ---------- keeping the battle in view ----------
// On a phone the keyboard covers half the screen, and the browser moves the page to show the box being typed in,
// which can push the battle off the top. kbFull is the tallest the visible part has been, so without a keyboard.
let kbFull = 0;
const view = () => window.visualViewport || { height: innerHeight, offsetTop: 0 };
addEventListener("orientationchange", () => (kbFull = 0));

// Moves the page so the battle is at the top, just under the phone's status bar. If the page box wouldn't fit
// below it, the box wins and as much of the battle as possible stays.
function frameBattle(smooth) {
  const field = document.querySelector(".arena .field"),
    form = document.querySelector(".arena .hform");
  if (!field) return;
  const v = view(),
    pad = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 6,
    top = field.getBoundingClientRect().top - v.offsetTop - pad,
    end =
      form && form.contains(document.activeElement)
        ? form.getBoundingClientRect().bottom - v.offsetTop + 8
        : 0,
    by = Math.max(top, end - v.height);
  if (Math.abs(by) > 2) window.scrollBy({ top: by, behavior: smooth && !fxCalm() ? "smooth" : "auto" });
}
const battleSeen = () => {
  const r = document.querySelector(".arena .field")?.getBoundingClientRect(),
    v = view();
  return !r || (r.top >= v.offsetTop - 2 && r.bottom <= v.offsetTop + v.height + 2);
};

// Calls f when the visible height changes, which is when the keyboard has opened or closed, or after ms if it doesn't.
function onceResized(f, ms) {
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    window.visualViewport?.removeEventListener("resize", go);
    f();
  };
  window.visualViewport?.addEventListener("resize", go);
  setTimeout(go, ms);
}

// Tapping the page box: once the keyboard is up, bring the battle back. The second time catches a slow keyboard.
document.addEventListener("focusin", (e) => {
  if (!e.target.closest(".arena .hform") || e.target.type !== "number") return;
  const box = e.target,
    still = () => document.activeElement === box && frameBattle();
  kbFull = Math.max(kbFull, view().height);
  if (!matchMedia("(pointer: coarse)").matches) return; // a real keyboard covers nothing
  onceResized(() => {
    still();
    setTimeout(still, 250);
  }, 400);
});

// Runs f when the battle can be seen: waits for the keyboard to close, and moves the page if it has to.
function battleInView(f) {
  const show = () => {
    if (battleSeen()) return f();
    frameBattle(true);
    setTimeout(f, fxCalm() ? 60 : 380);
  };
  if (kbFull - view().height > 120) onceResized(() => setTimeout(show, 60), 500);
  else show();
}

// The hero's attack, then the damage on the monster.
function strike(id, d) {
  const you = document.getElementById("you"),
    { cls } = rpgState(),
    kit = myKit(cls),
    calm = fxCalm(),
    arm = !calm && WEAPONS[kit.held],
    spell = cls === "Mage" && !calm && !arm?.leap, // the Mage raises the staff, unless the weapon is for jumping in
    first = arm || spell ? 800 + [0, 0, 0, 250, 500][GEAR_BY[kit.held]?.tier || 0] : 300; // when the blow lands. Rarer weapons take longer
  if (arm) sfx("weapon", kit.held, first / 1000);
  else sfx("attack", cls, first / 1000);
  setTimeout(() => sfx("hit"), first);
  if (!calm && (arm || kit.pet)) strikeFx(id, kit, first);
  if (you && spell) {
    you.innerHTML =
      strip8(heroStrip("Mage", kit, true), 24, 24, 4, "once") + (kit.pet ? petHTML(kit.pet, 4) : "");
    if (!arm) you.insertAdjacentHTML("afterend", `<span class="bolt"></span>`);
    setTimeout(() => {
      if (you.isConnected) you.innerHTML = heroSprite("Mage", 4, kit, true);
      document.querySelector(".bolt")?.remove();
    }, first + 200);
  } else if (you) {
    const jump = () => {
      you.classList.add("atk");
      setTimeout(() => you.classList.remove("atk"), 600);
    };
    if (arm?.leap) setTimeout(jump, first - 450);
    else jump();
  }
  const land = () => {
    const m = document.querySelector(`[data-mon="${id}"]`);
    if (m) {
      m.classList.add("hit");
      const s = document.createElement("span");
      s.className = "dmg";
      s.textContent = "-" + d;
      m.append(s);
      setTimeout(() => {
        m.classList.remove("hit");
        s.remove();
      }, 1100);
    }
  };
  if (arm || spell) setTimeout(land, first);
  else land();
}

// Every button in this file: data-g says what to do.
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-tab]");
  if (nav && rBeast) {
    rBeast = false;
    render();
  }
  const t = e.target.closest("[data-g]");
  if (!t) return;
  const a = t.dataset.g,
    id = t.dataset.id;
  if (a === "switch") {
    setActive(id);
    openId = null;
    confirmDel = null;
    render();
    window.scrollTo({ top: 0, behavior: fxCalm() ? "auto" : "smooth" });
    return;
  }
  if (a === "beasts") {
    if (!rBeast) pageY.hero = scrollY;
    rBeast = !rBeast;
    rBeastPick = null;
    render();
    window.scrollTo(0, rBeast ? 0 : pageY.hero || 0);
    return;
  }
  // tap the monster in the battle: a little hop, and its noise
  if (a === "poke") {
    sfx("beast", id);
    countPoke(id);
    t.classList.remove("hop");
    t.offsetWidth; // lets the hop start over when tapped again quickly
    t.classList.add("hop");
    return;
  }
  if (a === "beast") {
    const from = rBeast;
    if (!from) pageY.hero = scrollY;
    rBeast = true;
    rBeastPick = from && rBeastPick === id ? null : id;
    if (rBeastPick && beastLog().has(id)) sfx("beast", id); // only monsters you've met make a sound
    render();
    if (!from)
      document
        .querySelector(`#v-hero [data-g="beast"][data-id="${id}"]`)
        ?.scrollIntoView({ block: "center" });
    return;
  }
  if (a === "replay") {
    const m = BEAST[id],
      b = books[t.dataset.book];
    if (m && b) winScene(m, b, `${m[1]} defeated`, b.title);
    return;
  }
  if (a === "show") {
    const s = rpgState(),
      k = s.skills.find((x) => x.name === id);
    if (!fxCalm())
      playFx({
        kind: "level",
        cls: id,
        region: regionOf(s.lvl),
        head: id,
        text: `${k?.g || ""} level ${k?.l || 1}`,
      });
    return;
  }
  if (a === "ach") rPick = rPick === id ? null : id;
  else if (a === "all") rAll = !rAll;
  render();
});
