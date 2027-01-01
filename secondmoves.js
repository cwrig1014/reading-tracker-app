// The second Bronze, Silver and Gold set of every class in battle. They work like the ones in classmoves.js and use the helpers in
// bronzemoves.js and mythicmoves.js. Loaded after them.

// ---------- pictures ----------
const BEE = ["..i.", "ykyy", ".ky."];
const HIVE = [
  "....e....",
  "..GyyG...",
  ".GyyyyG..",
  "GyyyyyyG.",
  "GGGGGGGG.",
  "GyykkyyG.",
  "GyykkyyG.",
  ".GGGGGG..",
  "..GyyG...",
];
const ROCK = [".43.", "4433", "3332", ".22."];
const SPRING_GLOVE = [".aaa..", "aAAAa.", "aAAAAa", "aAAAAa", ".aaaaa", "..www."];
const BOX = ["yyyyyyyyy", "yVVVaaavy", "yVyVaaavy", "yVVVaayvy", "yaaaVVVvy", "yaayVVVvy", "yyyyyyyyy"];
const FISH = [
  "......44......3.",
  "...44444443..33.",
  ".444444444433332",
  "4wk4434343433332",
  "44444343433333..",
  ".4www4444333.32.",
  "...wwwww33....2.",
];
const MARCHER = [
  ["..w..", ".kkk.", ".aaa.", ".ooo.", "aaaaa", "yaAay", ".aaa.", ".ooo.", ".o.o.", "kk.k."],
  ["..w..", ".kkk.", ".aaa.", ".ooo.", "aaaaa", "yaAay", ".aaa.", ".ooo.", ".o.o.", "k.kk."],
];
const KNIGHT = [
  [
    "......C..........",
    ".....TTT......4..",
    ".....SkS.....444.",
    "....4TTT4...4k44.",
    "....TTTTTTTTTTTTTw",
    "....cCCc...444...",
  ].map((r) => r.padEnd(18, ".").slice(0, 18)),
]
  .flat()
  .concat(
    [
      "4..44444444444...",
      ".4444444444443...",
      "..44444444443....",
      "..44.43..4.44....",
      ".44...4...4..4...",
      "4......4...4..4..",
    ].map((r) => r.padEnd(18, ".")),
  );
const TREX = [
  "......44444444444...",
  "....444444444444443.",
  "...4444kkk4444444433",
  "..44444kkk4444444k43",
  "..444444444444444443",
  ".4444444444444444433",
  ".444444w.w.w.w.w.w..",
  ".44443..............",
  ".4443...............",
  "44443w.w.w.w.w.w....",
  "4444444444444444....",
  "44433333333333......",
  "4443................",
  "44443...............",
];
const INK_TIGER = [
  "..................k..k",
  "k.................kkkkk",
  "kk...............kkwkwk",
  ".kk......k..k..kkkkkkkk",
  "..kkkkkkkkkkkkkkkk.kkwk",
  "...kkk.kk.kkk.kkkkkkkk.",
  "...kk.kkk.kk.kkk.kkk...",
  "..kkkkkkkkkkkkkkkkk....",
  ".kkk.kkk.....kkk.kkk...",
  "kkk...kk......kk...kkk.",
  "k......kk......kk....kk",
].map((r) => r.padEnd(23, "."));
const EAGLE = [
  [
    "44..................33",
    ".4444............3333.",
    "..44444........33333..",
    "...444444....333333...",
    "....4444444433333.....",
    "......44wwww333.......",
    "........wkkw..........",
    ".........yy...........",
    "........44333.........",
    ".......4.433.3........",
  ],
  [
    "......................",
    "......................",
    "........wwww..........",
    "...44444wkkw33333.....",
    ".44444444yy44333333...",
    "444444.444433.333333..",
    "444.....4433....33333.",
    "44.....4.433.3.....33.",
    "4....................3",
    "......................",
  ],
];
const DRAGON_HEAD = [
  "..y...y.....",
  "..yy.yy.....",
  ".aaaaaaa....",
  "aaAkAAAAaay.",
  "aAAAAAAAAAAy",
  "aaAAAAwwwww.",
  "yaaAAaaa....",
  ".y.aAAAAAAy.",
  "..y.wwwww...",
];
// A ship seen from the side. s is how much of its sails is out
function ship(K, x, y, s, t) {
  for (let j = 0; j < 9; j++)
    K.r(x - 22 + j * 1.1, y + j, 46 - j * 2.6, 1, j < 2 ? "#ffc34f" : j % 3 ? "#573c2b" : "#38261d");
  for (const [dx, tall] of [
    [-11, 26],
    [3, 32],
    [15, 22],
  ]) {
    K.r(x + dx, y - tall, 1, tall, "#7b573d");
    for (let j = 0; j < tall - 7; j++) {
      const w = (6 + Math.sin((j / (tall - 7)) * 3.14) * 3) * s;
      K.r(
        x + dx - w,
        y - tall + 2 + j,
        w * 2 + Math.sin(t / 200) * 1.5,
        1,
        j % 8 === 7 ? "#8d98a8" : "#2a2838",
      );
    }
  }
  K.r(x + 2, y - 23, 5, 4, "#eef2f6");
  K.r(x + 3, y - 22, 1, 1, "#14121f");
  K.r(x + 5, y - 22, 1, 1, "#14121f");
  for (let i = 0; i < 5; i++) K.r(x - 13 + i * 7, y + 3, 3, 3, "#14121f");
}
// An hourglass. q is how much of the sand has run through
function hourglass(K, x, y, r, q, t) {
  for (let j = -r; j <= r; j++) {
    const w = (Math.abs(j) / r) ** 0.8 * r * 0.62 + 1;
    K.r(x - w, y + j, w * 2, 1, "#24406a");
    const full = j < 0 ? -j / r < 1 - q : j / r > 1 - q * 0.9;
    if (full) K.r(x - w + 1, y + j, w * 2 - 2, 1, j % 3 ? "#ffc34f" : "#ffe9a0");
    K.r(x - w, y + j, 1, 1, "#9fe3ee");
    K.r(x + w - 1, y + j, 1, 1, "#3f9ec0");
  }
  if (q < 1) K.r(x, y, 1, r, Math.floor(t / 60) % 2 ? "#ffe9a0" : "#ffc34f");
  for (const d of [-1, 1]) {
    K.r(x - r * 0.75, y + d * (r + 1) - 1, r * 1.5, 3, "#bd8c43");
    K.r(x - r * 0.75, y + d * (r + 1) - 1, r * 1.5, 1, "#ffe9a0");
  }
}
// One arm of something in the deep. q is how much of it is out of the water, lean is which way it curls
function tentacle(K, x, floor, tall, q, lean, t) {
  for (let j = 0; j < tall * q; j++) {
    const z = j / tall,
      w = 5 * (1 - z) + 1,
      X = x + lean * z * z * tall * 0.55 + Math.sin(j / 7 - t / 190) * z * 6;
    K.r(X - w / 2, floor - j, w, 1, "#7d2a4f");
    K.r(X - w / 2, floor - j, Math.max(1, w * 0.4), 1, "#c24a7a");
    if (j % 4 === 1 && w > 2) K.r(X + w / 2 - 1, floor - j, 1, 1, "#f3c0d4");
  }
}
// Fireworks: q from 0 to 1 is from the burst to the last sparks
function firework(K, x, y, q, r, col) {
  if (q <= 0 || q >= 1) return;
  for (let i = 0; i < 18; i++) {
    const a = i * 0.349,
      d = fxOut(q) * r * (i % 2 ? 1 : 0.62);
    K.r(
      x + Math.cos(a) * d,
      y + Math.sin(a) * d + q * q * 7,
      q > 0.6 ? 1 : 2,
      q > 0.6 ? 1 : 2,
      q > 0.75 && i % 3 ? "#7d2a27" : i % 3 ? col : "#ffffff",
    );
  }
}
// The sea along the bottom, n high
function sea(K, n, t, a = "#1f5a78", b = "#3f9ec0") {
  for (let x = 0; x < K.W; x++) {
    const y = K.H - 3 - n + Math.sin(x / 6 + t / 240) * 1.6 + Math.sin(x / 2.7 - t / 170);
    K.r(x, y, 1, K.H - y - 2, a);
    K.r(x, y, 1, 1, x % 9 < 3 ? "#ffffff" : b);
  }
}
// The same attack or move's shape for every set below
const classMove = (id, cls, tier, name, move, k, c, fall, draw, snd) =>
  SETS.push({
    id,
    cls,
    tier,
    name,
    move,
    kit: { hat: k + "_hat", armor: k + "_arm", held: k + "_wep" },
    c,
    fall,
    draw,
    snd,
  });
const weapon = (k, c, fall, draw, snd, more = {}) => (WEAPONS[k + "_wep"] = { c, fall, draw, snd, ...more });

// ==================== Bronze ====================
weapon(
  "m5",
  ["#744a94", "#ffffff"],
  "dusk",
  (K, p, h, f, t) => {
    // a crow off the staff
    const s = fxCl(p, 0.2, 1);
    if (s > 0) K.raven(...onWay(h, f, s, 14, 9, -10), t, "#0b0a12");
    for (let i = 1; i < 6; i++)
      if (s - i * 0.07 > 0) K.r(...onWay(h, f, s - i * 0.07, 14, 9, -9), 1, 1, "#744a94");
  },
  (K, t, at) => VOICE.screech(K, t + at * 0.3, 1.2),
);
classMove(
  "mage5",
  "Mage",
  1,
  "Hexer",
  "Murder of Crows",
  "m5",
  ["#744a94", "#ffffff"],
  "dusk",
  (K, p, h, f, t, back) => {
    if (back) return;
    for (let i = 0; i < 14; i++) {
      const s = fxCl(p, 0.05 + fxHash(i) * 0.4, 0.6 + fxHash(i) * 0.4);
      if (s <= 0 || s >= 1) continue;
      K.raven(
        fxMix(-10 - i * 2, f.x + Math.cos(i + t / 200) * 9, s),
        fxMix(6 + fxHash(i + 5) * 22, f.y + Math.sin(i * 2 + t / 150) * 7, s),
        t + i * 60,
        i % 3 ? "#0b0a12" : "#321c44",
      );
    }
  },
  (K, t, at) => [0.2, 0.45, 0.7].forEach((k, i) => VOICE.screech(K, t + at * k, 1 + i * 0.15)),
);

weapon(
  "f5",
  ["#3f9ec0", "#ffffff"],
  "Starfarer",
  (K, p, h, f) => {
    const s = fxCl(p, 0.25, 1);
    if (s <= 0) return;
    const [x, y] = onWay(h, f, s, 13);
    drawPiece(K, "f5_wep", x, y, 1, false, Math.floor(s * 13) * (Math.PI / 4));
    for (let i = 0; i < 5; i++)
      K.r(
        x - 3 - fxHash(i + Math.floor(s * 30)) * 9,
        y + fxHash(i + 4) * 6 - 3,
        1,
        1,
        i % 2 ? "#ffffff" : "#3f9ec0",
      );
  },
  (K, t, at) => [0.4, 0.6, 0.8].forEach((k) => VOICE.clank(K, t + at * k, 1.5)),
);
classMove(
  "starfarer5",
  "Starfarer",
  1,
  "Mechanic",
  "Scrap Drop",
  "f5",
  ["#b4c0cf", "#ffffff"],
  "Tactician",
  (K, p, h, f, t, back, W, H) => {
    if (back) return;
    // nuts, bolts, and a crate
    for (let i = 0; i < 16; i++) {
      const s = fxIn(fxCl(p, 0.1 + i * 0.04, 0.34 + i * 0.04)),
        x = f.x - 18 + fxHash(i) * 36,
        y = fxMix(-6, H - 6 - fxHash(i + 3) * 4, s);
      if (s <= 0) continue;
      if (i % 2) K.ring(x, y, 2, i % 4 === 1 ? "#b4c0cf" : "#bd8c43", 1, 1);
      else (K.r(x, y, 1, 5, "#7c8aa0"), K.r(x - 1, y, 3, 1, "#b4c0cf"));
    }
    const s = fxIn(fxCl(p, 0.74, 1));
    if (s > 0)
      drawBig(
        K,
        ["3333333", "3422243", "3242423", "3224223", "3242423", "3422243", "3333333"],
        f.x,
        fxMix(-12, f.y, s),
        2,
        ["#38261d", "#573c2b", "#7b573d", "#a57a50"],
      );
  },
  (K, t, at) =>
    [0.3, 0.42, 0.54, 0.66, 0.78].forEach((k, i) => VOICE.clank(K, t + at * k, 1 + (i % 3) * 0.3)),
);

weapon(
  "s5",
  ["#66895a", "#ffffff"],
  "Wanderer",
  (K, p, h, f) => {
    const s = fxCl(p, 0.1, 0.7),
      g = fxOut(fxCl(p, 0.55, 1));
    for (let i = 0; i < 40; i++) {
      const z = (fxHash(i) + p * 2) % 1;
      if (z < s) K.r(...onWay(h, f, z, 9 + fxHash(i + 3) * 5, 11, 0), 1, 2, i % 3 ? "#3f9ec0" : "#9fe3ee");
    }
    for (let i = 0; i < 5; i++) {
      const n = (5 + (i % 3) * 3) * g,
        x = f.x - 12 + i * 6;
      K.r(x, f.y + 11 - n, 1, n, "#66895a");
      if (g > 0.6)
        (K.r(x - 1, f.y + 10 - n, 3, 3, ["#ad4332", "#ffc34f", "#a47fc4"][i % 3]),
          K.r(x, f.y + 11 - n, 1, 1, "#ffffff"));
    }
  },
  (K, t, at) => K.noise({ t: t + at * 0.1, d: at * 0.8, v: 0.18, f: 2600, to: 4200 }),
);
classMove(
  "sage5",
  "Sage",
  1,
  "Gardener",
  "Spring Rain",
  "s5",
  ["#66895a", "#ffffff"],
  "Wanderer",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0, 0.3)),
      g = fxOut(fxCl(p, 0.5, 1));
    if (back) {
      for (let i = 0; i < 7; i++)
        K.ball(f.x - 20 + i * 7, 8 + Math.abs(i - 3), 6 * q, i % 2 ? "#7c8aa0" : "#b4c0cf");
      return;
    }
    for (let i = 0; i < 26 && p < 0.92; i++) {
      const z = (fxHash(i) + t / 420) % 1;
      if (q >= 1) K.r(f.x - 24 + fxHash(i + 7) * 48, 12 + z * (H - 16), 1, 3, "#3f9ec0");
    }
    for (let i = 0; i < 9; i++) {
      const n = (9 + ((i * 5) % 12)) * g,
        x = f.x - 24 + i * 6;
      K.r(x, H - 3 - n, 1, n, "#446040");
      K.r(x + (i % 2 ? 1 : -2), H - 3 - n * 0.5, 2, 1, "#93b56a");
      if (g > 0.5)
        (K.ball(x + 0.5, H - 3 - n, 2.4 * g, ["#d34f6a", "#ffc34f", "#a47fc4", "#eef2f6"][i % 4]),
          K.r(x, H - 4 - n, 1, 1, "#ffe9a0"));
    }
  },
  (K, t, at) => (
    K.noise({ t, d: at * 0.9, v: 0.2, f: 4600, to: 3800 }),
    tune(K, t + at * 0.5, "D5 F5 A5 D6", at * 0.1, 0.08, "triangle")
  ),
);

weapon(
  "c5",
  ["#ffc34f", "#ffffff"],
  "Scholar",
  (K, p, h, f, t) => {
    for (let i = 0; i < 9; i++) {
      const s = fxCl(p, 0.1 + i * 0.03, 0.7 + i * 0.03),
        [x, y] = onWay(h, f, s, 6);
      if (s > 0) drawArt(K, BEE, x + Math.cos(t / 90 + i * 2) * 5, y + Math.sin(t / 70 + i) * 6, 1, false);
    }
  },
  (K, t, at) =>
    K.tone({ t: t + at * 0.1, f: 210, to: 260, d: at * 0.9, v: 0.14, wave: 0.5, wobble: 28, fall: false }),
);
classMove(
  "scholar5",
  "Scholar",
  1,
  "Beekeeper",
  "Kick the Hive",
  "c5",
  ["#ffc34f", "#ffffff"],
  "Scholar",
  (K, p, h, f, t, back, W, H) => {
    if (back) return;
    const s = fxIn(fxCl(p, 0.12, 0.42)),
      out = fxCl(p, 0.42, 1);
    if (p < 0.5) drawArt(K, HIVE, f.x, fxMix(-10, f.y - 14, s), 2);
    for (let i = 0; i < 24 && out > 0; i++) {
      const a = i * 1.3 + t / 130,
        r = 6 + fxHash(i) * 17 * (1 - out * 0.5);
      drawArt(K, BEE, f.x + Math.cos(a) * r, f.y - 3 + Math.sin(a * 1.3) * r * 0.7, 1, Math.cos(a) < 0);
    }
  },
  (K, t, at) => (
    thud(K, t + at * 0.42, 0.2),
    K.tone({ t: t + at * 0.44, f: 190, to: 300, d: at * 0.55, v: 0.18, wave: 0.5, wobble: 34, fall: false })
  ),
);

weapon(
  "h5",
  ["#7c8aa0", "#ffffff"],
  "Chronicler",
  (K, p, h, f) => {
    for (let i = 0; i < 4; i++) {
      const s = fxCl(p, 0.28 + i * 0.07, 0.78 + i * 0.07);
      if (s <= 0 || s >= 1) continue;
      drawBig(K, ROCK, ...onWay(h, f, s, 14 + i * 4, 10, 6), 1, ["#2e3645", "#4d596d", "#7c8aa0", "#b4c0cf"]);
    }
    if (p < 0.34) spray(K, h.x + 11, h.y + 9, p * 3, 7, ["#ffc34f", "#ffffff"], 6, 1);
  },
  (K, t, at) => [0.1, 0.25].forEach((k) => VOICE.clank(K, t + at * k, 1.8)),
);
classMove(
  "chronicler5",
  "Chronicler",
  1,
  "Miner",
  "Cave-In",
  "h5",
  ["#7c8aa0", "#ffffff"],
  "Tactician",
  (K, p, h, f, t, back, W, H) => {
    if (back) {
      // a roof of rock, and teeth hanging from it
      const q = fxOut(fxCl(p, 0, 0.3));
      for (let x = 0; x < W; x++)
        K.r(x, 0, 1, (6 + Math.abs(((x * 7) % 11) - 5)) * q, x % 5 ? "#2e3645" : "#4d596d");
      return;
    }
    for (let i = 0; i < 13; i++) {
      const s = fxIn(fxCl(p, 0.3 + i * 0.04, 0.5 + i * 0.04)),
        x = f.x - 20 + ((i * 17) % 41);
      if (s > 0)
        drawBig(K, ROCK, x, fxMix(4, H - 6 - (i % 3) * 4, s), i % 3 === 0 ? 2 : 1, [
          "#2e3645",
          "#4d596d",
          "#7c8aa0",
          "#b4c0cf",
        ]);
    }
    if (p > 0.25) for (let i = 0; i < 12; i++) K.r(fxHash(i) * W, (t / 9 + i * 11) % H, 1, 1, "#7c8aa0");
  },
  (K, t, at) => [0.45, 0.6, 0.75, 0.9].forEach((k) => thud(K, t + at * k, 0.26)),
);

weapon(
  "b5",
  ["#d34f6a", "#ffffff"],
  "Bard",
  (K, p, h, f, t) => {
    const go = fxCl(p, 0.45, 1),
      col = ["#d34f6a", "#744a94", "#ffc34f"];
    for (let i = 0; i < 3; i++) {
      const s = fxCl(go, i * 0.15, 0.7 + i * 0.15),
        a = t / 150 + i * 2.09;
      if (s >= 1) continue;
      const x = fxMix(h.x + 4 + Math.cos(a) * 9, f.x, s),
        y = fxMix(h.y - 14 + Math.sin(a) * 7, f.y, s) - Math.sin(s * 3.14) * 12;
      K.ball(x, y, 2.4, col[i]);
      K.r(x - 1, y - 1, 1, 1, "#ffffff");
    }
  },
  (K, t, at) => tune(K, t + at * 0.05, "A5 C6 D6 C6 A5 D6", at * 0.13, 0.07, "triangle"),
);
classMove(
  "bard5",
  "Bard",
  1,
  "Jester",
  "Jack in the Box",
  "b5",
  ["#d34f6a", "#ffe9a0"],
  "Bard",
  (K, p, h, f, t, back, W, H) => {
    if (back) return;
    const x0 = f.x - 30,
      y0 = H - 10,
      s = fxOut(fxCl(p, 0, 0.2)),
      shake = p > 0.3 && p < 0.74 ? Math.sin(t / 28) * p * 2 : 0,
      pop = fxOut(fxCl(p, 0.76, 1));
    drawArt(K, BOX, x0 + shake, fxMix(H + 8, y0, s), 1.999);
    if (pop <= 0) return;
    // on a very long spring
    for (let i = 0; i < 26; i++) {
      const z = i / 26;
      K.r(
        fxMix(x0, f.x - 4, z * pop),
        fxMix(y0 - 8, f.y, z * pop) + Math.sin(i * 1.3) * 3,
        2,
        2,
        i % 2 ? "#b4c0cf" : "#7c8aa0",
      );
    }
    drawArt(K, SPRING_GLOVE, fxMix(x0, f.x, pop), fxMix(y0 - 8, f.y, pop), 2, false, 1.57);
    spray(K, x0, y0 - 9, pop, 16, ["#ffc34f", "#744a94", "#d34f6a", "#9fe3ee"], 14, 2);
  },
  (K, t, at) => (
    tune(K, t, "D5 G5 D5 G5 D5 G5 A5 B5 C6", at * 0.08, 0.08, "triangle"),
    hum(K, t + at * 0.76, 200, 900, 0.3, 0.16, 0.25)
  ),
);

weapon(
  "t5",
  ["#b4c0cf", "#ffffff"],
  "Chronicler",
  (K, p, h, f) => {
    // two long thrusts
    for (const at of [0.25, 0.68]) {
      const s = fxCl(p, at, at + 0.3),
        z = Math.sin(s * 3.14);
      if (s > 0 && s < 1)
        spear(K, fxMix(h.x - 6, f.x - 12, z), h.y - 1, Math.atan2(f.y - h.y, f.x - h.x), "#b4c0cf");
    }
  },
  (K, t, at) => [0.35, 0.8].forEach((k) => swish(K, t + at * k, 0.3, 1500)),
);
classMove(
  "tactician5",
  "Tactician",
  1,
  "Pikeman",
  "Phalanx",
  "t5",
  ["#4f74c9", "#ffffff"],
  "Chronicler",
  (K, p, h, f, t, back, W, H) => {
    // three rows of pikes come down level, then walk forward
    const low = fxOut(fxCl(p, 0.1, 0.45)),
      go = fxIn(fxCl(p, 0.55, 1));
    for (let i = 0; i < 6; i++) {
      if ((i % 2 === 0) !== back) continue;
      const y = H - 10 - i * 5;
      spear(K, fxMix(-6 + (i % 3) * 9, f.x - 16 + (i % 3) * 3, go), y, fxMix(-1.4, 0, low), "#eef2f6");
      if (low > 0.8) drawArt(K, SHIELD, fxMix(-14 + (i % 3) * 9, f.x - 32 + (i % 3) * 3, go), y + 1, 1);
    }
  },
  (K, t, at) =>
    [0.1, 0.55, 0.66, 0.77, 0.88].forEach((k) =>
      K.tone({ t: t + at * k, f: 95, to: 55, d: 0.13, v: 0.34, wave: "triangle" }),
    ),
);

weapon(
  "w5",
  ["#9fe3ee", "#ffffff"],
  "Wanderer",
  (K, p, h, f) => {
    const s = fxCl(p, 0.12, 0.6),
      tug = fxBump(p, 0.7, 1),
      [x, y] = onWay(h, f, s, 26, 12, -10);
    for (let i = 0; i < 40; i++) {
      const z = i / 40;
      K.r(
        fxMix(h.x + 12, x, z),
        fxMix(h.y - 11, y, z) - Math.sin(z * 3.14) * (s < 1 ? 8 : 3 - tug * 6),
        1,
        1,
        "#eef2f6",
      );
    }
    K.r(x, y, 1, 4, "#b4c0cf");
    K.r(x - 2, y + 3, 3, 1, "#b4c0cf");
    if (tug > 0) spray(K, x, y, tug, 9, ["#9fe3ee", "#ffffff"], 8, 1);
  },
  (K, t, at) => {
    for (let i = 0; i < 9; i++)
      K.tone({ t: t + at * (0.62 + i * 0.04), f: 1300, d: 0.02, v: 0.12, wave: 0.5 });
    swish(K, t + at * 0.12, 0.2, 1800);
  },
);
classMove(
  "wanderer5",
  "Wanderer",
  1,
  "Angler",
  "The Big One",
  "w5",
  ["#9fe3ee", "#ffffff"],
  "Wanderer",
  (K, p, h, f, t, back, W, H) => {
    if (back) return;
    // up out of nowhere, over the hero, and down
    const s = fxCl(p, 0.3, 1),
      x = fxMix(h.x - 16, f.x, s),
      y = s > 0 ? fxMix(H + 8, f.y, s) - Math.sin(s * 3.14) * 46 : H + 20;
    if (p < 0.34)
      for (let i = 0; i < 30; i++)
        K.r(
          fxMix(h.x + 12, h.x - 14, i / 30),
          fxMix(h.y - 11, H - 4, i / 30) + Math.sin(t / 40 + i) * p * 4,
          1,
          1,
          "#eef2f6",
        );
    drawBig(K, FISH, x, y, 2, ["#1f5a78", "#3f9ec0", "#7bc0d8", "#b8e8f0"], true);
    for (let i = 0; i < 12 && s > 0 && s < 1; i++)
      K.r(x + (fxHash(i) - 0.5) * 26, y + 8 + ((t / 14 + i * 5) % 20), 1, 2, "#9fe3ee");
  },
  (K, t, at) => (
    K.noise({ t: t + at * 0.3, d: 0.4, v: 0.34, f: 900, to: 3000 }),
    hum(K, t + at * 0.3, 160, 520, at * 0.35, 0.16)
  ),
);

// ==================== Silver ====================
weapon(
  "m6",
  ["#9fe3ee", "#ffffff"],
  "freeze",
  (K, p, h, f, t) => {
    // icicles form in the air and fall one by one
    for (let i = 0; i < 7; i++) {
      const q = fxCl(p, 0.05 + i * 0.03, 0.35 + i * 0.03),
        s = fxIn(fxCl(p, 0.45 + i * 0.05, 0.68 + i * 0.05)),
        x = f.x - 18 + i * 6,
        y = fxMix(f.y - 34 - (i % 2) * 5, f.y + 4, s);
      if (s >= 1)
        spray(K, x, f.y + 5, fxCl(p, 0.68 + i * 0.05, 0.8 + i * 0.05), 7, ["#ffffff", "#9fe3ee"], 5, 1);
      else
        for (let j = 0; j < 12 * q; j++)
          K.r(x - (12 - j) / 6, y - 6 + j, Math.max(1, (12 - j) / 3), 1, j % 4 ? "#9fe3ee" : "#ffffff");
    }
    for (let i = 0; i < 14; i++) K.r(fxHash(i) * K.W, (t / 26 + i * 9) % K.H, 1, 1, "#ffffff");
  },
  (K, t, at) => (
    tune(K, t, "A5 C6 E6 G6", at * 0.08, 0.06, 0.125),
    [0.66, 0.76, 0.86, 0.96].forEach((k) => K.noise({ t: t + at * k, d: 0.07, v: 0.26, f: 5200, to: 2200 }))
  ),
);
classMove(
  "mage6",
  "Mage",
  2,
  "Frostcaller",
  "Deep Freeze",
  "m6",
  ["#9fe3ee", "#ffffff"],
  "freeze",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0.1, 0.62));
    if (back) {
      veil(K, "20,40,70", 0.5 * fxCl(p, 0, 0.2));
      // ice climbs up behind
      for (let i = 0; i < 9; i++)
        crystal(K, f.x - 30 + i * 7.5, H - 3, (22 + ((i * 13) % 22)) * q, (i - 4) * 2);
      return;
    }
    // and the ground freezes from the hero's feet outward
    for (let x = h.x; x < fxMix(h.x, W, q); x++)
      K.r(x, H - 5 - (x % 5 === 0 ? 2 : 0), 1, 3, x % 4 ? "#9fe3ee" : "#ffffff");
    const s = fxCl(p, 0.62, 0.95);
    if (s > 0) {
      K.c.globalAlpha = 0.82;
      for (let j = 0; j < 34 * s; j++)
        K.r(
          f.x - 15 + Math.abs((j % 6) - 3) * 0.4,
          H - 4 - j,
          30 - (j > 26 ? (j - 26) * 3 : 0),
          1,
          j % 7 ? "#7bcbe0" : "#c8f2fa",
        );
      K.c.globalAlpha = 1;
      for (let j = 0; j < 26 * s; j++) K.r(f.x - 9 + j * 0.3, H - 8 - j, 2, 1, "#ffffff");
    }
    for (let i = 0; i < 40; i++) {
      const z = (fxHash(i) + t / 1300) % 1;
      K.r((fxHash(i + 4) * W + z * 30) % W, z * H, 1 + (i % 2), 1 + (i % 2), i % 3 ? "#ffffff" : "#9fe3ee");
    }
  },
  (K, t, at) => (
    K.noise({ t, d: at, v: 0.3, f: 900, to: 4200 }),
    tune(K, t + at * 0.2, "D5 F5 A5 C6 E6 A6", at * 0.1, 0.07, 0.125)
  ),
);

weapon(
  "f6",
  ["#e8503f", "#ffffff"],
  "Starfarer",
  (K, p, h, f, t) => {
    for (let i = 0; i < 9; i++) {
      const s = fxCl(p, 0.15 + i * 0.075, 0.34 + i * 0.075),
        y1 = f.y - 7 + ((i * 5) % 15);
      if (s > 0 && s < 1) {
        const x = fxMix(h.x + 17, f.x, s),
          y = fxMix(h.y, y1, s);
        K.r(x - 8, y, 9, 2, "#ad4332");
        K.r(x - 4, y, 6, 1, "#ffffff");
      }
      const q = fxCl(p, 0.34 + i * 0.075, 0.44 + i * 0.075);
      if (q > 0 && q < 1) spray(K, f.x, y1, q, 8, ["#e8503f", "#ffe9a0"], 5, 1);
    }
    if (Math.floor(t / 60) % 2 && p < 0.85) K.ball(h.x + 18, h.y + 0.5, 2, "#ffe9a0");
  },
  (K, t, at) => {
    for (let i = 0; i < 9; i++)
      K.tone({ t: t + at * (0.15 + i * 0.075), f: 1500, to: 380, d: 0.08, v: 0.13, wave: 0.5 });
  },
);
classMove(
  "starfarer6",
  "Starfarer",
  2,
  "Bounty Hunter",
  "Drone Swarm",
  "f6",
  ["#e8503f", "#ffffff"],
  "Starfarer",
  (K, p, h, f, t, back, W, H) => {
    const drone = (i) => {
      const q = fxOut(fxCl(p, i * 0.04, 0.3 + i * 0.04)),
        a = i * 1.047 + t / 620;
      return [fxMix(-14, f.x + Math.cos(a) * 30, q), fxMix(6, f.y - 10 + Math.sin(a) * 15, q), Math.sin(a)];
    };
    if (back) veil(K, "24,10,16", 0.4 * fxCl(p, 0, 0.2));
    for (let i = 0; i < 6; i++) {
      const [x, y, d] = drone(i);
      if (d < 0 !== back) continue;
      K.r(x - 4, y - 3, 9, 1, Math.floor(t / 50 + i) % 2 ? "#b4c0cf" : "#4d596d");
      K.ball(x, y, 2.6, "#4d596d");
      K.r(x - 1, y - 1, 3, 2, "#e8503f");
      K.r(x - 3, y + 2, 1, 2, "#7c8aa0");
      K.r(x + 3, y + 2, 1, 2, "#7c8aa0");
    }
    if (back || p < 0.42) return;
    // each fires in turn, and then all at once
    for (let i = 0; i < 6; i++) {
      const [x, y] = drone(i);
      if (p > 0.84 || Math.floor((p - 0.42) * 40) % 6 === i) {
        K.line(x, y, f.x, f.y, "#ad4332", 2);
        K.line(x, y, f.x, f.y, "#ffc9b8", 1);
        K.ball(f.x + (fxHash(i) - 0.5) * 10, f.y + (fxHash(i + 3) - 0.5) * 10, 2.5, "#ffe9a0");
      }
    }
  },
  (K, t, at) => {
    hum(K, t, 150, 230, at, 0.1, 0.5);
    for (let i = 0; i < 16; i++)
      K.tone({
        t: t + at * (0.42 + i * 0.026),
        f: 1700 - (i % 3) * 200,
        to: 500,
        d: 0.06,
        v: 0.1,
        wave: 0.5,
      });
  },
);

weapon(
  "s6",
  ["#3f9ec0", "#ffffff"],
  "Sage",
  (K, p, h, f, t) => {
    // a stream with a mind of its own
    const s = fxCl(p, 0.1, 0.85);
    for (let i = 0; i < 90 * s; i++) {
      const z = i / 90,
        [x, y] = onWay(h, f, z, 10, 9, -10),
        w = 2 + z * 4;
      K.r(
        x,
        y + Math.sin(z * 14 - t / 90) * 7 * fxBump(z, 0, 1.2) - w / 2,
        2,
        w,
        i % 7 < 2 ? "#ffffff" : i % 3 ? "#3f9ec0" : "#1f5a78",
      );
    }
    const q = fxCl(p, 0.82, 1);
    if (q > 0) spray(K, f.x, f.y, q, 20, ["#9fe3ee", "#ffffff", "#3f9ec0"], 20, 2);
  },
  (K, t, at) => K.noise({ t: t + at * 0.1, d: at, v: 0.36, f: 500, to: 2600 }),
);
classMove(
  "sage6",
  "Sage",
  2,
  "River Monk",
  "Leap of the Koi",
  "s6",
  ["#3f9ec0", "#ffffff"],
  "Sage",
  (K, p, h, f, t, back, W, H) => {
    const n = 7 * fxOut(fxCl(p, 0, 0.3)),
      s = fxCl(p, 0.38, 1),
      g = GEAR_BY.koi,
      x = fxMix(h.x - 20, f.x, s),
      y = fxMix(H + 10, f.y, s) - Math.sin(s * 3.14) * 46;
    if (back) {
      veil(K, "10,34,58", 0.45 * fxCl(p, 0, 0.2));
      K.ball(W * 0.5, 15, 10 * fxOut(fxCl(p, 0, 0.3)), "#f2ecd0");
      return;
    }
    if (s > 0) {
      for (let i = 0; i < 26; i++)
        K.r(x - 8 - fxHash(i) * 26, y + 4 + fxHash(i + 3) * 20, 2, 2, i % 3 ? "#9fe3ee" : "#ffffff");
      const a = Math.cos(s * 3.14) * -0.9;
      drawArt(K, Math.floor(t / 120) % 2 ? g.art : g.art2, x, y, 4, false, a);
    }
    sea(K, n, t);
    if (s > 0 && s < 0.35) spray(K, h.x - 14, H - n - 3, s * 2.8, 20, ["#ffffff", "#9fe3ee"], 14, 2);
  },
  (K, t, at) => (
    K.noise({ t, d: at * 0.4, v: 0.3, f: 260, to: 700, kind: "lowpass" }),
    K.noise({ t: t + at * 0.38, d: 0.5, v: 0.42, f: 900, to: 3600 }),
    tune(K, t + at * 0.4, "D5 A5 D6 F6", at * 0.12, 0.09, "triangle")
  ),
);

weapon(
  "c6",
  ["#8ea2ff", "#ffffff"],
  "Scholar",
  (K, p, h, f, t) => {
    // find a star, then let it out of the telescope
    const q = fxCl(p, 0, 0.45),
      s = fxCl(p, 0.5, 0.94),
      x0 = h.x + 13,
      y0 = h.y - 5;
    if (q < 1) {
      for (let i = 0; i < 12; i++)
        K.r(
          fxMix(K.W * 0.8, x0, (i / 12 + p * 2) % 1),
          fxMix(2, y0, (i / 12 + p * 2) % 1),
          2,
          1,
          i % 2 ? "#8ea2ff" : "#ffffff",
        );
      K.spark(K.W * 0.8, 4, 2 + (Math.floor(t / 90) % 2), "#ffffff");
      K.ball(x0, y0, q * 3.4, "#8ea2ff");
    } else {
      for (let i = 12; i > 0; i--)
        if (s - i * 0.03 > 0)
          K.ball(
            fxMix(x0, f.x, s - i * 0.03),
            fxMix(y0, f.y, s - i * 0.03),
            3.4 - i * 0.26,
            i % 2 ? "#8ea2ff" : "#4f74c9",
          );
      const x = fxMix(x0, f.x, s),
        y = fxMix(y0, f.y, s);
      K.ball(x, y, 3.4, "#ffffff");
      K.spark(x, y, 6 + (Math.floor(t / 50) % 2) * 2, "#ffffff");
    }
  },
  (K, t, at) => (
    tune(K, t, "D6 F6 A6 D7", at * 0.1, 0.06, "triangle"),
    hum(K, t + at * 0.5, 900, 260, at * 0.5, 0.16, 0.25)
  ),
);
classMove(
  "scholar6",
  "Scholar",
  2,
  "Astronomer",
  "Eclipse",
  "c6",
  ["#ffc34f", "#ffffff"],
  "dusk",
  (K, p, h, f, t, back, W, H) => {
    const m = fxCl(p, 0.1, 0.6),
      dark = fxCl(p, 0.3, 0.6),
      s = fxCl(p, 0.7, 0.84),
      x = f.x,
      y = 16;
    if (back) {
      veil(K, "6,6,22", 0.3 + 0.55 * dark);
      starField(K, t, dark);
      if (dark >= 1)
        for (let i = 0; i < 20; i++) {
          const a = i * 0.314 + t / 2600,
            r = 15 + (i % 2) * 5 + Math.sin(t / 130 + i) * 1.5;
          K.line(
            x + Math.cos(a) * 12,
            y + Math.sin(a) * 12,
            x + Math.cos(a) * r,
            y + Math.sin(a) * r,
            i % 2 ? "#ffc34f" : "#fff3c4",
          );
        }
      K.ball(x, y, 13 * fxOut(fxCl(p, 0, 0.16)), dark < 1 ? "#ffc34f" : "#fff3c4");
      K.ball(fxMix(x + 44, x, fxOut(m)), y, 12, "#0b0a1a");
      return;
    }
    if (s > 0) {
      const n = (H - 4 - y) * s;
      for (let j = 0; j < n; j++) {
        const w = 2 + (j / (H - y)) * 9 + (Math.floor(t / 50) % 2);
        K.r(x - w - 2, y + j, w * 2 + 4, 1, "#3c2a78");
        K.r(x - w, y + j, w * 2, 1, "#ffc34f");
        K.r(x - w * 0.5, y + j, w, 1, "#ffffff");
      }
      K.ball(x, y, 12, "#0b0a1a");
      K.ring(x, y, 12.5, "#fff3c4", 1, 1);
    }
  },
  (K, t, at) => (
    hum(K, t, 110, 74, at * 0.7, 0.26),
    tune(K, t + at * 0.1, "D5 C#5 A4 D4", at * 0.14, 0.09, "triangle"),
    K.tone({ t: t + at * 0.7, f: 1500, to: 120, d: at * 0.4, v: 0.18, wave: 0.25 })
  ),
);

weapon(
  "h6",
  ["#eef2f6", "#ffffff"],
  "Chronicler",
  (K, p, h, f) => {
    // nothing, nothing, then one line
    const s = fxCl(p, 0.68, 0.76),
      q = fxCl(p, 0.76, 1);
    if (p < 0.68) {
      if (p > 0.4) K.spark(h.x + 9, h.y + 2, Math.round(fxBump(p, 0.4, 0.64) * 5), "#ffffff");
      return;
    }
    const x0 = f.x - 34,
      y0 = f.y + 9,
      x1 = f.x + 30,
      y1 = f.y - 12;
    K.line(x0, y0, fxMix(x0, x1, s), fxMix(y0, y1, s), "#8a2430", q > 0 ? Math.max(1, 4 - q * 4) : 4);
    K.line(x0, y0, fxMix(x0, x1, s), fxMix(y0, y1, s), "#ffffff", q > 0 ? 1 : 2);
    for (let i = 0; i < 12 && q > 0; i++)
      K.r(
        f.x - 24 + fxHash(i) * 50 + q * 8,
        f.y - 16 + fxHash(i + 3) * 20 + q * 12,
        2,
        1,
        i % 2 ? "#f3a0a4" : "#ffffff",
      );
  },
  (K, t, at) => (VOICE.clank(K, t + at * 0.42, 2), swish(K, t + at * 0.66, 0.44, 3000)),
  { leap: true },
);
classMove(
  "chronicler6",
  "Chronicler",
  2,
  "Ronin",
  "One Falling Petal",
  "h6",
  ["#c8403c", "#ffffff"],
  "Chronicler",
  (K, p, h, f, t, back, W, H) => {
    const s = fxCl(p, 0.7, 0.76),
      q = fxCl(p, 0.76, 1);
    if (back) {
      veil(K, "16,8,22", 0.75 * fxCl(p, 0, 0.3));
      K.ball(W / 2, 30, 25 * fxOut(fxCl(p, 0, 0.35)), "#c8403c");
      // a branch in bloom across the top
      for (let i = 0; i < 60 * fxCl(p, 0.1, 0.4); i++) {
        const y = 5 + Math.sin(i / 9) * 3 + i * 0.08;
        K.r(W - i * 1.5, y, 2, 2, "#38261d");
        if (i % 4 === 1) K.ball(W - i * 1.5, y + ((i % 8) - 3), 2.2, i % 3 ? "#f3a0a4" : "#ffd9dc");
      }
      return;
    }
    // one petal drifts down, and when it touches the blade
    if (p < 0.72)
      K.r(
        fxMix(W * 0.62, h.x + 12, fxCl(p, 0.2, 0.7)) + Math.sin(p * 20) * 5,
        fxMix(6, h.y, fxCl(p, 0.2, 0.7)),
        3,
        2,
        "#ffd9dc",
      );
    if (s > 0) {
      if (q < 0.25) veil(K, "0,0,0", 0.75);
      const y = f.y - 1;
      K.r(0, y - (q > 0 ? 0 : 1), W * s, q > 0 ? Math.max(1, 3 - q * 3) : 3, "#ffffff");
      if (q > 0.25)
        for (let i = 0; i < 44; i++)
          K.r(
            f.x + (fxHash(i) - 0.5) * 76 * q + Math.sin(t / 200 + i) * 4,
            f.y - 20 + fxHash(i + 7) * 34 + q * 8,
            2,
            1 + (i % 2),
            i % 3 ? "#f3a0a4" : "#ffffff",
          );
    }
  },
  (K, t, at) => (
    tune(K, t + at * 0.08, "D5 D#5 A5 G5", at * 0.15, 0.09, "triangle"),
    swish(K, t + at * 0.69, 0.5, 3400),
    VOICE.clank(K, t + at * 0.9, 1.6)
  ),
);

weapon(
  "b6",
  ["#ffc34f", "#ffffff"],
  "Bard",
  (K, p, h, f) => {
    for (let i = 0; i < 5; i++) {
      const s = fxCl(p, 0.06 + i * 0.13, 0.5 + i * 0.125);
      if (s <= 0 || s >= 1) continue;
      const [x, y] = onWay(h, f, s, 0, 10, 3),
        r = 4 + s * 15;
      for (let a = -1; a <= 1; a += 0.5 / r)
        for (let w = 0; w < 3; w++)
          K.r(
            x + Math.cos(a) * r * 0.7 + w,
            y + Math.sin(a) * r,
            1,
            1,
            w === 1 ? "#ffffff" : i % 2 ? "#ffc34f" : "#c8403c",
          );
    }
  },
  (K, t, at) =>
    [0.06, 0.19, 0.32, 0.45, 0.58].forEach((k, i) =>
      K.tone({ t: t + at * k, f: i % 2 ? 130 : 95, to: 45, d: 0.18, v: 0.42, wave: "triangle" }),
    ),
);
classMove(
  "bard6",
  "Bard",
  2,
  "Drum Major",
  "Big Parade",
  "b6",
  ["#ffc34f", "#ffffff"],
  "Bard",
  (K, p, h, f, t, back, W, H) => {
    if (back) {
      veil(K, "30,14,44", 0.35 * fxCl(p, 0, 0.2));
      // bunting
      for (let i = 0; i < W * fxCl(p, 0, 0.3); i++) {
        const y = 4 + Math.abs(Math.sin(i / 19)) * 7;
        K.r(i, y, 1, 1, "#eef2f6");
        if (i % 8 < 5)
          K.r(
            i,
            y + 1,
            1,
            5 - Math.abs((i % 8) - 2) * 2,
            ["#c8403c", "#ffc34f", "#3f9ec0"][Math.floor(i / 8) % 3],
          );
      }
      return;
    }
    // the whole band marches straight over the monster
    for (let i = 0; i < 11; i++) {
      const x = fxMix(-12, W + 62, fxCl(p, 0.1, 1.05)) - i * 10,
        step = Math.floor(t / 150 + i) % 2,
        y = H - 9 - (step ? 1 : 0) - (i % 2) * 5;
      if (x < -8 || x > W + 8) continue;
      drawArt(K, MARCHER[step], x, y, 1.0);
      if (i % 3 === 0) (K.ball(x + 3, y + 1, 3, "#eef2f6"), K.ring(x + 3, y + 1, 3, "#c8403c", 1, 1));
      if (i % 3 === 1) (K.r(x + 2, y - 2, 5, 1, "#ffc34f"), K.r(x + 6, y - 3, 2, 3, "#ffc34f"));
      if (i % 3 === 2) K.note(x + 2, y - 9 - ((t / 60 + i * 3) % 9), "#ffffff");
    }
    for (let i = 0; i < 30; i++) {
      const z = (fxHash(i) + t / 1500) % 1;
      K.r(
        fxHash(i + 3) * W,
        z * H,
        2,
        1 + (Math.floor(t / 90 + i) % 2),
        ["#c8403c", "#ffc34f", "#3f9ec0", "#eef2f6"][i % 4],
      );
    }
  },
  (K, t, at) => {
    for (let i = 0; i < 12; i++)
      K.noise({ t: t + at * (0.05 + i * 0.075), d: i % 4 ? 0.05 : 0.1, v: 0.24, f: 2400, to: 1500 });
    tune(K, t + at * 0.05, "D5 D5 F#5 A5 A5 F#5 A5 D6", at * 0.11, 0.1, 0.25);
  },
);

weapon(
  "t6",
  ["#7c8aa0", "#ffffff"],
  "dusk",
  (K, p, h, f) => {
    for (let i = 0; i < 6; i++) {
      const s = fxCl(p, 0.12 + i * 0.1, 0.42 + i * 0.1);
      if (s <= 0 || s >= 1) continue;
      const [x, y] = onWay(h, f, s, [16, -8, 7, 20, -4, 2][i]);
      drawPiece(K, "t6_wep", x, y, 1, false, s * 18);
      K.line(x - 9, y, x - 4, y, "#4d596d");
    }
  },
  (K, t, at) => {
    for (let i = 0; i < 6; i++) swish(K, t + at * (0.12 + i * 0.1), 0.24, 3200);
  },
);
classMove(
  "tactician6",
  "Tactician",
  2,
  "Spymaster",
  "Smoke and Mirrors",
  "t6",
  ["#8a96e0", "#ffffff"],
  "dusk",
  (K, p, h, f, t, back, W, H) => {
    const smoke = fxCl(p, 0, 0.28);
    if (back) {
      veil(K, "8,8,24", 0.6 * smoke);
      return;
    }
    // smoke where the hero stood
    for (let i = 0; i < 18; i++)
      K.ball(
        h.x + Math.cos(i * 0.9) * 15 * fxOut(smoke),
        h.y + 3 + Math.sin(i * 1.7) * 11 * smoke - smoke * 4,
        6 * Math.sin(Math.min(1, fxCl(p, 0, 0.55) * 1.1) * 3.14),
        i % 3 ? "#4d596d" : "#7c8aa0",
      );
    // shadows with lit eyes, each from its own side
    for (let i = 0; i < 6; i++) {
      const s = fxCl(p, 0.34 + i * 0.09, 0.48 + i * 0.09),
        a = [0.2, 2.9, -1.2, 3.6, -0.4, -2][i];
      if (s <= 0 || s >= 1) continue;
      const r = fxMix(44, -30, s),
        x = f.x + Math.cos(a) * r,
        y = f.y + Math.sin(a) * r * 0.6;
      K.c.globalAlpha = 0.9;
      K.ball(x - 1, y - 6, 4.6, "#8a96e0");
      K.ball(x, y - 6, 4, "#2b3164");
      for (let j = 0; j < 12; j++)
        (K.r(x - 2 - j * 0.35, y - 3 + j, 4 + j * 0.7, 1, "#2b3164"),
          K.r(x - 2 - j * 0.35, y - 3 + j, 1, 1, "#8a96e0"));
      K.r(x - 2, y - 7, 1, 1, "#c8403c");
      K.r(x + 1, y - 7, 1, 1, "#c8403c");
      K.c.globalAlpha = 1;
      K.line(f.x + Math.cos(a) * 24, f.y + Math.sin(a) * 15, x, y, "#ffffff", s > 0.5 ? 2 : 1);
    }
  },
  (K, t, at) => (
    K.noise({ t, d: 0.6, v: 0.36, f: 1800, to: 300 }),
    [0.4, 0.49, 0.58, 0.67, 0.76, 0.85].forEach((k) => swish(K, t + at * k, 0.34, 2600))
  ),
);

weapon(
  "w6",
  ["#ffc34f", "#ffffff"],
  "coins",
  (K, p, h, f) => {
    [
      [0.5, -2.4, 0.9],
      [0.64, 0.8, -2.5],
      [0.8, -1.9, 1.9],
    ].forEach(([at, a, b], i) => {
      const s = fxCl(p, at, at + 0.17);
      if (s > 0 && s < 1)
        cut(K, f.x - 2, f.y, 17 + i * 2, a, b, s, "#ffffff", i % 2 ? "#ffc34f" : "#b4c0cf", 5);
    });
  },
  (K, t, at) =>
    [0.5, 0.64, 0.8].forEach(
      (k) => (swish(K, t + at * k, 0.3, 1900), VOICE.clank(K, t + at * (k + 0.05), 1.7)),
    ),
  { leap: true },
);
classMove(
  "wanderer6",
  "Wanderer",
  2,
  "Corsair",
  "Broadside",
  "w6",
  ["#e8703f", "#fff3c4"],
  "Tactician",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0, 0.42)),
      x = fxMix(-50, W * 0.3, q),
      y = H - 24 + Math.sin(t / 260);
    if (back) {
      veil(K, "14,22,44", 0.55 * fxCl(p, 0, 0.2));
      K.ball(W * 0.8, 13, 8, "#f2ecd0");
      ship(K, x, y, 1, t);
      return;
    }
    for (let i = 0; i < 5; i++) {
      const at = 0.46 + i * 0.07,
        a = fxCl(p, at, at + 0.07),
        s = fxCl(p, at, at + 0.17),
        b = fxCl(p, at + 0.17, at + 0.34),
        x0 = x - 12 + i * 7,
        tx = f.x - 14 + ((i * 11) % 29),
        ty = f.y - 9 + ((i * 7) % 17);
      if (a > 0 && a < 1)
        (K.ball(x0 + 1, y + 4, (1 - a) * 5, "#ffe9a0"), K.ball(x0 + 2, y + 5 + a * 4, 2 + a * 3, "#7c8aa0"));
      if (s > 0 && s < 1)
        K.ball(fxMix(x0, tx, s), fxMix(y + 4, ty, s) - Math.sin(s * 3.14) * 18, 2.3, "#14121f");
      if (b > 0 && b < 1)
        for (let k = 0; k < 9; k++)
          K.ball(
            tx + Math.cos(k * 0.698) * b * 12,
            ty + Math.sin(k * 0.698) * b * 10,
            (1 - b) * 4.5,
            FIRE[Math.min(3, Math.floor(b * 3 + (k % 2)))],
          );
    }
    sea(K, 7 * fxOut(fxCl(p, 0, 0.25)), t);
  },
  (K, t, at) => (
    K.noise({ t, d: at * 0.5, v: 0.22, f: 300, to: 700, kind: "lowpass" }),
    [0.46, 0.53, 0.6, 0.67, 0.74].forEach((k) => thud(K, t + at * k, 0.36))
  ),
);

// ==================== Gold ====================
weapon(
  "m7",
  ["#ffc34f", "#fff3c4"],
  "coins",
  (K, p, h, f, t) => {
    // rings of hours close in, and sand runs upward
    const q = fxOut(fxCl(p, 0.05, 0.4)),
      s = fxIn(fxCl(p, 0.55, 1));
    for (let k = 0; k < 3; k++) {
      const r = (30 - k * 7) * q * (1 - s * 0.75),
        d = k % 2 ? 1 : -1;
      K.ring(f.x, f.y, r, k % 2 ? "#bd8c43" : "#ffc34f", 1, 1);
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236 + d * (t / 400 + s * 5);
        K.line(
          f.x + Math.cos(a) * r,
          f.y + Math.sin(a) * r,
          f.x + Math.cos(a) * (r - 3),
          f.y + Math.sin(a) * (r - 3),
          "#ffe9a0",
          i % 3 ? 1 : 2,
        );
      }
    }
    for (let i = 0; i < 46; i++) {
      const z = (fxHash(i) + t / 700) % 1;
      K.r(f.x + (fxHash(i + 4) - 0.5) * 40, f.y + 13 - z * 44, 1, 2, i % 3 ? "#ffc34f" : "#ffffff");
    }
    if (q > 0.5 && s < 0.9) hourglass(K, f.x, f.y - 27, 8, fxCl(p, 0.3, 0.95), t);
  },
  (K, t, at) => {
    for (let i = 0; i < 14; i++)
      K.tone({ t: t + at * i * 0.07, f: i % 2 ? 1700 : 1350, d: 0.03, v: 0.11, wave: 0.5 });
    hum(K, t + at * 0.5, 900, 180, at * 0.5, 0.16);
  },
  { sky: ["30,18,52", 0.45] },
);
classMove(
  "mage7",
  "Mage",
  3,
  "Chronomancer",
  "Turn Back Time",
  "m7",
  ["#ffc34f", "#fff3c4"],
  "coins",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0, 0.35)),
      run = fxCl(p, 0.3, 0.8),
      fill = fxCl(p, 0.42, 0.9);
    if (back) {
      veil(K, "22,14,48", 0.8 * fxCl(p, 0, 0.2));
      starField(K, t, q, 0);
      // numbers that used to be a clock, drifting
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236 - t / 1700;
        K.r(
          f.x + Math.cos(a) * 46 * q,
          26 + Math.sin(a) * 24 * q,
          2,
          i % 3 ? 3 : 6,
          i % 3 ? "#5d4a90" : "#ffc34f",
        );
      }
      hourglass(K, f.x, fxMix(-26, 22, q), 19, run, t);
      return;
    }
    // it breaks its own rules, and the sand buries the monster
    for (let i = 0; i < 90 && run > 0.1; i++) {
      const z = (fxHash(i) + t / 380) % 1;
      K.r(f.x + (fxHash(i + 5) - 0.5) * (6 + z * 20), 42 + z * (H - 46), 1, 2, i % 3 ? "#ffc34f" : "#ffe9a0");
    }
    for (let x = -32; x <= 32; x++) {
      const n = Math.max(0, 30 * fill - Math.abs(x) * 0.8 + Math.sin(x * 1.3) * 0.8);
      if (n > 0)
        (K.r(f.x + x, H - 3 - n, 1, n, x % 4 ? "#bd8c43" : "#d8a858"),
          K.r(f.x + x, H - 3 - n, 1, 2, "#ffe9a0"));
    }
  },
  (K, t, at) => {
    for (let i = 0; i < 20; i++)
      K.tone({ t: t + at * i * 0.046, f: i % 2 ? 1500 : 1200, d: 0.03, v: 0.1, wave: 0.5 });
    tune(K, t + at * 0.05, "D6 A5 F5 D5 A4 F4 D4", at * 0.1, 0.1, "triangle");
    K.noise({ t: t + at * 0.4, d: at * 0.6, v: 0.34, f: 3200, to: 1500 });
  },
);

weapon(
  "f7",
  ["#e8703f", "#ffffff"],
  "Tactician",
  (K, p, h, f, t) => {
    const s = fxIn(fxCl(p, 0.22, 0.94)),
      x = fxMix(h.x + 14, f.x - 4, s),
      y = fxMix(h.y, f.y, s);
    for (let i = 0; i < 22 && s > 0; i++)
      K.ball(
        x - 10 - fxHash(i) * 30 * Math.min(1, s * 2),
        y + (fxHash(i + 3) - 0.5) * 9,
        3.4 * (1 - fxHash(i)) + 0.5,
        FIRE[Math.min(3, Math.floor(fxHash(i) * 4))],
      );
    if (s > 0) drawPiece(K, "f7_wep", x, y, 2);
    else
      for (let i = 0; i < 8; i++)
        K.r(h.x + 6 - fxHash(i + Math.floor(t / 50)) * 9, h.y - 2 + fxHash(i) * 6, 2, 1, FIRE[i % 4]);
  },
  (K, t, at) => (K.noise({ t: t + at * 0.1, d: at * 0.9, v: 0.4, f: 400, to: 2400 }), VOICE.clank(K, t, 1)),
);
classMove(
  "starfarer7",
  "Starfarer",
  3,
  "Mech Pilot",
  "Giant Robot",
  "f7",
  ["#e8703f", "#ffffff"],
  "Tactician",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0.06, 0.45)),
      punch = fxIn(fxCl(p, 0.76, 1)),
      x = h.x + 2,
      y = fxMix(H + 46, 16, q) + (q < 1 ? Math.sin(t / 25) : 0);
    if (back) {
      veil(K, "20,12,30", 0.7 * fxCl(p, 0, 0.2));
      for (let i = 0; i < 7; i++)
        (K.r(4 + i * 17, H - 3 - 12 - ((i * 13) % 18), 12, 32, "#151a30"),
          K.r(7 + i * 17, H - 8 - ((i * 13) % 18), 2, 2, "#ffc34f"));
      // head, shoulders and chest, taller than the city
      K.r(x - 20, y + 9, 40, 34, "#8a2430");
      K.r(x - 20, y + 9, 40, 3, "#f59a80");
      K.r(x - 9, y + 15, 18, 13, "#45435a");
      K.ball(x, y + 21, 5 + Math.sin(t / 90), "#3f9ec0");
      K.ball(x, y + 21, 3, "#ffffff");
      K.r(x - 5, y + 6, 10, 5, "#45435a");
      K.r(x - 8, y - 8, 16, 16, "#c8403c");
      K.r(x - 8, y - 8, 16, 2, "#f59a80");
      K.r(x - 7, y - 2, 14, 4, "#14121f");
      for (const d of [-4, 3]) K.r(x + d, y - 1, 3, 2, p > 0.5 ? "#ffe9a0" : "#4d596d");
      K.r(x - 11, y - 13, 2, 9, "#ffc34f");
      K.r(x + 9, y - 13, 2, 9, "#ffc34f");
      K.r(x - 30, y + 8, 12, 14, "#c8403c");
      K.r(x - 29, y + 22, 9, 22, "#45435a");
      return;
    }
    if (q <= 0.1) return;
    // the near arm pulls back, and then
    const wind = fxCl(p, 0.52, 0.74),
      fx = fxMix(fxMix(x + 28, x + 12, wind), f.x - 6, punch),
      fy = fxMix(y + 20, f.y - 2, punch);
    K.r(x + 18, y + 8, 12, 14, "#c8403c");
    K.r(x + 18, y + 8, 12, 2, "#f59a80");
    K.line(x + 24, y + 18, fx - 4, fy - 3, "#45435a", 7);
    K.line(x + 24, y + 18, fx - 4, fy - 3, "#7d7a99", 2);
    drawBig(K, GEAR_BY.f7_wep.art, fx, fy, 3, ["#4f1420", "#8a2430", "#c8403c", "#f59a80"]);
    if (wind > 0)
      for (let i = 0; i < 16; i++)
        K.r(fx - 14 - fxHash(i + Math.floor(t / 40)) * 22, fy - 7 + fxHash(i) * 15, 5, 1, FIRE[i % 4]);
  },
  (K, t, at) => {
    for (const k of [0.1, 0.22, 0.34]) thud(K, t + at * k, 0.36);
    hum(K, t + at * 0.5, 120, 700, at * 0.26, 0.2, 0.5);
    K.noise({ t: t + at * 0.74, d: at * 0.26, v: 0.48, f: 500, to: 2600 });
  },
);

weapon(
  "s7",
  ["#14121f", "#ffffff"],
  "ink",
  (K, p, h, f) => {
    // one enormous brushstroke
    const s = fxCl(p, 0.2, 0.9);
    for (let i = 0; i < 130 * s; i++) {
      const z = i / 130,
        x = fxMix(h.x + 10, f.x + 20, z),
        y = fxMix(h.y - 12, f.y + 2, z) + Math.sin(z * 7.5) * 15 * (1 - z * 0.4),
        w = 2 + Math.sin(z * 3.14) * 9 * (0.75 + fxHash(i) * 0.3);
      K.r(x, y - w / 2, 2, w, "#0c0a14");
      if (fxHash(i + 9) > 0.6) K.r(x, y - w / 2 + fxHash(i) * w, 2, 1, "#4d596d");
      if (i % 17 === 0) K.ball(x + (fxHash(i) - 0.5) * 14, y + w * 0.5 + fxHash(i + 2) * 7, 1.5, "#0c0a14");
    }
  },
  (K, t, at) => (
    K.noise({ t: t + at * 0.2, d: at * 0.7, v: 0.3, f: 2200, to: 700 }),
    tune(K, t + at * 0.15, "D4 A4 D5", at * 0.24, 0.11, "triangle")
  ),
  { sky: ["222,210,180", 0.34] },
);
classMove(
  "sage7",
  "Sage",
  3,
  "Ink Master",
  "The Painted Tiger",
  "s7",
  ["#14121f", "#ad4332"],
  "ink",
  (K, p, h, f, t, back, W, H) => {
    const paper = fxOut(fxCl(p, 0, 0.25)),
      draw = fxCl(p, 0.22, 0.6),
      s = fxCl(p, 0.66, 1);
    if (back) {
      // the world becomes paper
      K.r(0, 0, W * paper, H - 3, "#e9dfc4");
      K.r(0, H - 3, W * paper, 3, "#cbbd98");
      for (let i = 0; i < 40; i++)
        if (fxHash(i) < paper) K.r(fxHash(i) * W, fxHash(i + 7) * (H - 4), 3, 1, "#d8cba8");
      for (const [x, n, w] of [
        [W * 0.25, 30, 44],
        [W * 0.62, 38, 60],
      ])
        for (let j = 0; j < n * fxCl(p, 0.15, 0.4); j++)
          (K.r(x - (j / n) * w * 0.5 - 1, H - 3 - n + j, 2, 1, "#8f8a80"),
            K.r(x + (j / n) * w * 0.5 - 1, H - 3 - n + j, 2, 1, "#b3ac9c"));
      K.ball(W * 0.84, 13, 7 * fxCl(p, 0.2, 0.35), "#c8403c");
      return;
    }
    // stroke by stroke, a tiger. Then it gets up
    const w = INK_TIGER[0].length,
      rows =
        s > 0
          ? INK_TIGER
          : INK_TIGER.map((r, j) => [...r].map((c, i) => ((i + j * 2) / (w + 22) < draw ? c : ".")).join("")),
      x = fxMix(W * 0.42, f.x - 6, fxIn(s)),
      y = fxMix(19, f.y - 2, fxIn(s)) - Math.sin(s * 3.14) * 13;
    if (draw > 0) drawBig(K, rows, x, y, 2, ["#14121f", "#14121f", "#14121f", "#14121f"]);
    if (draw > 0 && draw < 1)
      drawPiece(
        K,
        "s7_wep",
        fxMix(W * 0.42 - 24, W * 0.42 + 24, draw),
        14 + Math.sin(t / 60) * 7,
        1,
        false,
        2.6,
      );
    for (let i = 0; i < 22 && s > 0; i++)
      K.ball(
        x - 16 - fxHash(i) * 30 * s,
        y + (fxHash(i + 3) - 0.5) * 24,
        2.4 * fxHash(i + 6) + 0.4,
        "#14121f",
      );
  },
  (K, t, at) => {
    for (let i = 0; i < 6; i++)
      K.noise({ t: t + at * (0.22 + i * 0.065), d: 0.14, v: 0.24, f: 2600 - (i % 2) * 900, to: 900 });
    tune(K, t + at * 0.05, "D4 E4 G4 A4 D5", at * 0.11, 0.11, "triangle");
    VOICE.roar(K, t + at * 0.64, 0.8);
  },
);

weapon(
  "c7",
  ["#ded2b4", "#ffffff"],
  "Tactician",
  (K, p, h, f, t) => {
    // jaws out of the amber
    const q = fxOut(fxCl(p, 0.2, 0.55)),
      s = fxIn(fxCl(p, 0.7, 0.92));
    for (let i = 0; i < 16 && p < 0.5; i++)
      K.r(
        h.x + 9 + Math.cos(i + t / 120) * (1 - p * 2) * 15,
        h.y - 11 + Math.sin(i + t / 120) * (1 - p * 2) * 15,
        2,
        2,
        i % 2 ? "#ffc34f" : "#ffe9a0",
      );
    if (q <= 0) return;
    const open = 20 * q * (1 - s);
    for (let i = 0; i < 9; i++) {
      const x = f.x - 18 + i * 4.5,
        n = 6 + (i % 2) * 2;
      for (let j = 0; j < n; j++) {
        K.r(x - (n - j) / 4, f.y - 3 - open + j - 5, Math.max(1, (n - j) / 2), 1, j ? "#ded2b4" : "#f7f0dc");
        K.r(
          x - (n - j) / 4 + 2,
          f.y + 6 + open - j + 3,
          Math.max(1, (n - j) / 2),
          1,
          j ? "#ded2b4" : "#f7f0dc",
        );
      }
    }
    K.r(f.x - 21, f.y - 12 - open, 43, 5, "#b3a48a");
    K.r(f.x - 21, f.y - 12 - open, 43, 1, "#f7f0dc");
    K.r(f.x - 21, f.y + 9 + open, 43, 4, "#b3a48a");
  },
  (K, t, at) => (VOICE.growl(K, t + at * 0.2, 0.6), thud(K, t + at * 0.92, 0.5)),
);
classMove(
  "scholar7",
  "Scholar",
  3,
  "Fossil Hunter",
  "Extinction",
  "c7",
  ["#ffc34f", "#ffffff"],
  "burn",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0.1, 0.5)),
      bite = fxIn(fxCl(p, 0.78, 1));
    if (back) {
      veil(K, "54,20,12", 0.75 * fxCl(p, 0, 0.2));
      // a volcano, and a very bad day
      for (let j = 0; j < 30; j++)
        K.r(
          W * 0.84 - 5 - j * 0.9,
          H - 33 + j,
          10 + j * 1.8,
          1,
          j < 3 ? "#e8703f" : j % 5 ? "#2e1a1c" : "#3d2426",
        );
      for (let i = 0; i < 20; i++) {
        const z = (fxHash(i) + t / 900) % 1;
        K.ball(
          W * 0.84 + (fxHash(i + 3) - 0.5) * z * 40,
          H - 34 - Math.sin(z * 2.6) * 26,
          1.6 * (1 - z) + 0.5,
          FIRE[i % 4],
        );
      }
      for (let i = 0; i < 5; i++) {
        const z = (fxHash(i + 30) + t / 2100) % 1;
        shootingStar(K, fxMix(W * 0.1 + i * 20, W * 0.1 + i * 20 - 26, z), fxMix(-8, H, z), 1.6, 1.96, 7, t);
      }
      return;
    }
    // the skeleton digs itself out and takes one bite
    const x = fxMix(f.x - 28, f.x - 9, bite),
      y =
        fxMix(H + 24, 22, q) +
        bite * (f.y - 30) +
        (p > 0.55 && p < 0.76 ? (Math.floor(t / 45) % 2 ? 1 : 0) : 0),
      c = ["#7d6f5e", "#b3a48a", "#ded2b4", "#f7f0dc"],
      gap = p > 0.5 ? 4 * (1 - bite) : 0;
    if (q > 0) {
      drawBig(K, TREX.slice(0, 8), x + gap * 0.3, y - 9 - gap, 2, c);
      drawBig(K, TREX.slice(8), x, y + 9 + gap, 2, c);
      for (let i = 0; i < 7; i++) K.r(x - 24 - i * 4, y + 12 + i * 4, 6, 3, i % 2 ? "#ded2b4" : "#b3a48a");
    }
    for (let i = 0; i < 12; i++)
      if (q > 0 && q < 1) K.ball(f.x - 44 + i * 5, H - 5 - fxHash(i + Math.floor(t / 60)) * 9, 2, "#7d6f5e");
  },
  (K, t, at) => (
    K.noise({ t, d: at * 0.5, v: 0.4, f: 90, to: 240, kind: "lowpass" }),
    VOICE.roar(K, t + at * 0.5, 0.45),
    thud(K, t + at * 0.97, 0.6)
  ),
);

weapon(
  "h7",
  ["#3f9ec0", "#ffffff"],
  "ink",
  (K, p, h, f, t) => {
    const s = fxCl(p, 0.2, 0.96);
    if (s <= 0) return;
    // three streams braided together, a trident's points ahead of them
    for (let k = -1; k <= 1; k++)
      for (let i = 0; i < 80 * s; i++) {
        const z = i / 80,
          x = fxMix(h.x + 10, f.x, z),
          y = fxMix(h.y - 8, f.y, z) + Math.sin(z * 12 - t / 70 + k * 2.1) * 9 * fxBump(z, 0, 1.15),
          w = 3 + z * 2;
        K.r(x, y - w / 2, 2, w, k === 0 ? "#9fe3ee" : k < 0 ? "#3f9ec0" : "#1f5a78");
        if (i % 9 === 0) K.r(x, y - w, 1, 1, "#ffffff");
      }
    const x = fxMix(h.x + 10, f.x, s),
      y = fxMix(h.y - 8, f.y, s);
    for (const d of [-5, 0, 5]) K.r(x, y + d, 9 - Math.abs(d), 1, "#ffe9a0");
    K.r(x, y - 5, 1, 11, "#ffc34f");
  },
  (K, t, at) => (
    K.noise({ t: t + at * 0.2, d: at * 0.85, v: 0.44, f: 300, to: 2200 }),
    tune(K, t + at * 0.1, "D4 F4 A4 D5", at * 0.13, 0.09, "triangle")
  ),
);
classMove(
  "chronicler7",
  "Chronicler",
  3,
  "Lord of the Deep",
  "Release the Kraken",
  "h7",
  ["#c24a7a", "#ffffff"],
  "ink",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0, 0.34)),
      up = fxOut(fxCl(p, 0.24, 0.62)),
      grab = fxIn(fxCl(p, 0.72, 1));
    if (back) {
      veil(K, "4,16,40", 0.82 * fxCl(p, 0, 0.2));
      if (Math.floor(t / 90) % 9 === 0) bolt(K, W * 0.3, 0, W * 0.22, 24, Math.floor(t / 90), "#3f9ec0", 2);
      // its head, as big as an island
      const y = fxMix(H + 30, H - 24, up);
      K.ball(f.x, y, 20, "#5a1c3a");
      K.ball(f.x - 2, y - 2, 18, "#7d2a4f");
      K.ball(f.x - 6, y - 9, 5, "#a33c66");
      for (const d of [-8, 8])
        (K.ball(f.x + d, y - 1, 4, "#ffc34f"), K.r(f.x + d - 1, y - 4, 2, 7, "#14121f"));
      for (let i = 0; i < 4; i++)
        tentacle(K, f.x - 42 + i * 28, H - 3, 46, up, i < 2 ? 1 - grab * 0.2 : -1 + grab * 0.2, t + i * 300);
      return;
    }
    for (let i = 0; i < 4; i++)
      tentacle(
        K,
        f.x - 24 + i * 16,
        H - 3,
        34 + grab * 6,
        fxOut(fxCl(p, 0.44 + i * 0.05, 0.78 + i * 0.03)),
        (i < 2 ? 1 : -1) * (0.4 + grab * 1.1),
        t + i * 220,
      );
    sea(K, 11 * q, t, "#143a5a", "#3f9ec0");
    for (let i = 0; i < 26; i++)
      K.line(
        fxHash(i) * W,
        (fxHash(i + 7) * H + t / 5) % H,
        fxHash(i) * W - 2,
        ((fxHash(i + 7) * H + t / 5) % H) + 4,
        "#35597c",
      );
  },
  (K, t, at) => {
    K.noise({ t, d: at, v: 0.4, f: 200, to: 900, kind: "lowpass" });
    VOICE.moan(K, t + at * 0.2, 0.3);
    VOICE.roar(K, t + at * 0.56, 0.4);
    for (const k of [0.5, 0.6, 0.7]) VOICE.gurgle(K, t + at * k, 0.6);
  },
);

weapon(
  "b7",
  ["#e8703f", "#fff3c4"],
  "burn",
  (K, p, h, f, t) => {
    // two ribbons of fire, always crossing
    const s = fxCl(p, 0.12, 0.9);
    for (const d of [-1, 1])
      for (let i = 0; i < 100 * s; i++) {
        const z = i / 100,
          [x, y] = onWay(h, f, z, 6, 9, -2),
          v = Math.sin(z * 15 - t / 85) * d * 13 * fxBump(z, 0, 1.25);
        K.ball(x, y + v, 1.3 + z * 1.4, FIRE[(Math.floor(i / 6) + (d > 0 ? 1 : 0)) % 4]);
      }
    const q = fxCl(p, 0.84, 1);
    if (q > 0)
      for (let i = 0; i < 3; i++) hoop(K, f.x, f.y, 7 + q * 14, 4 + q * 6, i * 1.05 + t / 200, FIRE[i], 2);
  },
  (K, t, at) => (
    K.noise({ t: t + at * 0.1, d: at * 0.9, v: 0.3, f: 600, to: 2400 }),
    tune(K, t + at * 0.1, "D5 E5 G5 A5 G5 A5 D6", at * 0.11, 0.09, 0.25)
  ),
);
classMove(
  "bard7",
  "Bard",
  3,
  "Festival Star",
  "Dance of the Dragon",
  "b7",
  ["#ffc34f", "#ffffff"],
  "burn",
  (K, p, h, f, t, back, W, H) => {
    const q = fxCl(p, 0, 0.2);
    if (back) {
      veil(K, "30,8,34", 0.75 * q);
      // lanterns go up, and so do the fireworks
      for (let i = 0; i < 9; i++) {
        const y = H - ((t / 70 + i * 23) % (H + 16));
        K.ball(6 + i * 13.5, y, 2.8, "#c8403c");
        K.r(5 + i * 13.5, y - 1, 2, 3, "#ffc34f");
      }
      for (let i = 0; i < 7; i++)
        firework(
          K,
          12 + ((i * 37) % (W - 20)),
          8 + ((i * 11) % 18),
          fxCl(p, 0.2 + i * 0.1, 0.46 + i * 0.1),
          15,
          ["#ffc34f", "#d34f6a", "#9fe3ee", "#93b56a"][i % 4],
        );
      return;
    }
    // a dragon of silk and bamboo loops over everything
    const path = (z) => {
        const s = fxCl(z, 0, 1);
        return [
          fxMix(-24, f.x, s) + Math.sin(s * 9.4) * 15 * (1 - s),
          fxMix(30, f.y, s) - Math.sin(s * 9.4) * 17 * (1 - s * 0.6) - Math.sin(s * 3.14) * 8,
        ];
      },
      s = fxCl(p, 0.16, 1);
    if (s <= 0) return;
    for (let i = 30; i > 0; i--) {
      const z = s - i * 0.014;
      if (z <= 0) continue;
      const [x, y] = path(z),
        r = 4.6 - Math.max(0, i - 20) * 0.35;
      K.ball(x, y, r, i % 4 < 2 ? "#c8403c" : "#e8703f");
      K.r(x - 1, y - r - 1, 2, 2, "#ffc34f");
      if (i % 4 === 0) K.r(x - 2, y + r - 1, 4, 2, "#ffe9a0");
    }
    drawArt(K, DRAGON_HEAD, ...path(s), 2);
    for (let i = 0; i < 12; i++)
      K.r(
        path(s)[0] + 12 + fxHash(i + Math.floor(t / 60)) * 12,
        path(s)[1] - 2 + fxHash(i) * 9,
        2,
        2,
        FIRE[i % 4],
      );
  },
  (K, t, at) => {
    for (let i = 0; i < 12; i++)
      K.tone({ t: t + at * i * 0.08, f: i % 3 ? 130 : 90, to: 50, d: 0.12, v: 0.32, wave: "triangle" });
    tune(K, t + at * 0.04, "D5 E5 G5 A5 B5 A5 G5 A5 D6", at * 0.1, 0.1, 0.25);
    for (const k of [0.25, 0.45, 0.65, 0.85]) K.noise({ t: t + at * k, d: 0.3, v: 0.3, f: 3200, to: 400 });
  },
);

weapon(
  "t7",
  ["#4f74c9", "#ffffff"],
  "Tactician",
  (K, p, h, f, t) => {
    // a column of light, and a hero coming down it
    const s = fxIn(fxCl(p, 0.62, 0.95)),
      q = fxCl(p, 0.3, 0.62);
    for (let i = -3; i <= 3; i++)
      K.r(
        f.x + i * 3 * q - 1,
        0,
        2,
        (f.y + 12) * q,
        ["#ffffff", "#9db8f2", "#4f74c9", "#2f4a94"][Math.abs(i)],
      );
    if (s > 0) {
      const y = fxMix(-20, f.y + 8, s);
      for (let j = 0; j < 26; j++)
        K.r(f.x - j * 0.28, y - j, j * 0.56 + 1, 1, j < 3 ? "#ffffff" : j % 5 ? "#9db8f2" : "#4f74c9");
      for (let i = 0; i < 10; i++) K.r(f.x - 12 + i * 2.6, y - 24 - fxHash(i) * 20, 1, 12, "#ffffff");
    }
    if (p > 0.92) cracks(K, f.x, f.y + 12, fxCl(p, 0.92, 1), 34);
    for (let i = 0; i < 12; i++)
      K.r(f.x - 18 + fxHash(i) * 36, f.y + 10 - ((t / 20 + i * 9) % 44), 1, 2, "#9db8f2");
  },
  (K, t, at) => (
    hum(K, t, 300, 1200, at * 0.6, 0.13),
    K.noise({ t: t + at * 0.6, d: at * 0.36, v: 0.42, f: 3600, to: 500 })
  ),
  { leap: true },
);
classMove(
  "tactician7",
  "Tactician",
  3,
  "High Commander",
  "Cavalry Charge",
  "t7",
  ["#4f74c9", "#ffffff"],
  "Tactician",
  (K, p, h, f, t, back, W, H) => {
    if (back) {
      veil(K, "58,34,20", 0.6 * fxCl(p, 0, 0.2));
      K.ball(W * 0.5, H - 14, 24 * fxOut(fxCl(p, 0, 0.4)), "#ffc34f");
      for (let x = 0; x < W; x++)
        K.r(x, H - 12 - Math.sin(x / 15) * 5 - Math.sin(x / 6) * 1.5, 1, 20, "#3a2418");
      // the far rank rides along the ridge
      for (let i = 0; i < 7; i++) {
        const x = fxMix(-24, W + 90, fxCl(p, 0.12, 0.95)) - i * 15;
        drawBig(K, KNIGHT, x, H - 21 - Math.sin(x / 15) * 4 - Math.abs(Math.sin(t / 95 + i)) * 2, 1, [
          "#1c1210",
          "#1c1210",
          "#1c1210",
          "#1c1210",
        ]);
      }
      return;
    }
    // the near rank doesn't stop
    for (let i = 0; i < 3; i++) {
      const s = fxCl(p, 0.28 + i * 0.15, 0.68 + i * 0.16),
        x = fxMix(-34, W + 34, s),
        y = H - 15 + (i % 2) * 2 - Math.abs(Math.sin(t / 85 + i * 1.4)) * 4;
      if (s <= 0 || s >= 1) continue;
      for (let k = 0; k < 7; k++)
        K.ball(
          x - 16 - k * 4,
          H - 5 - fxHash(k + i + Math.floor(t / 80)) * 6,
          2.2,
          k % 2 ? "#b3a48a" : "#7d6f5e",
        );
      drawBig(
        K,
        KNIGHT,
        x,
        y,
        2,
        i % 2 ? ["#573c2b", "#573c2b", "#7b573d", "#a57a50"] : ["#7c8aa0", "#b4c0cf", "#ded2b4", "#f7f0dc"],
      );
    }
  },
  (K, t, at) => {
    tune(K, t, "D5 D5 D5 F#5 D5 F#5 A5", at * 0.05, 0.13, 0.5);
    for (let i = 0; i < 26; i++)
      K.noise({
        t: t + at * (0.24 + i * 0.029),
        d: 0.05,
        v: 0.3,
        f: [300, 240, 360][i % 3],
        to: 110,
        kind: "lowpass",
      });
  },
);

weapon(
  "w7",
  ["#a57a50", "#ffffff"],
  "Chronicler",
  (K, p, h, f, t) => {
    // up, out of sight, and down faster than it looks
    const up = fxCl(p, 0.05, 0.4),
      s = fxIn(fxCl(p, 0.56, 0.94)),
      c = ["#38261d", "#573c2b", "#7b573d", "#a57a50"];
    if (up < 1)
      drawBig(
        K,
        EAGLE[Math.floor(t / 110) % 2],
        fxMix(h.x + 9, f.x - 16, up),
        fxMix(h.y - 8, -14, fxOut(up)),
        1,
        c,
      );
    if (s > 0 && s < 1) {
      const x = fxMix(f.x - 34, f.x, s),
        y = fxMix(-16, f.y, s);
      for (let i = 0; i < 20; i++)
        K.r(
          x - i * 1.5 + (fxHash(i) - 0.5) * 6,
          y - i * 2.3,
          2,
          2,
          i < 6 ? "#ffffff" : i % 2 ? "#9fe3ee" : "#ded2b4",
        );
      drawBig(K, EAGLE[1], x, y, 1, c);
    }
    const q = fxCl(p, 0.9, 1);
    if (q > 0) spray(K, f.x, f.y, q, 18, ["#a57a50", "#ded2b4", "#ffffff"], 16, 2);
  },
  (K, t, at) => (
    VOICE.screech(K, t + at * 0.1, 0.9),
    swish(K, t + at * 0.56, 0.44, 1400),
    VOICE.screech(K, t + at * 0.8, 1.2)
  ),
);
classMove(
  "wanderer7",
  "Wanderer",
  3,
  "Falconer",
  "Wings of the Storm",
  "w7",
  ["#9fe3ee", "#ffffff"],
  "Chronicler",
  (K, p, h, f, t, back, W, H) => {
    const q = fxOut(fxCl(p, 0.1, 0.45)),
      s = fxIn(fxCl(p, 0.72, 1)),
      c = ["#1c1a2c", "#38304a", "#5a4c6e", "#8d7a9c"];
    if (back) {
      veil(K, "18,24,44", 0.72 * fxCl(p, 0, 0.2));
      for (let i = 0; i < 14; i++)
        K.ball(((i * 11 + t / 50) % (W + 24)) - 12, 1 + fxHash(i) * 6, 7, i % 2 ? "#2e3645" : "#3a4560");
      // wings from one side of the sky to the other
      if (s <= 0) drawBig(K, EAGLE[Math.floor(t / 260) % 2], W * 0.55, fxMix(-34, 23, q), 4, c);
      return;
    }
    if (s > 0) drawBig(K, EAGLE[1], fxMix(W * 0.55, f.x, s), fxMix(23, f.y - 4, s), 4, c);
    // the wind it makes
    for (let i = 0; i < 26 && p > 0.3; i++) {
      const z = (fxHash(i) + t / 420) % 1,
        y = fxHash(i + 5) * H;
      for (let k = 0; k < 12; k++)
        K.r(z * (W + 30) - 15 - k, y + Math.sin((z * 9 + k) / 3) * 2, 1, 1, k < 4 ? "#ffffff" : "#6a86a8");
    }
    for (let i = 0; i < 18; i++) {
      const z = (fxHash(i + 9) + t / 1100) % 1;
      K.r(z * W, fxHash(i + 2) * H + Math.sin(z * 9 + i) * 8, 3, 1, i % 2 ? "#8d7a9c" : "#ded2b4");
    }
    if (p > 0.5 && Math.floor(t / 80) % 6 === 0)
      bolt(K, W * 0.2 + fxHash(Math.floor(t / 80)) * W * 0.6, 0, f.x, f.y, Math.floor(t / 80), "#3f9ec0", 3);
  },
  (K, t, at) => {
    K.noise({ t, d: at, v: 0.42, f: 260, to: 1900 });
    VOICE.screech(K, t + at * 0.3, 0.5);
    VOICE.screech(K, t + at * 0.7, 0.65);
    for (const k of [0.55, 0.8]) K.noise({ t: t + at * k, d: 0.4, v: 0.4, f: 1800, to: 80 });
  },
);
