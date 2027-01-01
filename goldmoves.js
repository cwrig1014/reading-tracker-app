// The Gold class gear in battle: long, showy attacks, and finishing moves that take over the scene. They work like the ones in
// classmoves.js and use the helpers in bronzemoves.js. Loaded after it.

const GILT = ["#ffc34f", "#ffe9a0", "#bd8c43"];
const BEAR = [
  "..34.......34..",
  ".3443.....3443.",
  ".34444444444332",
  "..3444444443332",
  ".34444444433332",
  ".344yk444yk3332",
  ".34444444433332",
  "..3444ooo433322",
  "..344okkko33322",
  "...34ookoo3322.",
  "...34wrrrw3322.",
  "...344rrr33322.",
  "....34wow3322..",
  "...3444433322..",
  ".34444443333222",
  "344444443333222",
];
const PALM = [
  "..yyyYYYy.",
  ".yyyyy....",
  "yyyyyYYYYy",
  "yyYYyy....",
  "yyYYyYYYYy",
  "yyyyyy....",
  ".yyyyYYYy.",
  "..yYy.....",
];
const SCARAB_B = ["y.y.y", ".CCC.", "CCyCC", ".CCC.", "y.y.y"];
const CANDLES = [
  "........y........",
  "........G........",
  "........y........",
  "A...A...G...A...A",
  "y...y..yyy..y...y",
  "o...o..yYy..o...o",
  "o...o.yyYyy.o...o",
  "yyyyyyyYYYyyyyyyy",
  ".GyGyGyyyyyGyGyG.",
  "...i.GyyyyyG.i...",
  ".i....yyYyy....i.",
  "....i..yyy..i....",
  "........i........",
];

Object.assign(WEAPONS, {
  // a bird of fire
  m3_wep: {
    c: ["#e8703f", "#fff3c4"],
    fall: "burn",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.22, 1),
        g = GEAR_BY.phoenix;
      if (s <= 0) {
        for (let i = 0; i < 14; i++) {
          const a = i * 0.449 + t / 150,
            r = 13 * (1 - p / 0.22);
          K.r(h.x + 9 + Math.cos(a) * r, h.y - 11 + Math.sin(a) * r, 2, 2, FIRE[i % 4]);
        }
        return;
      }
      for (let i = 22; i > 0; i--) {
        const z = s - i * 0.03;
        if (z <= 0) continue;
        const [x, y] = onWay(h, f, z, 22, 9, -11);
        K.ball(
          x + (fxHash(i) - 0.5) * 5,
          y + (fxHash(i + 7) - 0.5) * 7 + i * 0.2,
          3.4 * (1 - i / 24),
          FIRE[Math.min(3, i >> 2)],
        );
      }
      const [x, y] = onWay(h, f, s, 22, 9, -11);
      drawArt(K, Math.floor(t / 90) % 2 ? g.art : g.art2, x, y, 2);
    },
    snd(K, t, at) {
      K.noise({ t: t + at * 0.2, d: at * 0.8, v: 0.36, f: 500, to: 2200 });
      VOICE.screech(K, t + at * 0.25, 1.1);
    },
  },
  // a cross of burning light
  f3_wep: {
    c: ["#d34f6a", "#ffffff"],
    fall: "Starfarer",
    leap: true,
    draw(K, p, h, f, t) {
      [
        [0.5, -2.5, 0.7],
        [0.66, -0.6, -3.8],
        [0.82, -3.1, 2.2],
      ].forEach(([at, a, b], i) => {
        const s = fxCl(p, at, at + 0.18);
        if (s <= 0 || s >= 1) return;
        cut(K, f.x, f.y, 20 + i * 2, a, b, s, "#f3a0a4", "#99294a", 7);
        cut(K, f.x, f.y, 20 + i * 2, a, b, s, "#ffffff", "#d34f6a", 3);
      });
      if (p > 0.5)
        for (let i = 0; i < 12; i++)
          K.r(
            f.x - 20 + fxHash(i + Math.floor(t / 60)) * 40,
            f.y - 14 + fxHash(i + 9) * 28,
            1,
            2,
            i % 2 ? "#ffffff" : "#f3a0a4",
          );
    },
    snd(K, t, at) {
      for (const k of [0.5, 0.66, 0.82])
        K.tone({ t: t + at * k, f: 300, to: 900, d: 0.2, v: 0.2, wave: 0.5, wobble: 50 });
    },
  },
  // the gong rolls like thunder, and the sky answers
  s3_wep: {
    c: ["#7bd0ff", "#ffffff"],
    fall: "Sage",
    draw(K, p, h, f, t) {
      const x0 = h.x + 11;
      for (let i = 0; i < 4; i++) {
        const s = fxCl(p, i * 0.13, 0.5 + i * 0.13);
        if (s > 0 && s < 1)
          for (let k = 0; k < 2; k++)
            K.ring(x0, h.y + 2, 3 + s * 46 + k, k ? "#ffe9a0" : "#bd8c43", 2, 2, 0.8);
      }
      [0.5, 0.66, 0.84].forEach((at, i) => {
        if (p > at && p < at + 0.13)
          bolt(K, f.x - 14 + i * 14, 0, f.x + (i - 1) * 5, f.y + 8, i * 9 + Math.floor(t / 50), "#4f74c9", 4);
      });
    },
    snd(K, t, at) {
      for (const k of [0, 0.2]) K.tone({ t: t + at * k, f: 98, to: 92, d: 1.1, v: 0.3, wave: "triangle" });
      for (const k of [0.5, 0.66, 0.84]) K.noise({ t: t + at * k, d: 0.35, v: 0.45, f: 2000, to: 90 });
    },
  },
  // lightning that won't let go
  c3_wep: {
    c: ["#7bd0ff", "#ffffff"],
    fall: "Scholar",
    draw(K, p, h, f, t) {
      const x0 = h.x + 9,
        y0 = h.y - 11,
        n = Math.floor(t / 55);
      if (p < 0.35) {
        for (let i = 0; i < 3; i++)
          bolt(
            K,
            x0 - 3,
            y0,
            x0 + 3 + fxHash(n + i) * 6,
            y0 - 4 + fxHash(n + i + 4) * 8,
            n + i,
            "#3f9ec0",
            2,
            "#ffffff",
            5,
          );
        return;
      }
      const s = fxCl(p, 0.35, 0.5);
      for (let i = 0; i < 3; i++)
        bolt(
          K,
          x0,
          y0,
          fxMix(x0, f.x, s),
          fxMix(y0, f.y - 5 + i * 5, s),
          n + i * 11,
          ["#1f5a78", "#3f9ec0", "#7bd0ff"][i],
          4 - i,
          "#ffffff",
          16,
        );
      // it jumps to the ground all around
      if (s >= 1)
        for (let i = 0; i < 4; i++)
          bolt(K, f.x, f.y, f.x - 30 + i * 20, f.y + 13, n + i * 7, "#3f9ec0", 2, "#9fe3ee", 9);
    },
    snd(K, t, at) {
      hum(K, t, 90, 400, at * 0.35, 0.18, 0.5);
      for (let i = 0; i < 9; i++)
        K.noise({ t: t + at * (0.35 + i * 0.07), d: 0.06, v: 0.34, f: 3800 - i * 200, to: 900 });
    },
  },
  // a blade of sun and a wave of sand
  h3_wep: {
    c: ["#ffc34f", "#fff3c4"],
    fall: "coins",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.25, 1),
        x = fxMix(h.x + 10, f.x + 2, s),
        y = fxMix(h.y, f.y, s);
      for (let i = 0; i < 70; i++) {
        const z = s - fxHash(i) * 0.5;
        if (z <= 0) continue;
        K.r(
          fxMix(h.x + 8, f.x, z),
          fxMix(h.y + 11, f.y + 11, z) - fxHash(i + 3) * 17 * fxBump(z, 0, 1.3),
          2,
          1,
          ["#ffe9a0", "#ded2b4", "#bd8c43"][i % 3],
        );
      }
      for (let k = 0; k < 3; k++)
        if (s - k * 0.1 > 0)
          crescent(
            K,
            x - k * 8,
            y,
            13 - k * 3,
            7 - k * 2,
            k ? "#ffe9a0" : "#ffffff",
            k ? "#bd8c43" : "#ffc34f",
          );
    },
    snd(K, t, at) {
      swish(K, t + at * 0.25, 0.36, 1200);
      K.noise({ t: t + at * 0.25, d: at * 0.8, v: 0.3, f: 1600, to: 3600 });
    },
  },
  // the strings reach right through the monster
  b3_wep: {
    c: ["#d34f6a", "#ffffff"],
    fall: "Bard",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.1, 0.45),
        snap = fxCl(p, 0.88, 1);
      for (let k = 0; k < 4; k++) {
        const y0 = h.y - 2 + k * 2,
          y1 = f.y - 9 + k * 6;
        for (let i = 0; i < 74 * s; i++) {
          const z = i / 62;
          K.r(
            fxMix(h.x + 10, f.x, z),
            fxMix(y0, y1, z) + Math.sin(z * 12 + t / 40 + k) * (1 + snap * 7) * fxBump(z, 0, 1.2),
            1,
            1,
            k % 2 ? "#ffffff" : "#f3a0a4",
          );
        }
      }
      // the bow cuts across them
      [0.46, 0.6, 0.74].forEach((at, i) => {
        const q = fxCl(p, at, at + 0.15);
        if (q > 0 && q < 1)
          cut(K, f.x - 4, f.y, 19, i % 2 ? 2.2 : -2.2, i % 2 ? -0.6 : 0.6, q, "#ffffff", "#7d2a27", 5);
      });
      if (snap > 0) spray(K, f.x, f.y, snap, 20, ["#d34f6a", "#f3a0a4", "#4f1a1e"], 16);
    },
    snd(K, t, at) {
      ["D4", "F4", "G#4", "D5"].forEach((f, i) =>
        K.tone({ t: t + at * (0.1 + i * 0.18), f, d: 0.5, v: 0.13, wave: 0.25, wobble: 12 }),
      );
    },
  },
  // stand back
  t3_wep: {
    c: ["#e8703f", "#fff3c4"],
    fall: "Tactician",
    draw(K, p, h, f, t) {
      const x0 = h.x + 17,
        y0 = h.y + 2;
      if (p < 0.4) {
        K.flame(h.x + 7, h.y - 1, t, "#e8703f", "#ffe9a0");
        return;
      }
      const q = fxCl(p, 0.4, 0.62),
        s = fxCl(p, 0.42, 0.74),
        b = fxCl(p, 0.74, 1);
      if (q < 1) {
        K.ball(x0 + 2, y0, (1 - q) * 8, "#ffe9a0");
        for (let i = 0; i < 9; i++)
          K.ball(
            x0 + q * 14 * fxHash(i),
            y0 + (fxHash(i + 4) - 0.5) * 14 * q,
            3.4 * (1 - q * 0.5),
            i % 2 ? "#7c8aa0" : "#4d596d",
          );
      }
      if (s > 0 && s < 1) {
        K.ball(fxMix(x0, f.x, s), fxMix(y0, f.y, s) - Math.sin(s * 3.14) * 5, 4, "#14121f");
        K.r(fxMix(x0, f.x, s) - 1, fxMix(y0, f.y, s) - Math.sin(s * 3.14) * 5 - 2, 1, 1, "#7c8aa0");
      }
      if (b > 0)
        for (let i = 0; i < 20; i++) {
          const a = i * 0.9,
            d = fxOut(b) * (8 + fxHash(i) * 15);
          K.ball(
            f.x + Math.cos(a) * d,
            f.y + Math.sin(a) * d * 0.8 - b * 4,
            (1 - b * 0.5) * 5 * fxHash(i + 3) + 1,
            i % 4 === 3 ? "#4d596d" : FIRE[Math.min(3, Math.floor(b * 3 + fxHash(i)))],
          );
        }
    },
    snd(K, t, at) {
      K.noise({ t, d: at * 0.4, v: 0.14, f: 5600, to: 4200 });
      thud(K, t + at * 0.4, 0.5);
      thud(K, t + at * 0.74, 0.55);
    },
  },
  // three claws, twice over
  w3_wep: {
    c: ["#e8703f", "#ffffff"],
    fall: "Chronicler",
    leap: true,
    draw(K, p, h, f) {
      [0.52, 0.76].forEach((at, j) => {
        const s = fxCl(p, at, at + 0.2);
        if (s <= 0) return;
        for (let i = 0; i < 3; i++)
          for (let k = 0; k < 26 * Math.min(1, s * 1.4); k++) {
            const x = (j ? 1 : -1) * (13 - k) + (i - 1) * 8,
              w = Math.round(Math.sin((k / 26) * 3.14) * 3);
            if (w > 0)
              K.r(f.x + x, f.y - 14 + k, w, 1, s > 0.7 ? "#ad4332" : k > 20 * s ? "#ffffff" : "#e8703f");
          }
      });
    },
    snd(K, t, at) {
      for (const k of [0.52, 0.76])
        for (let i = 0; i < 3; i++) swish(K, t + at * (k + i * 0.02), 0.26, 1500 + i * 400);
      VOICE.growl(K, t + at * 0.2, 0.8);
    },
  },
});

SETS.push(
  {
    id: "mage3",
    cls: "Mage",
    tier: 3,
    name: "Pyromancer",
    move: "Phoenix Rising",
    kit: { hat: "m3_hat", armor: "m3_arm", held: "m3_wep" },
    c: ["#e8703f", "#fff3c4"],
    fall: "burn",
    draw(K, p, h, f, t, back, W, H) {
      const g = GEAR_BY.phoenix,
        rise = fxOut(fxCl(p, 0.16, 0.5)),
        dive = fxIn(fxCl(p, 0.72, 1));
      if (back) {
        veil(K, "70,16,10", 0.55 * fxCl(p, 0, 0.2));
        // the whole ground burns
        for (let i = 0; i < W; i += 2) {
          const n =
            (5 + fxHash(i) * 12 + Math.sin(t / 90 + i) * 3) *
            fxCl(p, 0.02 + (i / W) * 0.25, 0.25 + (i / W) * 0.25);
          K.r(i, H - 3 - n, 2, n, "#ad4332");
          K.r(i, H - 3 - n * 0.6, 2, n * 0.6, "#e8703f");
          K.r(i, H - 3 - n * 0.25, 2, n * 0.25, "#ffc34f");
        }
        if (dive <= 0 && rise > 0) {
          const y = fxMix(H + 20, 20, rise) + Math.sin(t / 170) * 2;
          for (let i = 0; i < 26; i++)
            K.ball(
              f.x - 14 + fxHash(i) * 30,
              y + 8 + ((t / 24 + i * 9) % 34),
              2.6 * fxHash(i + 2) + 0.6,
              FIRE[(i + 1) % 4],
            );
          drawArt(K, Math.floor(t / 150) % 2 ? g.art : g.art2, f.x, y, 5, true);
        }
        return;
      }
      if (dive > 0) {
        const y = fxMix(20, f.y, dive);
        for (let i = 0; i < 30; i++)
          K.ball(
            f.x + (fxHash(i) - 0.5) * 34,
            y - 6 - fxHash(i + 3) * 30 * dive,
            3.5 * fxHash(i + 5) + 1,
            FIRE[i % 4],
          );
        drawArt(K, g.art2, f.x, y, 5, true);
      }
      for (let i = 0; i < 24; i++) K.r(fxHash(i) * W, H - ((t / 18 + i * 17) % H), 1, 2, FIRE[i % 3]);
    },
    snd(K, t, at) {
      K.noise({ t, d: at, v: 0.34, f: 260, to: 1500 });
      VOICE.screech(K, t + at * 0.3, 0.7);
      VOICE.screech(K, t + at * 0.74, 0.9);
    },
  },
  {
    id: "starfarer3",
    cls: "Starfarer",
    tier: 3,
    name: "Sun Knight",
    move: "Solar Flare",
    kit: { hat: "f3_hat", armor: "f3_arm", held: "f3_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "burn",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.5)),
        y = fxMix(H + 34, H - 14, q),
        s = fxCl(p, 0.66, 1);
      if (back) {
        veil(K, "30,10,6", 0.6 * q);
        // a sun too big for the sky comes up behind everything
        for (let i = 0; i < 18; i++) {
          const a = -3.14 + i * 0.185 + Math.sin(t / 900) * 0.1,
            r = 36 + (i % 2) * 7 + Math.sin(t / 130 + i) * 3;
          K.line(
            W / 2 + Math.cos(a) * 33,
            y + Math.sin(a) * 33,
            W / 2 + Math.cos(a) * r * 1.35,
            y + Math.sin(a) * r * 1.35,
            i % 2 ? "#ffc34f" : "#e8703f",
            2,
          );
        }
        K.ball(W / 2, y, 35, "#e8703f");
        K.ball(W / 2, y, 31, "#ffc34f");
        K.ball(W / 2, y, 24, "#ffe9a0");
        for (let i = 0; i < 5; i++)
          K.ball(W / 2 - 20 + ((i * 13 + t / 120) % 40), y - 20 + i * 5, 2.5, "#ffc34f");
        return;
      }
      if (s > 0) {
        // the flare sweeps across from the left
        const x = fxMix(-30, f.x + 14, fxIn(s));
        for (let i = 0; i < 34; i++) {
          const n = (H - 6) * Math.sin(((34 - i) / 34) * 2.2) * (0.8 + fxHash(i + Math.floor(t / 60)) * 0.3);
          K.r(
            x - i,
            H - 3 - n,
            1,
            n,
            i < 5 ? "#ffffff" : i < 12 ? "#ffe9a0" : i < 22 ? "#ffc34f" : "#e8703f",
          );
        }
      } else if (p > 0.3)
        for (let i = 0; i < 20; i++)
          K.r(fxHash(i) * W, H - ((t / 14 + i * 11) % H), 1, 2, i % 2 ? "#ffe9a0" : "#ffc34f");
    },
    snd(K, t, at) {
      hum(K, t, 70, 260, at * 0.66, 0.26, 0.5);
      K.noise({ t: t + at * 0.62, d: at * 0.4, v: 0.5, f: 300, to: 3400 });
    },
  },
  {
    id: "sage3",
    cls: "Sage",
    tier: 3,
    name: "Thunder Monk",
    move: "Thousand Palms",
    kit: { hat: "s3_hat", armor: "s3_arm", held: "s3_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Sage",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        veil(K, "14,18,52", 0.6 * fxCl(p, 0, 0.2));
        // golden hands fan out behind the hero
        for (let i = 0; i < 13; i++) {
          const q = fxOut(fxCl(p, 0.04 + i * 0.02, 0.24 + i * 0.02)),
            a = -2.9 + i * 0.22;
          if (q > 0)
            drawArt(K, PALM, h.x + Math.cos(a) * 24 * q, h.y - 2 + Math.sin(a) * 24 * q, 1, false, a);
        }
        if (Math.floor(t / 70) % 7 === 0)
          bolt(
            K,
            fxHash(Math.floor(t / 70)) * W,
            0,
            fxHash(Math.floor(t / 70) + 3) * W,
            26,
            Math.floor(t / 70),
            "#4f74c9",
            2,
          );
        return;
      }
      for (let i = 0; i < 26; i++) {
        const s = fxCl(p, 0.34 + i * 0.019, 0.46 + i * 0.019),
          tx = f.x - 12 + fxHash(i) * 20,
          ty = f.y - 15 + fxHash(i + 7) * 28;
        if (s <= 0 || s > 0.999) {
          const q = fxCl(p, 0.46 + i * 0.019, 0.54 + i * 0.019);
          if (q > 0 && q < 1) K.ring(tx, ty, 1 + q * 7, "#ffe9a0", 1, 1);
          continue;
        }
        drawArt(K, PALM, fxMix(h.x, tx, s), fxMix(h.y - 18 + fxHash(i + 3) * 30, ty, s), 1);
        K.line(
          fxMix(h.x, tx, Math.max(0, s - 0.3)),
          fxMix(h.y - 18 + fxHash(i + 3) * 30, ty, s),
          fxMix(h.x, tx, s) - 5,
          fxMix(h.y - 18 + fxHash(i + 3) * 30, ty, s),
          "#bd8c43",
        );
      }
      const s = fxIn(fxCl(p, 0.86, 1));
      if (s > 0) drawArt(K, PALM, fxMix(-20, f.x - 8, s), f.y, 5);
    },
    snd(K, t, at) {
      for (let i = 0; i < 15; i++)
        K.noise({ t: t + at * (0.44 + i * 0.03), d: 0.05, v: 0.3, f: 700 + (i % 3) * 250, to: 200 });
      K.tone({ t, f: 98, to: 92, d: 1.4, v: 0.3, wave: "triangle" });
    },
  },
  {
    id: "scholar3",
    cls: "Scholar",
    tier: 3,
    name: "Storm Engineer",
    move: "Overload",
    kit: { hat: "c3_hat", armor: "c3_arm", held: "c3_wep" },
    c: ["#7bd0ff", "#ffffff"],
    fall: "Scholar",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.35)),
        xs = [f.x - 25, f.x + 25],
        top = H - 3 - 40 * q,
        n = Math.floor(t / 55);
      if (back) {
        veil(K, "8,12,34", 0.62 * q);
        // two great coils come up out of the ground
        for (const x of xs) {
          K.r(x - 2, top, 5, 40 * q, "#5e2c1c");
          for (let j = 0; j < 36 * q; j += 3)
            K.r(x - 4 + (j % 2), top + 5 + j, 9, 2, j % 6 ? "#cc7c46" : "#f0b483");
          K.r(x - 8, H - 6, 17, 3, "#4d596d");
          K.ball(x + 0.5, top, 5, "#b4c0cf");
          K.ball(x - 0.5, top - 1, 3, "#eef2f6");
        }
        return;
      }
      if (p < 0.3) return;
      const power = fxCl(p, 0.3, 1);
      bolt(K, xs[0], top, xs[1], top, n, "#3f9ec0", 2 + power * 2, "#ffffff", 16);
      if (power > 0.3) for (const x of xs) bolt(K, x, top, f.x, f.y, n + x, "#3f9ec0", 3, "#ffffff", 14);
      if (power > 0.55) {
        for (let i = 0; i < 4; i++)
          bolt(
            K,
            xs[i % 2],
            top,
            xs[i % 2] + (i < 2 ? -1 : 1) * 14,
            i < 2 ? 2 : H - 5,
            n + i * 9,
            "#7bd0ff",
            2,
            "#ffffff",
            12,
          );
        if (power > 0.9) veil(K, "190,230,255", (power - 0.9) * 3);
      }
      if (power > 0.75)
        (K.ball(f.x, f.y, (power - 0.75) * 44 + (n % 2) * 2, "#9fe3ee"),
          K.ball(f.x, f.y, (power - 0.75) * 30, "#ffffff"));
    },
    snd(K, t, at) {
      hum(K, t + at * 0.1, 60, 520, at * 0.9, 0.24, 0.5);
      for (let i = 0; i < 14; i++)
        K.noise({ t: t + at * (0.3 + i * 0.05), d: 0.07, v: 0.2 + i * 0.015, f: 4200 - i * 190, to: 800 });
    },
  },
  {
    id: "chronicler3",
    cls: "Chronicler",
    tier: 3,
    name: "Pharaoh",
    move: "Wrath of the Sands",
    kit: { hat: "h3_hat", armor: "h3_arm", held: "h3_wep" },
    c: ["#ffc34f", "#fff3c4"],
    fall: "coins",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.45)),
        s = fxCl(p, 0.35, 0.95);
      if (back) {
        veil(K, "92,58,18", 0.5 * q);
        // pyramids push up through the ground
        [
          [W * 0.5, 50, "#bd8c43", "#8f632d"],
          [W * 0.14, 27, "#a5762f", "#7a5522"],
          [W * 0.92, 31, "#a5762f", "#7a5522"],
        ].forEach(([x, n, a, b]) => {
          for (let j = 0; j < n * q; j++) {
            const y = H - 3 - n * q + j;
            K.r(x - j, y, j, 1, j % 5 ? a : "#d8a858");
            K.r(x, y, j, 1, j % 5 ? b : "#a5762f");
          }
          if (n > 40)
            (K.r(x - 4, H - 3 - n * q, 8, 1, "#ffe9a0"), K.r(x - 1, H + 7 - n * q, 3, 3, "#ffe9a0"));
        });
        return;
      }
      // a whirlwind of sand walks over, full of scarabs
      const x = fxMix(-10, f.x, fxOut(s));
      for (let j = 0; j < 46; j++) {
        const w = 5 + j * 0.42,
          sway = Math.sin(j / 6 - t / 110) * 4;
        if (s > 0)
          for (let k = 0; k < 4; k++) {
            const a = k * 1.57 + t / 70 + j * 0.5;
            K.r(
              x + sway + Math.cos(a) * w,
              H - 4 - j,
              3,
              1,
              Math.sin(a) > 0 ? "#ffe9a0" : k % 2 ? "#bd8c43" : "#ded2b4",
            );
          }
      }
      for (let i = 0; i < 12 && s > 0; i++) {
        const a = i * 0.52 + t / 160,
          j = (i * 7 + t / 40) % 42;
        drawArt(K, SCARAB_B, x + Math.cos(a) * (7 + j * 0.5), H - 6 - j, 1);
      }
      for (let i = 0; i < 46; i++) {
        const z = (t / 260 + fxHash(i) * 3) % 1;
        K.r(z * (W + 20) - 10, fxHash(i + 5) * H, 4 + fxHash(i) * 5, 1, i % 3 ? "#bd8c43" : "#ffe9a0");
      }
    },
    snd(K, t, at) {
      K.noise({ t, d: at, v: 0.46, f: 400, to: 2600 });
      ["D4", "D#4", "F#4", "G4", "A4"].forEach((f, i) =>
        K.tone({ t: t + at * (0.08 + i * 0.11), f, d: 0.3, v: 0.12, wave: 0.25 }),
      );
      for (let i = 0; i < 8; i++) VOICE.skitter(K, t + at * (0.45 + i * 0.06), 1.3);
    },
  },
  {
    id: "bard3",
    cls: "Bard",
    tier: 3,
    name: "Phantom",
    move: "Phantom’s Aria",
    kit: { hat: "b3_hat", armor: "b3_arm", held: "b3_wep" },
    c: ["#d34f6a", "#fff3c4"],
    fall: "dusk",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.4));
      if (back) {
        veil(K, "26,8,30", 0.7 * q);
        // a pipe organ fills the stage, its pipes sounding in turn
        for (let i = 0; i < 17; i++) {
          const x = W * 0.08 + i * (W * 0.05),
            n = (26 + Math.abs(i - 8) * 2.6) * q,
            on = Math.floor(t / 130) % 17 === (i * 5) % 17;
          K.r(x, H - 3 - n, 4, n, on ? "#ffe9a0" : "#bd8c43");
          K.r(x + 3, H - 3 - n, 1, n, "#7a4d12");
          K.r(x, H - 3 - n, 4, 1, "#ffe9a0");
          K.r(x + 1, H + 3 - n, 2, 2, "#14121f");
          if (on) for (let k = 0; k < 4; k++) K.ball(x + 2, H - 7 - n - k * 4, 1 + k * 0.5, "#a47fc4");
        }
        return;
      }
      for (let i = 0; i < 16; i++) {
        const s = fxCl(p, 0.26 + i * 0.025, 0.62 + i * 0.025);
        if (s > 0 && s < 1)
          K.note(
            fxMix(W * 0.1 + i * 6, f.x, fxIn(s)),
            fxMix(10, f.y, fxIn(s)) + Math.sin(s * 9 + i) * 5,
            ["#ffffff", "#d34f6a", "#ffc34f"][i % 3],
          );
      }
      // the chandelier has been waiting for this
      if (p > 0.3) {
        const s = fxIn(fxCl(p, 0.8, 1)),
          y = fxMix(-22, 15, fxOut(fxCl(p, 0.3, 0.55))) + s * (f.y - 17),
          sway = s > 0 ? 0 : Math.sin(t / 170) * 3;
        if (s <= 0) K.r(f.x, 0, 1, y - 10, "#8f632d");
        drawArt(K, CANDLES, f.x + sway, y, 2);
        for (let i = 0; i < 10 && s > 0; i++)
          K.r(f.x - 16 + i * 3.4, y - 14 - fxHash(i) * 14, 1, 7, "#ffe9a0");
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 4; i++) VOICE.organ(K, t + at * i * 0.2, 0.8 + i * 0.12);
      K.noise({ t: t + at * 0.94, d: 0.7, v: 0.4, f: 6400, to: 3000 });
    },
  },
  {
    id: "tactician3",
    cls: "Tactician",
    tier: 3,
    name: "Lionheart",
    move: "Fire the Cannons",
    kit: { hat: "t3_hat", armor: "t3_arm", held: "t3_wep" },
    c: ["#e8703f", "#fff3c4"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      const guns = [0, 1, 2, 3, 4].map((i) => [6 + (i % 3) * 17 + (i > 2 ? 8 : 0), H - (i > 2 ? 15 : 7)]),
        when = [0.28, 0.36, 0.44, 0.52, 0.6];
      if (back) {
        veil(K, "44,20,14", 0.5 * fxCl(p, 0, 0.2));
        for (let i = 0; i < 4; i++)
          K.banner(
            4 + i * 15,
            3,
            30,
            fxOut(fxCl(p, i * 0.03, 0.2 + i * 0.03)),
            t + i * 90,
            "#ad4332",
            "#ffc34f",
          );
        return;
      }
      guns.forEach(([x, y], i) => {
        const q = fxOut(fxCl(p, i * 0.03, 0.18 + i * 0.03)),
          X = fxMix(x - 50, x, q);
        for (const at of [when[i], 0.84]) {
          const a = fxCl(p, at, at + 0.08),
            s = fxCl(p, at, at + 0.15),
            b = fxCl(p, at + 0.15, at + 0.3),
            [tx, ty] = at > 0.8 ? [f.x, f.y] : [f.x - 16 + i * 8, f.y - 9 + ((i * 7) % 17)];
          if (a > 0 && a < 1) {
            K.ball(X + 9, y - 3, (1 - a) * 7, "#ffe9a0");
            K.ball(X + 8 + a * 8, y - 4, 3 + a * 3, "#7c8aa0");
          }
          if (s > 0 && s < 1)
            K.ball(fxMix(X + 9, tx, s), fxMix(y - 3, ty, s) - Math.sin(s * 3.14) * 15, 2.6, "#14121f");
          if (b > 0 && b < 1)
            for (let k = 0; k < 8; k++)
              K.ball(
                tx + Math.cos(k * 0.785) * b * 11,
                ty + Math.sin(k * 0.785) * b * 9,
                (1 - b) * 4.5,
                FIRE[Math.min(3, Math.floor(b * 3 + (k % 2)))],
              );
        }
        const kick = fxBump(p, when[i], when[i] + 0.1) + fxBump(p, 0.84, 0.94);
        drawPiece(K, "t3_wep", X - kick * 3, y - 2, 1, false, -0.3);
        K.ball(X - 2 - kick * 3, y + 3, 2.5, "#573c2b");
      });
    },
    snd(K, t, at) {
      for (const k of [0.28, 0.36, 0.44, 0.52, 0.6]) thud(K, t + at * k, 0.34);
      for (const k of [0.82, 0.84, 0.86]) thud(K, t + at * k, 0.45);
      tune(K, t, "D5 D5 A5", at * 0.07, 0.12, 0.5);
    },
  },
  {
    id: "wanderer3",
    cls: "Wanderer",
    tier: 3,
    name: "Beastmaster",
    move: "Call of the Bear",
    kit: { hat: "w3_hat", armor: "w3_arm", held: "w3_wep" },
    c: ["#e8703f", "#ffffff"],
    fall: "Chronicler",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0.08, 0.5));
      if (back) {
        veil(K, "10,18,20", 0.6 * fxCl(p, 0, 0.2));
        // a bear as tall as the sky rears up behind the monster
        const y = fxMix(H + 34, H - 23, q),
          roar = p > 0.5 && p < 0.72 ? Math.floor(t / 50) % 2 : 0;
        drawBig(K, BEAR, f.x - 2 + roar, y, 4, ["#1c1310", "#38261d", "#573c2b", "#7b573d"]);
        return;
      }
      if (p > 0.5 && p < 0.72)
        for (let i = 0; i < 3; i++) {
          const s = (fxCl(p, 0.5, 0.72) * 2 + i / 3) % 1;
          hoop(K, f.x, H - 20, 8 + s * 50, 6 + s * 30, 0, i % 2 ? "#ffffff" : "#ded2b4", 1);
        }
      // then both paws come down
      [0.72, 0.86].forEach((at, j) => {
        const s = fxCl(p, at, at + 0.14),
          d = j ? 1 : -1;
        if (s <= 0) return;
        for (let i = 0; i < 4; i++)
          for (let k = 0; k < 56 * s; k++) {
            const w = Math.round(Math.sin((k / 56) * 3.14) * 4.5);
            if (w > 0)
              K.r(
                f.x + d * (22 - k * 0.8) + (i - 1.5) * 9,
                f.y - 30 + k,
                w,
                1,
                s < 1 && k > 44 * s ? "#ffffff" : i % 2 ? "#e8703f" : "#ffc34f",
              );
          }
      });
    },
    snd(K, t, at) {
      VOICE.roar(K, t + at * 0.48, 0.5);
      VOICE.growl(K, t + at * 0.1, 0.5);
      for (const k of [0.72, 0.86])
        for (let i = 0; i < 4; i++) swish(K, t + at * (k + i * 0.012), 0.3, 900 + i * 300);
    },
  },
);
