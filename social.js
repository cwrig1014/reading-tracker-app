// The Friends tab: friend codes, requests, and what friends share. It needs sync's sign-in, and it's off until someone joins.
//
// What is online (firestore.rules decides who can reach it)
//   codes/<code>       {uid, name}, so someone who has your code can find you. Codes can't be listed
//   friends/<a>_<b>    {who: [two ids], from, to, code, names, ok}. ok turns true when the person asked says yes
//   profiles/<uid>     the card friends see, built by myCard() below. Only accepted friends can read it
// On this side, settings.social remembers {uid, name, code, book}: which account joined, the name friends see,
// your code, and whether to share the book you're reading.
// Loaded before the main script; uses its globals, and the sign-in from cloud.js.

// ---------- what we know ----------
//   links   your friendships and requests, or null before the first answer
//   cards   each friend's card by id, or null if they haven't shared one
//   fOpen   the friend whose details are open     fAsk   a question waiting for a yes: "leave", "code", or "end:<id>"
//   fNote   a message at the top     fRec   the book being recommended     fBusy   something is being sent
const LS_FRIENDS = "reading-friends",
  LS_SHARED = "reading-shared",
  REC_MAX = 12;
let links = null,
  cards = {},
  fOpen = null,
  fAsk = "",
  fNote = "",
  fRec = null,
  fBusy = false,
  fListen = null,
  fShare = null,
  fRead = 0;

const socialOn = () => !!(cloudUser && settings.social?.code && settings.social.uid === cloudUser.uid);

// Friend codes use letters and numbers that are hard to mix up. Shown as ABCD-2345.
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(8)), (n) => CODE_CHARS[n % CODE_CHARS.length]).join("");
const showCode = (c) => c.slice(0, 4) + "-" + c.slice(4);

// What someone typed, as a code. "" if it can't be one.
function codeOf(t) {
  const c = String(t ?? "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
  return /^[A-Z2-9]{8}$/.test(c) ? c : "";
}

// A display name: one line, 20 characters at most.
const cleanName = (t) =>
  (typeof t === "string" ? t : "")
    .replace(/[\p{C}\s]+/gu, " ")
    .trim()
    .slice(0, 20)
    .trim();

// ---------- your card ----------
// Everything friends can see, and nothing else. Notes, words, scores and dates of other books stay out.
function myCard() {
  const s = rpgState(),
    week = addDays(new Date(), -new Date().getDay()),
    weekOf = key(week),
    days = [...allReadDays()].sort(),
    act = activeBook()?.[1],
    book = (b) => ({
      title: b.title.slice(0, 120),
      author: (b.author || "").slice(0, 80),
      cover: /^ol:\d+$/.test(b.cover) ? b.cover : "",
    });
  let pages = 0,
    now = 0;
  for (const b of Object.values(books))
    for (const [k, n] of Object.entries(b.reads || {})) {
      pages += +n || 0;
      if (k >= weekOf) now += +n || 0;
    }
  return {
    name: settings.social.name,
    cls: s.cls,
    lvl: s.lvl,
    xp: s.xp,
    streak: s.streak.cur,
    last: days.pop() || "",
    week: Math.round(now),
    weekOf,
    books: list("done").length,
    pages: Math.round(pages),
    kit: myKit(s.cls),
    reading:
      act && settings.social.book
        ? { ...book(act), pct: totalOf(act) ? Math.round(((act.current || 0) / totalOf(act)) * 100) : 0 }
        : null,
    recs: myRecs().map(([, b]) => ({
      ...book(b),
      pages: b.pages || 0,
      genre: b.genre || "",
      series: b.series || "",
      seriesNo: b.seriesNo || 0,
      score: b.score || 0,
      text: (b.rec.t || "").slice(0, 200),
    })),
  };
}
const myRecs = () =>
  list("done")
    .filter(([, b]) => b.rec)
    .slice(0, REC_MAX);

// Sends the card a few seconds after a change, and only if something on it is different.
function shareSoon() {
  clearTimeout(fShare);
  fShare = setTimeout(async () => {
    if (lab || cloudState !== "on" || !socialOn()) return;
    const card = myCard(),
      uid = cloudUser.uid,
      now = uid + JSON.stringify(card);
    try {
      if (localStorage.getItem(LS_SHARED) === now) return;
      await cloud.social.publish(uid, { ...card, at: Date.now() });
      localStorage.setItem(LS_SHARED, now);
    } catch (_) {} // offline or refused: the next change tries again
  }, 3000);
}

// ---------- friends' cards ----------
// Friends' phones send these, so nothing in them is trusted: every value is checked before it is used.
function cleanCard(x) {
  x = bkObj(x);
  const book = (b) => {
      b = bkObj(b);
      const title = bkStr(b.title, 120).trim();
      return title
        ? { title, author: bkStr(b.author, 80), cover: /^ol:\d{1,12}$/.test(b.cover) ? b.cover : "" }
        : null;
    },
    n = (v, max) => Math.floor(bkNum(v, max) || 0),
    r = book(x.reading);
  return {
    name: cleanName(x.name) || "A reader",
    cls: HERO_ANIM[x.cls] ? x.cls : "Wanderer",
    lvl: Math.max(1, n(x.lvl, 999)),
    xp: n(x.xp, 1e9),
    streak: n(x.streak, 99999),
    last: bkDay(x.last) || "",
    week: n(x.week, 1e6),
    weekOf: bkDay(x.weekOf) || "",
    books: n(x.books, 1e5),
    pages: n(x.pages, 1e8),
    kit: cleanKit(x.kit, HERO_ANIM[x.cls] ? x.cls : "Wanderer"),
    reading: r && { ...r, pct: n(x.reading.pct, 100) },
    recs: (Array.isArray(x.recs) ? x.recs : [])
      .slice(0, REC_MAX)
      .map((b) => {
        const k = book(b);
        return (
          k && {
            ...k,
            pages: n(b.pages, 20000),
            genre: GENRES.includes(b.genre) ? b.genre : "",
            series: bkStr(b.series, 80),
            seriesNo: bkNum(b.seriesNo, 999) || 0,
            score: n(b.score, 10),
            text: bkStr(b.text, 200),
          }
        );
      })
      .filter(Boolean),
  };
}

// The other person in a friendship, and the name they had when it began.
const otherOf = (l) => (l.from === cloudUser?.uid ? l.to : l.from);
const linkName = (l) => cards[otherOf(l)]?.name || cleanName(l.names?.[otherOf(l)]) || "A reader";
const friendLinks = () => (links || []).filter((l) => l.ok);
const asksForMe = () => (links || []).filter((l) => !l.ok && l.to === cloudUser?.uid);

// Called by cloud.js once sync is running: follow friend requests as they come in.
function socialStart() {
  if (!socialOn() || fListen) return;
  const uid = cloudUser.uid;
  try {
    const c = JSON.parse(localStorage.getItem(LS_FRIENDS) || "null");
    if (c?.uid === uid && !links) {
      links = c.links;
      cards = Object.fromEntries(Object.entries(c.cards).map(([k, v]) => [k, v && cleanCard(v)]));
    }
  } catch (_) {}
  fListen = cloud.social.watch(
    uid,
    (l) => {
      links = l.filter((x) => Array.isArray(x.who) && x.who.includes(uid) && x.from && x.to);
      saveFriends();
      if (friendLinks().length && !settings.rpg?.friend) {
        achMark("friend");
        rpgCheck();
      }
      friendsDraw();
      readCards(true);
    },
    () => {
      fListen = null; // refused or lost: tried again when sync next connects or the tab is opened
      fNote = "Couldn't reach your friends list. Try again in a moment.";
      friendsDraw();
    },
  );
  shareSoon();
}

// Called by cloud.js when sync stops or someone signs out.
function socialStop() {
  try {
    fListen?.();
  } catch (_) {}
  fListen = null;
  if (cloudState !== "wait" && cloudState !== "syncing") {
    links = null;
    cards = {};
    fOpen = null;
    fAsk = "";
    try {
      localStorage.removeItem(LS_FRIENDS);
      localStorage.removeItem(LS_SHARED);
    } catch (_) {}
  }
  friendsDot();
}

function saveFriends() {
  try {
    localStorage.setItem(LS_FRIENDS, JSON.stringify({ uid: cloudUser.uid, links, cards }));
  } catch (_) {}
}

// Reads every friend's card. Opening the tab reads them again after a minute.
async function readCards(now) {
  if (!cloud || !socialOn() || (!now && Date.now() - fRead < 60000)) return;
  fRead = Date.now();
  const ids = friendLinks().map(otherOf);
  await Promise.all(
    ids.map(async (id) => {
      try {
        const c = await cloud.social.card(id);
        cards[id] = c && cleanCard(c);
      } catch (_) {} // offline, or no longer friends: keep what we had
    }),
  );
  for (const id in cards) if (!ids.includes(id)) delete cards[id];
  if (!socialOn()) return;
  saveFriends();
  friendsDraw();
}

// The dot on the tab while someone is waiting for an answer.
const friendsDot = () =>
  document.querySelector('.tabs [data-bar="friends"]').classList.toggle("alert", asksForMe().length > 0);
function friendsDraw() {
  friendsDot();
  if (tab === "friends") renderFriends();
}

// For a friend who doesn't have the app yet.
const SHARE_APP = `<section class="win"><h2>Share the app</h2><small class="sharenote">For someone who doesn't have it yet. It's free, and it opens in their browser.</small><button class="btn" type="button" data-f="app">Share the app</button></section>`;

// ---------- the page ----------
const fBtn = (a, t, c = "", x = "") =>
  `<button class="btn ${c}" type="button" data-f="${a}" ${x}>${t}</button>`;
const WHAT_SHARED = `<ul class="shared"><li><b>Friends see:</b> your name, hero, gear, level and XP, streak, pages this week, how many books and pages you've read, and books you recommend with their scores.</li><li><b>They never see:</b> your email, notes, words, or the rest of your library.</li></ul>`;

function renderFriends() {
  const el = document.getElementById("v-friends"),
    note = fNote || cloudNote,
    say = note ? `<p class="cnote" role="status">${esc(note)}</p>` : "";
  if (lab)
    return paint(
      el,
      `<section class="win"><h2>Friends</h2><p>Friends are put away in test mode.</p></section>`,
    );
  // not signed in: what it is, and the way in
  if (!cloudUser && !host.sync)
    return paint(
      el,
      `<section class="win"><h2>Read with friends</h2>${say}<p>Add friends with a code, compare levels, see what they're reading, and swap recommendations.</p>${WHAT_SHARED}<p>You need to sign in first. It also saves your log online, so it's safe if you lose your phone.</p>${cloud ? `<button class="btn primary" type="button" data-c="in">Sign in with Google</button>` : `<button class="btn primary" type="button" data-c="load" ${cloudLoad ? "disabled" : ""}>${cloudLoad ? "Getting ready…" : "Get started"}</button>`}</section>${SHARE_APP}`,
    );
  if (cloudState === "ask")
    return paint(
      el,
      `<section class="win"><h2>Friends</h2><p>This phone's log was synced with a different account. Choose what to do with it in Settings first.</p><button class="btn primary" type="button" data-f="settings">Open Settings</button></section>`,
    );
  if (!socialOn()) {
    if (cloudState !== "on")
      return paint(
        el,
        `<section class="win"><h2>Friends</h2><p>${navigator.onLine === false || cloudState === "wait" ? "You need a connection to see your friends." : "Connecting…"}</p></section>`,
      );
    return paint(
      el,
      `<section class="win"><h2>Join Friends</h2>${say}<form data-ff="join" class="fform"><label class="f">Name your friends will see<input id="fr-name" data-keep maxlength="20" autocomplete="nickname" required></label><label class="chk"><input type="checkbox" id="fr-book" data-keep checked> Show the book I'm reading</label>${WHAT_SHARED}<button class="btn primary" type="submit" ${fBusy ? "disabled" : ""}>${fBusy ? "Joining…" : "Join"}</button></form></section>${SHARE_APP}`,
    );
  }
  if (!fListen && cloudState === "on" && !fNote) socialStart();
  readCards();
  const me = settings.social,
    asks = asksForMe(),
    sent = (links || []).filter((l) => !l.ok && l.from === cloudUser.uid);
  let h =
    say || navigator.onLine !== false
      ? say
      : `<p class="cnote">You're offline. This is how things stood last time.</p>`;
  for (const l of asks)
    h += `<section class="win ask"><p><b>${esc(linkName(l))}</b> wants to be friends.</p><div class="row">${fBtn("yes", "Accept", "primary", `data-id="${esc(otherOf(l))}"`)}${fBtn("no", "Decline", "", `data-id="${esc(otherOf(l))}"`)}</div></section>`;
  // everyone, highest XP first
  const all = [
    { ...cleanCard(myCard()), id: "", me: true },
    ...friendLinks().map((l) => ({
      ...(cards[otherOf(l)] || { none: true }),
      id: otherOf(l),
      name: linkName(l),
    })),
  ].sort((a, b) => (b.xp ?? -1) - (a.xp ?? -1));
  h += `<section class="win"><div class="wh"><h2>Your party</h2><span>${all.length === 1 ? "Just you so far" : all.length + " readers"}</span></div><div class="party">${all.map((p, i) => friendRow(p, i + 1)).join("")}</div>${sent.length ? `<div class="sent">${sent.map((l) => `<div><span>Waiting for <b>${esc(linkName(l))}</b></span>${fBtn("no", "Cancel", "ghost", `data-id="${esc(otherOf(l))}"`)}</div>`).join("")}</div>` : ""}</section>`;
  h += `<section class="win"><h2>Add a friend</h2><form data-ff="add" class="addcode"><input id="fr-code" data-keep aria-label="Their friend code" placeholder="Their code" maxlength="12" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false"><button class="btn primary" type="submit" ${fBusy ? "disabled" : ""}>Add</button></form>
    <div class="mycode"><div><small>Your code</small><b>${showCode(me.code)}</b></div>${fBtn("share", navigator.share ? "Share" : "Copy")}</div></section>`; // sharing your code already invites someone, so the "Share the app" box is only on the pages before this one
  h += recsForMe() + recsFromMe();
  h +=
    `<section class="win"><h2>What friends see</h2><form data-ff="save" class="fform"><label class="f">Your name<input id="fr-name2" maxlength="20" value="${esc(me.name)}" required></label><label class="chk"><input type="checkbox" id="fr-book2" ${me.book ? "checked" : ""}> Show the book I'm reading</label><button class="btn" type="submit">Save</button></form>${WHAT_SHARED}` +
    (fAsk === "code"
      ? `<p>Get a new code? The old one stops working. Your friends stay.</p><div class="row">${fBtn("codeYes", "Get a new code", "primary")}${fBtn("never", "Keep this one")}</div>`
      : fAsk === "leave"
        ? `<p>Leave Friends? This deletes your card, code and friends list. Your reading log stays.</p><div class="row">${fBtn("leaveYes", "Leave", "danger")}${fBtn("never", "Stay")}</div>`
        : `<div class="row">${fBtn("code", "New code", "ghost")}${fBtn("leave", "Leave Friends", "ghost")}</div>`) +
    `</section>`;
  paint(el, h);
}

// One reader in the list. Tapping a friend opens their details.
function friendRow(p, place) {
  if (p.none)
    return `<div class="mate none"><b class="place">${place}</b><div><b>${esc(p.name)}</b><small>Nothing shared yet</small></div>${fBtn("end", "Remove", "ghost", `data-id="${esc(p.id)}"`)}</div>${endAsk(p)}`;
  const today = todayK(),
    fresh = p.last && daysBetween(p.last, today) <= 1, // a streak that hasn't been fed is over
    week = p.weekOf === key(addDays(new Date(), -new Date().getDay())) ? p.week : 0,
    open = fOpen === p.id && !p.me,
    tag = p.me ? "div" : "button";
  return `<${tag} class="mate ${p.me ? "me" : ""}" ${p.me ? "" : `type="button" data-f="open" data-id="${esc(p.id)}" aria-expanded="${open}"`}><b class="place">${place}</b>${tile(heroSprite(p.cls, 2, p.kit), regionOf(p.lvl), "sm")}
    <span class="who"><span class="qt"><b>${esc(p.name)}${p.me ? " (you)" : ""}</b><b class="lv">Lv ${p.lvl}</b></span><small>${titleOf(p.lvl)} ${p.cls}, ${p.xp.toLocaleString()} XP</small>${seg(Math.max(0, p.xp - need(p.lvl)), need(p.lvl + 1) - need(p.lvl))}<small>${week ? `${week.toLocaleString()} ${week === 1 ? "page" : "pages"} this week` : "No pages yet this week"}${fresh && p.streak > 1 ? `, ${p.streak}-day streak` : ""}</small></span></${tag}>${open ? friendDetail(p) : ""}`;
}
const endAsk = (p) =>
  fAsk === "end:" + p.id
    ? `<div class="endask"><span>Remove ${esc(p.name)}? You'll disappear from each other's lists.</span><div class="row">${fBtn("endYes", "Remove", "danger", `data-id="${esc(p.id)}"`)}${fBtn("never", "Keep")}</div></div>`
    : "";
function friendDetail(p) {
  const c = (n, t) => `<div><b>${n.toLocaleString()}</b><small>${t}</small></div>`,
    pet = GEAR_BY[p.kit.pet],
    [px, lean] = heroFit(p.kit, (Math.min(innerWidth, 560) - 74) * 0.62, 4),
    wears = kitIds(p.kit).map((id) => GEAR_BY[id].name);
  return `<div class="matebox"><div class="matetop"><div class="mirror z${regionOf(p.lvl)}" ${lean}>${heroSprite(p.cls, px, p.kit, !!pet)}</div><div class="nums">${c(p.books, p.books === 1 ? "book read" : "books read")}${c(p.pages, "pages read")}${c(p.recs.length, p.recs.length === 1 ? "pick" : "picks")}</div></div>
    ${p.reading ? `<div class="nowread">${coverHTML(p.reading, "s", "")}<div><small>Reading now</small><b>${esc(p.reading.title)}</b><small>${esc(p.reading.author)}${p.reading.pct ? `${p.reading.author ? ", " : ""}${p.reading.pct}% in` : ""}</small></div></div>` : ""}
    ${wears.length ? `<p class="wears">Gear: ${wears.join(", ")}</p>` : ""}${endAsk(p) || fBtn("end", "Remove friend", "ghost", `data-id="${esc(p.id)}"`)}</div>`;
}

// ---------- recommendations ----------
const sameAs = (a) => {
  const t = (s) =>
    String(s || "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "");
  return (b) => t(a.title) === t(b.title) && (!a.author || !b.author || t(a.author) === t(b.author));
};

// Friends' picks, with one entry for a book that several people recommend.
function friendPicks() {
  const out = [];
  for (const l of friendLinks())
    for (const r of cards[otherOf(l)]?.recs || []) {
      let e = out.find((x) => sameAs(x)(r));
      if (!e) out.push((e = { ...r, by: [] }));
      e.by.push({ name: linkName(l), score: r.score, text: r.text });
    }
  return out.sort((a, b) => b.by.length - a.by.length);
}
function recsForMe() {
  const picks = friendPicks();
  if (!friendLinks().length) return "";
  return `<section class="win"><h2>Friends recommend</h2>${
    picks.length
      ? `<div class="picks">${picks
          .map((r, i) => {
            const mine = Object.values(books).find(sameAs(r)),
              where = {
                want: "In Up next",
                reading: "Reading it",
                done: "You've read it",
                dnf: "You stopped it",
              };
            return `<div class="pick">${coverHTML(r, "s", "")}<div><b>${esc(r.title)}</b><small>${esc(r.author)}</small>${r.by.map((x) => `<p>${x.text ? `“${esc(x.text)}” ` : ""}<small>${esc(x.name)}${x.score ? ` gave it ${x.score}/10` : ""}</small></p>`).join("")}</div>${mine ? `<small class="have">${where[mine.status]}</small>` : fBtn("want", "+ Up next", "", `data-id="${i}" aria-label="Add ${esc(r.title)} to Up next"`)}</div>`;
          })
          .join("")}</div>`
      : `<p>Nothing yet. When a friend recommends a book, it shows up here.</p>`
  }</section>`;
}
function recsFromMe() {
  const mine = myRecs(),
    rest = list("done")
      .filter(([, b]) => !b.rec)
      .sort((a, b) => (b[1].score || 0) - (a[1].score || 0)),
    b = books[fRec];
  let form = "";
  if (b)
    form = `<form data-ff="rec" class="fform" id="recForm"><b>${esc(b.title)}</b><label class="f">Why should they read it? (optional)<textarea id="rec-${fRec}" data-keep rows="2" maxlength="200">${esc(b.rec?.t)}</textarea></label><div class="row"><button class="btn primary" type="submit">${b.rec ? "Save" : "Recommend"}</button>${fBtn("recNo", "Cancel")}</div></form>`;
  else if (mine.length >= REC_MAX)
    form = `<p>That's ${REC_MAX}, the most you can share. Remove one to add another.</p>`;
  else if (rest.length)
    form = `<label class="f">Recommend a book you've finished<select id="recPick"><option value="">Choose a book</option>${rest.map(([id, x]) => `<option value="${id}">${esc(x.title)}${x.score ? ` (${x.score}/10)` : ""}</option>`).join("")}</select></label>`;
  else if (!mine.length) form = `<p>Finish a book and you can recommend it here.</p>`;
  return `<section class="win"><div class="wh"><h2>You recommend</h2>${mine.length ? `<span>${mine.length} of ${REC_MAX}</span>` : ""}</div>${mine.length ? `<div class="picks">${mine.map(([id, x]) => `<div class="pick">${coverHTML(x, "s", "")}<div><b>${esc(x.title)}</b><small>${esc(x.author)}</small>${x.rec.t ? `<p>“${esc(x.rec.t)}”</p>` : ""}</div><div class="pickacts">${fBtn("recEdit", "Edit", "ghost", `data-id="${id}"`)}${fBtn("recOff", "Remove", "ghost", `data-id="${id}"`)}</div></div>`).join("")}</div>` : ""}${form}</section>`;
}

// ---------- actions ----------
// Runs something that goes online. Shows the busy state, and a message if it fails.
async function fGo(f, bad = "That didn't work. Check your connection and try again.") {
  if (fBusy) return;
  fBusy = true;
  fNote = "";
  friendsDraw();
  try {
    // without a connection the database would wait for ever
    await Promise.race([f(), new Promise((_, no) => setTimeout(() => no(new Error("slow")), 12000))]);
  } catch (_) {
    fNote = bad;
  }
  fBusy = false;
  friendsDraw();
}

document.addEventListener("submit", (e) => {
  const a = e.target.dataset?.ff;
  if (!a) return;
  e.preventDefault();
  const v = (id) => document.getElementById(id);
  document.activeElement?.blur();
  if (a === "join") {
    const name = cleanName(v("fr-name").value),
      book = v("fr-book").checked,
      uid = cloudUser?.uid;
    if (!name || !uid) return;
    return fGo(async () => {
      const code = newCode();
      await cloud.social.claim(code, uid, name);
      if (cloudUser?.uid !== uid) return;
      settings.social = { uid, name, code, book };
      persistSettings();
      socialStart();
    });
  }
  if (!socialOn()) return;
  const me = settings.social;
  if (a === "save") {
    const name = cleanName(v("fr-name2").value);
    if (!name) return;
    settings.social = { ...me, name, book: v("fr-book2").checked };
    persistSettings();
    render();
    toast("Saved.");
    if (name !== me.name) cloud.social.claim(me.code, me.uid, name).catch(() => {});
    return;
  }
  if (a === "rec") {
    const b = books[fRec],
      id = fRec;
    if (!b) return;
    b.rec = {
      t: v("rec-" + id)
        .value.trim()
        .slice(0, 200),
    };
    b.touched = b.touched || Date.now();
    fRec = null;
    persist(id);
    return render();
  }
  if (a === "add") {
    const code = codeOf(v("fr-code").value),
      say = (t) => {
        fNote = t;
        friendsDraw();
      };
    if (!code) return say("A friend code has 8 letters and numbers, like ABCD-2345.");
    if (code === me.code) return say("That's your own code. Send it to a friend, or type in theirs.");
    return fGo(async () => {
      const who = await cloud.social.find(code);
      if (!who || typeof who.uid !== "string")
        return (fNote = "Nobody has that code. Check it with your friend.");
      const l = (links || []).find((x) => otherOf(x) === who.uid),
        name = cleanName(who.name) || "A reader";
      if (l?.ok) return (fNote = `You're already friends with ${name}.`);
      if (l && l.from === me.uid) return (fNote = `You've already asked ${name}. They need to accept.`);
      if (l)
        await cloud.social.accept(me.uid, who.uid); // they had asked already
      else await cloud.social.ask(me.uid, who.uid, code, { [me.uid]: me.name, [who.uid]: name });
      const i = v("fr-code");
      if (i) i.value = "";
      toast(l ? `You and ${name} are friends.` : `Request sent to ${name}.`);
    });
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id !== "recPick" || !e.target.value) return;
  fRec = e.target.value;
  renderFriends();
  document.getElementById("recForm")?.scrollIntoView({ block: "center" });
});

// The page's buttons: data-f says what to do.
document.addEventListener("click", async (e) => {
  if (e.target.closest(".tabs")) fNote = fAsk = "";
  const t = e.target.closest("[data-f]");
  if (!t || lab) return;
  const a = t.dataset.f,
    id = t.dataset.id;
  if (a === "settings") return openSettings("cloud");
  if (a === "app") return shareApp(APP_TEXT);
  if (!socialOn()) return;
  const me = settings.social;
  if (a === "open") {
    fOpen = fOpen === id ? null : id;
    fAsk = "";
  } else if (a === "end") fAsk = "end:" + id;
  else if (a === "code" || a === "leave") fAsk = a;
  else if (a === "never") fAsk = "";
  else if (a === "yes") return fGo(() => cloud.social.accept(me.uid, id));
  else if (a === "no" || a === "endYes") {
    fAsk = "";
    if (fOpen === id) fOpen = null;
    return fGo(() => cloud.social.end(me.uid, id));
  } else if (a === "share") {
    shareApp(`Be my friend in Reading Log! My code is ${showCode(me.code)}. Open the Friends tab to add it.`);
    return;
  } else if (a === "codeYes") {
    fAsk = "";
    return fGo(async () => {
      const code = newCode();
      await cloud.social.claim(code, me.uid, me.name);
      settings.social = { ...settings.social, code };
      persistSettings();
      await cloud.social.drop(me.code);
    });
  } else if (a === "leaveYes") {
    fAsk = "";
    return fGo(async () => {
      clearTimeout(fShare);
      await cloud.social.leave(me.uid, me.code);
      delete settings.social;
      persistSettings();
      try {
        fListen?.();
      } catch (_) {}
      fListen = links = null;
      cards = {};
      localStorage.removeItem(LS_FRIENDS);
      localStorage.removeItem(LS_SHARED);
    }, "Couldn't finish leaving. Try again when you have a connection.");
  } else if (a === "want") {
    const r = friendPicks()[+id];
    if (!r) return;
    const nid = newId();
    books[nid] = norm({
      title: r.title,
      author: r.author,
      pages: r.pages || null,
      format: "print",
      unit: "pages",
      total: null,
      status: "want",
      added: todayK(),
      order: Date.now(),
      touched: Date.now(),
      reads: {},
      current: 0,
      ...(r.genre ? { genre: r.genre } : {}),
      ...(r.series ? { series: r.series, ...(r.seriesNo ? { seriesNo: r.seriesNo } : {}) } : {}),
      ...(r.cover ? { cover: r.cover } : {}),
    });
    persist(nid);
    toast(`${r.title} is in Up next.`);
  } else if (a === "recEdit" || a === "recThis") {
    if (a === "recThis" && !books[id].rec && myRecs().length >= REC_MAX)
      return toast(`You can recommend ${REC_MAX} books. Remove one first.`);
    fRec = id;
    tab = "friends";
    render();
    document.getElementById("recForm")?.scrollIntoView({ block: "center" });
    return;
  } else if (a === "recNo") fRec = null;
  else if (a === "recOff") {
    delete books[id].rec;
    persist(id);
  }
  render();
});
