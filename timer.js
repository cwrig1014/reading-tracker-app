// The reading timer on Home: start it when you begin reading, and when you stop it asks what page you're on.
// Loaded before main.js, which shares its variables.
//
// Each finished timing is kept in its book's `sits`, as {d: day, m: minutes, p: pages read}. p is left out when no pages moved.
// It gives reading speed, how long the rest of a book should take, and the time read in Stats. It earns no XP; pages do.

// The timer itself stays on this phone, and is stored as clock times, so it keeps going while the app is closed.
//   id     the book      at     when it last started, or null while paused
//   ms     time counted before that      done   stopped, and waiting for the page
const TM_LS = "reading-timer",
  TM_LONG = 180; // minutes after which it asks whether you forgot to stop it
let tm = null;
try {
  tm = JSON.parse(localStorage.getItem(TM_LS) || "null");
  if (!tm || typeof tm.id !== "string") tm = null;
} catch (e) {}

function tmSet(x) {
  tm = x;
  try {
    if (x) localStorage.setItem(TM_LS, JSON.stringify(x));
    else localStorage.removeItem(TM_LS);
  } catch (e) {}
}
const tmMs = () => (tm ? (+tm.ms || 0) + (tm.at ? Math.max(0, Date.now() - tm.at) : 0) : 0);
const tmMin = () => Math.max(1, Math.round(tmMs() / 60000));

// "24 min" or "1 h 5 min"
function minText(m) {
  m = Math.round(m);
  const h = Math.floor(m / 60);
  return !h ? `${m} min` : m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}

// ---------- what the timings say ----------
// Pages an hour over a list of timings, or null when there is too little to go on.
function speedOf(sits, least = 15) {
  const s = (sits || []).filter((x) => x.p > 0 && x.m > 0),
    m = s.reduce((a, x) => a + x.m, 0);
  return m >= least ? s.reduce((a, x) => a + x.p, 0) / (m / 60) : null;
}
const speedText = (v) => `${Math.max(1, Math.round(v))} page${Math.round(v) > 1 ? "s" : ""} an hour`;

// ", about 5 h" after the pages left. An audiobook already says its hours.
function timeLeft(b) {
  const v = b.unit !== "hours" && speedOf(b.sits),
    left = v && totalOf(b) ? pageEq(b, totalOf(b) - (b.current || 0)) : 0;
  if (!(left > 0)) return "";
  const m = (left / v) * 60;
  return `, about ${m < 55 ? Math.max(5, Math.round(m / 5) * 5) + " min" : Math.max(1, Math.round(m / 60)) + " h"}`;
}

// "Timed for 4 h 10 min, 52 pages an hour", for a book's page in the Library.
function timedText(b) {
  const m = (b.sits || []).reduce((a, x) => a + x.m, 0),
    v = speedOf(b.sits);
  return m ? `Timed for ${minText(m)}${v ? `, ${speedText(v)}` : ""}` : "";
}

// Two boxes in Stats for year y, once something has been timed.
function timeStats(y) {
  const s = Object.values(books).flatMap((b) => (b.sits || []).filter((x) => +x.d.slice(0, 4) === y)),
    m = s.reduce((a, x) => a + x.m, 0),
    v = speedOf(s);
  return m
    ? `<div class="stat"><div class="v">${minText(m)}</div><div class="l">Read with the timer</div></div><div class="stat"><div class="v">${v ? Math.round(v) : "–"}</div><div class="l">Pages an hour</div></div>`
    : "";
}

// ---------- saving a timing ----------
const addSit = (b, d, m, p) =>
  (b.sits = [...(b.sits || []), { d, m: Math.min(1440, Math.round(m)), ...(p > 0 ? { p: r1(p) } : {}) }]);

// Pages are being logged for a stopped timer: hand over its minutes, as corrected by the reader, and put it away.
function timerTake(id) {
  if (lab || !tm?.done || tm.id !== id) return null;
  const was = tm,
    m = Math.min(1440, Math.round(parseFloat(document.getElementById("tmMin")?.value) || 0));
  tmSet(null);
  return { was, m };
}

// Undoing that entry brings the timer back too.
function timerUndo(took) {
  const u = toastUndo;
  if (took && u)
    toastUndo = () => {
      tmSet(took.was);
      u();
    };
}

// A timer whose book is no longer being read. If it was just finished, the time still counts.
function timerTidy() {
  if (!tm || lab || !booksReady) return;
  const { id } = tm,
    b = books[id],
    m = tmMin();
  if (b?.status === "reading") return;
  tmSet(null);
  if (b && ["done", "dnf"].includes(b.status) && m <= TM_LONG) {
    addSit(b, todayK(), m);
    setTimeout(() => persist(id));
  }
}

// ---------- on Home ----------
// What the battle says and offers for its book, or null when it's the ordinary page box.
function timerBox(id, b) {
  if (lab || tm?.id !== id) return null;
  const ear = b.format === "audio";
  if (!tm.done)
    return {
      say: tm.at
        ? ear
          ? "Press play. Your next attack grows as you listen."
          : "Go read. Your next attack grows with every page."
        : "Paused. Take your time.",
      ask: `<div class="tmbox"><b class="tmclock" role="timer"></b><button class="btn" type="button" data-tm="${tm.at ? "pause" : "resume"}">${tm.at ? "Pause" : "Resume"}</button><button class="btn primary" type="button" data-tm="stop">Stop</button></div>`,
    };
  const m = tmMin();
  return {
    say: `You ${ear ? "listened" : "read"} for ${minText(m)}. ${b.unit === "pages" ? "What page are you on?" : b.unit === "percent" ? "How far are you?" : "How many hours in?"}`,
    form: `<div class="tmdone"><label>Minutes<input id="tmMin" data-keep type="number" inputmode="numeric" min="0" max="1440" value="${m}"></label><button class="btn ghost" type="button" data-tm="resume">Resume</button><button class="btn ghost" type="button" data-tm="drop">Discard</button></div>${m > TM_LONG ? `<p class="tmnote">That's a long time. If you forgot to stop the timer, fix the minutes before you log.</p>` : ""}`,
  };
}

// Under the ordinary page box: the way to start, or the way back to the book being timed.
function timerStart(id) {
  if (lab) return "";
  const b = tm && books[tm.id];
  return b
    ? `<button class="btn tmgo" type="button" data-g="switch" data-id="${tm.id}"><span>${tm.done ? "Log" : "Timing"} ${esc(b.title)}</span><b class="tmclock"></b></button>`
    : `<button class="btn tmstart" type="button" data-tm="start" data-id="${id}">Start reading timer</button>`;
}

// Writes the time on the clock. The page isn't redrawn for this.
function timerTick() {
  const s = Math.floor(tmMs() / 1000),
    two = (n) => String(n).padStart(2, "0"),
    h = Math.floor(s / 3600),
    t = `${h ? h + ":" + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)}:${two(s % 60)}`;
  document.querySelectorAll(".tmclock").forEach((c) => (c.textContent = t));
}
setInterval(() => tm?.at && !document.hidden && timerTick(), 250); // often enough that no second shows late
document.addEventListener("visibilitychange", () => !document.hidden && timerTick());

// data-tm says what to do.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-tm]"),
    a = t?.dataset.tm;
  if (!a) return;
  if (a === "start") {
    setActive(t.dataset.id);
    tmSet({ id: t.dataset.id, at: Date.now(), ms: 0 });
  } else if (!tm) return render();
  else if (a === "pause") tmSet({ id: tm.id, at: null, ms: tmMs() });
  else if (a === "resume") tmSet({ id: tm.id, at: Date.now(), ms: tmMs() });
  else if (a === "stop") tmSet({ id: tm.id, at: null, ms: tmMs(), done: true });
  else if (a === "drop") {
    const was = tm;
    tmSet(null);
    toast("Timer cleared.", () => {
      tmSet(was);
      render();
    });
  }
  render();
});
