// The Gear page, inside Hero: hats, robes, things to hold and companions, all earned by reading.
// Gear never changes XP or levels. In battle it changes the show: see moves.js. What you own is worked out from the log each time, like the rest of the game.
// Most pieces fit every class. Each class also has headgear, armor and a weapon of its own: see classgear.js.
// settings.rpg.kit remembers {by: {Mage: {hat, armor, robe, held, pet}, ...}, on: {...}, col: {piece: color},
// seen: [ids already announced], new: [ids not looked at yet], fits: [up to three saved outfits]}.
// by is what each class wears. A class that hasn't been dressed yet wears on, from before classes had their own outfits.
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

// How each piece is earned: ["ach", id] an achievement, ["lvl", n] a level, ["boss", n] bosses beaten, or ["cls", n] a level
// in the piece's own class.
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
GEAR.push(...CLASS_GEAR, ...MORE_PETS);
const GEAR_BY = Object.fromEntries(GEAR.map((g) => [g.id, g]));
const SLOTS = { hat: "Hats", armor: "Armor", robe: "Robes", held: "Weapons", pet: "Companions" };
const SLOT_ONE = { hat: "Hat", armor: "Armor", robe: "Robe", held: "Weapon", pet: "Companion" };

// How rare each piece is, on the achievements' scale: 1 Bronze, 2 Silver, 3 Gold, 4 Mythic. Harder to earn is rarer.
const RARITY = [
  [],
  ["cap", "helm", "moss", "crimson", "ash", "torch", "oak", "sword", "slimelet", "cat"],
  [
    "owlhood",
    "horns",
    "bone",
    "candle",
    "tide",
    "bonewhite",
    "quill",
    "axe",
    "bat",
    "raven",
    "mimic",
    "wisp",
  ],
  ["crown", "ember", "gilded", "frost", "scythe", "owl"],
  ["dragonhelm", "night", "dragonblade", "drake"],
];
// Class pieces and the newer companions carry their own.
RARITY.forEach((ids, n) => ids.forEach((id) => (GEAR_BY[id].tier = n)));

// ---------- particles ----------
// Gold and Mythic pieces shed a few loose pixels, more for Mythic. Each kind moves its own way: see .aura in social.css.
const PARTICLES = {
  dragonhelm: "ember",
  ember: "ember",
  dragonblade: "ember",
  drake: "ember",
  crown: "glint",
  gilded: "glint",
  night: "star",
  frost: "snow",
  scythe: "wisp",
  owl: "feather",
};
GEAR.forEach((g) => g.dust && (PARTICLES[g.id] = g.dust));
const PART_COLOR = {
  ember: ["#ffe9a0", "#ffc34f", "#e8703f", "#ad4332"],
  glint: ["#ffffff", "#ffe9a0", "#ffc34f"],
  star: ["#ffffff", "#9fe3ee", "#a9b6ff"],
  snow: ["#ffffff", "#9fe3ee", "#3f9ec0"],
  wisp: ["#d9b8ff", "#a47fc4", "#744a94"],
  feather: ["#ded2b4", "#a57a50"],
  leaf: ["#93b56a", "#66895a", "#ffc34f"],
  petal: ["#ffffff", "#f3a0a4", "#d34f6a"],
  spark: ["#ffffff", "#9fe3ee", "#7bd0ff"],
  sand: ["#ffe9a0", "#ded2b4", "#bd8c43"],
  void: ["#d29bff", "#7a3fc0", "#3d1f66"],
};
// These move like one of the kinds in social.css.
const PART_MOVE = { leaf: "feather", petal: "feather", spark: "glint", sand: "snow", void: "wisp" };
// Where a piece's particles start, in the hero's own pixels: left, top, width, height.
const PART_AT = {
  hat: [6, -3, 12, 6],
  armor: [3, 6, 18, 10],
  robe: [4, 10, 16, 13],
  held: [19, -1, 6, 11],
  pet: [-9, 15, 8, 8],
};

function auraHTML(kit, px) {
  let h = "";
  for (const slot in PART_AT) {
    const g = GEAR_BY[kit[slot]],
      kind = PARTICLES[g?.id];
    if (!kind) continue;
    const [x, y, w, t] = PART_AT[slot],
      n = g.tier === 4 ? 9 : 5,
      col = PART_COLOR[kind];
    for (let i = 0; i < n; i++) {
      const X = x + ((i * 7 + 3) % w),
        Y = y + ((i * 5 + 2) % t),
        d = 1.5 + ((i * 3) % 5) * 0.35; // seconds, all a little different so they never move together
      h += `<i class="${PART_MOVE[kind] || kind}" style="left:${X * px}px;top:${Y * px}px;background:${col[i % col.length]};animation-duration:${d.toFixed(2)}s;animation-delay:-${((i * d) / n).toFixed(2)}s"></i>`;
    }
  }
  // a whole Gold or Mythic set: lights run in a circle around the hero's feet, two circles for Mythic
  const set = wornSet(kit);
  if (set?.tier > 2)
    for (let k = 0; k < set.tier - 2; k++) {
      const n = 14 + k * 6;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          lap = 1.6 + k * 0.8;
        h += `<i class="run" style="left:${Math.round(12 + Math.cos(a) * (12 + k * 3)) * px}px;top:${Math.round(22.5 + Math.sin(a) * (2.6 + k)) * px}px;background:${set.c[i % 2]};animation-duration:${lap}s;animation-delay:-${(((k ? i : n - i) / n) * lap).toFixed(2)}s"></i>`;
      }
    }
  return h ? `<span class="aura" style="--p:${px}px" aria-hidden="true">${h}</span>` : "";
}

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
// A kit is {hat, armor, robe, held, pet}, each a piece's id, plus col: {slot: color} for class pieces that were recolored.
const kitIds = (kit) => Object.keys(SLOTS).flatMap((s) => kit?.[s] || []);

// Only known pieces, each in its own slot, and nothing made for another class. Also used on what friends send.
function cleanKit(x, cls) {
  const k = {},
    col = {};
  for (const s in SLOTS) {
    const g = Object.hasOwn(GEAR_BY, x?.[s]) ? GEAR_BY[x[s]] : null;
    if (g?.slot !== s || (cls && g.cls && g.cls !== cls)) continue;
    k[s] = g.id;
    const c = x.col?.[s];
    if (g.cls && typeof c === "string" && Object.hasOwn(TINTS, c) && c !== g.tint) col[s] = c;
  }
  if (Object.keys(col).length) k.col = col;
  return k;
}
// A kit in the colors chosen for its pieces.
function inMyColors(x, cls) {
  const k = cleanKit({ ...x, col: null }, cls),
    mine = settings.rpg?.kit?.col || {};
  return cleanKit({ ...k, col: Object.fromEntries(Object.keys(k).map((s) => [s, mine[k[s]]])) }, cls);
}
// The class you are now, and what a class wears.
const myClass = () => ((b) => (b ? classFor(b[1]) : rpgState().cls))(activeBook());
function myKit(cls = myClass()) {
  const k = settings.rpg?.kit;
  return inMyColors(k?.by?.[cls] || k?.on, cls);
}

// The letters' colors for one piece: 1 to 4 are a class piece's own color.
function gearPal(g, kit) {
  if (!g?.cls) return GP;
  const [, a, b, c, d] = TINTS[kit?.col?.[g.slot] || g.tint];
  return { ...GP, 1: a, 2: b, 3: c, 4: d };
}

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
  const id = dressId(cast ? "Cast" : c, kit);
  if (!id) return plain;
  if (dressed[id]) return dressed[id].src || plain;
  dressed[id] = {};
  dressed[id].wait = dressHero(plain, c, cast ? "Cast" : c, kit)
    .then((src) => {
      dressed[id].src = src;
      document.querySelectorAll(`img[data-dress="${id}"]`).forEach((i) => (i.src = src));
    })
    .catch(() => {});
  return plain;
}
// The same strip, but waits until the gear is drawn on.
async function heroReady(cls, kit) {
  const now = heroStrip(cls, kit);
  await dressed[dressId(cls, kit)]?.wait;
  return dressId(cls, kit) ? heroStrip(cls, kit) : now;
}
const dressId = (cls, kit) =>
  kit && (kit.hat || kit.armor || kit.robe || kit.held)
    ? [
        HERO_ANIM[cls] || cls === "Cast" ? cls : "Wanderer",
        ...["hat", "armor", "held"].flatMap((s) => [kit[s], kit.col?.[s]]),
        kit.robe,
      ].join("-")
    : "";

// Draws the dressed strip: take off what's being replaced, dye the cloth, then add the new pieces on every
// frame: what they hold behind them, armor over the cloth, and the hat on top.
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
    put = (g, rows, x, y, f, pal = gearPal(g, kit)) =>
      rows.forEach((r, j) =>
        [...r].forEach((p, i) => {
          // nothing may spill into the next frame
          if (pal[p] && x + i >= 0 && x + i < 30) {
            c.fillStyle = pal[p];
            c.fillRect(f * 30 + x + i, y + j, 1, 1);
          }
        }),
      );
  for (let f = 0; f < w / 30; f++) {
    const [hx, hy, sx, sy] = at.slice(f * 4, f * 4 + 4),
      held = GEAR_BY[kit.held],
      hat = GEAR_BY[kit.hat],
      armor = GEAR_BY[kit.armor],
      alt = f % 2 === 1;
    if (armor) put(armor, armor.art, hx - armor.mid, hy + armor.drop, f);
    if (held) {
      // behind the hero, so the hand closes around it
      c.globalCompositeOperation = "destination-over";
      put(held, gearRows(held, alt), sx - held.hold[0], sy - held.hold[1], f);
      c.globalCompositeOperation = "source-over";
    }
    if (hat) {
      const rows = gearRows(hat, alt);
      put(hat, rows, hx - hat.mid, hy - rows.length + 1 + (hat.sink || 0), f);
    }
  }
  return cv.toDataURL();
}

// Companions drawn looking left. They are turned around, so they face the same way as the hero.
const FACES_LEFT = ["cat", "raven", "drake"];

// A companion: two drawings taking turns.
const petHTML = (id, px) => {
  const g = GEAR_BY[id];
  return g
    ? `<span class="pet ${FACES_LEFT.includes(id) ? "turn" : ""}" aria-hidden="true">${pix(g.art, GP, px)}${pix(g.art2, GP, px)}</span>`
    : "";
};

// ---------- what you own ----------
// Every piece with whether you own it and how far along you are.
function gearState(s) {
  const bosses = Object.keys(books).filter((id) => books[id].status === "done" && foeOf(id)?.[3]).length;
  return GEAR.map((g) => {
    const [kind, v] = g.how;
    let own, have, n, desc, secret, unit;
    if (kind === "cls") {
      // experience from that class's genre, whatever it takes to reach the level
      const who = g.cls || g.from;
      have = (s.skills || []).filter((k) => k.name === who).reduce((a, k) => a + k.x, 0);
      [n, desc, unit] = [need(v), `Reach level ${v} as a ${who}`, "XP"];
      // once earned it stays, even if the level it takes changes later
      if (settings.rpg?.kit?.seen?.includes(g.id)) have = Math.max(have, n);
    } else if (kind === "lvl") [have, n, desc] = [s.lvl, v, `Reach level ${v}`];
    else if (kind === "boss") [have, n, desc] = [bosses, v, v === 1 ? "Beat a boss" : `Beat ${v} bosses`];
    else {
      const a = s.ach.find((x) => x.id === v);
      [have, n, desc, secret] = [a.have, a.n, a.desc, a.hidden && !a.on];
      own = a.on;
    }
    own = own ?? have >= n;
    if (lab?.all) own = true;
    return { ...g, own, have: Math.min(have, n), n, desc, secret, unit };
  });
}

// Change what's remembered about gear: on (worn), seen (announced), new (not looked at yet), fits (saved outfits).
function kitSave(o) {
  settings.rpg = { ...settings.rpg, kit: { on: {}, seen: [], ...settings.rpg?.kit, ...o } };
  persistSettings();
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
  kitSave({
    on: kit?.on || {},
    seen: [...(kit?.seen || []), ...fresh],
    new: [...(kit?.new || []), ...fresh],
    fresh: tab !== "gear",
  });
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

// What the page is showing: the kind of gear, the piece picked, and whether an outfit is about to be replaced.
let gearSlot = "hat",
  gearPick = null,
  gearCls = null, // the class being dressed, or null for the one you are now
  gearSwap = false;
const FITS = 3; // how many outfits can be saved

// A small magnifying glass, on what opens the close-up (closeup.js).
const ZOOM = pix(
  [".aaa...", "a...a..", "a...a..", "a...a..", ".aaa...", "....aa.", ".....aa"],
  { a: "currentColor" },
  2,
  "zoom",
);

// A padlock, on pieces that aren't earned yet
const LOCK = pix([".aaa.", "a...a", "aaaaa", "aa.aa", "aaaaa"], { a: "currentColor" }, 2, "lock");

// One piece's picture, about the same size whatever it is.
const GEAR_PX = { hat: 4, armor: 4, robe: 5, held: 3, pet: 5 };
function gearArt(
  g,
  px = GEAR_PX[g.slot],
  pal = gearPal(g, { col: { [g.slot]: settings.rpg?.kit?.col?.[g.id] } }),
) {
  if (g.slot === "robe")
    return pix(ROBE_ART, { 1: g.dye[0], 2: g.dye[1], 3: g.dye[2], k: GP.k, g: GP.y }, px);
  if (g.slot === "held") return pix(gearRows({ ...g, long: 19 }), pal, px);
  return pix(g.art, pal, px);
}

const sameKit = (a, b) => Object.keys(SLOTS).every((s) => (a?.[s] || "") === (b?.[s] || ""));

// Which class the page is dressing, and whether that class can wear a piece.
const dressing = () => gearCls || myClass();
const fitsClass = (g, cls) => !!g && (!g.cls || g.cls === cls);
const genreFor = (cls) => Object.keys(CLASSES).find((g) => CLASSES[g][0] === cls);

// The row of classes to choose from, each in its own outfit.
function classRow(cls, fresh) {
  return `<div class="classes" role="group" aria-label="Class to dress">${Object.values(CLASSES)
    .map(
      ([c]) =>
        `<button type="button" class="${fresh.some((id) => GEAR_BY[id]?.cls === c) ? "alert" : ""}" data-gl="${c}" aria-pressed="${c === cls}">${heroSprite(c, 2, myKit(c))}<small>${c}</small></button>`,
    )
    .join("")}</div>`;
}

// The hero with a slot on each side for what's worn.
function gearStage(s, cls, kit, fresh) {
  const side = (slots) =>
    `<div>${slots
      .map((k) => {
        const g = GEAR_BY[kit[k]];
        return `<button type="button" class="eqslot ${g ? "gr" + g.tier : ""} ${fresh.some((id) => GEAR_BY[id]?.slot === k) ? "alert" : ""}" data-gs="${k}" aria-pressed="${gearSlot === k}" aria-label="${SLOT_ONE[k]}: ${g ? g.name : "nothing"}"><span>${g ? gearArt(g) : `<b>+</b>`}</span><small>${SLOT_ONE[k]}</small></button>`;
      })
      .join("")}</div>`;
  return `<div class="mirror stage z${regionOf(s.lvl)} ${kit.pet ? "two" : ""}">${side(["hat", "armor", "robe"])}${heroSprite(cls, innerWidth < 370 ? 4 : innerWidth < 390 || kit.pet ? 5 : 6, kit, true)}${side(["held", "pet"])}</div>`;
}

// The picked piece: what it is, how it's earned or how far along you are, and the button to wear it.
function gearInfo(p, kit, all) {
  const count = (g) =>
    `${Math.floor(g.have).toLocaleString()} of ${g.n.toLocaleString()}${g.unit ? " " + g.unit : ""}`;
  if (!p) {
    const next = all.filter((g) => !g.own && !g.secret).sort((a, b) => b.have / b.n - a.have / a.n)[0];
    return `<div class="gearinfo"><div><p>Tap a piece to wear it. Tap it again to take it off.</p>${next ? `<small>Closest: ${next.name}. ${esc(next.desc)}${next.n > 1 ? ` (${count(next)})` : ""}</small>` : ""}</div></div>`;
  }
  const on = kit[p.slot] === p.id,
    set = !p.secret && setOf(p.id),
    watch = !p.secret && ["held", "pet"].includes(p.slot);
  return `<div class="gearinfo gr${p.tier}">${p.secret ? `<span class="gpic"><b class="qm">?</b></span>` : `<button type="button" class="gpic ${p.own ? "own" : ""}" data-cu="piece" data-id="${p.id}" aria-label="Close-up of the ${esc(p.name)}">${gearArt(p, GEAR_PX[p.slot] + 1)}${ZOOM}</button>`}
    <div><h3>${p.secret ? "???" : p.name}</h3><small class="tier">${GRADES[p.tier].name}${p.secret ? " secret" : ""}</small><small>${p.secret ? "Keep reading to find out." : esc(p.desc)}</small>${set ? `<small>${set.name} set</small>` : ""}${!p.own && !p.secret && p.n > 1 ? `${seg(p.have, p.n)}<small>${count(p)}</small>` : ""}</div>
    <div class="gbtns">${p.own ? `<button class="btn ${on ? "" : "primary"}" type="button" data-gw="${p.id}">${on ? "Take off" : "Wear"}</button>` : ""}${watch ? `<button class="btn" type="button" data-gm="piece" data-id="${p.id}" aria-label="Watch the ${esc(p.name)} in action">Watch</button>` : ""}</div></div>${p.own && p.cls ? tintRow(p) : ""}`;
}

// The colors a class piece can be changed to.
function tintRow(p) {
  const now = settings.rpg?.kit?.col?.[p.id] || p.tint;
  return `<div class="tints" role="group" aria-label="Color of the ${esc(p.name)}">${Object.entries(TINTS)
    .map(
      ([id, [name, , b, c, d]]) =>
        `<button type="button" data-gc="${id}" data-id="${p.id}" aria-pressed="${id === now}" aria-label="${name}" title="${name}"><i style="background:${d}"></i><i style="background:${c}"></i><i style="background:${b}"></i></button>`,
    )
    .join("")}</div><p class="tintname">Color: ${TINTS[now][0]}${now === p.tint ? " (original)" : ""}</p>`;
}

// Three saved outfits. Tapping one puts it on.
function fitsHTML(cls, kit) {
  const fits = settings.rpg?.kit?.fits || [],
    any = kitIds(kit).length,
    saved = fits.some((f) => sameKit(f, kit));
  return `<section class="win"><div class="wh"><h2>Outfits</h2>${gearSwap ? `<button class="btn ghost" type="button" data-gf="cancel">Cancel</button>` : any && !saved ? `<button class="btn" type="button" data-gf="save">Save this look</button>` : ""}</div>
    <p class="gsay" role="status">${gearSwap ? "Tap the outfit to replace." : fits.length ? "Tap an outfit to put it on." : any ? "Save a look here, and put it on again with one tap." : "Put something on, then save the look here."}</p>
    <div class="fits">${Array.from({ length: FITS }, (_, i) => {
      const f = fits[i] && inMyColors(fits[i], cls); // leaves out what only another class can wear
      return f
        ? `<button type="button" class="fit" data-gf="${i}" aria-pressed="${!gearSwap && sameKit(f, kit)}" aria-label="Outfit ${i + 1}: ${kitIds(
            f,
          )
            .map((id) => GEAR_BY[id].name)
            .join(", ")}">${heroSprite(cls, 3, f, true)}</button>`
        : `<span class="fit" aria-hidden="true"></span>`;
    }).join("")}</div></section>`;
}

// One piece in a grid.
function gearTile(x, kit, fresh, big = 0) {
  const on = kit[x.slot] === x.id;
  return `<button type="button" class="gearbox gr${x.tier} ${x.own ? "own" : ""} ${on ? "worn" : ""} ${gearPick === x.id ? "chosen" : ""}" data-k="${x.id}" aria-pressed="${on}" aria-label="${x.secret ? "Secret gear" : `${x.name}, ${GRADES[x.tier].name}${x.own ? "" : ", not earned yet"}`}">${x.secret ? `<span class="qm">?</span>` : gearArt(x, GEAR_PX[x.slot] + big)}${on ? `<em aria-hidden="true">✓</em>` : fresh.includes(x.id) ? `<em class="new">New</em>` : ""}${x.own || x.secret ? "" : LOCK}${!x.own && !x.secret && x.have > 0 ? `<span class="mbar"><i style="width:${Math.round((x.have / x.n) * 100)}%"></i></span>` : ""}</button>`;
}

// One of a class's sets: its name and finishing move, a button to wear or watch it, and its pieces.
function classSet(x, own, kit, fresh) {
  const ps = ["hat", "armor", "held"].map((k) => own.find((g) => g.id === x.kit[k])),
    got = ps.filter((g) => g.own).length,
    on = wornSet(kit) === x;
  return `<div class="cset gr${x.tier}"><div class="csethead"><div><button type="button" class="cuname" data-cu="set" data-id="${x.id}" aria-label="Close-up of the ${x.name} set"><b>${x.name}</b>${ZOOM}</button><small><em>${GRADES[x.tier].name}</em> ${on ? "Wearing it" : `${got} of 3`}</small></div>${
    got === 3 && !on
      ? `<button class="btn primary" type="button" data-gm="wear" data-id="${x.id}">Wear</button>`
      : ""
  }<button class="btn" type="button" data-gm="set" data-id="${x.id}" aria-label="Watch ${x.move}">Watch</button></div>
    <div class="gears three">${ps.map((g) => gearTile(g, kit, fresh, 1)).join("")}</div></div>`;
}

function renderGear() {
  const el = document.getElementById("v-gear"),
    s = rpgState(),
    news = settings.rpg?.kit?.new || [],
    cls = dressing(),
    last = GEAR_BY[news.filter((id) => fitsClass(GEAR_BY[id], cls)).pop()];
  // coming to see something new: start where it is. News for another class is a dot in the row of classes
  if (settings.rpg?.kit?.fresh && last) {
    gearSlot = last.slot;
    gearPick = last.cls ? last.id : null;
  }
  const genre = genreFor(cls),
    reads = genre === "Other" ? "any other genre" : genre.toLowerCase(),
    kit = myKit(cls),
    all = gearState(s).filter((g) => fitsClass(g, cls)),
    fresh = news.filter((id) => fitsClass(GEAR_BY[id], cls));
  if (GEAR_BY[gearPick]?.slot !== gearSlot || !fitsClass(GEAR_BY[gearPick], cls))
    gearPick = kit[gearSlot] || (gearSlot === "armor" ? all.find((g) => g.slot === "armor").id : null);
  const own = all.filter((g) => g.cls),
    mine = all.filter((g) => !g.cls && g.slot === gearSlot).sort((a, b) => a.tier - b.tier),
    have = (l) => l.filter((x) => x.own).length,
    lvl = Math.max(1, ...s.skills.filter((k) => k.name === cls).map((k) => k.l)),
    row = el.querySelector(".classes"),
    at = row?.scrollLeft;
  paint(
    el,
    `<section class="win wardrobe">${classRow(cls, news)}${gearStage(s, cls, kit, fresh)}
    <div class="wh"><div><h2>${titleOf(s.lvl)} ${esc(cls)}</h2><small>${have(all)} of ${all.length} pieces</small></div><button class="btn" type="button" data-cu="look">Close-up</button></div>
    ${cls === myClass() ? "" : `<p class="gsay">You’re the ${myClass()} now. You become the ${cls} while reading ${reads}.</p>`}
    <div role="status">${gearInfo(
      all.find((g) => g.id === gearPick),
      kit,
      all,
    )}</div></section>
    <section class="win"><div class="wh"><h2>${cls} gear</h2><span>Class level ${lvl}</span></div>
    <p class="gsay">Only the ${cls} can wear these. Levels from reading ${reads} earn Bronze and Silver. Achievements earn Gold and Mythic.</p>
    ${SETS.filter((x) => x.cls === cls)
      .sort((a, b) => a.tier - b.tier)
      .map((x) => classSet(x, own, kit, fresh))
      .join("")}</section>
    ${mine.length ? `<section class="win"><div class="wh"><h2>${SLOTS[gearSlot]} for every class</h2><span>${have(mine)} of ${mine.length}</span></div><div class="gears">${mine.map((x) => gearTile(x, kit, fresh)).join("")}</div></section>` : ""}
    ${setsHTML(all, kit, cls)}
    ${fitsHTML(cls, kit)}`,
  );
  // keep the row of classes where it was, with the chosen one in view
  const now = el.querySelector(".classes"),
    b = now.querySelector(`[aria-pressed="true"]`);
  if (now !== row) {
    if (at != null) now.scrollLeft = at;
    const x = b.offsetLeft - now.offsetLeft;
    if (at == null || x < now.scrollLeft || x + b.offsetWidth > now.scrollLeft + now.clientWidth)
      now.scrollLeft = x - (now.clientWidth - b.offsetWidth) / 2;
  }
  if (settings.rpg?.kit?.fresh) kitSave({ fresh: false }); // the dot on the tab has done its job
}

// ---------- putting things on ----------
// The hero hops, and pixels in the piece's color fly off where it went on.
function gearFlair(ids) {
  const spr = document.querySelector("#v-gear .stage .spr");
  if (!spr) return;
  spr.querySelector(".burst")?.remove();
  const px = spr.offsetWidth / 24,
    b = document.createElement("span");
  b.className = "burst";
  b.style.setProperty("--p", px + "px");
  b.innerHTML = ids
    .map((id) => {
      const { slot, tier } = GEAR_BY[id],
        [x, y, w, h] = PART_AT[slot],
        n = 6 + tier * 2;
      return Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2,
          far = 6 + (i % 3) * 2;
        return `<i style="left:${(x + w / 2) * px}px;top:${(y + h / 2) * px}px;background:${GRADES[tier][i % 2 ? "l" : "m"]};--x:${Math.round(Math.cos(a) * far)};--y:${Math.round(Math.sin(a) * far)}"></i>`;
      }).join("");
    })
    .join("");
  spr.append(b);
  spr.classList.remove("hop");
  void spr.offsetWidth; // starts the hop over if it's still going
  spr.classList.add("hop");
  setTimeout(() => b.remove(), 800);
}

// The class being dressed wears this from now on.
function gearWear(on) {
  const cls = dressing(),
    was = myKit(cls),
    { col, ...pieces } = cleanKit(on, cls), // colors are kept by piece, not by outfit
    added = kitIds(pieces).filter((id) => !kitIds(was).includes(id));
  kitSave({ by: { ...settings.rpg?.kit?.by, [cls]: pieces } });
  render();
  sfx(added.length ? "equip" : "unequip");
  if (added.length) gearFlair(added);
  // the last piece of a set just went on
  const set = wornSet(pieces);
  if (set && set !== wornSet(was))
    toast(`${set.name} complete. Your next win as the ${cls} ends with ${set.move}.`);
}

// Change a class piece's color. Its first color needs no note.
function gearTint(id, tint) {
  const col = { ...settings.rpg?.kit?.col };
  if (tint === GEAR_BY[id].tint) delete col[id];
  else col[id] = tint;
  kitSave({ col });
  render();
  sfx("equip");
  gearFlair([id]);
}

// These pieces have been looked at.
function gearLooked(test) {
  const n = settings.rpg?.kit?.new || [],
    left = n.filter((id) => !test(id));
  if (left.length < n.length) kitSave({ new: left });
}

// Opening the page starts with the class you are now.
document.addEventListener("click", (e) => e.target.closest("[data-tab]") && (gearCls = null), true);

// data-k is a piece, data-gw its Wear button, data-gs a slot beside the hero, data-gl a class, data-gc a color, and data-gf an outfit.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-k], [data-gw], [data-gs], [data-gl], [data-gc], [data-gf]");
  if (!t) return;
  const { gs, gf, gl, gc } = t.dataset,
    cls = dressing(),
    g = GEAR_BY[t.dataset.k || t.dataset.gw];
  if (gs) {
    if (gs !== gearSlot) gearLooked((id) => GEAR_BY[id]?.slot === gearSlot && fitsClass(GEAR_BY[id], cls));
    gearSlot = gs;
    gearPick = null;
    return render();
  }
  if (gl) {
    gearLooked((id) => GEAR_BY[id]?.cls === cls);
    gearCls = gl;
    gearPick = null;
    return render();
  }
  if (gc) return gearTint(t.dataset.id, gc);
  if (gf) return fitTap(gf);
  if (!g) return;
  gearPick = g.id;
  gearSlot = g.slot;
  gearLooked((id) => id === g.id);
  if (!gearState(rpgState()).find((x) => x.id === g.id).own) return render();
  const on = { ...myKit(cls) };
  if (on[g.slot] === g.id) delete on[g.slot];
  else on[g.slot] = g.id;
  gearWear(on);
});

// Outfits: save the look, choose one to replace when all are taken, or put one on.
function fitTap(a) {
  const fits = [...(settings.rpg?.kit?.fits || [])],
    { col, ...look } = myKit(dressing());
  if (a === "cancel") gearSwap = false;
  else if (a === "save") {
    if (fits.length < FITS) {
      kitSave({ fits: [...fits, look] });
      toast(`Saved as outfit ${fits.length + 1}.`);
    } else gearSwap = true;
  } else if (gearSwap) {
    const was = [...fits];
    fits[+a] = look;
    gearSwap = false;
    kitSave({ fits });
    toast(`Outfit ${+a + 1} replaced.`, () => {
      kitSave({ fits: was });
      render();
    });
  } else if (fits[+a]) {
    gearPick = null;
    return gearWear(fits[+a]);
  }
  render();
}
