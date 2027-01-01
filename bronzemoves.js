// The Bronze class gear in battle: quick, simple attacks and short finishing moves. They work like the ones in classmoves.js.
// The helpers at the top are shared with goldmoves.js and mythicmoves.js, which build on them for the rarer gear.
// Loaded after classmoves.js.

// ---------- helpers ----------
// A point on the way from the hero to the monster. s is how far along, up is how high it arcs.
const onWay = (h, f, s, up = 0, dx = 8, dy = -3) => [
  fxMix(h.x + dx, f.x, s),
  fxMix(h.y + dy, f.y, s) - Math.sin(s * Math.PI) * up,
];
// A veil of color over the whole picture. rgb is "r,g,b".
function veil(K, rgb, a) {
  K.c.fillStyle = `rgba(${rgb},${a})`;
  K.c.fillRect(0, 0, K.W, K.H);
}
// Dots flying out from a point, at q from 0 to 1
function spray(K, x, y, q, r, cols, n = 12, size = 2) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + fxHash(i),
      d = q * r * (0.6 + fxHash(i + 5) * 0.5);
    K.r(x + Math.cos(a) * d, y + Math.sin(a) * d, size, size, cols[i % cols.length]);
  }
}
// A jagged bolt with a colored edge, between any two points
function bolt(K, x0, y0, x1, y1, seed, edge = "#7bd0ff", wide = 3, core = "#ffffff", bend = 12) {
  let px = x0,
    py = y0;
  const n = Math.max(3, Math.round(Math.hypot(x1 - x0, y1 - y0) / 9));
  for (let i = 1; i <= n; i++) {
    const k = i < n ? 1 : 0,
      nx = fxMix(x0, x1, i / n) + (fxHash(seed + i * 3) - 0.5) * bend * k,
      ny = fxMix(y0, y1, i / n) + (fxHash(seed + i * 5) - 0.5) * bend * k;
    K.line(px, py, nx, ny, edge, wide);
    K.line(px, py, nx, ny, core, 1);
    [px, py] = [nx, ny];
  }
}
// An ellipse of dots, turned a little. from and to are parts of a full turn
function hoop(K, x, y, rx, ry, turn, col, size = 1, from = 0, to = 1) {
  const n = Math.ceil((rx + ry) * 3.3);
  for (let i = from * n; i < to * n; i++) {
    const a = (i / n) * 6.283,
      u = Math.cos(a) * rx,
      v = Math.sin(a) * ry;
    K.r(
      x + u * Math.cos(turn) - v * Math.sin(turn),
      y + u * Math.sin(turn) + v * Math.cos(turn),
      size,
      size,
      col,
    );
  }
}
// A piece of gear in its own colors, or in yours when it's the weapon being held
function drawPiece(K, id, x, y, size, flip, turn) {
  const was = K.pal;
  if (id !== K.held) K.pal = gearPal(GEAR_BY[id]);
  drawArt(K, GEAR_BY[id].art, x, y, size, flip, turn);
  K.pal = was;
}
// A crescent bulging to the right, thick in the middle
function crescent(K, x, y, r, thick, light, dark) {
  for (let j = -r; j <= r; j++) {
    const z = Math.sqrt(1 - (j / (r + 0.5)) ** 2),
      n = Math.max(1, Math.round(z * thick));
    K.r(x + z * r * 0.6 - n, y + j, n, 1, dark);
    K.r(x + z * r * 0.6 - 2, y + j, 2, 1, light);
  }
}
// Cracks running out along the ground
function cracks(K, x, y, q, r, col = "#14121f") {
  for (const d of [-1, 1]) {
    let Y = y;
    for (let i = 0; i < r * q; i++) {
      Y = Math.max(y - 3, Math.min(y + 2, Y + (fxHash(i + d) - 0.5) * 2.4));
      K.r(x + d * i, Y, 2, i % 5 ? 1 : 2, col);
    }
  }
}
// Sounds: k is when, as a part of the time until the blow
const hum = (K, t, f, to, d, v, wave = "triangle") => K.tone({ t, f, to, d, v, wave, fall: false });
const thud = (K, t, v = 0.4) => {
  K.tone({ t, f: 120, to: 36, d: 0.35, v, wave: "triangle" });
  K.noise({ t, d: 0.3, v, f: 600, to: 80, kind: "lowpass" });
};
const swish = (K, t, v = 0.3, f = 1600) => K.noise({ t, d: 0.16, v, f, to: f * 2.6 });
const tune = (K, t, notes, gap, v = 0.09, wave = 0.25) =>
  notes.split(" ").forEach((f, i) => K.tone({ t: t + i * gap, f, d: 0.26, v, wave }));

// ---------- weapons ----------
const LEAVES = ["#93b56a", "#66895a", "#ffc34f"];
Object.assign(WEAPONS, {
  // a single small spark
  m1_wep: {
    c: ["#a47fc4", "#ffffff"],
    fall: "Mage",
    draw(K, p, h, f) {
      const s = fxCl(p, 0.3, 1);
      if (s <= 0) return K.spark(h.x + 9, h.y - 5, 1 + Math.round(fxBump(p, 0, 0.6) * 2), "#ffe9a0");
      for (let i = 5; i >= 0; i--) {
        const z = s - i * 0.05;
        if (z > 0) K.r(...onWay(h, f, z, 5, 9, -5), i ? 1 : 3, i ? 1 : 3, i ? "#a47fc4" : "#ffe9a0");
      }
    },
    snd: (K, t, at) => hum(K, t + at * 0.3, 700, 1500, at * 0.6, 0.09, 0.25),
  },
  // one zap
  f1_wep: {
    c: ["#3f9ec0", "#ffffff"],
    fall: "Starfarer",
    draw(K, p, h, f, t) {
      if (p < 0.6) K.ball(h.x + 10, h.y - 4, 1 + p * 2 + (Math.floor(t / 60) % 2), "#9fe3ee");
      else if (Math.floor(t / 60) % 3)
        bolt(K, h.x + 10, h.y - 4, f.x, f.y, Math.floor(t / 90), "#3f9ec0", 2, "#ffffff", 7);
    },
    snd: (K, t, at) =>
      K.tone({ t: t + at * 0.6, f: 1400, to: 300, d: at * 0.4, v: 0.14, wave: 0.5, wobble: 90 }),
  },
  // a breeze full of leaves
  s1_wep: {
    c: ["#93b56a", "#fff3c4"],
    fall: "Wanderer",
    draw(K, p, h, f, t) {
      for (let i = 0; i < 12; i++) {
        const s = fxCl(p, 0.1 + fxHash(i) * 0.3, 0.7 + fxHash(i) * 0.3);
        if (s <= 0 || s >= 1) continue;
        const [x, y] = onWay(h, f, s, 4);
        K.r(x, y + Math.sin(s * 9 + i) * 7, 2, 1 + (Math.floor(t / 90 + i) % 2), LEAVES[i % 3]);
      }
    },
    snd: (K, t, at) => K.noise({ t: t + at * 0.1, d: at * 0.9, v: 0.2, f: 700, to: 2400 }),
  },
  // sunlight through the glass, until it smokes
  c1_wep: {
    c: ["#ffc34f", "#fff3c4"],
    fall: "burn",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.15, 0.45);
      for (let k = -2; k <= 2; k++)
        for (let i = 0; i < 40 * s; i++)
          K.r(
            fxMix(h.x + 11, f.x, i / 40),
            fxMix(h.y - 5 + k * 2, f.y, i / 40),
            1,
            1,
            i % 2 ? "#ffe9a0" : "#ffc34f",
          );
      if (s >= 1)
        for (let i = 0; i < 5; i++) {
          const z = (fxHash(i) + t / 600) % 1;
          K.ball(f.x + Math.sin(z * 6 + i) * 3, f.y - z * 20, 1 + z * 2, z > 0.5 ? "#4d596d" : "#7c8aa0");
        }
    },
    snd: (K, t, at) => K.noise({ t: t + at * 0.4, d: at * 0.6, v: 0.2, f: 5200, to: 2600 }),
  },
  // skips along the ground
  h1_wep: {
    c: ["#b4c0cf", "#ffffff"],
    fall: "Chronicler",
    draw(K, p, h, f) {
      const s = fxCl(p, 0.25, 1);
      if (s <= 0) return;
      const x = fxMix(h.x + 8, f.x, s),
        y = fxMix(h.y + 4, f.y + 4, s) - Math.abs(Math.sin(s * 9.4)) * 9;
      drawPiece(K, "h1_wep", x, y, 1, false, Math.floor(s * 12) * (Math.PI / 4));
      if (Math.abs(Math.sin(s * 9.4)) < 0.3) spray(K, x, y + 5, 0.6, 6, ["#b3a48a"], 5, 1);
    },
    snd(K, t, at) {
      for (const k of [0.5, 0.75, 1])
        K.tone({ t: t + at * k, f: 420, to: 160, d: 0.08, v: 0.2, wave: "triangle" });
    },
  },
  // three notes, one at a time
  b1_wep: {
    c: ["#93b56a", "#ffffff"],
    fall: "Bard",
    draw(K, p, h, f) {
      for (let i = 0; i < 3; i++) {
        const s = fxCl(p, 0.1 + i * 0.16, 0.66 + i * 0.16);
        if (s > 0 && s < 1) K.note(...onWay(h, f, s, 8 + i * 3, 10), ["#eef2f6", "#ffc34f", "#93b56a"][i]);
      }
    },
    snd: (K, t, at) => tune(K, t + at * 0.1, "D5 F5 A5", at * 0.16, 0.1, "triangle"),
  },
  // a few honest jabs
  t1_wep: {
    c: ["#b4c0cf", "#ffffff"],
    fall: "Tactician",
    leap: true,
    draw(K, p, h, f) {
      for (let i = 0; i < 3; i++) {
        const s = fxCl(p, 0.62 + i * 0.12, 0.74 + i * 0.12),
          y = f.y - 5 + i * 5;
        if (s > 0 && s < 1) K.line(f.x - 14, y, fxMix(f.x - 14, f.x + 8, s), y, "#ffffff", 1);
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 3; i++) swish(K, t + at * (0.62 + i * 0.12), 0.24, 2200);
    },
  },
  // out, around the back, and home again
  w1_wep: {
    c: ["#ffc34f", "#ffffff"],
    fall: "Wanderer",
    draw(K, p, h, f) {
      const s = fxCl(p, 0.15, 1);
      if (s <= 0) return;
      const a = s * 5.4 - 3.14,
        x = fxMix(h.x + 8, f.x, Math.min(1, s * 1.6)) + (s > 0.62 ? Math.cos(a) * 13 : 0),
        y =
          fxMix(h.y - 3, f.y, Math.min(1, s * 1.6)) -
          Math.sin(Math.min(1, s * 1.6) * 3.14) * 17 +
          (s > 0.62 ? Math.sin(a) * 8 : 0);
      drawPiece(K, "w1_wep", x, y, 1, false, Math.floor(s * 22) * (Math.PI / 2));
    },
    snd(K, t, at) {
      for (let i = 0; i < 6; i++)
        K.noise({ t: t + at * (0.15 + i * 0.14), d: 0.07, v: 0.16, f: 900 + (i % 2) * 500, to: 1900 });
    },
  },
});

// ---------- finishing moves ----------
const SHIELD = ["rrrrrrr", "rayyyar", "raayaar", "ryyyyyr", "raayaar", ".rayar.", "..rar..", "...r..."];
const KNIFE = [".wwwwwG..", "wTTTTTyDD", ".....TG.."];
const BULB = [
  "..444..",
  ".4yyy4.",
  "4yywyy4",
  "4ywwwy4",
  "4yyyyy4",
  ".4yGy4.",
  "..4G4..",
  "..TTT..",
  "..SSS..",
  "...S...",
];
const DRUM = ["ooooooooo", "aoooooooa", "ayaaayaaa", "aayayayaR", "aaayaaayR", ".aaaaaaR."];

SETS.push(
  {
    id: "mage1",
    cls: "Mage",
    tier: 1,
    name: "Apprentice",
    move: "Three Little Sparks",
    kit: { hat: "m1_hat", armor: "m1_arm", held: "m1_wep" },
    c: ["#a47fc4", "#ffffff"],
    fall: "Mage",
    draw(K, p, h, f, t, back) {
      if (back) return;
      // three sparks circle the hero, then go one by one
      for (let i = 0; i < 3; i++) {
        const go = fxCl(p, 0.45 + i * 0.13, 0.74 + i * 0.13),
          a = t / 190 + i * 2.09,
          x = h.x + Math.cos(a) * 14,
          y = h.y - 2 + Math.sin(a) * 5,
          col = ["#ffc34f", "#9fe3ee", "#d9b8ff"][i];
        if (go >= 1 || p < i * 0.08) continue;
        for (let k = 3; k >= 0; k--) {
          const z = Math.max(0, go - k * 0.05);
          K.r(
            fxMix(x, f.x, z),
            fxMix(y, f.y, z) - Math.sin(z * 3.14) * 10,
            k ? 1 : 3,
            k ? 1 : 3,
            k ? "#a47fc4" : col,
          );
        }
      }
    },
    snd: (K, t, at) => tune(K, t + at * 0.45, "D5 A5 D6", at * 0.13, 0.11, 0.125),
  },
  {
    id: "starfarer1",
    cls: "Starfarer",
    tier: 1,
    name: "Cadet",
    move: "Emergency Flare",
    kit: { hat: "f1_hat", armor: "f1_arm", held: "f1_wep" },
    c: ["#e8703f", "#ffe9a0"],
    fall: "burn",
    draw(K, p, h, f, t, back) {
      if (back) return;
      const up = fxCl(p, 0.1, 0.45),
        down = fxCl(p, 0.55, 1),
        x = down > 0 ? f.x : fxMix(h.x + 9, f.x, up),
        y = down > 0 ? fxMix(6, f.y, fxIn(down)) : fxMix(h.y - 6, 6, fxOut(up));
      if (up >= 1 && Math.floor(t / 420) % 2) veil(K, "232,80,50", 0.12);
      for (let i = 0; i < 12; i++) {
        const z = i * 2.4;
        K.ball(
          x - (down > 0 ? 0 : z * 0.8) + fxHash(i) * 2,
          down > 0 ? y - z : y + z * 0.6,
          1 + i * 0.16,
          i < 4 ? "#e8703f" : "#7d2a27",
        );
      }
      K.ball(x, y, 2.5, "#ffe9a0");
    },
    snd: (K, t, at) => hum(K, t + at * 0.1, 300, 1700, at * 0.35, 0.12, 0.25),
  },
  {
    id: "sage1",
    cls: "Sage",
    tier: 1,
    name: "Novice",
    move: "Still Breath",
    kit: { hat: "s1_hat", armor: "s1_arm", held: "s1_wep" },
    c: ["#93b56a", "#fff3c4"],
    fall: "Wanderer",
    draw(K, p, h, f, t, back) {
      // a slow whirl of leaves closes in, half of it behind the monster
      const r = fxMix(34, 8, fxIn(p));
      for (let i = 0; i < 20; i++) {
        const a = i * 0.314 + p * 7;
        if (Math.sin(a) < 0 !== back || p < i * 0.015) continue;
        K.r(
          f.x + Math.cos(a) * r,
          f.y + Math.sin(a) * r * 0.4 + Math.sin(i + t / 200) * 3,
          2,
          1 + (i % 2),
          LEAVES[i % 3],
        );
      }
    },
    snd: (K, t, at) => K.noise({ t, d: at, v: 0.24, f: 300, to: 1700 }),
  },
  {
    id: "scholar1",
    cls: "Scholar",
    tier: 1,
    name: "Student",
    move: "Eureka",
    kit: { hat: "c1_hat", armor: "c1_arm", held: "c1_wep" },
    c: ["#ffc34f", "#fff3c4"],
    fall: "Scholar",
    draw(K, p, h, f, t, back) {
      if (back) return;
      // an idea lights up over the hero, then lands on the monster
      const on = p > 0.42,
        s = fxCl(p, 0.58, 1),
        x = fxMix(h.x, f.x, s),
        y = fxMix(h.y - 25, f.y - 2, s) - Math.sin(s * 3.14) * 12;
      if (p < 0.08) return;
      drawBig(K, on ? BULB : BULB.map((r) => r.replace(/[yw]/g, "2")), x, y, 1, [
        "#2e3645",
        "#3a4560",
        "#7c8aa0",
        "#b4c0cf",
      ]);
      if (on)
        for (let i = 0; i < 8; i++)
          K.r(
            x + Math.cos(i * 0.785) * (8 + (Math.floor(t / 120) % 2)),
            y - 1 + Math.sin(i * 0.785) * 8,
            2,
            1,
            "#ffe9a0",
          );
    },
    snd: (K, t, at) => tune(K, t + at * 0.42, "A5 D6 A6", 0.06, 0.1, "triangle"),
  },
  {
    id: "chronicler1",
    cls: "Chronicler",
    tier: 1,
    name: "Digger",
    move: "Rolling Stone",
    kit: { hat: "h1_hat", armor: "h1_arm", held: "h1_wep" },
    c: ["#b3a48a", "#ffffff"],
    fall: "Chronicler",
    draw(K, p, h, f, t, back, W, H) {
      if (back) return;
      const s = fxIn(fxCl(p, 0.1, 1)),
        x = fxMix(-12, f.x - 8, s),
        y = H - 13;
      K.ball(x, y, 9.5, "#4a4336");
      K.ball(x - 1, y - 1, 8.5, "#7d6f5e");
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + x / 9;
        K.r(x + Math.cos(a) * 5.5, y + Math.sin(a) * 5.5, 2, 2, i % 2 ? "#b3a48a" : "#4a4336");
      }
      for (let i = 0; i < 5; i++)
        K.ball(x - 10 - i * 4, H - 4 - fxHash(i + Math.floor(t / 90)) * 4, 1.4, "#b3a48a");
    },
    snd: (K, t, at) => K.noise({ t, d: at, v: 0.5, f: 90, to: 320, kind: "lowpass" }),
  },
  {
    id: "bard1",
    cls: "Bard",
    tier: 1,
    name: "Busker",
    move: "Opening Act",
    kit: { hat: "b1_hat", armor: "b1_arm", held: "b1_wep" },
    c: ["#ad4332", "#fff3c4"],
    fall: "Bard",
    draw(K, p, h, f, t, back) {
      if (back) return;
      // a drum bounces over, louder every time
      const s = fxCl(p, 0, 1),
        x = fxMix(h.x + 8, f.x, s),
        y = f.y + 7 - Math.abs(Math.sin(s * 9.42)) * (16 - s * 2);
      drawArt(K, DRUM, x, y, 1);
      for (const at of [0.33, 0.66]) {
        const q = fxCl(p, at, at + 0.22);
        if (q > 0 && q < 1) K.ring(fxMix(h.x + 8, f.x, at), f.y + 8, 3 + q * 11, "#ffe9a0", 2, 1, 0.5);
      }
    },
    snd(K, t, at) {
      for (const k of [0.33, 0.66, 1])
        K.tone({ t: t + at * k, f: 170, to: 70, d: 0.16, v: 0.36, wave: "triangle" });
    },
  },
  {
    id: "tactician1",
    cls: "Tactician",
    tier: 1,
    name: "Recruit",
    move: "Shield Wall",
    kit: { hat: "t1_hat", armor: "t1_arm", held: "t1_wep" },
    c: ["#ad4332", "#ffffff"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      if (back) return;
      const s = fxCl(p, 0.1, 0.5),
        go = fxIn(fxCl(p, 0.6, 1));
      for (let i = 0; i < 3; i++)
        drawArt(
          K,
          SHIELD,
          fxMix(h.x + 12, f.x - 10, go) + (i % 2) * 2,
          H - 8 - i * 9 * s + (Math.floor(t / 120 + i) % 2 && go > 0 ? 1 : 0),
          1,
        );
    },
    snd(K, t, at) {
      for (const k of [0.1, 0.25, 0.4]) VOICE.clank(K, t + at * k, 1.3);
    },
  },
  {
    id: "wanderer1",
    cls: "Wanderer",
    tier: 1,
    name: "Scout",
    move: "Ambush",
    kit: { hat: "w1_hat", armor: "w1_arm", held: "w1_wep" },
    c: ["#66895a", "#ffffff"],
    fall: "Wanderer",
    draw(K, p, h, f, t, back) {
      if (back) return;
      // knives out of nowhere, from every side
      for (let i = 0; i < 6; i++) {
        const s = fxCl(p, 0.3 + i * 0.09, 0.5 + i * 0.1),
          a = [2.9, 0.2, -2.2, -0.9, 3.4, -1.57][i];
        if (s <= 0) continue;
        drawArt(
          K,
          KNIFE,
          f.x + Math.cos(a) * fxMix(46, 5, s),
          f.y + Math.sin(a) * fxMix(46, 5, s),
          1,
          false,
          a,
        );
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 6; i++) swish(K, t + at * (0.34 + i * 0.1), 0.2, 2600);
    },
  },
);
