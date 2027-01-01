// The battle moves of the gear in classgear.js: an attack for each class's weapon, and a finishing move for its whole set.
// They work like the ones in moves.js. snd plays the move's sound: t is now, at is when the blow lands, in seconds.
// Loaded after moves.js and gear.js.

// A weapon can also have sky: [color, strength], which darkens the scene behind the fighters.

// How far between two times p is, going up and down again: 0, then 1 halfway, then 0.
const fxBump = (p, a, b) => Math.sin(fxCl(p, a, b) * Math.PI);

// A five-pointed star with a tail. a is the direction it flies in.
function shootingStar(K, x, y, r, a, tail, t) {
  for (let i = tail; i > 0; i--)
    K.ball(
      x - Math.cos(a) * i * 2,
      y - Math.sin(a) * i * 2,
      Math.max(0.6, r * (1 - i / tail) * 0.9),
      i > tail * 0.6 ? "#744a94" : i > tail * 0.3 ? "#e8703f" : "#ffc34f",
    );
  const s = Math.floor(t / 70) % 2;
  K.ball(x, y, r, "#ffe9a0");
  K.spark(x, y, Math.round(r + 1 + s), "#ffffff");
}

Object.assign(WEAPONS, {
  // three stars drop out of the sky
  m_wep: {
    c: ["#ffc34f", "#ffffff"],
    fall: "Mage",
    draw(K, p, h, f, t) {
      const q = fxCl(p, 0, 0.35),
        x0 = h.x + 9,
        y0 = h.y - 11;
      for (let i = 0; i < 8 && q < 1; i++) {
        const a = i * 0.785 + t / 260;
        K.r(
          x0 + Math.cos(a) * (1 - q) * 13,
          y0 + Math.sin(a) * (1 - q) * 13,
          1,
          1,
          i % 2 ? "#ffffff" : "#ffc34f",
        );
      }
      if (p > 0.2 && p < 0.6) K.spark(x0, y0, 2 + Math.round(fxBump(p, 0.2, 0.6) * 3), "#ffffff");
      for (let i = 0; i < 3; i++) {
        const s = fxCl(p, 0.3 + i * 0.13, 0.72 + i * 0.14);
        if (s <= 0 || s >= 1) continue;
        const tx = f.x - 7 + i * 7;
        shootingStar(K, fxMix(tx - 34, tx, s), fxMix(f.y - 56, f.y, s), i === 2 ? 3 : 2, 1.02, 9, t + i * 40);
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 3; i++)
        K.tone({
          t: t + at * (0.3 + i * 0.13),
          f: 2400 - i * 200,
          to: 500,
          d: at * 0.4,
          v: 0.08,
          wave: 0.125,
          fall: false,
        });
    },
  },
  // charges up, then one long beam
  f_wep: {
    c: ["#3f9ec0", "#ffffff"],
    fall: "Starfarer",
    draw(K, p, h, f, t) {
      const x0 = h.x + 16,
        y0 = h.y + 1,
        q = fxCl(p, 0, 0.5),
        s = fxCl(p, 0.5, 0.62);
      if (q < 1) {
        K.ball(x0, y0, q * 4, "#3f9ec0");
        K.ball(x0, y0, q * 2.4, "#ffffff");
        for (let i = 0; i < 7; i++) {
          const z = (fxHash(i) + t / 380) % 1,
            a = i * 0.9;
          K.r(x0 + Math.cos(a) * (1 - z) * 12, y0 + Math.sin(a) * (1 - z) * 12, 1, 1, "#9fe3ee");
        }
      } else {
        const x1 = fxMix(x0, f.x, s),
          w = 2 + (Math.floor(t / 45) % 2);
        K.line(x0, y0 - w, x1, fxMix(y0, f.y, s) - w, "#1f5a78", w * 2 + 2);
        K.line(x0, y0 - w + 1, x1, fxMix(y0, f.y, s) - w + 1, "#3f9ec0", w * 2);
        K.line(x0, y0, x1, fxMix(y0, f.y, s), "#ffffff", 2);
        if (s >= 1)
          for (let i = 0; i < 10; i++) {
            const a = fxHash(i) * 6.28,
              r = 4 + ((t / 30 + i * 4) % 14);
            K.r(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, 2, 2, i % 2 ? "#9fe3ee" : "#ffffff");
          }
      }
    },
    snd(K, t, at) {
      K.tone({ t, f: 220, to: 1400, d: at * 0.5, v: 0.1, wave: 0.25, fall: false });
      K.tone({ t: t + at * 0.5, f: 900, to: 180, d: at * 0.55, v: 0.2, wave: 0.5, wobble: 60 });
    },
  },
  // rings of sound roll out from the staff
  s_wep: {
    c: ["#ffc34f", "#fff3c4"],
    fall: "Sage",
    draw(K, p, h, f) {
      const x0 = h.x + 10,
        y0 = h.y - 8;
      if (p < 0.3) K.spark(x0, y0, Math.round(fxBump(p, 0, 0.3) * 5), "#ffe9a0");
      for (let i = 0; i < 5; i++) {
        const s = fxCl(p, 0.18 + i * 0.1, 0.6 + i * 0.1);
        if (s <= 0 || s >= 1) continue;
        const x = fxMix(x0, f.x, s),
          y = fxMix(y0, f.y, s),
          r = 3 + s * 11;
        for (let a = 0; a < 6.28; a += 1 / r) {
          // seen from the side, so each one is a tall, narrow hoop
          const X = x + Math.cos(a) * r * 0.42,
            Y = y + Math.sin(a) * r;
          K.r(X, Y, 2, 2, Math.cos(a) > 0 ? "#ffc34f" : "#8f632d");
          if (Math.sin(a) < -0.6) K.r(X, Y, 1, 1, "#ffffff");
        }
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 4; i++) {
        K.tone({ t: t + at * (0.12 + i * 0.16), f: 1320, d: 0.5, v: 0.07, wave: "triangle" });
        K.tone({ t: t + at * (0.12 + i * 0.16), f: 1980, d: 0.3, v: 0.04, wave: "triangle" });
      }
    },
  },
  // thrown, and it goes off
  c_wep: {
    c: ["#a8dc3a", "#e6ff9a"],
    fall: "burn",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.2, 0.74),
        x = fxMix(h.x + 9, f.x, s),
        y = fxMix(h.y - 2, f.y, s) - Math.sin(s * 3.14) * 24,
        q = fxOut(fxCl(p, 0.74, 1));
      if (s > 0 && s < 1) {
        drawArt(K, GEAR_BY.c_wep.art, x, y, 1, false, Math.floor(s * 10) * (Math.PI / 4));
        for (let i = 1; i < 6; i++) {
          const z = Math.max(0, s - i * 0.05);
          K.r(
            fxMix(h.x + 9, f.x, z),
            fxMix(h.y - 2, f.y, z) - Math.sin(z * 3.14) * 24 + i,
            1,
            1,
            i % 2 ? "#e6ff9a" : "#6fa51e",
          );
        }
      }
      if (q > 0) blast(K, f.x, f.y + 2, q, t, 15);
    },
    snd(K, t, at) {
      K.tone({ t: t + at * 0.2, f: 500, to: 1100, d: at * 0.5, v: 0.07, wave: "triangle", fall: false });
      K.noise({ t: t + at * 0.74, d: 0.1, v: 0.3, f: 5200, to: 3000 });
      K.noise({ t: t + at * 0.78, d: 0.5, v: 0.45, f: 700, to: 90, kind: "lowpass" });
    },
  },
  // thrown flat and hard
  h_wep: {
    c: ["#f0b483", "#ffffff"],
    fall: "Chronicler",
    draw(K, p, h, f) {
      const back = fxCl(p, 0, 0.45),
        s = fxIn(fxCl(p, 0.5, 1)),
        x = s > 0 ? fxMix(h.x + 4, f.x - 7, s) : h.x + 6 - back * 8,
        y = fxMix(h.y - 7, f.y, s);
      for (let i = 0; i < 4 && s > 0.1; i++)
        K.line(x - 34 * s - 8 + i * 3, y - 4 + i * 3, x - 12, y - 4 + i * 3, i % 3 ? "#ffffff" : "#b4c0cf");
      spear(K, x, y, s > 0 ? Math.atan2(f.y - h.y + 7, f.x - h.x) * 0.6 : -0.12);
    },
    snd(K, t, at) {
      K.noise({ t: t + at * 0.5, d: at * 0.5, v: 0.34, f: 900, to: 4200 });
      K.tone({ t: t + at, f: 180, to: 60, d: 0.2, v: 0.22, wave: "triangle" });
    },
  },
  // a tune on five lines, notes and all
  b_wep: {
    c: ["#f3a0a4", "#ffffff"],
    fall: "Bard",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.08, 0.72),
        x0 = h.x + 11,
        y0 = h.y,
        at = (z, k) => [
          fxMix(x0, f.x, z),
          fxMix(y0, f.y, z) + (k - 2) * (1 + z * 3) + Math.sin(z * 8 - t / 130) * 4 * z,
        ];
      for (let k = 0; k < 5; k++)
        for (let i = 0; i < 60 * s; i++) K.r(...at(i / 60, k), 1, 1, k % 2 ? "#d34f6a" : "#f3a0a4");
      for (let i = 0; i < 7; i++) {
        const z = fxCl(p, 0.14 + i * 0.07, 0.62 + i * 0.06);
        if (z > 0 && z < 1) K.note(...at(z, (i * 3) % 5), i % 2 ? "#ffffff" : "#ffc34f");
      }
      const q = fxCl(p, 0.72, 1);
      if (q > 0) for (let i = 0; i < 3; i++) K.ring(f.x, f.y, 4 + ((q * 20 + i * 6) % 18), "#f3a0a4", 2, 1);
    },
    snd(K, t, at) {
      ["D5", "F5", "A5", "C6", "D6", "F6", "A6"].forEach((n, i) =>
        K.tone({ t: t + at * (0.08 + i * 0.1), f: n, d: 0.5, v: 0.08, wave: "triangle" }),
      );
    },
  },
  // jumps in, and the ground gives way
  t_wep: {
    c: ["#ffc34f", "#ffffff"],
    fall: "Tactician",
    leap: true,
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.62, 0.86),
        q = fxOut(fxCl(p, 0.86, 1)),
        y = f.y + 11;
      if (s > 0 && s < 1) cut(K, f.x - 6, f.y + 2, 20, -2.6, 0.5, s, "#ffffff", "#ffc34f", 5);
      if (q <= 0) return;
      for (const d of [-1, 1]) {
        let Y = y;
        for (let i = 0; i < 24 * q; i++) {
          Y += (fxHash(i) - 0.5) * 1.6;
          K.r(f.x + d * i, Math.min(y + 2, Y), 2, 1, "#14121f");
          if (i % 4 === 0)
            K.r(f.x + d * i, Y - fxHash(i + 3) * 12 * fxBump(q, 0, 1.3), 2, 2, i % 8 ? "#7c8aa0" : "#4d596d");
        }
      }
      for (let i = 0; i < 12; i++)
        K.ball(
          f.x + (fxHash(i) - 0.5) * 50 * q,
          y - fxHash(i + 9) * 7 * q,
          (1 - q) * 3 + 0.6,
          i % 2 ? "#b3a48a" : "#7d6f5e",
        );
    },
    snd(K, t, at) {
      K.noise({ t: t + at * 0.66, d: at * 0.3, v: 0.3, f: 500, to: 1500 });
      K.tone({ t: t + at * 0.94, f: 110, to: 32, d: 0.45, v: 0.4, wave: "triangle" });
      K.noise({ t: t + at * 0.94, d: 0.4, v: 0.5, f: 500, to: 70, kind: "lowpass" });
    },
  },
  // three arrows of light, one after another
  w_wep: {
    c: ["#b4c0cf", "#ffffff"],
    fall: "Wanderer",
    draw(K, p, h, f, t) {
      const q = fxCl(p, 0, 0.3),
        x0 = h.x + 9,
        y0 = h.y + 1;
      if (q < 1) {
        K.line(x0 - q * 7, y0, x0 + 4 - q * 3, y0, "#ffffff");
        K.ball(x0 + 4 - q * 3, y0, q * 1.8, "#9fe3ee");
      }
      for (let i = 0; i < 3; i++) {
        const s = fxCl(p, 0.28 + i * 0.13, 0.66 + i * 0.17),
          up = [7, 20, 1][i];
        if (s <= 0 || s >= 1) continue;
        const at = (z) => [fxMix(x0, f.x + 2, z), fxMix(y0, f.y - 5 + i * 5, z) - Math.sin(z * 3.14) * up];
        for (let k = 16; k >= 0; k--) {
          const z = s - k * 0.014;
          if (z > 0)
            K.r(
              ...at(z),
              k ? (k < 7 ? 2 : 1) : 3,
              k < 7 ? 2 : 1,
              k < 5 ? "#ffffff" : k < 11 ? "#9fe3ee" : "#3f9ec0",
            );
        }
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 3; i++) {
        K.tone({ t: t + at * (0.28 + i * 0.13), f: 320, to: 140, d: 0.09, v: 0.16, wave: "triangle" });
        K.noise({ t: t + at * (0.3 + i * 0.13), d: 0.14, v: 0.2, f: 2200, to: 5200 });
      }
    },
  },
});

// A spear in flight, its point first. turn is in radians, 0 is level.
function spear(K, x, y, turn, light = "#f0b483", wood = "#7b573d") {
  const c = Math.cos(turn),
    s = Math.sin(turn);
  for (let i = -15; i <= 9; i++) K.r(x + c * i, y + s * i, 1, 1, wood);
  for (let i = 8; i <= 15; i++) {
    const w = i < 11 ? i - 7 : Math.max(1, 15 - i);
    K.r(x + c * i, y + s * i - w / 2, 1, w, i % 3 ? light : "#ffffff");
  }
}
// A green explosion: smoke, fire and bubbles
function blast(K, x, y, q, t, r) {
  for (let i = 0; i < 16; i++) {
    const a = i * 0.393 + fxHash(i),
      d = q * r * (0.5 + fxHash(i + 5) * 0.6);
    K.ball(
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.8 - q * 3,
      (1 - q * 0.45) * r * 0.26 * (0.6 + fxHash(i + 7)),
      ["#3f6a12", "#6fa51e", "#a8dc3a", "#e6ff9a"][(i + Math.floor(t / 90)) % 4],
    );
  }
  K.ball(x, y - 1, (1 - q) * r * 0.7, "#ffffff");
  for (let i = 0; i < 7; i++) {
    const z = (fxHash(i + 20) + t / 700) % 1;
    K.ring(x - r + fxHash(i + 30) * r * 2, y + 6 - z * r * 1.7, 1.6, "#e6ff9a", 1, 1);
  }
}

// ---------- the big drawings for the finishing moves ----------
// A hand of stone, reaching down
const STONE_HAND = [
  "......4443333222....",
  "......4443333222....",
  "......4443333222....",
  "....444443333332222.",
  "...4434443333332222.",
  "..44432443232332222.",
  ".444434222333222222.",
  "4444344443333332222.",
  "4443444143313331222.",
  "443.432143214321432.",
  "443.432.432.432.432.",
  "443.432.432.432.432.",
  "....432.432.432.222.",
  "....222.222.222.321.",
  "....432.432.432.....",
  "....321.432.432.....",
  "........321.321.....",
];
// A castle from a chess set
const ROOK = [
  "344.344.332.221",
  "344.344.332.221",
  "344434443322221",
  ".3444444332221.",
  ".yyyyyyyyyGGGg.",
  "..34444433221..",
  "...344443322...",
  "...344443322...",
  "...344443322...",
  "...344443322...",
  "...344443322...",
  "...344443322...",
  "..34444433221..",
  ".yyyyyyyyyGGGg.",
  ".3444444332221.",
  "344444444332221",
  "333333332222211",
];
// A stag at full run, in two drawings
const STAG = [
  [
    "...........4...4.4",
    "..........4..4..4.",
    "...........44.44..",
    ".............44...",
    "............4444..",
    "...........444.44.",
    "4.........444.....",
    ".444444444444.....",
    "..44444444444.....",
    "..4444444444......",
    ".444......444.....",
    "44..4.......444...",
    "4....4.........44.",
  ],
  [
    "...........4...4.4",
    "..........4..4..4.",
    "...........44.44..",
    ".............44...",
    "............4444..",
    "...........444.44.",
    ".4........444.....",
    "..44444444444.....",
    "..44444444444.....",
    "...444444444......",
    "....444..44.......",
    "......44.4........",
    ".......4..4.......",
  ],
];
// Draws one of these in four colors, dark to light.
function drawBig(K, rows, x, y, size, c, flip) {
  const was = K.pal;
  K.pal = { ...GP, 1: c[0], 2: c[1], 3: c[2], 4: c[3] };
  drawArt(K, rows, x, y, size, flip);
  K.pal = was;
}

SETS.push(
  {
    id: "mage",
    cls: "Mage",
    tier: 2,
    name: "Archmage",
    move: "Falling Stars",
    kit: { hat: "m_hat", armor: "m_arm", held: "m_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Mage",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        dark(K, W, H, 0.6 * fxCl(p, 0, 0.2));
        // a constellation draws itself over the monster
        const at = [0, 1, 2, 3, 4, 5, 6].map((i) => [f.x - 30 + i * 9, 8 + fxHash(i * 7 + 2) * 15]),
          n = fxCl(p, 0.08, 0.45) * 6;
        for (let i = 0; i < 6; i++) {
          const s = fxCl(n, i, i + 1);
          if (s > 0)
            K.line(...at[i], fxMix(at[i][0], at[i + 1][0], s), fxMix(at[i][1], at[i + 1][1], s), "#5d3a80");
        }
        at.forEach(
          ([x, y], i) =>
            n >= i - 0.1 && n > 0 && K.spark(x, y, 1 + ((Math.floor(t / 160) + i) % 2), "#ffe9a0"),
        );
        return;
      }
      for (let i = 0; i < 9; i++) {
        const s = fxCl(p, 0.36 + i * 0.05, 0.58 + i * 0.05),
          x = f.x - 30 + fxHash(i + 3) * 56;
        if (s > 0 && s < 1)
          shootingStar(K, fxMix(x - 30, x, s), fxMix(-8, H - 5, s), 1.8, 1.15, 8, t + i * 30);
      }
      // the last one is enormous
      const s = fxIn(fxCl(p, 0.76, 1));
      if (s > 0) shootingStar(K, fxMix(f.x - 46, f.x, s), fxMix(-22, f.y, s), 9, 0.9, 16, t);
    },
    snd(K, t, at) {
      for (let i = 0; i < 9; i++)
        K.tone({
          t: t + at * (0.36 + i * 0.05),
          f: 2600 - i * 150,
          to: 600,
          d: 0.3,
          v: 0.06,
          wave: 0.125,
          fall: false,
        });
      K.noise({ t: t + at * 0.74, d: at * 0.26, v: 0.4, f: 1800, to: 200 });
    },
  },
  {
    id: "starfarer",
    cls: "Starfarer",
    tier: 2,
    name: "Void Captain",
    move: "Orbital Strike",
    kit: { hat: "f_hat", armor: "f_arm", held: "f_wep" },
    c: ["#3f9ec0", "#ffffff"],
    fall: "Starfarer",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.35)),
        x = fxMix(W + 30, f.x, q);
      if (back) {
        dark(K, W, H, 0.6 * q);
        // a ship slides in overhead
        for (let i = 0; i < 9; i++)
          K.r(x - 26 + i * 2, 1 + i, 52 - i * 4, 1, i < 2 ? "#b4c0cf" : i < 5 ? "#7c8aa0" : "#4d596d");
        K.r(x - 34, 0, 68, 2, "#4d596d");
        for (let i = 0; i < 8; i++)
          K.r(x - 21 + i * 6, 4, 2, 1, (Math.floor(t / 120) + i) % 3 ? "#9fe3ee" : "#ffffff");
        K.r(x - 4, 10, 8, 2, "#2e3645");
        return;
      }
      // aims, closing in, then fires
      const aim = fxCl(p, 0.3, 0.74),
        s = fxCl(p, 0.78, 0.84);
      if (aim > 0 && s <= 0) {
        const r = fxMix(30, 12, fxOut(aim)),
          on = aim < 1 || Math.floor(t / 70) % 2;
        for (const [a, b] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          K.r(f.x + a * r - (a > 0 ? 5 : 0), f.y + b * r * 0.8, 6, 1, on ? "#e8703f" : "#ffffff");
          K.r(f.x + a * r, f.y + b * r * 0.8 - (b > 0 ? 5 : 0), 1, 6, on ? "#e8703f" : "#ffffff");
        }
        K.line(f.x, 12, f.x, f.y, "#ad4332");
        K.ball(f.x, 13, aim * 3, "#9fe3ee");
      }
      if (s > 0) {
        const w = 7 + (Math.floor(t / 45) % 2) * 2,
          n = (H - 15) * s;
        K.r(f.x - w - 2, 12, w * 2 + 4, n, "#1f5a78");
        K.r(f.x - w, 12, w * 2, n, "#3f9ec0");
        K.r(f.x - w + 3, 12, w * 2 - 6, n, "#9fe3ee");
        K.r(f.x - 2, 12, 4, n, "#ffffff");
        for (let i = 0; i < 16 && s >= 1; i++)
          K.r(
            f.x + (fxHash(i) - 0.5) * 60,
            H - 4 - ((t / 20 + i * 7) % 20),
            2,
            2,
            i % 2 ? "#9fe3ee" : "#ffffff",
          );
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 7; i++)
        K.tone({ t: t + at * (0.32 + i * 0.06), f: 1500, d: 0.05, v: 0.1, wave: 0.5 });
      K.tone({ t: t + at * 0.78, f: 1300, to: 70, d: 0.7, v: 0.26, wave: 0.5, wobble: 70 });
    },
  },
  {
    id: "sage",
    cls: "Sage",
    tier: 2,
    name: "Mountain Hermit",
    move: "Hand of the Mountain",
    kit: { hat: "s_hat", armor: "s_arm", held: "s_wep" },
    c: ["#57a67f", "#fff3c4"],
    fall: "Sage",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        // mountains rise behind everything
        const q = fxOut(fxCl(p, 0, 0.45));
        [
          [0.2, 30, 46, "#22304a"],
          [0.62, 38, 54, "#2a3b56"],
          [0.95, 26, 40, "#22304a"],
        ].forEach(([x, n, w, c]) => {
          for (let j = 0; j < n * q; j++) {
            const y = H - 3 - n * q + j,
              half = (j / n) * w * 0.5 + 1;
            K.r(x * W - half, y, half * 2, 1, j < 6 + ((j * 7) % 3) ? "#dfe8f0" : c);
          }
        });
        return;
      }
      const s = fxIn(fxCl(p, 0.7, 1)),
        wait = fxOut(fxCl(p, 0.36, 0.62));
      // its shadow first
      if (wait > 0) K.r(f.x - 26 * wait, H - 4, 52 * wait, 2, "#14121f");
      if (wait > 0) {
        const y = fxMix(-24, 9, wait) + (s > 0 ? s * (f.y - 15) : Math.sin(t / 200) * 1.5);
        drawBig(K, STONE_HAND, f.x, y, 3, ["#2e3645", "#4d596d", "#7c8aa0", "#a9b6c6"]);
      }
      for (let i = 0; i < 14; i++) {
        const z = (fxHash(i) + p * 1.8) % 1;
        K.r(fxHash(i + 3) * W, z * H, 1, 2, i % 2 ? "#7c8aa0" : "#57a67f");
      }
    },
    snd(K, t, at) {
      K.noise({ t: t + at * 0.1, d: at * 0.8, v: 0.4, f: 120, to: 260, kind: "lowpass" });
      K.tone({ t: t + at * 0.1, f: 660, d: 1, v: 0.08, wave: "triangle" });
      K.tone({ t: t + at * 0.4, f: 880, d: 1, v: 0.08, wave: "triangle" });
    },
  },
  {
    id: "scholar",
    cls: "Scholar",
    tier: 2,
    name: "Mad Alchemist",
    move: "Chain Reaction",
    kit: { hat: "c_hat", armor: "c_arm", held: "c_wep" },
    c: ["#a8dc3a", "#e6ff9a"],
    fall: "burn",
    draw(K, p, h, f, t, back, W, H) {
      const spots = [
        [-22, 8, 0.28],
        [20, 9, 0.4],
        [-9, -10, 0.52],
        [13, -12, 0.63],
        [0, 2, 0.78],
      ];
      if (back) {
        dark(K, W, H, 0.35 * fxCl(p, 0, 0.2));
        // smoke builds up after the first ones go off
        const q = fxCl(p, 0.4, 1);
        for (let i = 0; i < 16 && q > 0; i++)
          K.ball(
            f.x + (fxHash(i) - 0.5) * 62,
            H - 6 - fxHash(i + 4) * 44 * q,
            7 * q * (0.5 + fxHash(i + 8)),
            i % 2 ? "#2b3d1c" : "#3a5222",
          );
        return;
      }
      spots.forEach(([x, y, at], i) => {
        const s = fxCl(p, at - 0.22, at),
          big = i === 4;
        if (s > 0 && s < 1)
          drawArt(
            K,
            GEAR_BY.c_wep.art,
            fxMix(h.x + 9, f.x + x, s),
            fxMix(h.y - 2, f.y + y, s) - Math.sin(s * 3.14) * 22,
            1,
            false,
            Math.floor(s * 8 + i) * (Math.PI / 4),
          );
        const q = fxCl(p, at, at + (big ? 0.22 : 0.17));
        if (q > 0 && (big || q < 1)) blast(K, f.x + x, f.y + y, fxOut(q), t, big ? 27 : 12);
      });
    },
    snd(K, t, at) {
      [0.28, 0.4, 0.52, 0.63, 0.78].forEach((k, i) =>
        K.noise({
          t: t + at * k,
          d: i === 4 ? 0.7 : 0.25,
          v: 0.3 + i * 0.06,
          f: 900,
          to: 90,
          kind: "lowpass",
        }),
      );
      for (let i = 0; i < 10; i++)
        K.tone({
          t: t + at * (0.1 + i * 0.07),
          f: 500 + ((i * 290) % 700),
          to: 1100,
          d: 0.06,
          v: 0.05,
          wave: "triangle",
        });
    },
  },
  {
    id: "chronicler",
    cls: "Chronicler",
    tier: 2,
    name: "Lost Legion",
    move: "Spears of the Fallen",
    kit: { hat: "h_hat", armor: "h_arm", held: "h_wep" },
    c: ["#f0b483", "#ffffff"],
    fall: "Chronicler",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        dark(K, W, H, 0.5 * fxCl(p, 0, 0.2));
        // an army long gone stands up behind the hero
        for (let i = 0; i < 9; i++) {
          const q = fxOut(fxCl(p, 0.05 + i * 0.03, 0.3 + i * 0.03)),
            x = 4 + (i % 5) * 12 + (i > 4 ? 6 : 0),
            y = H - 3 - (i > 4 ? 7 : 0),
            c = i > 4 ? "#33506e" : "#4f7896";
          if (q <= 0) continue;
          K.c.globalAlpha = 0.75 * q;
          K.r(x - 3, y - 13 * q, 7, 13 * q, c);
          K.r(x - 2, y - 18 * q, 5, 5, c);
          K.r(x - 1, y - 21 * q, 3, 3, "#8fc3dc");
          K.r(x - 1, y - 16 * q, 1, 1, "#eef2f6");
          K.r(x + 1, y - 16 * q, 1, 1, "#eef2f6");
          if (p < 0.52 + i * 0.02) K.r(x + 5, y - 27 * q, 1, 27 * q, "#8fc3dc");
          K.c.globalAlpha = 1;
        }
        return;
      }
      for (let i = 0; i < 15; i++) {
        const s = fxCl(p, 0.46 + i * 0.022, 0.72 + i * 0.02),
          x0 = 6 + (i % 5) * 12,
          x1 = f.x - 20 + fxHash(i) * 36,
          y1 = f.y - 6 + fxHash(i + 6) * 16;
        if (s <= 0) continue;
        const at = (z) => [fxMix(x0, x1, z), fxMix(H - 26, y1, z) - Math.sin(z * 3.14) * 34],
          [x, y] = at(s),
          [u, v] = at(Math.max(0, s - 0.05));
        spear(K, x, y, s < 1 ? Math.atan2(y - v, x - u) : 0.95, "#8fc3dc", "#33506e");
      }
      // and one that is real
      const s = fxIn(fxCl(p, 0.84, 1));
      if (s > 0) spear(K, fxMix(h.x + 6, f.x - 6, s), fxMix(h.y - 6, f.y, s), 0.05);
    },
    snd(K, t, at) {
      [0.08, 0.2, 0.32].forEach((k) =>
        K.tone({ t: t + at * k, f: 80, to: 50, d: 0.2, v: 0.32, wave: "triangle" }),
      );
      for (let i = 0; i < 8; i++)
        K.noise({ t: t + at * (0.46 + i * 0.045), d: 0.16, v: 0.18, f: 1200, to: 4200 });
    },
  },
  {
    id: "bard",
    cls: "Bard",
    tier: 2,
    name: "Star of the Stage",
    move: "Grand Finale",
    kit: { hat: "b_hat", armor: "b_arm", held: "b_wep" },
    c: ["#d34f6a", "#fff3c4"],
    fall: "Bard",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        const q = fxOut(fxCl(p, 0, 0.3));
        dark(K, W, H, 0.5 * q);
        // two spotlights, then curtains at the sides and along the top
        for (const [x, s] of [
          [h.x, fxCl(p, 0.16, 0.22)],
          [f.x, fxCl(p, 0.3, 0.36)],
        ])
          if (s > 0)
            for (let j = 0; j < H - 3; j++)
              K.r(x - 5 - j * 0.24, j, 10 + j * 0.48, 1, "rgba(255,233,160,.16)");
        for (let i = 0; i < 14 * q; i++)
          for (const x of [i, W - 1 - i])
            K.r(x, 0, 1, H - 3 - (i > 10 ? (i - 10) * 5 : 0), i % 4 < 2 ? "#7d2436" : "#a83349");
        for (let i = 0; i < W; i++) {
          const n = (6 + Math.abs(Math.sin(i / 7)) * 4) * q;
          K.r(i, 0, 1, n, i % 4 < 2 ? "#7d2436" : "#a83349");
          K.r(i, n, 1, 1, "#ffc34f");
        }
        return;
      }
      // notes whirl around the monster, faster and closer
      for (let i = 0; i < 18; i++) {
        const s = fxCl(p, 0.28 + i * 0.015, 0.95);
        if (s <= 0) continue;
        const a = i * 0.7 + s * s * 14,
          r = fxMix(40, 8, s);
        K.note(
          fxMix(h.x + 8, f.x + Math.cos(a) * r, Math.min(1, s * 3)),
          fxMix(h.y, f.y + Math.sin(a) * r * 0.55, Math.min(1, s * 3)),
          ["#ffffff", "#ffc34f", "#f3a0a4"][i % 3],
        );
      }
      const q = fxCl(p, 0.7, 1);
      for (let i = 0; i < 40 && q > 0; i++) {
        const z = (fxHash(i) + q * 1.1) % 1;
        K.r(
          fxHash(i + 9) * W,
          z * H,
          2,
          1 + (Math.floor(t / 90 + i) % 2),
          ["#ffc34f", "#d34f6a", "#9fe3ee", "#eef2f6"][i % 4],
        );
      }
      if (q > 0) for (let i = 0; i < 3; i++) K.ring(f.x, f.y, ((q * 50 + i * 12) % 36) + 2, "#fff3c4", 2, 1);
    },
    snd(K, t, at) {
      ["D5", "A5", "F5", "D6", "A5", "F6", "D6", "A6", "F6", "D7"].forEach((n, i) =>
        K.tone({ t: t + at * (0.22 + i * 0.07), f: n, d: 0.3, v: 0.08, wave: 0.25 }),
      );
      K.noise({ t: t + at * 0.72, d: at * 0.3, v: 0.16, f: 2400, to: 4200 }); // applause
    },
  },
  {
    id: "tactician",
    cls: "Tactician",
    tier: 2,
    name: "Warlord",
    move: "Checkmate",
    kit: { hat: "t_hat", armor: "t_arm", held: "t_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        dark(K, W, H, 0.4 * fxCl(p, 0, 0.2));
        // the ground turns into a chessboard, square by square
        for (let j = 0; j < 4; j++)
          for (let i = 0; i < 16; i++) {
            const q = fxCl(p, 0.04 + i * 0.022, 0.16 + i * 0.022),
              y = H - 15 + j * 3;
            if (q <= 0) continue;
            const w = W / 14 + j * 0.9,
              x = W / 2 + (i - 8) * w;
            K.r(x, y + (1 - q) * 5, Math.ceil(w), 3, (i + j) % 2 ? "#ded2b4" : "#573c2b");
          }
        return;
      }
      // towers box it in, and then the last piece lands
      const drop = (x, at, size) => {
        const s = fxIn(fxCl(p, at, at + 0.16));
        if (s <= 0) return;
        const n = (ROOK.length * size) / 2;
        drawBig(K, ROOK, x, fxMix(-n, H - 4 - n, s), size, ["#14121f", "#2a2838", "#45435a", "#7d7a99"]);
        const q = fxCl(p, at + 0.16, at + 0.3);
        if (q > 0 && q < 1)
          for (const d of [-1, 1]) K.ball(x + d * (6 + q * 10), H - 5 - q * 3, (1 - q) * 3, "#b3a48a");
      };
      drop(f.x - 26, 0.3, 1);
      drop(f.x + 26, 0.42, 1);
      const s = fxIn(fxCl(p, 0.78, 1));
      if (p > 0.6) K.r(f.x - 20 * fxCl(p, 0.6, 0.75), H - 4, 40 * fxCl(p, 0.6, 0.75), 1, "#ffc34f");
      if (p > 0.74)
        drawBig(K, ROOK, f.x, fxMix(-28, f.y - 14, s), 3, ["#7a4d12", "#bd8c43", "#ffc34f", "#ffe9a0"]);
    },
    snd(K, t, at) {
      for (let i = 0; i < 8; i++)
        K.tone({ t: t + at * (0.05 + i * 0.03), f: 420 + i * 40, d: 0.05, v: 0.1, wave: "triangle" });
      [0.46, 0.58].forEach((k) =>
        K.noise({ t: t + at * k, d: 0.3, v: 0.4, f: 420, to: 70, kind: "lowpass" }),
      );
      K.noise({ t: t + at * 0.78, d: at * 0.22, v: 0.3, f: 1600, to: 300 });
    },
  },
  {
    id: "wanderer",
    cls: "Wanderer",
    tier: 2,
    name: "Wild Hunt",
    move: "Night of the Hunt",
    kit: { hat: "w_hat", armor: "w_arm", held: "w_wep" },
    c: ["#9fe3ee", "#ffffff"],
    fall: "Wanderer",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        dark(K, W, H, 0.5 * fxCl(p, 0, 0.2));
        // black pines grow up along the back
        for (let i = 0; i < 11; i++) {
          const n = (20 + fxHash(i) * 20) * fxOut(fxCl(p, i * 0.02, 0.25 + i * 0.02)),
            x = (i + 0.5) * (W / 11);
          for (let j = 0; j < n; j++)
            K.r(
              x - ((j % 7) + j / 7) * 0.55,
              H - 3 - n + j,
              ((j % 7) + j / 7) * 1.1 + 1,
              1,
              i % 2 ? "#0f1a1c" : "#16262a",
            );
        }
        return;
      }
      // pale stags run through, one wave after another, with arrows over their heads
      for (let i = 0; i < 9; i++) {
        const s = fxCl(p, 0.16 + i * 0.07, 0.62 + i * 0.07);
        if (s <= 0 || s >= 1) continue;
        const x = fxMix(-16, W + 16, s),
          y = H - 11 - (i % 3) * 5 - Math.abs(Math.sin(s * 11 + i)) * 4;
        K.c.globalAlpha = i % 3 ? 0.65 : 0.95;
        drawBig(K, STAG[Math.floor(t / 120 + i) % 2], x, y, 1, [
          "#3f9ec0",
          "#3f9ec0",
          "#9fe3ee",
          i % 3 ? "#7bb8cc" : "#d9f6ff",
        ]);
        for (let k = 0; k < 5; k++)
          K.r(x - 11 - k * 4 - fxHash(k + i) * 3, y + 2 + (k % 3) * 2, 2, 1, "#3f9ec0");
        K.c.globalAlpha = 1;
      }
      for (let i = 0; i < 12; i++) {
        const s = fxCl(p, 0.56 + i * 0.025, 0.72 + i * 0.025);
        if (s <= 0 || s >= 1) continue;
        const x = f.x - 16 + fxHash(i) * 30;
        for (let k = 0; k < 9; k++)
          K.r(
            fxMix(x - 40, x, s) - k * 1.4,
            fxMix(-6, f.y + 6, s) - k * 1.6,
            2,
            2,
            k < 3 ? "#ffffff" : "#3f9ec0",
          );
      }
    },
    snd(K, t, at) {
      K.tone({ t, f: 220, to: 330, d: 0.7, v: 0.16, wave: 0.25, fall: false }); // a hunting horn
      for (let i = 0; i < 14; i++)
        K.noise({
          t: t + at * (0.25 + i * 0.05),
          d: 0.05,
          v: 0.24,
          f: i % 2 ? 260 : 340,
          to: 120,
          kind: "lowpass",
        });
      for (let i = 0; i < 5; i++)
        K.noise({ t: t + at * (0.58 + i * 0.07), d: 0.12, v: 0.18, f: 2200, to: 5200 });
    },
  },
);
