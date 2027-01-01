// The pop-up that opens from a slot beside the hero on the Hero tab: every piece of one kind, with the hero on top trying on
// whatever is tapped. Tapping something you own puts it on. Loaded after gear.js and moves.js.
// gearSlot is the kind being shown, or null while it's closed, and gearPick the piece that was tapped ("" is nothing at all).

// How far along a piece is, in words.
const gearCount = (g) =>
  `${Math.floor(g.have).toLocaleString()} of ${g.n.toLocaleString()}${g.unit ? " " + g.unit : ""}`;

// The tapped piece: what it is, how it's earned or how far along you are, and what can be done with it.
function gearInfo(p, kit) {
  if (!p)
    return `<div class="minfo"><h3>Nothing</h3><small>${{ hat: "Your hero’s own hat.", armor: "Just the robe.", robe: "Your hero’s own colors.", held: "Your hero’s own weapon.", pet: "Traveling alone." }[gearSlot]}</small></div>`;
  if (p.secret)
    return `<div class="minfo gr${p.tier}"><h3>???</h3><small><em>${GRADES[p.tier].name}</em> secret</small><small>Keep reading to find out.</small></div>`;
  const on = kit[p.slot] === p.id,
    set = setOf(p.id);
  return `<div class="minfo gr${p.tier}"><h3>${p.name}</h3><small><em>${GRADES[p.tier].name}</em>${set ? `, ${set.name} set` : ""}</small>
    <small>${p.own ? (on ? "Wearing it" : "Yours") : esc(p.desc)}</small>${!p.own && p.n > 1 ? `${seg(p.have, p.n)}<small>${gearCount(p)}</small>` : ""}
    <div class="gbtns">${p.own ? `<button class="btn ${on ? "" : "primary"}" type="button" data-gw="${p.id}">${on ? "Take off" : "Wear"}</button>` : ""}${["held", "pet"].includes(p.slot) ? `<button class="btn" type="button" data-gm="piece" data-id="${p.id}" aria-label="Watch the ${esc(p.name)} in action">Watch</button>` : ""}<button class="btn" type="button" data-cu="piece" data-id="${p.id}" aria-label="Close-up of the ${esc(p.name)}">Zoom</button></div></div>`;
}

// The colors a class piece can be changed to.
function tintRow(p) {
  const now = settings.rpg?.kit?.col?.[p.id] || p.tint;
  return `<div class="mtint"><p class="tintname">Color: ${TINTS[now][0]}${now === p.tint ? " (original)" : ""}</p><div class="tints" role="group" aria-label="Color of the ${esc(p.name)}">${Object.entries(
    TINTS,
  )
    .map(
      ([id, [name, , b, c, d]]) =>
        `<button type="button" data-gc="${id}" data-id="${p.id}" aria-pressed="${id === now}" aria-label="${name}" title="${name}"><i style="background:${d}"></i><i style="background:${c}"></i><i style="background:${b}"></i></button>`,
    )
    .join("")}</div></div>`;
}

// One piece in the grid. fresh has the ids that haven't been looked at yet.
function gearTile(x, kit, fresh) {
  const on = kit[x.slot] === x.id;
  return `<button type="button" class="gearbox gr${x.tier} ${x.own ? "own" : ""} ${on ? "worn" : ""} ${gearPick === x.id ? "chosen" : ""}" data-k="${x.id}" aria-pressed="${gearPick === x.id}" aria-label="${x.secret ? "Secret gear" : `${x.name}, ${GRADES[x.tier].name}${on ? ", wearing it" : x.own ? "" : ", not earned yet"}`}">${x.secret ? `<span class="qm">?</span>` : gearArt(x, GEAR_PX[x.slot] + 1)}${on ? `<em aria-hidden="true">✓</em>` : fresh.includes(x.id) ? `<em class="new">New</em>` : ""}${x.own || x.secret ? "" : LOCK}<small>${x.secret ? "???" : x.name}</small></button>`;
}

function drawGearMenu() {
  const el = document.getElementById("gearmenu");
  if (!el) return;
  const s = rpgState(),
    cls = dressing(),
    kit = myKit(cls),
    fresh = settings.rpg?.kit?.new || [],
    // what you own first, then from Bronze up
    all = gearState(s)
      .filter((g) => g.slot === gearSlot && fitsClass(g, cls))
      .sort((a, b) => b.own - a.own || a.tier - b.tier),
    p = all.find((g) => g.id === gearPick),
    trying = { ...kit, [gearSlot]: p && !p.secret ? p.id : p ? kit[gearSlot] : null },
    [px, lean] = heroFit(trying, innerWidth < 360 ? 104 : innerWidth < 390 ? 132 : 148, 4),
    grid = (l, none = "") =>
      `<div class="gears">${none}${l.map((x) => gearTile(x, kit, fresh)).join("")}</div>`,
    none = `<button type="button" class="gearbox own none ${gearPick ? "" : "chosen"}" data-k="" aria-pressed="${!gearPick}"><span aria-hidden="true">–</span><small>Nothing</small></button>`,
    own = all.filter((g) => g.cls),
    rest = all.filter((g) => !g.cls),
    list = el.querySelector(".mlist"),
    at = list?.scrollTop || 0,
    act = el.contains(document.activeElement) ? document.activeElement : null,
    foc = act && ["k", "gw", "gc", "gm", "cu", "mx"].find((k) => act.dataset[k] != null),
    val = foc && act.dataset[foc];
  el.innerHTML = `<div class="mbox" role="dialog" aria-modal="true" aria-label="${SLOTS[gearSlot]} for the ${cls}">
    <div class="mtop"><h2>${SLOTS[gearSlot]}</h2><span>${all.filter((x) => x.own).length} of ${all.length}</span><button class="btn" type="button" data-mx="">Done</button></div>
    <div class="mtry"><div class="mirror z${regionOf(s.lvl)}" ${lean}>${heroSprite(cls, px, inMyColors(trying, cls), true)}${p && !p.own && !p.secret ? `<small>Trying it on</small>` : ""}</div><div role="status">${gearInfo(p, kit)}</div></div>
    <div class="mlist">${own.length ? `<h3>Only for the ${cls}</h3>` : ""}${grid(own.length ? own : rest, none)}${own.length && rest.length ? `<h3>For every class</h3>${grid(rest)}` : ""}</div>${p?.own && p.cls ? tintRow(p) : ""}</div>`;
  el.querySelector(".mlist").scrollTop = at;
  if (document.getElementById("closeup")) return; // it has the focus
  (
    (foc && [...el.querySelectorAll(`[data-${foc}]`)].find((b) => b.dataset[foc] === val)) ||
    el.querySelector("[data-mx]")
  ).focus({ preventScroll: true });
}

function openGearMenu(slot) {
  gearSlot = slot;
  gearPick = myKit(dressing())[slot] || "";
  const el = document.createElement("div");
  el.id = "gearmenu";
  document.body.append(el);
  document.documentElement.classList.add("menuopen");
  drawGearMenu();
}
function closeGearMenu() {
  const el = document.getElementById("gearmenu"),
    slot = gearSlot;
  if (!el) return;
  el.remove();
  document.documentElement.classList.remove("menuopen");
  gearLooked((id) => GEAR_BY[id]?.slot === slot && fitsClass(GEAR_BY[id], dressing()));
  gearSlot = gearPick = null;
  render();
  document.querySelector(`#heroGear [data-gs="${slot}"]`)?.focus({ preventScroll: true });
}

document.addEventListener("click", (e) => {
  if (e.target.id === "gearmenu" || e.target.closest("[data-mx]")) closeGearMenu(); // Done, or tapped beside it
});
document.addEventListener("keydown", (e) => {
  const el = document.getElementById("gearmenu");
  if (!el || document.getElementById("closeup") || document.getElementById("fx")) return;
  if (e.key === "Escape") closeGearMenu();
  else if (e.key === "Tab") stayInside(el, e);
});
