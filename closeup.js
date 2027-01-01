// The close-up: one look, piece of gear, monster or achievement, as big as the screen allows, on a plain background so dark and pale parts both show.
// Opened from the Gear page (data-cu: "look", "set" or "piece"), your hero on Hero ("hero"), the bestiary ("beast") and the
// achievements ("ach"). Nothing here changes what you wear.
// Loaded after gear.js and moves.js.

// cuList is what the arrows go through, cuAt where you are in it, and cuPart the piece being looked at ("" is the whole look).
let cuList = [],
  cuAt = 0,
  cuPart = "",
  cuFrom = null; // what had the focus before

const cuGrade = (t) => (t ? `<em class="gr${t}">${GRADES[t].name}</em>` : "");

// Every look for a class: what it wears now, its own sets, then the sets any class can wear.
function cuLooks(cls) {
  const by = Object.fromEntries(gearState(rpgState()).map((g) => [g.id, g])),
    open = (s) => !Object.values(s.kit).some((id) => by[id].secret),
    sets = SETS.filter((s) => s.cls === cls || (!s.cls && open(s))).sort(
      (a, b) => !a.cls - !b.cls || a.tier - b.tier,
    );
  return [
    { name: "What you’re wearing", cls, kit: myKit(cls) },
    ...sets.map((s) => ({ name: s.name, tier: s.tier, id: s.id, cls, kit: inMyColors(s.kit, cls) })),
  ];
}
// Every piece of one kind that the class can use, leaving out secrets.
const cuPieces = (slot, cls) =>
  gearState(rpgState())
    .filter((g) => g.slot === slot && !g.secret && fitsClass(g, cls))
    .sort((a, b) => !a.cls - !b.cls || a.tier - b.tier)
    .map((g) => ({ name: g.name, tier: g.tier, piece: g.id }));

// Every monster you've met, and every achievement that isn't a secret any more
const cuBeasts = () => {
  const met = beastLog();
  return BEASTS.filter((m) => met.has(m[0])).map((m) => ({
    name: m[1],
    beast: m[0],
    note: m[3] ? "Boss" : "",
  }));
};
const cuMedals = () =>
  rpgState()
    .ach.filter((a) => a.on || !a.hidden)
    .map((a) => ({ name: a.name, tier: a.grade, medal: a, note: esc(a.desc) }));

// The biggest whole number of screen pixels for each of the drawing's, so that every one of them stays square
const cuFit = (w, h) =>
  Math.max(
    3,
    Math.min(20, Math.floor(Math.min((Math.min(innerWidth, 560) - 48) / w, (innerHeight - 330) / h))),
  );

function cuPiece(id) {
  const g = GEAR_BY[id],
    rows = g.slot === "robe" ? ROBE_ART : g.slot === "held" ? gearRows({ ...g, long: 19 }) : g.art;
  return gearArt(g, cuFit(rows[0].length, rows.length));
}

// The picture itself
function cuArt(x, show, kit) {
  if (x.beast) {
    const m = BEAST[x.beast],
      [w, h] = m[5];
    return foeImg(m, cuFit(w + 6, h + 4));
  }
  if (x.medal) return medal(x.medal, cuFit(22, 22));
  return show ? cuPiece(show) : heroSprite(x.cls, cuFit(30, 28), kit, true);
}

function drawCloseup() {
  const x = cuList[cuAt],
    { pet, ...kit } = x.kit || {},
    ids = x.piece ? [] : kitIds(x.kit),
    part = cuPart && ids.find((id) => GEAR_BY[id].slot === cuPart),
    many = cuList.length > 1,
    el = document.getElementById("closeup"),
    show = x.piece || part,
    hold = document.activeElement?.dataset?.cn;
  el.innerHTML = `<div class="cubox" role="dialog" aria-modal="true" aria-label="Close-up">
    <div class="cutop"><div role="status"><h2>${x.name}</h2><small>${cuGrade(x.tier)}${many ? ` ${cuAt + 1} of ${cuList.length}` : ""}</small></div><button class="btn" type="button" data-cn="close">Close</button></div>
    <div class="cuview">${cuArt(x, show, kit)}</div>${
      x.note
        ? `
    <p class="cusay">${x.note}</p>`
        : ""
    }
    ${part ? `<p class="cusay">${GEAR_BY[part].name} ${cuGrade(GEAR_BY[part].tier)}</p>` : ""}
    ${ids.length ? `<div class="cuparts" role="group" aria-label="Part to look at"><button type="button" data-cn="part" data-id="" aria-pressed="${!part}">Whole look</button>${ids.map((id) => `<button type="button" data-cn="part" data-id="${GEAR_BY[id].slot}" aria-pressed="${part === id}">${SLOT_ONE[GEAR_BY[id].slot]}</button>`).join("")}</div>` : ""}
    <div class="cunav">${many ? `<button class="btn" type="button" data-cn="-1">Previous</button>` : ""}${x.id ? `<button class="btn" type="button" data-gm="set" data-id="${x.id}">Watch</button>` : ""}${many ? `<button class="btn" type="button" data-cn="1">Next</button>` : ""}</div></div>`;
  (el.querySelector(`[data-cn="${hold}"]`) || el.querySelector('[data-cn="close"]')).focus({
    preventScroll: true,
  });
}

function openCloseup(list, at) {
  cuList = list;
  cuAt = Math.max(0, at);
  cuPart = "";
  cuFrom = document.activeElement;
  const el = document.createElement("div");
  el.id = "closeup";
  document.body.append(el);
  document.documentElement.classList.add("cuopen");
  drawCloseup();
}
function closeCloseup() {
  document.getElementById("closeup")?.remove();
  document.documentElement.classList.remove("cuopen");
  if (cuFrom?.isConnected) cuFrom.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-cu]");
  if (open) {
    const { cu, id } = open.dataset,
      cls = cu === "hero" ? myClass() : dressing();
    if (cu === "piece") {
      const l = cuPieces(GEAR_BY[id].slot, cls);
      return openCloseup(
        l,
        l.findIndex((x) => x.piece === id),
      );
    }
    if (cu === "beast" || cu === "ach") {
      const l = cu === "beast" ? cuBeasts() : cuMedals();
      return openCloseup(
        l,
        l.findIndex((x) => (x.beast || x.medal?.id) === id),
      );
    }
    const l = cuLooks(cls);
    return openCloseup(l, cu === "set" ? l.findIndex((x) => x.id === id) : 0);
  }
  if (e.target.id === "closeup") return closeCloseup(); // tapped beside it
  const b = e.target.closest("[data-cn]");
  if (!b) return;
  const { cn, id } = b.dataset;
  if (cn === "close") return closeCloseup();
  if (cn === "part") cuPart = id;
  else cuAt = (cuAt + +cn + cuList.length) % cuList.length;
  drawCloseup();
});
document.addEventListener("keydown", (e) => {
  const el = document.getElementById("closeup");
  if (!el) return;
  if (e.key === "Escape") closeCloseup();
  else if (e.key === "ArrowLeft") el.querySelector('[data-cn="-1"]')?.click();
  else if (e.key === "ArrowRight") el.querySelector('[data-cn="1"]')?.click();
  else if (e.key === "Tab") {
    // stay inside
    const f = [...el.querySelectorAll("button")],
      i = f.indexOf(document.activeElement);
    e.preventDefault();
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  }
});
addEventListener("resize", () => document.getElementById("closeup") && drawCloseup());
