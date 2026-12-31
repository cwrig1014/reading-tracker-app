// The Gear page, inside Hero: hats, robes, things to hold and companions, all earned by reading.
// Gear is only for looks. What you own is worked out from the log each time, like the rest of the game.
// settings.rpg.kit remembers {on: {hat, robe, held, pet}, seen: [ids already announced]}.
// Loaded before the main script; uses its globals.

// ---------- the pictures ----------
// Drawn as text, one letter a pixel. A dot is empty. These are the letters' colors.
const GP = {
  k: "#14121f",
  s: "#2e3645",
  S: "#4d596d",
  t: "#7c8aa0",
  T: "#b4c0cf",
  w: "#eef2f6",
  d: "#38261d",
  D: "#573c2b",
  e: "#7b573d",
  E: "#a57a50",
  g: "#8f632d",
  G: "#bd8c43",
  y: "#ffc34f",
  Y: "#ffe9a0",
  b: "#7d6f5e",
  B: "#b3a48a",
  o: "#ded2b4",
  r: "#4f1a1e",
  R: "#7d2a27",
  a: "#ad4332",
  A: "#e8703f",
  l: "#2a3d2c",
  L: "#446040",
  m: "#66895a",
  M: "#93b56a",
  p: "#321c44",
  P: "#50306a",
  v: "#744a94",
  V: "#a47fc4",
  c: "#1f5a78",
  C: "#3f9ec0",
  i: "#9fe3ee",
  n: "#1d2236",
  N: "#2e3650",
  u: "#485377",
};

// How each piece is earned: ["ach", id] an achievement, ["lvl", n] a level, or ["boss", n] bosses beaten.
// art    the picture. A hat's bottom row sits on the brow, and mid is the column over the middle of the face.
// hold   for something held: the [column, row] that goes in the hand. pole adds a shaft below the picture, down to the ground
// art2   a second picture to alternate with, for things that move
// dye    for a robe: its dark, middle and light shades
const GEAR = [
  // hats
  {
    id: "cap",
    slot: "hat",
    name: "Traveler’s Cap",
    how: ["lvl", 2],
    mid: 6,
    art: [
      "..........wo..",
      "...mMMMm.woB..",
      "..mMMMMmmoB...",
      ".LmMMmmmmLB...",
      ".LLLLLLLLLLL..",
      "LmmLLLLLLLLlll",
      ".llllllllllll.",
    ],
  },
  {
    id: "helm",
    slot: "hat",
    name: "Iron Helm",
    how: ["ach", "first"],
    mid: 6,
    art: [
      "....tTTTt.....",
      "..StTwTTttS...",
      ".StTTTTtttSs..",
      ".StTTTttttSs..",
      ".SttttttSSSs..",
      ".GyYyGyGyGGg..",
      "sStttttttSSSs.",
    ],
  },
  {
    id: "owlhood",
    slot: "hat",
    name: "Owl Hood",
    how: ["ach", "owl"],
    mid: 6,
    art: [
      ".e..........e.",
      ".Ee...ee...eD.",
      ".EEeeEEEEeeeD.",
      ".EoooeEEoooeD.",
      ".EoykoeeokyoD.",
      ".EeooeyyeooeD.",
      ".DEeeegyeeeDD.",
      "..DDDDDDDDDD..",
    ],
  },
  {
    id: "horns",
    slot: "hat",
    name: "Horned Helm",
    how: ["ach", "giant"],
    mid: 6,
    art: [
      "o............o",
      "oB..........Bo",
      "ooB..tTTt..Boo",
      ".oBBtTTTttBBo.",
      "..bBtTTtttBb..",
      "..StttttttSs..",
      ".GyYyGGGyGGGg.",
      ".sStttttSSSSs.",
    ],
  },
  {
    id: "bone",
    slot: "hat",
    name: "Bone Crown",
    how: ["boss", 1],
    mid: 6,
    art: [
      "o............o",
      "oo...o..o...oB",
      ".oB..oB.oB.oB.",
      ".ooB.oBooB.oB.",
      "..ooooooooooB.",
      "..oBooBooBooB.",
      ".bBBBBBBBBBBb.",
      "..o.o.oo.o.o..",
    ],
  },
  {
    id: "candle",
    slot: "hat",
    name: "Candle Hat",
    how: ["ach", "s7"],
    mid: 6,
    art: [
      "......A.......",
      "......y.......",
      ".....ooB......",
      "....EooBe.....",
      "...EEeeeeD....",
      "...gGGGGGg....",
      ".EEEeeeeeeDDD.",
      "..DDDDDDDDDD..",
    ],
    art2: [
      ".......A......",
      "......yA......",
      ".....ooB......",
      "....EooBe.....",
      "...EEeeeeD....",
      "...gGGGGGg....",
      ".EEEeeeeeeDDD.",
      "..DDDDDDDDDD..",
    ],
  },
  {
    id: "crown",
    slot: "hat",
    name: "Golden Crown",
    how: ["lvl", 15],
    mid: 6,
    art: [
      ".y....yy....y.",
      ".yy..yYYy..yG.",
      ".yYy.yYyy.yyG.",
      ".yYyyyYyyyyyG.",
      ".yYayyiiyyayG.",
      ".yyyyyyyyyyGG.",
      ".gGGGGGGGGGGg.",
    ],
  },
  {
    id: "dragonhelm",
    slot: "hat",
    name: "Dragon Helm",
    how: ["ach", "p5k"],
    mid: 6,
    art: [
      ".oB........oB.",
      "..oB.AA...oB..",
      "..AoAAAaaoBR..",
      ".AAAAAAaaaaRR.",
      ".AAyyAAAyyaRR.",
      "AAAAyAAyaaaaRr",
      "AAaaaaaaaaaRRr",
      ".oRoRoRoRoRoR.",
    ],
  },

  // robes: the hero's own cloth in other colors
  { id: "moss", slot: "robe", name: "Moss Robe", how: ["lvl", 3], dye: ["#22402c", "#3a6440", "#63935a"] },
  {
    id: "crimson",
    slot: "robe",
    name: "Crimson Robe",
    how: ["ach", "d50"],
    dye: ["#4f1420", "#8a2430", "#c44a42"],
  },
  {
    id: "ash",
    slot: "robe",
    name: "Ashen Robe",
    how: ["ach", "retreat"],
    dye: ["#33343c", "#5b5e68", "#8d929c"],
  },
  {
    id: "tide",
    slot: "robe",
    name: "Tide Robe",
    how: ["ach", "t25"],
    dye: ["#143a5a", "#1f6488", "#4aa3bd"],
  },
  {
    id: "ember",
    slot: "robe",
    name: "Ember Robe",
    how: ["ach", "s30"],
    dye: ["#6a2a12", "#b8501c", "#f0933a"],
  },
  {
    id: "gilded",
    slot: "robe",
    name: "Gilded Robe",
    how: ["ach", "q10"],
    dye: ["#6e4a18", "#b5842e", "#f0c75a"],
  },
  {
    id: "bonewhite",
    slot: "robe",
    name: "Bone Robe",
    how: ["ach", "ten"],
    dye: ["#847b70", "#bcb19c", "#eae0c6"],
  },
  {
    id: "night",
    slot: "robe",
    name: "Midnight Robe",
    how: ["lvl", 20],
    dye: ["#0f1020", "#1e2142", "#3c4580"],
  },

  // things to hold
  {
    id: "torch",
    slot: "held",
    name: "Torch",
    how: ["ach", "s3"],
    hold: [3, 11],
    art: [
      "...A...",
      "..AA...",
      "..AyA..",
      ".AyYA..",
      ".AYYyA.",
      "..yYA..",
      "..gGg..",
      "..DeD..",
      "...e...",
      "...e...",
      "...D...",
      "...D...",
      "...D...",
      "...d...",
    ],
    art2: [
      "....A..",
      "...AA..",
      "..AyA..",
      "..AYyA.",
      ".AyYYA.",
      "..AYy..",
      "..gGg..",
      "..DeD..",
      "...e...",
      "...e...",
      "...D...",
      "...D...",
      "...D...",
      "...d...",
    ],
  },
  {
    id: "oak",
    slot: "held",
    name: "Oak Staff",
    how: ["lvl", 4],
    hold: [3, 14],
    pole: true,
    wood: "eD",
    art: ["..EEe..", ".Ee.eD.", ".E...e.", ".Ee..D.", "..e.eD.", ".M.eD..", "MmMe...", ".m.e..."],
  },
  {
    id: "sword",
    slot: "held",
    name: "Iron Sword",
    how: ["ach", "q1"],
    hold: [3, 13],
    art: [
      "...T...",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      "..wTt..",
      ".GyyGg.",
      "...D...",
      "...e...",
      "...D...",
      "..yG...",
    ],
  },
  {
    id: "quill",
    slot: "held",
    name: "Great Quill",
    how: ["ach", "critic"],
    hold: [2, 14],
    art: [
      ".....ww",
      "....wwT",
      "...wwoT",
      "..wwwoT",
      "..wwoTt",
      ".wwwoTt",
      ".wwoTT.",
      ".wwoTt.",
      ".wwoT..",
      ".wwoTt.",
      ".TwoT..",
      "..wt...",
      "..o....",
      "..o....",
      "..o....",
      "..o....",
      "..B....",
      "..k....",
    ],
  },
  {
    id: "axe",
    slot: "held",
    name: "Battle Axe",
    how: ["ach", "p1k"],
    hold: [4, 14],
    pole: true,
    wood: "eD",
    art: ["....G....", ".wT.e.Tt.", "wTTTeTTtS", "wTtTeTStS", "wTTTeTTtS", ".wT.e.tS.", "....e...."],
  },
  {
    id: "frost",
    slot: "held",
    name: "Frost Staff",
    how: ["lvl", 10],
    hold: [3, 14],
    pole: true,
    wood: "tt",
    art: [
      "...w...",
      "..wiC..",
      "..wiC..",
      ".wiiCc.",
      ".wiiCc.",
      "TwiCCct",
      "Tt.C.tS",
      ".tTTtS.",
      "..tTS..",
      "...t...",
    ],
  },
  {
    id: "scythe",
    slot: "held",
    name: "Reaper’s Scythe",
    how: ["boss", 3],
    hold: [1, 14],
    pole: true,
    wood: "vP",
    art: [".VTTT..", "VvwTTTt", ".v..TTt", ".v...Tt", ".P....t"],
  },
  {
    id: "dragonblade",
    slot: "held",
    name: "Dragonfire Blade",
    how: ["ach", "b25"],
    hold: [3, 13],
    art: [
      "...Y...",
      "..YyA..",
      "..YyAa.",
      ".YyyA..",
      "..YyAa.",
      "..YyA..",
      ".YyyAa.",
      "..YyA..",
      "..YyAa.",
      ".YyyA..",
      "..YyA..",
      "RaGyGaR",
      "...r...",
      "...R...",
      "...r...",
      "..yA...",
    ],
    art2: [
      "..Y....",
      "..YyA..",
      ".YyyA..",
      "..YyAa.",
      "..YyA..",
      ".YyyAa.",
      "..YyA..",
      "..YyAa.",
      ".YyyA..",
      "..YyAa.",
      "..YyA..",
      "RaGyGaR",
      "...r...",
      "...R...",
      "...r...",
      "..yA...",
    ],
  },

  // companions
  {
    id: "slimelet",
    slot: "pet",
    name: "Slimelet",
    how: ["lvl", 5],
    art: [
      ".........",
      "...MMm...",
      "..MwMmm..",
      ".MMMMmmL.",
      ".MkMMkmL.",
      ".MMMMmmL.",
      "MMmmmmLLL",
      ".LLLLLLL.",
    ],
    art2: [
      "...MMm...",
      "..MMMmm..",
      "..MwMmmL.",
      ".MMMMmmL.",
      ".MkMMkmL.",
      ".MMMMmmL.",
      ".MmmmmLL.",
      "..LLLLL..",
    ],
  },
  {
    id: "cat",
    slot: "pet",
    name: "Library Cat",
    how: ["ach", "w10"],
    art: [
      "u..u.....",
      "uuuu.....",
      "uyuy...u.",
      "uuuu....u",
      ".NuuN...u",
      ".uuuuN.uN",
      ".uuuuuuN.",
      ".uNuuuN..",
      ".uNuuNN..",
    ],
    art2: [
      "u..u.....",
      "uuuu.....",
      "uyuy.....",
      "uuuu...uu",
      ".NuuN.u..",
      ".uuuuNu..",
      ".uuuuuuN.",
      ".uNuuuN..",
      ".uNuuNN..",
    ],
  },
  {
    id: "bat",
    slot: "pet",
    name: "Tame Bat",
    how: ["ach", "tri"],
    art: [
      "v.......v",
      "vv.....vv",
      "vPv.v.vPv",
      "vPPvvvPPv",
      ".PPyvyPP.",
      "..PvvvP..",
      "...voP...",
      ".........",
      ".........",
    ],
    art2: [
      ".........",
      ".........",
      "...v.v...",
      "..vvvvv..",
      "vvPyvyPvv",
      "vPPvvvPPv",
      "vP.voP.Pv",
      "v.......v",
      ".........",
    ],
  },
  {
    id: "raven",
    slot: "pet",
    name: "Scribe Raven",
    how: ["ach", "m25"],
    art: [
      "...uuu...",
      "..uyuuN..",
      "GGuuuuN..",
      ".GuuuuuN.",
      "..uuNNuN.",
      "..uuuNNNN",
      "...uuuNNN",
      "....G.G..",
      "...GG.GG.",
    ],
    art2: [
      ".........",
      "..uuuu...",
      ".uyuuuN..",
      ".uuuuuuN.",
      "GGuuNNuN.",
      ".GuuuNNNN",
      "...uuuNNN",
      "....G.G..",
      "...GG.GG.",
    ],
  },
  {
    id: "mimic",
    slot: "pet",
    name: "Book Mimic",
    how: ["ach", "five"],
    art: [
      ".........",
      ".aaaaaaaR",
      "aaGaaaGaR",
      "aayaaayaR",
      "ooooooooR",
      "wBwBwBwBR",
      "BoBoBoBoR",
      "RRRRRRRRR",
      ".d....d..",
    ],
    art2: [
      ".aaaaaaa.",
      "aaGaaaGaR",
      "aayaaayaR",
      "wowowowoR",
      "kkkAAkkk.",
      "kkAAAAkk.",
      "owowowowR",
      "RRRRRRRRR",
      "d......d.",
    ],
  },
  {
    id: "wisp",
    slot: "pet",
    name: "Quiet Ghost",
    how: ["ach", "wind"],
    art: [
      "...www...",
      "..wwwwT..",
      ".wwwwwwT.",
      ".wkwwkwT.",
      ".wkwwkwT.",
      ".wwwwwwT.",
      "wwwkwwTT.",
      ".wwwwwTT.",
      "..w.wT.t.",
    ],
    art2: [
      "...www...",
      "..wwwwT..",
      ".wwwwwwT.",
      ".wkwwkwT.",
      ".wkwwkwT.",
      ".wwwwwwTT",
      ".wwkwwTT.",
      ".wwwwwTT.",
      ".w.ww.T..",
    ],
  },
  {
    id: "drake",
    slot: "pet",
    name: "Young Drake",
    how: ["ach", "p10k"],
    art: [
      "..o...R..",
      ".AA..RR..",
      "AyAo.RRr.",
      "AAAA.RRRr",
      "..oAaRRr.",
      "..oAAaa..",
      "..oAAAaaA",
      "..oAAaa.A",
      "..A..a...",
    ],
    art2: [
      "..o......",
      ".AA......",
      "AyAo.....",
      "AAAA.....",
      "..oAaaa..",
      "..oAARRR.",
      "..oARRRRr",
      "..oAARr.A",
      "..A..a..A",
    ],
  },
  {
    id: "owl",
    slot: "pet",
    name: "Night Owl",
    how: ["ach", "t100"],
    art: [
      ".E.....e.",
      ".EEEEeee.",
      ".oooEooo.",
      ".oyokoyo.",
      ".oooyooo.",
      ".EoBoBee.",
      ".EeoBoeD.",
      ".EeeoeeD.",
      "...G.G...",
    ],
    art2: [
      ".E.....e.",
      ".EEEEeee.",
      ".oooEooo.",
      ".oBokoBo.",
      ".oooyooo.",
      "EEoBoBeeD",
      "E.eoBoe.D",
      "..eeoee..",
      "...G.G...",
    ],
  },
];
const GEAR_BY = Object.fromEntries(GEAR.map((g) => [g.id, g]));
const SLOTS = { hat: "Hats", robe: "Robes", held: "Weapons", pet: "Companions" };

// The cloth colors of each hero, dark to light. A robe swaps them for its own.
const CLOAK = {
  Mage: ["#321c44", "#50306a", "#744a94"],
  Starfarer: ["#321c44", "#50306a", "#744a94"],
  Sage: ["#61401f", "#8f632d", "#bd8c43"],
  Scholar: ["#1d2236", "#2e3650", "#485377"],
  Chronicler: ["#3d2d38", "#5d4855", "#846a77"],
  Bard: ["#321c44", "#50306a", "#744a94"],
  Tactician: ["#4f1a1e", "#7d2a27", "#ad4332"],
  Wanderer: ["#2a3d2c", "#446040", "#66895a"],
};

// ---------- dressing the hero ----------
// Only known pieces, each in its own slot. Also used on what friends send.
function cleanKit(x) {
  const k = {};
  for (const s in SLOTS) if (GEAR_BY[x?.[s]]?.slot === s) k[s] = x[s];
  return k;
}
const myKit = () => cleanKit(settings.rpg?.kit?.on);

// A piece's rows, with the shaft added below something held.
function gearRows(g, alt) {
  const rows = [...((alt && g.art2) || g.art)];
  for (let i = 0; g.pole && rows.length < (g.long || 25); i++) {
    const r = ".".repeat(rows[0].length).split("");
    r[g.hold[0]] = g.wood[i % 3 === 2 ? 1 : 0];
    rows.push(r.join(""));
  }
  return rows;
}

// Finished strips by hero and gear, so each is only made once.
const dressed = {};

// The hero's animation strip wearing a kit. The first time, it hands back the plain hero while the dressed one is made,
// then swaps it into any picture already on the page.
function heroStrip(cls, kit, cast) {
  const c = HERO_ANIM[cls] ? cls : "Wanderer",
    plain = cast ? MAGE_CAST : "data:image/png;base64," + HERO_ANIM[c];
  if (!kit || !(kit.hat || kit.robe || kit.held)) return plain;
  const id = [cast ? "Cast" : c, kit.hat, kit.robe, kit.held].join("-");
  if (dressed[id]) return dressed[id].src || plain;
  dressed[id] = {};
  dressHero(plain, c, cast ? "Cast" : c, kit)
    .then((src) => {
      dressed[id].src = src;
      document.querySelectorAll(`img[data-dress="${id}"]`).forEach((i) => (i.src = src));
    })
    .catch(() => {});
  return plain;
}
const dressId = (cls, kit) =>
  kit && (kit.hat || kit.robe || kit.held)
    ? [HERO_ANIM[cls] ? cls : "Wanderer", kit.hat, kit.robe, kit.held].join("-")
    : "";

// Draws the dressed strip: take off what's being replaced, dye the cloth, then add the new pieces on every frame.
async function dressHero(src, cls, fit, kit) {
  const load = async (s) => {
    const i = new Image();
    i.src = s;
    await i.decode();
    return i;
  };
  const F = GEAR_FIT[fit],
    [hero, mask] = await Promise.all([load(src), load("data:image/png;base64," + F.m)]),
    w = hero.naturalWidth,
    h = hero.naturalHeight,
    cv = document.createElement("canvas"),
    c = cv.getContext("2d", { willReadFrequently: true });
  cv.width = w;
  cv.height = h;
  c.drawImage(mask, 0, 0);
  const off = c.getImageData(0, 0, w, h).data;
  c.clearRect(0, 0, w, h);
  c.drawImage(hero, 0, 0);
  const im = c.getImageData(0, 0, w, h),
    d = im.data,
    rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)),
    dye = GEAR_BY[kit.robe]?.dye.map(rgb),
    from = CLOAK[cls].map(rgb);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    if ((kit.hat && off[i] > 200) || (kit.held && off[i + 1] > 200)) d[i + 3] = 0;
    else if (dye) {
      const k = from.findIndex(
        (f) => Math.abs(f[0] - d[i]) + Math.abs(f[1] - d[i + 1]) + Math.abs(f[2] - d[i + 2]) < 9,
      );
      if (k >= 0) [d[i], d[i + 1], d[i + 2]] = dye[k];
    }
  }
  c.putImageData(im, 0, 0);
  const at = [...F.at].map((x) => x.charCodeAt(0) - 97),
    put = (rows, x, y, f) =>
      rows.forEach((r, j) =>
        [...r].forEach((p, i) => {
          // nothing may spill into the next frame
          if (GP[p] && x + i >= 0 && x + i < 30) {
            c.fillStyle = GP[p];
            c.fillRect(f * 30 + x + i, y + j, 1, 1);
          }
        }),
      );
  for (let f = 0; f < w / 30; f++) {
    const [hx, hy, sx, sy] = at.slice(f * 4, f * 4 + 4),
      held = GEAR_BY[kit.held],
      hat = GEAR_BY[kit.hat],
      alt = f % 2 === 1;
    if (held) {
      // behind the hero, so the hand closes around it
      c.globalCompositeOperation = "destination-over";
      put(gearRows(held, alt), sx - held.hold[0], sy - held.hold[1], f);
      c.globalCompositeOperation = "source-over";
    }
    if (hat) {
      const rows = gearRows(hat, alt);
      put(rows, hx - hat.mid, hy - rows.length + 1, f);
    }
  }
  return cv.toDataURL();
}

// A companion: two drawings taking turns.
const petHTML = (id, px) => {
  const g = GEAR_BY[id];
  return g ? `<span class="pet" aria-hidden="true">${pix(g.art, GP, px)}${pix(g.art2, GP, px)}</span>` : "";
};

// ---------- what you own ----------
// Every piece with whether you own it and how far along you are.
function gearState(s) {
  const bosses = Object.keys(books).filter((id) => books[id].status === "done" && foeOf(id)?.[3]).length;
  return GEAR.map((g) => {
    const [kind, v] = g.how;
    let own, have, n, desc, secret;
    if (kind === "lvl") [have, n, desc] = [s.lvl, v, `Reach level ${v}`];
    else if (kind === "boss") [have, n, desc] = [bosses, v, v === 1 ? "Beat a boss" : `Beat ${v} bosses`];
    else {
      const a = s.ach.find((x) => x.id === v);
      [have, n, desc, secret] = [a.have, a.n, a.desc, a.hidden && !a.on];
      own = a.on;
    }
    own = own ?? have >= n;
    if (lab?.all) own = true;
    return { ...g, own, have: Math.min(have, n), n, desc, secret };
  });
}

// Announces gear earned since last time. The first time, one message covers everything already earned.
function gearCheck(s) {
  const own = gearState(s)
      .filter((g) => g.own)
      .map((g) => g.id),
    kit = settings.rpg?.kit,
    fresh = own.filter((id) => !kit?.seen?.includes(id));
  if (!fresh.length || lab?.all) return;
  if ((kit && fresh.length < 4) || !Object.keys(books).length) fresh.forEach((id) => gearPop(GEAR_BY[id]));
  else
    pop({
      snd: "achievement",
      head: fresh.length === 1 ? "You have new gear" : `${fresh.length} new pieces of gear`,
      text: "Your reading earned them. See them under Hero.",
      art: icon("armor", 4),
    });
  settings.rpg = {
    ...settings.rpg,
    kit: { on: kit?.on || {}, seen: [...(kit?.seen || []), ...fresh], fresh: tab !== "gear" },
  };
  persistSettings();
}
const gearPop = (g) => pop({ snd: "achievement", head: g.name, text: "New gear", art: gearArt(g, 2) });

// ---------- the page ----------
// A folded robe, for showing its colors: 1 to 3 are the shades.
const ROBE_ART = [
  "...2222...",
  "..23kk22..",
  ".2323k221.",
  "232322k221",
  "2322g2k121",
  "33.2322.11",
  "...23221..",
  "..2322221.",
  "..2322121.",
  ".232222121",
  ".111111111",
];
let gearPick = null;

// One piece's picture, about the same size whatever it is.
function gearArt(g, px) {
  if (g.slot === "robe")
    return pix(ROBE_ART, { 1: g.dye[0], 2: g.dye[1], 3: g.dye[2], k: GP.k, g: GP.y }, px);
  if (g.slot === "held") return pix(gearRows({ ...g, long: 19 }), GP, px);
  return pix(g.art, GP, px);
}

function renderGear() {
  const el = document.getElementById("v-gear"),
    s = rpgState(),
    all = gearState(s),
    kit = myKit(),
    own = all.filter((g) => g.own),
    p = all.find((g) => g.id === gearPick),
    next = all.filter((g) => !g.own && !g.secret).sort((a, b) => b.have / b.n - a.have / a.n)[0];
  const say = !p
    ? own.length
      ? "Tap a piece to wear it. Tap it again to take it off."
      : "Read to earn gear. Tap a piece to see how."
    : p.own
      ? `<b>${p.name}</b> ${kit[p.slot] !== p.id ? "Taken off." : { held: "In hand.", pet: "By your side." }[p.slot] || "You’re wearing it."}`
      : p.secret
        ? "<b>???</b> A secret. Keep reading."
        : `<b>${p.name}</b> ${esc(p.desc)}${p.n > 1 ? ` (${p.have.toLocaleString()} of ${p.n.toLocaleString()})` : ""}`;
  let h = `<section class="win wardrobe"><div class="mirror z${regionOf(s.lvl)}">${heroSprite(s.cls, 5, kit, true)}</div>
    <div class="wh"><h2>${titleOf(s.lvl)} ${esc(s.cls)}</h2><span>${own.length} of ${all.length} pieces</span></div>
    <p class="gsay" role="status">${say}</p>${next && !p ? `<p class="gsay next"><b>Closest:</b> ${next.name}. ${esc(next.desc)}${next.n > 1 ? ` (${next.have.toLocaleString()} of ${next.n.toLocaleString()})` : ""}</p>` : ""}</section>`;
  for (const slot in SLOTS) {
    const g = all.filter((x) => x.slot === slot);
    h += `<section class="win"><div class="wh"><h2>${SLOTS[slot]}</h2><span>${g.filter((x) => x.own).length} of ${g.length}</span></div><div class="gears">${g
      .map(
        (x) =>
          `<button type="button" class="gearbox ${x.own ? "own" : ""} ${kit[slot] === x.id ? "worn" : ""}" data-k="${x.id}" aria-pressed="${kit[slot] === x.id}" aria-label="${x.own ? x.name : x.secret ? "Secret gear" : `${x.name}, not earned yet`}">${x.secret ? `<span class="qm">?</span>` : gearArt(x, slot === "held" ? 2 : 4)}</button>`,
      )
      .join("")}</div></section>`;
  }
  paint(el, h);
  if (settings.rpg?.kit?.fresh) {
    const { fresh, ...kit } = settings.rpg.kit; // the dot on the tab has done its job
    settings.rpg = { ...settings.rpg, kit };
    persistSettings();
  }
}

// Tapping a piece: wear it, take it off, or see how to earn it.
document.addEventListener("click", (e) => {
  const id = e.target.closest("[data-k]")?.dataset.k,
    g = GEAR_BY[id];
  if (!g) return;
  gearPick = id;
  if (gearState(rpgState()).find((x) => x.id === id).own) {
    const kit = settings.rpg?.kit || { seen: [] },
      on = { ...myKit() };
    if (on[g.slot] === id) delete on[g.slot];
    else on[g.slot] = id;
    settings.rpg = { ...settings.rpg, kit: { ...kit, on } };
    persistSettings();
  }
  render();
});
