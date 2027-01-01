// The Mythic class gear in battle: the longest and grandest of all. Each finishing move swaps the whole sky for something else.
// They work like the ones in classmoves.js and use the helpers in bronzemoves.js. Loaded after goldmoves.js.

// A black hole: a dark ball with bright matter running around it
function blackHole(K, x, y, r, t, cols = ["#d29bff", "#7a3fc0", "#ffffff"]) {
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 26; i++) {
      const a = i * 0.242 + t / (170 + k * 60),
        d = r * (1.35 + k * 0.38);
      if (Math.sin(a) < 0) K.r(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.34, 2, 1, cols[(i + k) % 3]);
    }
  K.ball(x, y, r + 1, cols[0]);
  K.ball(x, y, r, "#05030a");
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 26; i++) {
      const a = i * 0.242 + t / (170 + k * 60),
        d = r * (1.35 + k * 0.38);
      if (Math.sin(a) >= 0) K.r(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.34, 2, 1, cols[(i + k) % 3]);
    }
}
// Stars over the whole picture. rush streaks them sideways
function starField(K, t, a, rush = 0) {
  for (let i = 0; i < 60; i++) {
    const x = (((fxHash(i) * K.W - (t / 30) * rush * (0.4 + fxHash(i + 3))) % K.W) + K.W) % K.W;
    if (fxHash(i + 70) < a)
      K.r(
        x,
        fxHash(i + 31) * (K.H - 4),
        1 + Math.round(rush * 5 * fxHash(i + 3)),
        1,
        ["#ffffff", "#8a96e0", "#d29bff", "#9fe3ee"][i % 4],
      );
  }
}
// A flower of light, its petals opening as q goes from 0 to 1
function lotus(K, x, y, r, q) {
  for (let ring = 2; ring >= 0; ring--) {
    const n = 5 + ring * 2;
    for (let i = 0; i < n; i++) {
      const a = -3.14 + ((i + 0.5) / n) * 3.14,
        len = r * (0.62 + ring * 0.24) * q;
      for (let k = 0; k < len; k++) {
        const w = Math.sin((k / len) * 3.14) * r * 0.2 + 0.6;
        K.ball(
          x + Math.cos(a) * k,
          y + Math.sin(a) * k * 0.62,
          w,
          k > len * 0.94
            ? "#ffffff"
            : k > len * 0.6
              ? ["#f3a0a4", "#d34f6a", "#99294a"][ring]
              : ["#d34f6a", "#99294a", "#5c1830"][ring],
        );
      }
    }
  }
  K.ball(x, y - 1, r * 0.17 * q + 0.5, "#ffc34f");
}
// The tree of the world: a trunk and a crown, as tall as q says
function worldTree(K, x, floor, tall, q, t) {
  const n = tall * q;
  for (let j = 0; j < n; j++) {
    const z = j / tall,
      w = tall * 0.13 * (1 - z * 0.55) + Math.max(0, 1 - j / (tall * 0.16)) * tall * 0.13,
      X = x + Math.sin(j / 9) * 1.6;
    K.r(X - w, floor - j, w * 2, 1, "#38261d");
    K.r(X - w + 1, floor - j, w * 1.1, 1, "#573c2b");
    if (j % 5 < 2) K.r(X - w * 0.5, floor - j, w * 0.5, 1, "#7b573d");
  }
  const c = fxCl(q, 0.55, 1);
  if (c <= 0) return;
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4,
      d = Math.sqrt(i / 34) * tall * 0.62 * c;
    K.ball(
      x + Math.cos(a) * d * 1.35,
      floor - tall * 0.9 + Math.sin(a) * d * 0.5 + Math.sin(t / 300 + i) * 0.7,
      tall * 0.15 * c * (0.7 + fxHash(i) * 0.5),
      ["#2a3d2c", "#446040", "#66895a", "#93b56a"][
        Math.min(3, Math.floor((1 - Math.sin(a)) * 1.4 + fxHash(i + 3)))
      ],
    );
  }
}
// A great sword drawn by rule, point down. y is its point
function greatSword(K, x, y, size, c) {
  const L = 22 * size;
  for (let j = 0; j < L; j++) {
    const w = Math.min(size * 3, 1 + j * 0.6);
    K.r(x - w, y - j, w, 1, c[3]);
    K.r(x, y - j, w, 1, c[1]);
    K.r(x - size * 0.5, y - j, size, 1, j > size * 3 ? c[4] : c[2]);
  }
  K.r(x - size * 6, y - L - size * 2, size * 12, size * 2, c[5]);
  K.r(x - size * 6, y - L - size * 2, size * 12, Math.max(1, size * 0.6), "#ffe9a0");
  K.r(x - size, y - L - size * 8, size * 2, size * 6, "#573c2b");
  K.ball(x, y - L - size * 9, size * 1.6, c[5]);
}
const TITAN_STEEL = ["#14121f", "#2a2838", "#45435a", "#7d7a99", "#9fe3ee", "#ffc34f"],
  BLOOD_STEEL = ["#14121f", "#4f1420", "#c8403c", "#8a2430", "#e8703f", "#45435a"];

Object.assign(WEAPONS, {
  // the book opens a hole in the world
  m4_wep: {
    c: ["#7a3fc0", "#ffffff"],
    fall: "dusk",
    sky: ["14,4,30", 0.5],
    draw(K, p, h, f, t) {
      const q = fxOut(fxCl(p, 0.18, 0.7)),
        end = fxCl(p, 0.86, 1);
      // pages tear loose and are pulled in
      for (let i = 0; i < 22; i++) {
        const s = fxCl(p, 0.05 + fxHash(i) * 0.4, 0.45 + fxHash(i) * 0.5),
          a = s * 7 + i,
          r = (1 - s) * 22;
        if (s <= 0 || s >= 1) continue;
        K.r(
          fxMix(h.x + 9, f.x, s) + Math.cos(a) * r,
          fxMix(h.y - 6, f.y, s) + Math.sin(a) * r * 0.6,
          3,
          2 + (i % 2),
          i % 3 ? "#eef2f6" : "#ded2b4",
        );
      }
      if (q > 0) blackHole(K, f.x, f.y, (3 + q * 9) * (1 - fxIn(end) * 0.85), t);
      for (let i = 0; i < 24 && q > 0; i++) {
        const z = 1 - ((fxHash(i) + t / 500) % 1),
          a = fxHash(i + 8) * 6.28 + z * 2;
        K.r(f.x + Math.cos(a) * z * 40, f.y + Math.sin(a) * z * 30, 1, 1, i % 2 ? "#d29bff" : "#ffffff");
      }
    },
    snd(K, t, at) {
      hum(K, t, 300, 38, at, 0.34);
      K.noise({ t, d: at, v: 0.3, f: 2600, to: 120 });
    },
  },
  // space bends, then breaks along a line
  f4_wep: {
    c: ["#d29bff", "#ffffff"],
    fall: "Starfarer",
    sky: ["6,4,22", 0.55],
    draw(K, p, h, f, t) {
      starField(K, t, fxCl(p, 0, 0.3), fxCl(p, 0.3, 0.6));
      const x0 = h.x + 9,
        y0 = h.y - 11;
      for (let i = 0; i < 6; i++) {
        const z = 1 - ((i / 6 + p * 2.4) % 1);
        if (p < 0.6) hoop(K, x0, y0, z * 22, z * 22, 0, i % 2 ? "#7a3fc0" : "#d29bff", 1);
        else
          hoop(
            K,
            fxMix(x0, f.x, i / 6),
            fxMix(y0, f.y, i / 6),
            4,
            11 + Math.sin(t / 60 + i) * 2,
            0.15,
            i % 2 ? "#7a3fc0" : "#d29bff",
            2,
          );
      }
      const s = fxCl(p, 0.6, 0.72);
      if (s > 0) {
        const w = 4 + (Math.floor(t / 45) % 2) * 2,
          x1 = fxMix(x0, K.W + 10, s),
          y1 = fxMix(y0, f.y + ((f.y - y0) / (f.x - x0)) * (K.W + 10 - f.x), s);
        K.line(x0, y0 - w / 2 - 2, x1, y1 - w / 2 - 2, "#3d1f66", w + 4);
        K.line(x0, y0 - w / 2, x1, y1 - w / 2, "#7a3fc0", w);
        K.line(x0, y0 - 1, x1, y1 - 1, "#ffffff", 3);
      }
    },
    snd(K, t, at) {
      hum(K, t, 60, 900, at * 0.6, 0.24, 0.25);
      K.tone({ t: t + at * 0.6, f: 1800, to: 50, d: 0.7, v: 0.3, wave: 0.5, wobble: 90 });
    },
  },
  // a lotus opens under the monster, and light comes up through it
  s4_wep: {
    c: ["#f3a0a4", "#fff3c4"],
    fall: "Sage",
    sky: ["40,12,40", 0.45],
    draw(K, p, h, f, t) {
      const q = fxOut(fxCl(p, 0.15, 0.66)),
        s = fxCl(p, 0.66, 0.8);
      if (s > 0)
        for (let i = -4; i <= 4; i++) {
          const n = (f.y + 10) * s;
          K.r(
            f.x + i * 4 - 1,
            f.y + 11 - n,
            3,
            n,
            ["#ffffff", "#ffe9a0", "#ffc34f", "#f3a0a4", "#d34f6a"][Math.abs(i)],
          );
        }
      if (q > 0) lotus(K, f.x, f.y + 13, 27, q);
      for (let i = 0; i < 26; i++) {
        const z = (fxHash(i) + p * 1.3) % 1;
        K.r(
          fxHash(i + 4) * K.W + Math.sin(z * 7 + i) * 6,
          (s > 0 ? 1 - z : z) * K.H,
          3,
          2,
          i % 3 ? "#f3a0a4" : "#ffffff",
        );
      }
    },
    snd(K, t, at) {
      tune(K, t + at * 0.1, "D4 A4 D5 E5 A5 D6", at * 0.1, 0.1, "triangle");
      hum(K, t + at * 0.64, 400, 1700, at * 0.4, 0.14);
    },
  },
  // electrons close in, and the middle gives way
  c4_wep: {
    c: ["#4fd0e0", "#ffffff"],
    fall: "Scholar",
    sky: ["4,20,30", 0.5],
    draw(K, p, h, f, t) {
      const q = fxCl(p, 0.1, 0.4),
        s = fxIn(fxCl(p, 0.55, 0.88)),
        r = fxMix(34, 5, s),
        end = fxCl(p, 0.88, 1);
      if (q > 0 && end <= 0) {
        for (let i = 0; i < 4; i++) {
          const turn = i * 0.785,
            a = t / (110 - s * 60) + i * 1.6;
          hoop(K, f.x, f.y, r * q, r * 0.36 * q, turn, i % 2 ? "#1f88a0" : "#4fd0e0", 1);
          for (let k = 0; k < 7; k++) {
            const b = a - k * 0.13,
              u = Math.cos(b) * r * q,
              v = Math.sin(b) * r * 0.36 * q;
            K.ball(
              f.x + u * Math.cos(turn) - v * Math.sin(turn),
              f.y + u * Math.sin(turn) + v * Math.cos(turn),
              2.4 - k * 0.3,
              k ? "#4fd0e0" : "#ffffff",
            );
          }
        }
        for (let i = 0; i < 7; i++)
          K.ball(
            f.x + Math.cos(i * 0.9 + t / 90) * 3.4 * q,
            f.y + Math.sin(i * 0.9 + t / 90) * 3.4 * q,
            2.3 * q,
            i % 2 ? "#e8703f" : "#c8fbff",
          );
      }
      if (end > 0) {
        K.ball(f.x, f.y, 6 + fxOut(end) * 34, "#1f88a0");
        K.ball(f.x, f.y, 5 + fxOut(end) * 27, "#4fd0e0");
        K.ball(f.x, f.y, 4 + fxOut(end) * 19, "#ffffff");
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 16; i++)
        K.tone({ t: t + at * 0.055 * i, f: 700 + i * 90, d: 0.05, v: 0.08, wave: 0.5 });
      thud(K, t + at * 0.88, 0.6);
    },
  },
  // the sword is too big to lift, so it falls
  h4_wep: {
    c: ["#9fe3ee", "#ffffff"],
    fall: "Tactician",
    sky: ["10,10,26", 0.5],
    draw(K, p, h, f, t) {
      const s = fxIn(fxCl(p, 0.56, 0.82)),
        q = fxOut(fxCl(p, 0.82, 1)),
        floor = f.y + 12;
      // the sky opens in a ring to let it through
      const o = fxOut(fxCl(p, 0.1, 0.45));
      for (let i = 0; i < 3; i++)
        if (o > 0) hoop(K, f.x, 4, (24 - i * 5) * o, (5 - i) * o, 0, ["#3f9ec0", "#9fe3ee", "#ffffff"][i], 2);
      if (p > 0.3) greatSword(K, f.x, fxMix(8, floor, s) + (s > 0 ? 0 : Math.sin(t / 60)), 2, TITAN_STEEL);
      if (s > 0 && s < 1)
        for (let i = 0; i < 10; i++) K.r(f.x - 18 + i * 4, fxHash(i) * 30, 1, 14 * s, "#9fe3ee");
      if (q > 0) {
        cracks(K, f.x, floor, q, 46);
        for (let i = 0; i < 14; i++)
          K.r(
            f.x + (i - 7) * 6 * q,
            floor - fxBump(q, 0, 1.4) * (8 + fxHash(i) * 20),
            3,
            3,
            i % 2 ? "#4d596d" : "#7c8aa0",
          );
      }
    },
    snd(K, t, at) {
      hum(K, t + at * 0.1, 50, 95, at * 0.5, 0.3);
      K.noise({ t: t + at * 0.54, d: at * 0.3, v: 0.4, f: 2400, to: 400 });
      thud(K, t + at * 0.82, 0.7);
    },
  },
  // one chord, as loud as it goes
  b4_wep: {
    c: ["#7bd0ff", "#ffffff"],
    fall: "Bard",
    sky: ["24,6,40", 0.5],
    draw(K, p, h, f, t) {
      const n = Math.floor(t / 50),
        x0 = h.x + 12,
        s = fxCl(p, 0.35, 0.62);
      if (p < 0.4)
        for (let i = 0; i < 4; i++)
          bolt(K, x0 - 14 + i * 9, 0, x0, h.y, n + i, i % 2 ? "#d34f6a" : "#7bd0ff", 2);
      // walls of sound, each one zigzagging
      for (let k = 0; k < 5; k++) {
        const z = fxCl(p, 0.34 + k * 0.09, 0.62 + k * 0.09);
        if (z <= 0 || z >= 1) continue;
        const x = fxMix(x0, f.x + 6, z),
          r = 7 + z * 20;
        for (let j = -r; j < r; j++)
          K.r(
            x + (Math.abs((Math.round(j + r) % 8) - 4) - 2) * 1.6 - (j * j) / (r * 3.4),
            fxMix(h.y, f.y, z) + j,
            3,
            1,
            ["#ffffff", "#ffc34f", "#d34f6a", "#7bd0ff", "#a47fc4"][k],
          );
      }
      // and flames, because of course
      for (const x of [f.x - 23, f.x + 23]) {
        const tall = 36 * s * (0.8 + fxHash(n + x) * 0.4);
        for (let j = 0; j < tall; j++)
          K.r(
            x - (3 - (j / tall) * 3) + Math.sin(j / 3 + t / 50),
            f.y + 12 - j,
            6 - (j / tall) * 5,
            1,
            FIRE[Math.min(3, Math.floor((j / tall) * 4))],
          );
      }
    },
    snd(K, t, at) {
      ["D3", "A3", "D4", "F4", "A4"].forEach((f, i) =>
        K.tone({ t: t + at * (0.33 + i * 0.01), f, d: 1, v: 0.14, wave: 0.5, wobble: 8 }),
      );
      tune(K, t + at * 0.5, "D5 F5 A5 C6 D6 F6", at * 0.07, 0.09, 0.5);
    },
  },
  // two crescents of black fire, and the sky goes red
  t4_wep: {
    c: ["#c8403c", "#ffffff"],
    fall: "burn",
    leap: true,
    sky: ["70,6,10", 0.5],
    draw(K, p, h, f, t) {
      for (let i = 0; i < 20; i++)
        K.r(fxHash(i) * K.W, K.H - ((t / 16 + i * 13) % K.H), 1, 2, i % 2 ? "#e8703f" : "#c8403c");
      [
        [0.48, -2.9, 0.9, 25],
        [0.68, 2.9, -0.9, 27],
        [0.86, -1.57, 1.57, 30],
      ].forEach(([at, a, b, r], i) => {
        const s = fxCl(p, at, at + 0.2);
        if (s <= 0 || s >= 1) return;
        const x = i === 2 ? f.x - 24 + s * 20 : f.x;
        cut(K, x, f.y, r, a, b, s, "#8a2430", "#14121f", 11);
        cut(K, x, f.y, r - 1, a, b, s, "#e8703f", "#4f1420", 7);
        cut(K, x, f.y, r - 2, a, b, s, "#ffffff", "#c8403c", 3);
      });
      const q = fxCl(p, 0.86, 1);
      if (q > 0) cracks(K, f.x, f.y + 12, q, 40, "#c8403c");
    },
    snd(K, t, at) {
      for (const k of [0.48, 0.68, 0.86]) {
        K.noise({ t: t + at * k, d: 0.26, v: 0.44, f: 500, to: 3200 });
        K.tone({ t: t + at * k, f: 160, to: 50, d: 0.3, v: 0.26, wave: 0.5 });
      }
    },
  },
  // the arrow is a seed
  w4_wep: {
    c: ["#93b56a", "#fff3c4"],
    fall: "Wanderer",
    sky: ["8,26,18", 0.45],
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.22, 0.46),
        q = fxOut(fxCl(p, 0.46, 0.84));
      if (s < 1) {
        const [x, y] = onWay(h, f, s, 14, 11, 0);
        if (s > 0)
          for (let k = 0; k < 14; k++) {
            const [u, v] = onWay(h, f, Math.max(0, s - k * 0.025), 14, 11, 0);
            K.r(u, v + Math.sin(k + t / 60) * 2, 2, 2, LEAVES[k % 3]);
          }
        K.ball(x, y, 2.6, "#e0ffc0");
        return;
      }
      worldTree(K, f.x, f.y + 13, 46, q, t);
      // roots and leaves go everywhere
      for (const d of [-1, 1])
        for (let i = 0; i < 40 * q; i++)
          K.r(f.x + d * i, f.y + 12 - Math.abs(Math.sin(i / 5)) * 4, 2, 2, i % 6 ? "#573c2b" : "#93b56a");
      for (let i = 0; i < 30; i++) {
        const a = i * 0.7 + t / 300,
          r = 10 + ((i * 7 + t / 20) % 40);
        K.r(f.x + Math.cos(a) * r, f.y - 14 + Math.sin(a) * r * 0.6, 2, 1, LEAVES[i % 3]);
      }
    },
    snd(K, t, at) {
      swish(K, t + at * 0.22, 0.3, 1800);
      for (const k of [0.48, 0.58, 0.68]) VOICE.creak(K, t + at * k, 0.6);
      tune(K, t + at * 0.5, "D4 F4 A4 D5", at * 0.09, 0.1, "triangle");
    },
  },
});

SETS.push(
  {
    id: "mage4",
    cls: "Mage",
    tier: 4,
    name: "Voidweaver",
    move: "The Last Page",
    kit: { hat: "m4_hat", armor: "m4_arm", held: "m4_wep" },
    c: ["#7a3fc0", "#ffffff"],
    fall: "dusk",
    draw(K, p, h, f, t, back, W, H) {
      const open = fxOut(fxCl(p, 0.14, 0.4)) * (1 - fxIn(fxCl(p, 0.9, 1))),
        ex = W / 2,
        ey = 17;
      if (back) {
        veil(K, "10,2,24", 0.88 * fxCl(p, 0, 0.16));
        for (let i = 0; i < 12; i++)
          K.line(
            0,
            i * 7 + Math.sin(t / 300 + i) * 4,
            W,
            i * 7 + Math.cos(t / 260 + i) * 5,
            i % 2 ? "#1a0f2e" : "#24123f",
            2,
          );
        // an eye opens where the sky was
        for (let i = -44; i <= 44; i++) {
          const n = Math.cos((i / 44) * 1.57) * 15 * open;
          if (n < 0.5) continue;
          K.r(ex + i, ey - n, 1, n * 2, "#eadcf7");
          K.r(ex + i, ey - n - 1, 1, 2, "#7a3fc0");
          K.r(ex + i, ey + n - 1, 1, 2, "#7a3fc0");
        }
        if (open > 0.3) {
          const look = fxMix(-14, (f.x - ex) * 0.5, fxCl(p, 0.4, 0.52)),
            r = Math.min(12, 15 * open);
          K.ball(ex + look, ey, r, "#3d1f66");
          K.ball(ex + look, ey, r * 0.8, "#7a3fc0");
          for (let i = 0; i < 14; i++)
            K.line(
              ex + look,
              ey,
              ex + look + Math.cos(i * 0.449) * r * 0.75,
              ey + Math.sin(i * 0.449) * r * 0.75,
              i % 2 ? "#d29bff" : "#5a2c96",
            );
          K.r(ex + look - 2, ey - r * 0.8, 4, r * 1.6, "#05030a");
          K.r(ex + look - 4, ey - 6, 2, 2, "#ffffff");
        }
        // arms reach up from below
        for (let i = 0; i < 7; i++) {
          const q = fxOut(fxCl(p, 0.3 + i * 0.03, 0.6 + i * 0.03)),
            x = f.x - 36 + i * 12;
          for (let j = 0; j < 40 * q; j++) {
            const w = Math.max(1, 5 - j / 9),
              X = x + (f.x - x) * (j / 52) ** 2 + Math.sin(j / 5 + t / 200 + i) * (j / 9);
            K.r(X, H - 3 - j, w, 1, "#1a0f2e");
            K.r(X, H - 3 - j, 1, 1, "#7a3fc0");
            if (j % 6 === 2) K.r(X + w - 1, H - 3 - j, 1, 1, "#d29bff");
          }
        }
        return;
      }
      // every page of the book goes into the dark
      const q = fxOut(fxCl(p, 0.46, 0.8));
      for (let i = 0; i < 50; i++) {
        const s = fxCl(p, 0.12 + fxHash(i) * 0.5, 0.42 + fxHash(i) * 0.55),
          a = s * 11 + i,
          r = (1 - s) * 46;
        if (s <= 0 || s >= 1) continue;
        K.r(
          fxMix(h.x + 9, f.x, Math.min(1, s * 1.5)) + Math.cos(a) * r,
          fxMix(h.y - 6, f.y, Math.min(1, s * 1.5)) + Math.sin(a) * r * 0.55,
          3,
          2 + (i % 2),
          i % 3 ? "#eef2f6" : "#d29bff",
        );
      }
      if (q > 0) blackHole(K, f.x, f.y, 4 + q * 13 + Math.sin(t / 60), t);
      if (p > 0.94) veil(K, "0,0,0", fxCl(p, 0.94, 1) * 0.85);
    },
    snd(K, t, at) {
      hum(K, t, 46, 30, at, 0.4);
      for (const k of [0.1, 0.34, 0.58]) VOICE.chant(K, t + at * k, 0.5);
      K.noise({ t: t + at * 0.4, d: at * 0.55, v: 0.34, f: 3400, to: 100 });
    },
  },
  {
    id: "starfarer4",
    cls: "Starfarer",
    tier: 4,
    name: "Star Eater",
    move: "Supernova",
    kit: { hat: "f4_hat", armor: "f4_arm", held: "f4_wep" },
    c: ["#d29bff", "#ffffff"],
    fall: "Starfarer",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.25)),
        shrink = fxIn(fxCl(p, 0.52, 0.78)),
        bang = fxCl(p, 0.8, 1),
        y = f.y - 6;
      if (back) {
        veil(K, "4,3,18", 0.94 * q);
        for (let i = 0; i < 24; i++)
          K.ball(
            fxHash(i) * W,
            fxHash(i + 20) * H,
            9 * fxHash(i + 40) * q,
            i % 3 ? "rgba(122,63,192,.14)" : "rgba(63,158,192,.14)",
          );
        starField(K, t, q, 0.25 + shrink);
        // planets line up with the monster
        [
          [60, 3, "#3f9ec0", "#1f5a78", 0],
          [45, 5, "#e8703f", "#ad4332", 2],
          [30, 4, "#93b56a", "#446040", 4],
        ].forEach(([d, r, a, b, o], i) => {
          const z = fxOut(fxCl(p, 0.1 + i * 0.06, 0.5)),
            g = o + t / 900 - z * 1.2,
            x = f.x - d * 0.95 * (1 - shrink * 0.9) * Math.cos(g * (1 - z)),
            Y = y - 20 * Math.sin(g) * (1 - z);
          K.ball(x, Y, r * q * (1 - shrink * 0.6), b);
          K.ball(x - 1, Y - 1, r * 0.72 * q * (1 - shrink * 0.6), a);
          if (i === 1) hoop(K, x, Y, 9 * q * (1 - shrink * 0.6), 2.4, -0.3, "#ffe9a0", 1);
        });
        // and a star swells behind it
        if (bang <= 0) {
          const r = fxMix(fxMix(0, 21, fxOut(fxCl(p, 0.16, 0.5))) + Math.sin(t / 80), 2, shrink);
          K.ball(f.x, y, r * 1.25, "#7a3fc0");
          K.ball(f.x, y, r * 1.1, "#d29bff");
          K.ball(f.x, y, r * 0.9, "#ffffff");
        }
        return;
      }
      if (shrink > 0 && bang <= 0)
        for (let i = 0; i < 40; i++) {
          const z = 1 - ((fxHash(i) + t / 260) % 1),
            a = fxHash(i + 9) * 6.28;
          K.line(
            f.x + Math.cos(a) * z * 60,
            y + Math.sin(a) * z * 40,
            f.x + Math.cos(a) * z * 54,
            y + Math.sin(a) * z * 36,
            i % 2 ? "#ffffff" : "#d29bff",
          );
        }
      if (bang > 0) {
        const r = fxOut(bang) * 92;
        K.ball(f.x, y, r, "#7a3fc0");
        K.ball(f.x, y, r * 0.9, "#d29bff");
        K.ball(f.x, y, r * 0.78, "#9fe3ee");
        K.ball(f.x, y, r * 0.66, "#ffffff");
        for (let i = 0; i < 16; i++)
          K.line(
            f.x + Math.cos(i * 0.393) * r * 0.9,
            y + Math.sin(i * 0.393) * r * 0.9,
            f.x + Math.cos(i * 0.393) * r * 1.3,
            y + Math.sin(i * 0.393) * r * 1.3,
            "#ffffff",
            2,
          );
      }
    },
    snd(K, t, at) {
      hum(K, t, 55, 110, at * 0.5, 0.3);
      hum(K, t + at * 0.5, 200, 2600, at * 0.28, 0.14, 0.25);
      K.noise({ t: t + at * 0.8, d: 1.2, v: 0.6, f: 2400, to: 50, kind: "lowpass" });
      K.tone({ t: t + at * 0.8, f: 90, to: 26, d: 1.1, v: 0.45, wave: "triangle" });
    },
  },
  {
    id: "sage4",
    cls: "Sage",
    tier: 4,
    name: "Enlightened",
    move: "Wheel of Eternity",
    kit: { hat: "s4_hat", armor: "s4_arm", held: "s4_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Sage",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0.04, 0.42)),
        cx = W / 2,
        cy = H / 2 - 2;
      if (back) {
        veil(K, "52,14,46", 0.85 * fxCl(p, 0, 0.18));
        // a golden wheel turns behind the whole world
        const turn = t / 1500 + fxIn(p) * 2.4,
          r = 44 * q;
        for (let i = 0; i < 16; i++) {
          const a = turn + i * 0.3927;
          K.line(
            cx + Math.cos(a) * r * 0.24,
            cy + Math.sin(a) * r * 0.24,
            cx + Math.cos(a) * r,
            cy + Math.sin(a) * r,
            i % 2 ? "#8f632d" : "#bd8c43",
            2,
          );
          K.ball(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.2 * q, i % 2 ? "#f3a0a4" : "#ffe9a0");
          K.ball(
            cx + Math.cos(a + 0.196 - turn * 2) * r * 0.62,
            cy + Math.sin(a + 0.196 - turn * 2) * r * 0.62,
            1.8 * q,
            "#ffc34f",
          );
        }
        for (const [k, c, w] of [
          [1, "#ffc34f", 2],
          [0.88, "#bd8c43", 1],
          [0.62, "#ffc34f", 1],
          [0.26, "#ffe9a0", 2],
        ])
          K.ring(cx, cy, r * k, c, 1, w);
        K.ball(cx, cy, 5 * q, "#ffe9a0");
        return;
      }
      // pillars of light, closer every time
      [0.44, 0.54, 0.64, 0.74].forEach((at, i) => {
        const s = fxCl(p, at, at + 0.16),
          x = f.x + [-30, 26, -16, 12][i];
        if (s <= 0 || s >= 1) return;
        const w = Math.sin(s * 3.14) * 5;
        K.r(x - w, 0, w * 2, H - 4, "#ffc34f");
        K.r(x - w * 0.5, 0, w, H - 4, "#ffffff");
      });
      if (p > 0.5) lotus(K, f.x, H - 4, 30, fxOut(fxCl(p, 0.5, 0.84)));
      const s = fxCl(p, 0.84, 1);
      if (s > 0) {
        const w = fxOut(s) * 19;
        K.r(f.x - w - 3, 0, w * 2 + 6, H - 4, "#f3a0a4");
        K.r(f.x - w, 0, w * 2, H - 4, "#ffe9a0");
        K.r(f.x - w * 0.6, 0, w * 1.2, H - 4, "#ffffff");
      }
      for (let i = 0; i < 40; i++) {
        const z = (fxHash(i) + t / 2600) % 1;
        K.r(fxHash(i + 4) * W + Math.sin(z * 7 + i) * 7, z * H, 3, 2, i % 3 ? "#f3a0a4" : "#ffffff");
      }
    },
    snd(K, t, at) {
      ["D3", "A3", "D4", "F#4", "A4"].forEach((f, i) =>
        K.tone({ t: t + at * i * 0.05, f, d: at, v: 0.1, wave: "triangle", fall: false }),
      );
      tune(K, t + at * 0.42, "D5 E5 F#5 A5 D6", at * 0.1, 0.12, "triangle");
      hum(K, t + at * 0.82, 600, 2400, at * 0.2, 0.14);
    },
  },
  {
    id: "scholar4",
    cls: "Scholar",
    tier: 4,
    name: "Clockwork Mind",
    move: "Stop All the Clocks",
    kit: { hat: "c4_hat", armor: "c4_arm", held: "c4_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0.02, 0.35)),
        cx = f.x - 6,
        cy = H / 2 - 3,
        r = 31 * q,
        stop = p > 0.66,
        spin = stop ? 0 : fxCl(p, 0.3, 0.64) ** 2 * 44;
      const gear = (x, y, R, teeth, turn, a, b) => {
        for (let i = 0; i < teeth; i++) {
          const g = turn + (i / teeth) * 6.283;
          K.ball(x + Math.cos(g) * R, y + Math.sin(g) * R, R * 0.2, a);
        }
        K.ball(x, y, R * 0.94, a);
        K.ball(x, y, R * 0.72, b);
        K.ball(x, y, R * 0.3, a);
      };
      if (back) {
        veil(K, "26,18,10", 0.88 * fxCl(p, 0, 0.16));
        const turn = stop ? 0 : t / 420 + spin * 0.2;
        gear(9, 12, 13 * q, 10, turn, "#5a3f16", "#33240e");
        gear(W - 8, H - 18, 17 * q, 12, -turn * 0.8, "#5a3f16", "#33240e");
        gear(28, H - 4, 11 * q, 9, -turn * 1.2, "#8f6a28", "#4a3414");
        gear(W - 12, 6, 9 * q, 8, turn * 1.4, "#8f6a28", "#4a3414");
        // the face of the clock
        K.ball(cx, cy, r + 3, "#7a4d12");
        K.ball(cx, cy, r + 1, "#ffc34f");
        K.ball(cx, cy, r - 1.5, "#1b1710");
        K.ball(cx, cy, r - 2.5, stop ? "#3a4560" : "#f2e6c4");
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236;
          K.line(
            cx + Math.cos(a) * r * 0.74,
            cy + Math.sin(a) * r * 0.74,
            cx + Math.cos(a) * r * 0.87,
            cy + Math.sin(a) * r * 0.87,
            stop ? "#9fb0d0" : "#573c2b",
            i % 3 ? 1 : 2,
          );
        }
        return;
      }
      if (stop) {
        // nothing moves, not even the dust
        for (let i = 0; i < 46; i++) K.r(fxHash(i) * W, fxHash(i + 8) * H, 1, 1, "#c8d4ee");
      }
      // the hands race around, stop at midnight, and then become blades
      const cutAt = fxCl(p, 0.84, 1),
        m = -1.57 + spin,
        hr = -1.57 + spin / 12;
      if (q > 0.6 && cutAt <= 0) {
        const c = stop ? "#ffffff" : "#14121f";
        K.line(cx, cy, cx + Math.cos(hr) * r * 0.5, cy + Math.sin(hr) * r * 0.5, c, 3);
        K.line(cx, cy, cx + Math.cos(m) * r * 0.78, cy + Math.sin(m) * r * 0.78, c, 2);
        K.ball(cx, cy, 2, "#ad4332");
      }
      if (cutAt > 0)
        for (let i = 0; i < 6; i++) {
          const s = fxCl(cutAt, i * 0.12, i * 0.12 + 0.3),
            a = i * 0.524 + 0.3;
          if (s > 0)
            K.line(
              f.x - Math.cos(a) * 44,
              f.y - Math.sin(a) * 44,
              f.x - Math.cos(a) * 44 * (1 - 2 * s),
              f.y - Math.sin(a) * 44 * (1 - 2 * s),
              i % 2 ? "#ffe9a0" : "#ffffff",
              2,
            );
        }
    },
    snd(K, t, at) {
      for (let i = 0, k = 0; k < 0.64; i++, k += Math.max(0.012, 0.075 - i * 0.004))
        K.tone({ t: t + at * k, f: i % 2 ? 1900 : 1500, d: 0.03, v: 0.13, wave: 0.5 });
      K.tone({ t: t + at * 0.66, f: 196, d: 1, v: 0.34, wave: "triangle" });
      for (let i = 0; i < 6; i++) swish(K, t + at * (0.84 + i * 0.02), 0.3, 2400 + i * 200);
    },
  },
  {
    id: "chronicler4",
    cls: "Chronicler",
    tier: 4,
    name: "Titan of Ages",
    move: "Fall of Empires",
    kit: { hat: "h4_hat", armor: "h4_arm", held: "h4_wep" },
    c: ["#9fe3ee", "#ffffff"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.34)),
        s = fxIn(fxCl(p, 0.74, 0.96));
      if (back) {
        veil(K, "58,20,10", 0.85 * fxCl(p, 0, 0.16));
        for (let i = 0; i < 9; i++)
          K.ball(fxHash(i) * W, 8 + fxHash(i + 3) * 12, 8 + fxHash(i + 6) * 7, i % 2 ? "#4a1c12" : "#6a2a16");
        // a giant out of the past stands up against the sky
        const y = fxMix(H + 54, 20, fxOut(fxCl(p, 0.1, 0.5))),
          x = W * 0.5;
        K.ball(x, y - 9, 8, "#1a1420");
        for (let i = -2; i <= 2; i++) K.r(x + i * 4 - 1, y - 21 + Math.abs(i) * 2, 2, 7, "#1a1420");
        K.r(x - 5, y - 10, 3, 2, "#9fe3ee");
        K.r(x + 2, y - 10, 3, 2, "#9fe3ee");
        for (let j = 0; j < 60; j++)
          K.r(x - 20 + Math.min(6, j * 0.2), y - 2 + j, 40 - Math.min(12, j * 0.4), 1, "#1a1420");
        K.ball(x - 20, y + 3, 8, "#241b2c");
        K.ball(x + 20, y + 3, 8, "#241b2c");
        K.ball(x, y + 12, 3 + Math.sin(t / 120), "#3f9ec0");
        // columns along the ground, falling one after another
        for (let i = 0; i < 6; i++) {
          const fall = fxIn(fxCl(p, 0.4 + i * 0.05, 0.62 + i * 0.05)),
            X = 8 + i * (W / 5.6),
            n = (30 - (i % 2) * 5) * q,
            a = fall * 1.5;
          for (let j = 0; j < n; j++)
            for (let k = 0; k < 6; k++) {
              const u = k - 2.5;
              K.r(
                X + Math.sin(a) * j + u * Math.cos(a),
                H - 4 - Math.cos(a) * j + u * Math.sin(a),
                2,
                2,
                j > n - 3 || j < 2 ? "#f7f0dc" : k % 2 ? "#b3a48a" : "#ded2b4",
              );
            }
          if (fall > 0.9)
            K.ball(X + n * 0.7, H - 5, 4 * (1 - fxCl(p, 0.62 + i * 0.05, 0.75 + i * 0.05)) + 0.5, "#b3a48a");
        }
        return;
      }
      for (let i = 0; i < 26; i++)
        K.r(fxHash(i) * W, H - ((t / 20 + i * 11) % H), 1, 1, i % 2 ? "#ffc34f" : "#e8703f");
      // and its sword comes down
      if (p > 0.54)
        greatSword(K, f.x, fxMix(fxMix(-4, 12, fxOut(fxCl(p, 0.54, 0.72))), H - 2, s), 3.4, TITAN_STEEL);
      if (s > 0 && s < 1)
        for (let i = 0; i < 16; i++) K.r(f.x - 30 + i * 4, fxHash(i) * 36, 1, 22 * s, "#9fe3ee");
      const c = fxOut(fxCl(p, 0.95, 1));
      if (c > 0) cracks(K, f.x, H - 4, c, 60);
    },
    snd(K, t, at) {
      for (const k of [0.06, 0.2, 0.34])
        K.tone({ t: t + at * k, f: 62, to: 40, d: 0.5, v: 0.42, wave: "triangle" });
      for (let i = 0; i < 6; i++) thud(K, t + at * (0.56 + i * 0.05), 0.24);
      K.noise({ t: t + at * 0.74, d: at * 0.24, v: 0.5, f: 2600, to: 260 });
    },
  },
  {
    id: "bard4",
    cls: "Bard",
    tier: 4,
    name: "Legend",
    move: "Encore of the Gods",
    kit: { hat: "b4_hat", armor: "b4_arm", held: "b4_wep" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Bard",
    draw(K, p, h, f, t, back, W, H) {
      const beat = Math.floor(t / 210),
        q = fxOut(fxCl(p, 0, 0.25)),
        cols = ["#d34f6a", "#7bd0ff", "#ffc34f", "#a47fc4", "#93b56a"];
      if (back) {
        veil(K, "14,4,30", 0.92 * q);
        // lights sweep the sky
        for (let i = 0; i < 9; i++) {
          const a = 1.57 + Math.sin(t / 420 + i * 0.9) * 0.75;
          for (let j = 0; j < 62; j += 1)
            if (p > i * 0.03)
              K.r(
                W * (i + 0.5) * 0.111 + Math.cos(a) * j,
                Math.sin(a) * j,
                2,
                1,
                (j + beat) % 7 ? cols[i % 5] : "#ffffff",
              );
        }
        // walls of speakers
        for (const x of [0, W - 15])
          for (let j = 0; j < 4; j++) {
            const y = H - 3 - (j + 1) * 14 * q;
            K.r(x, y, 15, 13, "#241b38");
            K.r(x, y, 15, 1, "#4d3f70");
            K.ball(x + 7, y + 7, 5 - (t % 210 < 90 ? 0 : 1), "#0c0716");
            K.ball(x + 7, y + 7, 2, cols[(beat + j) % 5]);
          }
        return;
      }
      // fire on the beat
      for (const x of [W * 0.44, f.x + 22, f.x - 22]) {
        const on = fxBump((t + x * 13) % 630, 0, 420) * fxCl(p, 0.2, 0.3),
          n = 38 * on;
        for (let j = 0; j < n; j++)
          K.r(
            x - (3.5 - (j / n) * 3.5) + Math.sin(j / 3 + t / 50),
            H - 4 - j,
            7 - (j / n) * 6,
            1,
            FIRE[Math.min(3, Math.floor((j / n) * 4))],
          );
      }
      for (let i = 0; i < 20; i++) {
        const s = fxCl(p, 0.3 + i * 0.02, 0.55 + i * 0.02);
        if (s > 0 && s < 1) K.note(...onWay(h, f, s, 24 * (i % 2 ? 1 : -0.3) + (i % 5) * 3, 12), cols[i % 5]);
      }
      // the last chord is the instrument itself
      if (p > 0.64) {
        const s = fxIn(fxCl(p, 0.8, 1)),
          y = fxMix(fxMix(-30, 6, fxOut(fxCl(p, 0.64, 0.78))), f.y - 8, s);
        for (let i = 0; i < 4; i++)
          bolt(
            K,
            f.x - 30 + i * 20,
            0,
            f.x,
            y,
            beat * 3 + i + Math.floor(t / 60),
            i % 2 ? "#7bd0ff" : "#d34f6a",
            3,
          );
        drawPiece(K, "b4_wep", f.x, y, 4, false, 1.6);
      }
      // the crowd, arms up
      for (let i = 0; i < 20; i++) {
        const x = i * (W / 19),
          y = H - 1 - (t % 210 < 105 === !!(i % 2) ? 1 : 0);
        K.ball(x, y - 1, 3, "#07040f");
        if (i % 3) K.r(x + 2, y - 9, 1, 8, "#07040f");
      }
    },
    snd(K, t, at) {
      for (let i = 0; i < 8; i++) {
        K.tone({ t: t + at * (0.06 + i * 0.09), f: 110, to: 45, d: 0.14, v: 0.4, wave: "triangle" });
        K.noise({ t: t + at * (0.105 + i * 0.09), d: 0.08, v: 0.2, f: 3800, to: 2200 });
      }
      tune(K, t + at * 0.1, "D5 F5 D5 A5 G5 F5 A5 C6 D6 C6 A5 D6", at * 0.055, 0.12, 0.5);
      ["D3", "A3", "D4"].forEach((f) => K.tone({ t: t + at * 0.8, f, d: 1.2, v: 0.18, wave: 0.5 }));
    },
  },
  {
    id: "tactician4",
    cls: "Tactician",
    tier: 4,
    name: "Conqueror",
    move: "A Hundred Blades",
    kit: { hat: "t4_hat", armor: "t4_arm", held: "t4_wep" },
    c: ["#c8403c", "#ffffff"],
    fall: "burn",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.3));
      if (back) {
        veil(K, "62,4,10", 0.88 * fxCl(p, 0, 0.16));
        K.ball(W * 0.5, 20, 19 * q, "#c8403c");
        K.ball(W * 0.5, 20, 16 * q, "#e8703f");
        for (let i = 0; i < 6; i++) K.r(W * 0.5 - 24, 12 + i * 4, 48, 1, "#4f1420");
        // blades fill the sky in ranks, and wait
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 15; i++) {
            const s = fxOut(fxCl(p, 0.14 + i * 0.012 + j * 0.06, 0.28 + i * 0.012 + j * 0.06)),
              go = p > 0.46 + j * 0.09 + fxHash(i + j * 15) * 0.07,
              x = (i + 0.5 + (j % 2) * 0.5) * (W / 15.5),
              y = fxMix(-14, 4 + j * 9, s);
            if (s <= 0 || go) continue;
            K.r(x, y, 1, 7, "#7d7a99");
            K.r(x + 1, y, 1, 6, "#2a2838");
            K.r(x - 1, y - 1, 4, 1, "#ffc34f");
            K.r(x, y - 3, 1, 2, "#573c2b");
          }
        return;
      }
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 15; i++) {
          const at = 0.46 + j * 0.09 + fxHash(i + j * 15) * 0.07,
            s = fxIn(fxCl(p, at, at + 0.11)),
            x0 = (i + 0.5 + (j % 2) * 0.5) * (W / 15.5),
            x1 = f.x - 26 + fxHash(i * 3 + j) * 52,
            y1 = H - 6 - fxHash(i + j * 9) * 5;
          if (s <= 0) continue;
          const x = fxMix(x0, x1, s),
            y = fxMix(4 + j * 9, y1, s);
          if (s < 1)
            K.line(
              fxMix(x0, x1, Math.max(0, s - 0.3)),
              fxMix(4 + j * 9, y1, Math.max(0, s - 0.3)),
              x,
              y,
              "#e8703f",
            );
          K.r(x, y - 7, 1, 8, "#b4b0d0");
          K.r(x + 1, y - 7, 1, 7, "#45435a");
          K.r(x - 1, y - 8, 4, 1, "#ffc34f");
        }
      // the hundredth is the largest
      if (p > 0.7) {
        const s = fxIn(fxCl(p, 0.84, 1));
        greatSword(K, f.x, fxMix(fxMix(-6, 10, fxOut(fxCl(p, 0.7, 0.82))), H - 2, s), 3.2, BLOOD_STEEL);
        if (s > 0) cracks(K, f.x, H - 4, s, 56, "#e8703f");
      }
      for (let i = 0; i < 24; i++)
        K.r(fxHash(i) * W, H - ((t / 15 + i * 13) % H), 1, 2, i % 2 ? "#e8703f" : "#ffc34f");
    },
    snd(K, t, at) {
      for (const k of [0, 0.12, 0.24, 0.36])
        K.tone({ t: t + at * k, f: 73, to: 50, d: 0.3, v: 0.4, wave: "triangle" });
      for (let i = 0; i < 20; i++)
        K.noise({ t: t + at * (0.48 + i * 0.017), d: 0.07, v: 0.22, f: 2600 + (i % 4) * 500, to: 6200 });
      K.noise({ t: t + at * 0.84, d: at * 0.16, v: 0.5, f: 3000, to: 300 });
    },
  },
  {
    id: "wanderer4",
    cls: "Wanderer",
    tier: 4,
    name: "Heart of the Forest",
    move: "The World Tree",
    kit: { hat: "w4_hat", armor: "w4_arm", held: "w4_wep" },
    c: ["#93b56a", "#ffffff"],
    fall: "Wanderer",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0.12, 0.62));
      if (back) {
        veil(K, "6,30,22", 0.88 * fxCl(p, 0, 0.16));
        for (let i = 0; i < 26; i++) {
          const on = Math.sin(t / 300 + i * 1.7) > 0;
          if (p > 0.1 && on) K.r(fxHash(i) * W, fxHash(i + 7) * H, 1, 1, "#e0ffc0");
        }
        worldTree(K, W * 0.5, H - 3, 66, q, t);
        return;
      }
      // spirits of the wood run at the monster from both sides
      for (let i = 0; i < 6; i++) {
        const s = fxCl(p, 0.42 + i * 0.05, 0.66 + i * 0.05),
          d = i % 2 ? 1 : -1;
        if (s <= 0 || s >= 1) continue;
        drawBig(
          K,
          STAG[Math.floor(t / 110 + i) % 2],
          fxMix(d < 0 ? -14 : W + 14, f.x, s),
          H - 12 - (i % 3) * 5,
          1,
          ["#446040", "#66895a", "#93b56a", "#e0ffc0"],
          d > 0,
        );
      }
      // then the roots take hold
      for (let i = 0; i < 9; i++) {
        const r = fxOut(fxCl(p, 0.6 + i * 0.02, 0.86 + i * 0.015)),
          x = f.x - 30 + i * 7.5;
        for (let j = 0; j < 38 * r; j++) {
          const X = x + (f.x - x) * (j / 38) ** 1.6 + Math.sin(j / 4 + i) * 2,
            w = Math.max(1, 5 - j / 9);
          K.r(X - w / 2, H - 3 - j, w, 1, "#38261d");
          K.r(X - w / 2, H - 3 - j, Math.max(1, w / 2), 1, "#7b573d");
          if (j % 7 === 4) K.ball(X + (i % 2 ? 3 : -3), H - 3 - j, 1.8, i % 3 ? "#66895a" : "#93b56a");
        }
      }
      // and everything blooms
      const b = fxCl(p, 0.8, 1);
      for (let i = 0; i < 70; i++) {
        const z = (fxHash(i) + t / 1900) % 1,
          a = i * 0.9 + t / 700,
          r = b > 0 ? 12 + z * 50 : 0;
        if (b > 0)
          K.r(
            f.x + Math.cos(a) * r,
            f.y - 10 + Math.sin(a) * r * 0.6,
            2,
            2,
            ["#f3a0a4", "#ffffff", "#93b56a", "#ffc34f"][i % 4],
          );
        else if (i < 36) K.r(fxHash(i + 4) * W + Math.sin(z * 8 + i) * 6, z * H, 2, 1, LEAVES[i % 3]);
      }
      if (b > 0)
        for (let i = -5; i <= 5; i++)
          K.r(f.x + i * 3, 0, 1, (H - 4) * fxOut(b), i % 2 ? "#e0ffc0" : "#ffffff");
    },
    snd(K, t, at) {
      for (const k of [0.1, 0.26, 0.42, 0.6, 0.7]) VOICE.creak(K, t + at * k, 0.5);
      for (let i = 0; i < 12; i++)
        K.noise({
          t: t + at * (0.42 + i * 0.025),
          d: 0.05,
          v: 0.24,
          f: i % 2 ? 260 : 340,
          to: 120,
          kind: "lowpass",
        });
      tune(K, t + at * 0.3, "D4 A4 D5 F5 A5 D6 F6 A6", at * 0.075, 0.1, "triangle");
    },
  },
);
