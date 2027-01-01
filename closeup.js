// The close-up: one look, piece of gear, monster or achievement, as big as the screen allows, on a plain background so dark and pale parts both show.
// Opened from the Gear page (data-cu: "look", "set" or "piece"), your hero on Hero ("hero"), the bestiary ("beast") and the
// achievements ("ach"). It shows only what was tapped, and nothing here changes what you wear.
// Loaded after gear.js and moves.js.

// cuNow is what's shown, and cuPart the piece of a look being looked at ("" is the whole look).
let cuNow = null,
  cuPart = "",
  cuFrom = null; // what had the focus before

const cuGrade = (t) => (t ? `<em class="gr${t}">${GRADES[t].name}</em>` : "");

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
  const x = cuNow,
    { pet, ...kit } = x.kit || {},
    ids = kitIds(x.kit),
    part = cuPart && ids.find((id) => GEAR_BY[id].slot === cuPart),
    el = document.getElementById("closeup"),
    hold = document.activeElement?.closest("#closeup [data-cn]")?.dataset;
  el.innerHTML = `<div class="cubox" role="dialog" aria-modal="true" aria-label="Close-up of ${esc(x.name)}">
    <div class="cutop"><div><h2>${x.name}</h2><small>${cuGrade(x.tier)}</small></div><button class="btn" type="button" data-cn="close">Close</button></div>
    <div class="cuview">${cuArt(x, x.piece || part, kit)}</div>
    <div role="status">${x.note || part ? `<p class="cusay">${part ? `${GEAR_BY[part].name} ${cuGrade(GEAR_BY[part].tier)}` : x.note}</p>` : ""}</div>
    ${ids.length > 1 ? `<div class="cuparts" role="group" aria-label="Part to look at"><button type="button" data-cn="part" data-id="" aria-pressed="${!part}">Whole look</button>${ids.map((id) => `<button type="button" data-cn="part" data-id="${GEAR_BY[id].slot}" aria-pressed="${part === id}">${SLOT_ONE[GEAR_BY[id].slot]}</button>`).join("")}</div>` : ""}
    ${x.set ? `<button class="btn" type="button" data-gm="set" data-id="${x.set}">Watch its finishing move</button>` : ""}</div>`;
  (
    [...el.querySelectorAll("[data-cn]")].find(
      (b) => hold && b.dataset.cn === hold.cn && b.dataset.id === hold.id,
    ) || el.querySelector('[data-cn="close"]')
  ).focus({ preventScroll: true });
}

function openCloseup(x) {
  cuNow = x;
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

// What to show for each kind of button
const CLOSEUPS = {
  hero: () => ({ name: myClass(), cls: myClass(), kit: myKit() }),
  look: () => ({ name: dressing(), cls: dressing(), kit: myKit(dressing()) }),
  set(id) {
    const s = SETS.find((x) => x.id === id),
      cls = dressing();
    return {
      name: s.name,
      tier: s.tier,
      set: id,
      cls,
      kit: inMyColors(s.kit, cls),
      note: `Finishing move: ${s.move}`,
    };
  },
  piece: (id) => ({ name: GEAR_BY[id].name, tier: GEAR_BY[id].tier, piece: id }),
  beast: (id) => ({ name: BEAST[id][1], beast: id, note: BEAST[id][3] ? "Boss" : "" }),
  ach(id) {
    const a = rpgState().ach.find((x) => x.id === id);
    return { name: a.name, tier: a.grade, medal: a, note: esc(a.desc) };
  },
};
document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-cu]")?.dataset;
  if (open) return openCloseup(CLOSEUPS[open.cu](open.id));
  if (e.target.id === "closeup") return closeCloseup(); // tapped beside it
  const b = e.target.closest("[data-cn]")?.dataset;
  if (!b) return;
  if (b.cn === "close") return closeCloseup();
  cuPart = b.id;
  drawCloseup();
});

// Keeps the Tab key inside a pop-up.
function stayInside(el, e) {
  const f = [...el.querySelectorAll("button")],
    i = f.indexOf(document.activeElement);
  e.preventDefault();
  f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
}
document.addEventListener("keydown", (e) => {
  const el = document.getElementById("closeup");
  if (!el || document.getElementById("fx")) return;
  if (e.key === "Escape") {
    e.stopImmediatePropagation(); // only this one closes, not the gear pop-up under it
    closeCloseup();
  } else if (e.key === "Tab") stayInside(el, e);
});
addEventListener("resize", () => document.getElementById("closeup") && drawCloseup());
