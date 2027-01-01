// Battle and level-up animations, drawn on a small pixel canvas. Every class has its own attack, its own way
// to finish a monster, and its own level-up moment. Used by rpg.js; needs ART and REGIONS from art.js.
const FXC = {
  // colors: main, light, dark
  Mage: ["#7df3ff", "#eaffff", "#5f35ad"],
  Starfarer: ["#c79bff", "#ffffff", "#3a2a7a"],
  Sage: ["#ffc34f", "#fff3c4", "#b06d1b"],
  Scholar: ["#7be04a", "#e0ffc0", "#2f7a3a"],
  Chronicler: ["#e8dcc0", "#ffffff", "#3a3844"],
  Bard: ["#ff7ab8", "#fff0a8", "#7bd0ff"],
  Tactician: ["#ff6a3a", "#fff0c0", "#9fb0c6"],
  Wanderer: ["#9fd46a", "#f4ffd8", "#7b573d"],
};
const fxImgs = {};

// Loads a picture once and keeps it. null if it can't be loaded.
const fxImg = (src) =>
  (fxImgs[src] =
    fxImgs[src] ||
    new Promise((ok) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => ok(null);
      i.src = src;
    }));

// A steady random-looking number from 0 to 1, so each speck keeps its own path from frame to frame.
const fxHash = (n) => {
  const x = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};
const fxCl = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))); // 0..1 progress between two times

// Easing: fxOut starts fast and slows down, fxIn does the opposite.
const fxOut = (p) => 1 - (1 - p) * (1 - p),
  fxIn = (p) => p * p;

// Splits a picture into its colored pixels, so a beaten monster can fall apart. Each is [x, y, color, random number].
function fxPixels(im) {
  const c = document.createElement("canvas");
  c.width = im.width;
  c.height = im.height;
  const x = c.getContext("2d");
  x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, im.width, im.height).data,
    o = [];
  for (let i = 0; i < d.length; i += 4)
    if (d[i + 3] > 100)
      o.push([
        (i / 4) % im.width,
        Math.floor(i / 4 / im.width),
        `rgb(${d[i]},${d[i + 1]},${d[i + 2]})`,
        fxHash(i),
      ]);
  return o;
}

// shared drawing helpers around one canvas
function fxKit(c, W, H) {
  const K = {
    c,
    W,
    H,
    r(x, y, w, h, col) {
      c.fillStyle = col;
      c.fillRect(Math.round(x), Math.round(y), w, h);
    },
    line(x0, y0, x1, y1, col, w = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) K.r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w, col);
    },
    ring(x, y, r, col, gap = 1, w = 1, sq = 1) {
      const n = Math.max(8, Math.round(r * 6.3));
      for (let i = 0; i < n; i += gap) {
        const a = (i / n) * 6.283;
        K.r(x + Math.cos(a) * r, y + Math.sin(a) * r * sq, w, w, col);
      }
    },
    ball(x, y, r, col) {
      for (let j = -Math.ceil(r); j <= r; j++) {
        const w = Math.sqrt(Math.max(0, r * r - j * j));
        if (w >= 0.5) K.r(x - w, y + j, Math.round(w * 2), 1, col);
      }
    },
    spark(x, y, s, col) {
      K.r(x - s, y, s * 2 + 1, 1, col);
      K.r(x, y - s, 1, s * 2 + 1, col);
    },
    note(x, y, col) {
      K.r(x, y, 2, 2, col);
      K.r(x + 2, y - 5, 1, 6, col);
      K.r(x + 3, y - 5, 2, 1, col);
      K.r(x + 4, y - 4, 1, 2, col);
    },
    flame(x, y, t, a, b) {
      const f = Math.floor(t / 90) % 2;
      K.r(x - 1, y - 2, 3, 3, a);
      K.r(x - f, y - 4, 2, 2, a);
      K.r(x, y - 5 - f, 1, 1, a);
      K.r(x, y - 1, 1, 2, b);
    },
    raven(x, y, t, col) {
      const u = Math.floor(t / 110) % 2;
      K.r(x - 1, y, 3, 2, col);
      K.r(x - 4, y - (u ? 2 : -1), 3, 1, col);
      K.r(x + 2, y - (u ? 2 : -1), 3, 1, col);
      K.r(x - 2, y - (u ? 1 : 0), 1, 1, col);
      K.r(x + 2, y - (u ? 1 : 0), 1, 1, col);
    },
    banner(x, y, h, p, t, a, b) {
      K.r(x, y, 1, h, "#7b573d");
      const n = Math.round(h * 0.6 * p);
      for (let j = 0; j < n; j++) {
        const s = Math.round(Math.sin(t / 160 + j * 0.5));
        K.r(x + 1 + s * 0.5, y + 1 + j, 8, 1, j === 0 || j === n - 1 ? b : a);
      }
      if (n > 8) {
        K.r(x + 4, y + 4, 2, 5, b);
        K.r(x + 3, y + 5, 4, 2, b);
      }
    },
  };
  return K;
}

// The moment of impact, at q from 0 to 1. tier is the gear's rarity (0 for none): a small ring for Bronze, up to a flash, three
// rings, sparks and flying rubble for Mythic. size shrinks it for Home.
function grandHit(K, x, y, q, C, tier, size = 1) {
  const rings = tier < 3 ? 1 : tier - 1,
    rays = [8, 5, 8, 12, 16][tier],
    far = [22, 15, 22, 32, 44][tier] * size;
  if (tier === 4 && q < 0.12) {
    K.c.fillStyle = `rgba(255,255,255,${0.85 * (1 - q / 0.12)})`;
    K.c.fillRect(-8, 0, K.W + 16, K.H); // wider than the picture, because it shakes
  }
  for (let i = 0; i < rings; i++) {
    const s = fxCl(q * 1.25 - i * 0.16, 0, 1);
    if (s > 0 && s < 1)
      K.ring(
        x,
        y,
        4 + s * far,
        i % 2 ? C[0] : C[1],
        1 + Math.floor(s * 3),
        tier > 2 ? 2 : tier === 1 ? 1 : Math.ceil(2 * size),
      );
  }
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * 6.283 + 0.001,
      r0 = (6 + q * far * 0.55) * (i % 2 && tier > 2 ? 1.3 : 1),
      r1 = r0 + (3 + q * 6) * (1 + tier * 0.12) * size;
    K.line(x + Math.cos(a) * r0, y + Math.sin(a) * r0, x + Math.cos(a) * r1, y + Math.sin(a) * r1, C[i % 2]);
  }
  // sparks for Gold, and rubble too for Mythic, thrown up and falling back
  for (let i = 0; i < (tier > 2 ? tier * 7 : 0); i++) {
    const a = -0.3 - fxHash(i) * 2.5,
      v = (18 + fxHash(i + 7) * 26) * size;
    K.r(
      x + Math.cos(a) * v * q * 1.3,
      y + Math.sin(a) * v * q * 1.5 + 34 * q * q * size,
      i % 3 ? 1 : 2,
      i % 3 ? 1 : 2,
      tier === 4 && i % 4 === 0 ? "#4d596d" : i % 2 ? C[0] : C[1],
    );
  }
}

// attacks: p runs 0..1 from wind-up to impact. h/f are the hero's and monster's centers
const FXA = {
  Mage(K, p, h, f, t, C) {
    const q = fxCl(p, 0, 0.5),
      sx = h.x + 9,
      sy = h.y - 9;
    K.ball(sx, sy, 1 + q * 3.4, C[0]);
    K.ball(sx, sy, q * 1.8, C[1]);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + t / 120,
        r = (1 - q) * 13 + 3;
      if (q < 1) K.r(sx + Math.cos(a) * r, sy + Math.sin(a) * r, 1, 1, C[1]);
    }
    for (let i = 0; i < 3; i++) {
      const s = fxCl(p, 0.45 + i * 0.12, 0.72 + i * 0.12);
      if (s > 0 && s < 1) {
        const arc = Math.sin(s * 3.14) * (i - 1) * 13;
        for (let k = 0; k < 6; k++) {
          const z = Math.max(0, s - k * 0.045);
          K.ball(
            sx + (f.x - sx) * z,
            sy + (f.y - sy) * z + Math.sin(z * 3.14) * (i - 1) * 13,
            Math.max(0.6, 2.6 - k * 0.45),
            k ? C[2] : C[1],
          );
        }
        K.ball(sx + (f.x - sx) * s, sy + (f.y - sy) * s + arc, 1.4, C[0]);
      }
    }
  },
  Starfarer(K, p, h, f, t, C) {
    const q = fxCl(p, 0, 0.45);
    for (let i = 0; i < 16; i++) {
      const a = fxHash(i) * 6.28,
        r = (1 - q) * (12 + fxHash(i + 9) * 20);
      if (q < 1) K.r(h.x + Math.cos(a) * r, h.y - 6 + Math.sin(a) * r, 1, 1, i % 3 ? C[0] : C[1]);
    }
    const b = fxCl(p, 0.45, 0.6);
    if (b > 0) {
      const x1 = h.x + 4 + (f.x - h.x - 4) * b,
        w = p > 0.9 ? 1 : 2 + (Math.floor(t / 50) % 2);
      K.r(h.x + 4, h.y - 6 - w, x1 - h.x - 4, w * 2 + 1, C[0]);
      K.r(h.x + 4, h.y - 6, x1 - h.x - 4, 1, C[1]);
      K.ball(x1, h.y - 6, w + 2, C[1]);
    }
  },
  Sage(K, p, h, f, t, C) {
    const lx = h.x + 9,
      ly = h.y - 7;
    for (let i = 0; i < 4; i++) {
      const s = fxCl(p, 0.1 + i * 0.18, 0.55 + i * 0.18);
      if (s > 0 && s < 1) K.ring(lx, ly, s * (f.x - lx + 4), s > 0.7 ? C[2] : C[0], s > 0.7 ? 3 : 1, 1, 0.75);
    }
    K.ball(lx, ly, 2 + Math.sin(p * 3.14) * 3, C[0]);
    K.ball(lx, ly, 1.4, C[1]);
  },
  Scholar(K, p, h, f, t, C) {
    const s = fxCl(p, 0.2, 0.8),
      x = h.x + 6 + (f.x - h.x - 6) * s,
      y = h.y - 6 + (f.y - h.y + 6) * s - Math.sin(s * 3.14) * 20;
    if (s < 1) {
      const r = Math.floor(t / 70) % 4;
      K.ball(x, y + (r === 2 ? -1 : 1), 2.4, C[0]);
      K.r(x - (r === 1 ? 3 : r === 3 ? -2 : 0), y - (r === 0 ? 3 : r === 2 ? -3 : 0), 2, 2, "#e8f4ff");
      K.r(x - 1, y, 1, 1, C[1]);
    } else {
      const q = fxCl(p, 0.8, 1);
      for (let i = 0; i < 14; i++) {
        const a = fxHash(i) * 6.28;
        K.ball(
          f.x + Math.cos(a) * q * 13,
          f.y + Math.sin(a) * q * 10,
          1.5 + fxHash(i + 5) * 2.4,
          i % 2 ? C[0] : C[2],
        );
      }
    }
  },
  Chronicler(K, p, h, f, t, C) {
    for (let i = 0; i < 4; i++) {
      const s = fxCl(p, i * 0.07, 0.62 + i * 0.07);
      if (s > 0 && s < 1)
        K.raven(
          h.x + (f.x - h.x) * s * 1.1,
          h.y - 20 + Math.sin(s * 3.14) * (10 + i * 5) - i * 2 + s * 16,
          t + i * 70,
          "#14121e",
        );
    }
    const s = fxCl(p, 0.68, 0.95);
    if (s > 0)
      for (let i = 0; i < 34; i++) {
        const z = i / 33;
        if (z <= s) {
          const a = -2.5 + z * 2.7,
            r = 18,
            w = z > s - 0.4 ? 2 : 1;
          K.r(f.x - 3 + Math.cos(a) * r, f.y + 4 + Math.sin(a) * r, w, w, z > s - 0.25 ? C[1] : C[0]);
        }
      }
  },
  Bard(K, p, h, f, t, C) {
    for (let i = 0; i < 6; i++) {
      const s = fxCl(p, i * 0.1, 0.45 + i * 0.1);
      if (s > 0 && s < 1) K.note(h.x + 8 + (f.x - h.x - 10) * s, h.y + Math.sin(s * 9 + i) * 7 - 3, C[i % 3]);
    }
    for (let i = 0; i < 3; i++) {
      const s = fxCl(p, 0.2 + i * 0.2, 0.6 + i * 0.2);
      if (s > 0 && s < 1) {
        const x = h.x + 8 + (f.x - h.x - 8) * s;
        for (let a = -4; a <= 4; a++) K.r(x - Math.abs(a) * 0.6, h.y + a * 1.6, 1, 1, C[1]);
      }
    }
  },
  Tactician(K, p, h, f, t, C) {
    const s = fxCl(p, 0.72, 0.95);
    if (s > 0) {
      const y0 = f.y - 26,
        y1 = y0 + 36 * fxIn(s);
      for (let k = 0; k < 5; k++) K.line(f.x - 6 + k, y0 + k, f.x - 6 + k, y1, k === 2 ? C[1] : C[2]);
      K.line(f.x - 10, y1 - 3, f.x + 5, y1 - 3, C[0]);
    }
  },
  Wanderer(K, p, h, f, t, C) {
    for (let i = 0; i < 6; i++) {
      const s = fxCl(p, 0.15 + i * 0.11, 0.42 + i * 0.11),
        y = h.y - 2,
        ty = f.y - 6 + fxHash(i + 3) * 13;
      if (s > 0) {
        const x = h.x + 8 + (f.x - h.x - 8 - fxHash(i) * 4) * s,
          yy = y + (ty - y) * s - Math.sin(s * 3.14) * 8;
        K.r(x - 6, yy, 6, 1, C[2]);
        K.r(x, yy, 2, 1, "#e8eef4");
        K.r(x - 7, yy - 1, 2, 1, C[0]);
        K.r(x - 7, yy + 1, 2, 1, C[0]);
      }
    }
  },
};

// where each pixel of the beaten monster goes. returns null once it is gone, or [x,y,color]
const FXD = {
  Mage(x, y, c, r, d, b) {
    const s = fxCl(d, r * 0.5, 0.45 + r * 0.55);
    return s >= 1
      ? null
      : [
          x + Math.sin(r * 40 + s * 6) * s * 7,
          y - s * (12 + r * 20),
          s > 0.12 ? (r > 0.5 ? "#7df3ff" : "#eaffff") : c,
        ];
  },
  Starfarer(x, y, c, r, d, b) {
    const dx = x - b.w / 2,
      dy = y - b.h / 2,
      s = fxCl(d, r * 0.25, 0.7 + r * 0.2),
      R = Math.hypot(dx, dy) * (1 - s),
      a = Math.atan2(dy, dx) + s * s * 7;
    return s >= 1 ? null : [b.w / 2 + Math.cos(a) * R, b.h / 2 + Math.sin(a) * R, s > 0.6 ? "#c79bff" : c];
  },
  Sage(x, y, c, r, d, b) {
    const s = fxCl(d, 0.15 + ((b.h - y) / b.h) * 0.35 + r * 0.15, 0.6 + ((b.h - y) / b.h) * 0.25 + r * 0.15);
    return s >= 1
      ? null
      : [x, y - s * (8 + r * 14) - d * 3, d > 0.12 + r * 0.2 ? (s > 0.2 ? "#fff3c4" : "#ffd98a") : c];
  },
  Scholar(x, y, c, r, d, b) {
    const s = fxCl(d, (y / b.h) * 0.1, 0.75);
    if (d > 0.72 + r * 0.28) return null;
    return [
      b.w / 2 + (x - b.w / 2) * (1 + s * 0.55),
      y + (b.h - 1 - y) * fxIn(s) * (0.86 + r * 0.14),
      r < d * 1.1 ? (r < 0.25 ? "#e0ffc0" : "#5fbf3a") : c,
    ];
  },
  Chronicler(x, y, c, r, d, b) {
    const up = y < b.h * 0.62 - x * 0.28,
      s = fxOut(fxCl(d, 0.05, 0.7));
    if (d > 0.55 + r * 0.45) return null;
    return up ? [x + s * 9, y - s * 2 + s * s * 9, c] : [x - s * 4, y + s * 1, c];
  },
  Bard(x, y, c, r, d, b) {
    if (d < 0.4) {
      const k = Math.sin(d * 47) * 0.16;
      return [b.w / 2 + (x - b.w / 2) * (1 + k), b.h - (b.h - y) * (1 - k), c];
    }
    const s = (d - 0.4) / 0.6,
      a = r * 6.28,
      v = 12 + fxHash(r * 99) * 20;
    if (s > 0.75 + r * 0.25) return null;
    return [
      x + Math.cos(a) * v * s,
      y + Math.sin(a) * v * s - 10 * s + 34 * s * s,
      ["#ff7ab8", "#fff0a8", "#7bd0ff", "#9fe86a", "#ffa04a"][Math.floor(r * 50) % 5],
    ];
  },
  Tactician(x, y, c, r, d, b) {
    const gx = Math.floor(x / 5),
      gy = Math.floor(y / 5),
      q = fxHash(gx * 7 + gy * 31 + 3),
      s = fxCl(d, 0.02, 1);
    if (d > 0.75 + q * 0.25) return null;
    return [
      x + (gx * 5 + 2 - b.w / 2) * s * 1.7,
      y - Math.sin(q * 3 + 0.3) * 20 * s + (26 + q * 16) * s * s,
      c,
    ];
  },
  Wanderer(x, y, c, r, d, b) {
    const a = Math.min(1.571, fxIn(fxCl(d, 0.1, 0.5)) * 1.571),
      dx = x - b.w * 0.6,
      dy = y - b.h;
    if (d > 0.65 + r * 0.35) return null;
    return [
      b.w * 0.6 + dx * Math.cos(a) - dy * Math.sin(a),
      b.h + dx * Math.sin(a) + dy * Math.cos(a) - (a > 1 ? Math.max(0, 3 - (d - 0.5) * 30) : 0),
      c,
    ];
  },
};

// level-up moments: behind=true is drawn before the hero, then again with false in front
const FXL = {
  Mage(K, p, x, y, t, C, b) {
    const q = fxOut(fxCl(p, 0, 0.25));
    if (b) {
      for (const r of [20, 14]) K.ring(x, y + 12, r * q, C[r > 15 ? 0 : 1], 2, 1, 0.32);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + t / 500;
        K.r(x + Math.cos(a) * 17 * q, y + 12 + Math.sin(a) * 5.4 * q, 2, 1, C[1]);
      }
    }
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + t / 420,
        front = Math.sin(a) > 0;
      if (front !== b && p > 0.12)
        K.flame(
          x + Math.cos(a) * 22 * q,
          y + 3 + Math.sin(a) * 6 - fxCl(p, 0.2, 0.9) * 16,
          t + i * 50,
          C[0],
          C[1],
        );
    }
  },
  Starfarer(K, p, x, y, t, C, b) {
    if (b) {
      const s = fxCl(p, 0, 0.35);
      for (let i = 0; i < 46; i++) {
        const a = fxHash(i) * 6.28,
          v = (p * 2.2 + fxHash(i + 50)) % 1,
          r = 8 + v * v * 70;
        K.line(
          x + Math.cos(a) * r,
          y + Math.sin(a) * r * 0.7,
          x + Math.cos(a) * (r + v * 7),
          y + Math.sin(a) * (r + v * 7) * 0.7,
          i % 4 ? C[0] : C[1],
        );
      }
    } else {
      const pt = [
          [-24, -10],
          [-13, -22],
          [2, -27],
          [17, -21],
          [26, -7],
        ],
        n = fxCl(p, 0.3, 0.75) * 4;
      pt.forEach((a, i) => {
        if (i <= n) {
          K.spark(x + a[0], y + a[1], 1 + ((Math.floor(t / 140) + i) % 2), C[1]);
          if (i && i <= n) K.line(x + pt[i - 1][0], y + pt[i - 1][1], x + a[0], y + a[1], C[0]);
        }
      });
    }
  },
  Sage(K, p, x, y, t, C, b) {
    if (b) {
      const q = fxOut(fxCl(p, 0, 0.4));
      for (let i = 0; i < 12; i++) {
        const a = i * 0.5236 + t / 2200,
          r = 14 + q * 26;
        for (let k = 12; k < r; k += 2)
          K.r(x + Math.cos(a) * k, y - 5 + Math.sin(a) * k * 0.8, 1, 1, k % 4 ? C[2] : C[0]);
      }
      K.ring(x, y - 8, 15 * q, C[0], 1, 2);
      K.ring(x, y - 8, 12 * q, C[1]);
    } else
      for (let i = 0; i < 8; i++) {
        const on = p > 0.15 + i * 0.07,
          cx = x - 35 + i * 10,
          k = i < 4 ? i : 7 - i;
        if (Math.abs(cx - x) < 11) continue;
        K.r(cx, y + 11, 2, 4, "#fdf2dc");
        if (on) K.flame(cx + 1, y + 10, t + i * 60, "#ff8a2e", C[1]);
      }
  },
  Scholar(K, p, x, y, t, C, b) {
    for (let i = 0; i < 3; i++) {
      const tilt = i * 1.047 + 0.3,
        q = fxOut(fxCl(p, i * 0.08, 0.3 + i * 0.08)) * 27;
      for (let k = 0; k < 60; k++) {
        const a = (k / 60) * 6.283,
          u = Math.cos(a) * q,
          v = Math.sin(a) * q * 0.32,
          X = x + u * Math.cos(tilt) - v * Math.sin(tilt),
          Y = y + u * Math.sin(tilt) * 0.8 + v * Math.cos(tilt);
        if (Math.sin(a) < 0 === b) K.r(X, Y, 1, 1, i === 1 ? "#4f9a4a" : C[2]);
      }
      const a = t / (260 + i * 40) + i * 2,
        u = Math.cos(a) * q,
        v = Math.sin(a) * q * 0.32;
      if (Math.sin(a) < 0 === b)
        K.ball(
          x + u * Math.cos(tilt) - v * Math.sin(tilt),
          y + u * Math.sin(tilt) * 0.8 + v * Math.cos(tilt),
          2,
          i % 2 ? C[1] : C[0],
        );
    }
    if (!b)
      for (let i = 0; i < 9; i++) {
        const s = (p * 1.7 + fxHash(i)) % 1,
          X = x + (i % 2 ? 1 : -1) * (26 + fxHash(i + 20) * 16),
          Y = y + 15 - s * 46,
          r = 1 + Math.floor(fxHash(i + 40) * 2);
        K.r(X - r, Y - r, r * 2, r * 2, C[0]);
        K.r(X - r, Y - r, 1, 1, C[1]);
      }
  },
  Chronicler(K, p, x, y, t, C, b) {
    for (let i = 0; i < 12; i++) {
      const a = i * 0.5236 + t / 520,
        r = 30 - fxCl(p, 0, 0.4) * 8,
        z = Math.sin(a);
      if (z < 0 === b) {
        const yy = y + 10 - ((p * 1.6 + i / 12) % 1) * 40;
        K.r(x + Math.cos(a) * r, yy, 4, 3, C[0]);
        K.r(x + Math.cos(a) * r + 1, yy + 1, 2, 1, "#a08a68");
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 - t / 640,
        z = Math.sin(a);
      if (z < 0 === b)
        K.raven(x + Math.cos(a) * 34, y - 14 + z * 7 + Math.sin(t / 200 + i) * 2, t + i * 80, "#0f0d18");
    }
  },
  Bard(K, p, x, y, t, C, b) {
    if (b) {
      for (const s of [-1, 1])
        for (let j = 0; j < K.H; j++) {
          const w = 5 + j * 0.2;
          K.c.globalAlpha = 0.22;
          K.r(x + s * 34 - s * 34 * (j / K.H) - w / 2, j, Math.round(w), 1, C[s > 0 ? 2 : 1]);
          K.c.globalAlpha = 1;
        }
    } else {
      for (let i = 0; i < 34; i++) {
        const s = (p * 1.5 + fxHash(i)) % 1;
        K.r(
          x - 44 + fxHash(i + 9) * 88 + Math.sin(s * 9 + i) * 2,
          -3 + s * (K.H - 2),
          2,
          1 + (i % 2),
          ["#ff7ab8", "#fff0a8", "#7bd0ff", "#9fe86a"][i % 4],
        );
      }
      for (let i = 0; i < 5; i++) {
        const s = (p * 1.8 + i * 0.2) % 1;
        K.note(x + (i % 2 ? 1 : -1) * (16 + i * 3) + Math.sin(s * 7) * 2, y + 8 - s * 34, C[i % 3]);
      }
    }
  },
  Tactician(K, p, x, y, t, C, b) {
    if (b) {
      const q = fxOut(fxCl(p, 0.05, 0.4));
      K.banner(x - 36, y - 24, 39, q, t, "#a8292f", "#f8cd57");
      K.banner(x + 27, y - 24, 39, q, t + 200, "#a8292f", "#f8cd57");
      const s = fxCl(p, 0.38, 0.62);
      if (s > 0 && s < 1) K.ring(x, y + 13, s * 46, C[1], 1, 2, 0.25);
    } else {
      const q = fxCl(p, 0.3, 0.4);
      if (q > 0) {
        for (let k = 0; k < 3; k++)
          K.line(x - 1 + k, y - 12, x - 1 + k, y - 12 - 20 * q, k === 1 ? C[1] : C[2]);
        K.r(x - 4, y - 12, 9, 1, "#f8cd57");
        if (p > 0.4 && p < 0.9) K.spark(x, y - 32, 2 + (Math.floor(t / 90) % 3), C[1]);
      }
    }
  },
  Wanderer(K, p, x, y, t, C, b) {
    if (b) {
      const q = fxOut(fxCl(p, 0, 0.45));
      K.ball(x, y + 20 - q * 34, 17, "#f2ecd0");
      K.ball(x - 5, y + 16 - q * 34, 2.5, "#d8cfa8");
      K.ball(x + 6, y + 24 - q * 34, 3, "#d8cfa8");
      for (const s of [-1, 1]) {
        const wx = x + s * 30,
          wy = y + 14;
        K.r(wx - 4, wy - 7, 8, 4, "#10141c");
        K.r(wx - 4, wy - 3, 2, 4, "#10141c");
        K.r(wx + 2, wy - 3, 2, 4, "#10141c");
        const up = p > 0.45 ? 1 : 0;
        K.r(wx - s * 4 - (s > 0 ? 3 : 0), wy - 10 - up * 2, 4, 4, "#10141c");
        K.r(wx - s * (up ? 6 : 7) - (s > 0 ? 1 : 0), wy - 9 - up * 4, 2, 2, "#10141c");
        K.r(wx + s * 4, wy - 8, 2, 2, "#10141c");
      }
    } else
      for (let i = 0; i < 20; i++) {
        const a = t / 700 + i * 2.1;
        if (Math.floor(t / 230 + i * 1.7) % 3)
          K.r(
            x + Math.cos(a + i) * (14 + fxHash(i) * 28),
            y - 6 + Math.sin(a * 1.3) * (10 + fxHash(i + 7) * 14),
            1 + (i % 2),
            1 + (i % 2),
            i % 2 ? C[0] : C[1],
          );
      }
  },
};

// Scenes waiting to play, and whether one is playing now.
let fxQ = [],
  fxOn = false;

// True when the phone is set to reduce motion. A small message is shown instead of a scene.
const fxCalm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
// x: {kind:"fight"|"level", cls, region, foe:[w,h,src], head, text, boss, end, kit}. kit is the gear to show, and is what you're
// wearing if left out. Tap anywhere to skip.
function playFx(x) {
  fxQ.push(x);
  if (!fxOn) nextFx();
}

// Plays the next scene. The timing below is in milliseconds: the hero walks in, winds up, strikes at 1500,
// the monster falls apart, and the text appears.
async function nextFx() {
  const x = fxQ.shift();
  fxOn = !!x;
  const old = document.getElementById("fx");
  if (!x) {
    old?.remove();
    if (typeof popQ !== "undefined" && popQ.length && !popOn) nextPop();
    return;
  }
  const el = old || document.createElement("div");
  if (!old) {
    el.id = "fx";
    document.body.append(el);
  }
  el.innerHTML = `<div class="fxbox"><canvas></canvas><div class="fxtext" role="status"></div><small>Tap to skip</small></div>`;
  const cv = el.querySelector("canvas"),
    W = Math.floor(Math.min(441, innerWidth - 36) / 3),
    H = 66,
    S = 3;
  cv.width = W;
  cv.height = H;
  cv.style.width = W * S + "px";
  cv.style.height = H * S + "px";
  const c = cv.getContext("2d");
  c.imageSmoothingEnabled = false;
  const K = fxKit(c, W, H),
    C = [...(FXC[x.cls] || FXC.Wanderer)],
    cls = FXC[x.cls] ? x.cls : "Wanderer",
    // gear can change the fight (see moves.js): a weapon's own attack, or a whole set's finishing move. Rarer gear takes longer and hits harder
    kit = x.kit || myKit(cls),
    set = x.kind === "fight" ? wornSet(kit) : null,
    arm = set || WEAPONS[kit.held],
    tier = set ? set.tier : arm ? GEAR_BY[kit.held].tier : 0,
    late = (set ? [0, 600, 1300, 1900, 2500] : [0, 0, 0, 300, 600])[tier],
    boom = 260 + Math.max(0, tier - 1) * 150; // how long the impact shows
  K.pal = gearPal(GEAR_BY[kit.held], kit);
  K.held = kit.held;
  if (arm) C.splice(0, 2, ...arm.c);
  const [bg, hero, foe, strip, hs] = await Promise.all([
    fxImg(ART.bg[x.region]),
    fxImg(ART.h[cls][2]),
    x.foe ? fxImg(x.foe[2]) : null,
    x.anim ? fxImg(x.anim) : null,
    heroReady(cls, kit).then(fxImg),
  ]);
  const drawHero = (t, X, Y) =>
    hs
      ? c.drawImage(hs, (Math.floor(t / 156) % 8) * 30, 0, 30, 28, X - 3, Y - 4, 30, 28)
      : c.drawImage(hero, X, Y);
  const words = (a, b) => {
    const t = el.querySelector(".fxtext"),
      h = `<b>${esc(a)}</b><span>${esc(b)}</span>`;
    if (t && t._h !== h) t.innerHTML = t._h = h;
  };
  const say = () => words(x.head, x.text);
  const px = foe ? fxPixels(foe) : [],
    floor = H - 3,
    T = x.kind === "fight" ? (x.boss ? 4700 : x.end ? 4200 : 3500) + late : 4200;
  let done = false,
    t0 = 0,
    heard = {},
    now = 0;
  const end = () => {
    if (done) return;
    done = true;
    el.onclick = null;
    nextFx();
  };
  el.onclick = end;
  if (!bg || !hero || (x.foe && !foe)) {
    say();
    setTimeout(end, 1600);
    return;
  }
  // play a sound once, when the scene reaches a moment
  const cue = (at, name, ...more) => {
    if (now < at || heard[at]) return;
    heard[at] = true;
    sfx(name, ...more);
  };
  const sky = () => {
    const o = Math.floor((bg.width - W) / 2);
    c.drawImage(bg, 70, 0, 1, 1, 0, 0, W, H);
    c.drawImage(bg, o, 0, W, bg.height, 0, H - bg.height, W, bg.height);
  };
  const fight = (t) => {
    sky();
    const a = fxOut(fxCl(t, 0, 380)),
      u = t - late, // the time as it would be without a finishing move, for everything from the blow onward
      p = fxCl(t, 500, 1500 + late),
      d = fxCl(u, 1560, 2700),
      win = fxCl(u, 2500, 3500);
    const hx = W * 0.27 - 12,
      fx = W * 0.74 - foe.width / 2,
      hy = floor - 24,
      fy = floor - foe.height;
    let ox = -(1 - a) * 50,
      oy = 0;
    // the Tactician leaps, and so does anyone with the right weapon. Everyone else leans into the blow
    if (set ? false : arm ? arm.leap : cls === "Tactician") {
      const s = fxCl(p, 0.25, 0.92);
      ox += (fx - hx - 3) * fxOut(s) * (1 - fxCl(u, 1700, 2050));
      oy = -Math.sin(s * 3.14) * 24 - (u > 1700 && u < 2050 ? Math.sin(fxCl(u, 1700, 2050) * 3.14) * 9 : 0);
    } else if (p > 0 && p < 1) ox += p < 0.45 ? -2 : 3;
    if (win > 0 && win < 1) oy -= Math.abs(Math.sin(win * 9.4)) * 4;
    const shake =
      u > 1500 && u < 1700 + tier * 70
        ? (Math.floor(t / 40) % 2 ? 1 : -1) *
          Math.round((tier > 2 ? tier : 2) * (1 - fxCl(u, 1600, 1750 + tier * 70)) + 0.4)
        : 0;
    c.save();
    c.translate(shake, 0);
    if (shake) sky();
    const h = { x: hx + 12, y: hy + 12 },
      f = { x: fx + foe.width / 2, y: fy + foe.height / 2 };
    if (set && p > 0 && u < 1560) set.draw(K, p, h, f, t, true, W, H);
    else if (arm?.sky && p > 0 && u < 1560) veil(K, arm.sky[0], arm.sky[1] * 1.3 * fxCl(p, 0, 0.25));
    if (!arm && cls === "Starfarer" && d > 0 && d < 0.95) {
      const r = Math.sin(d * 3.14) * 9;
      K.ball(f.x, f.y, r + 1.5, C[0]);
      K.ball(f.x, f.y, r, "#07060d");
    }
    if (d <= 0) {
      const w = p > 0.3 ? (Math.floor(t / 90) % 2 ? 1 : 0) : 0,
        X = Math.round(fx + (1 - a) * 50 + w),
        Y = Math.round(fy + (Math.floor(t / 300) % 2));
      if (strip && u < 1500)
        c.drawImage(
          strip,
          (Math.floor(t / 156) % 8) * (foe.width + 6),
          0,
          foe.width + 6,
          foe.height + 4,
          X - 3,
          Y - 4,
          foe.width + 6,
          foe.height + 4,
        );
      else c.drawImage(foe, X, Y);
      if (u > 1500) {
        c.globalCompositeOperation = "source-atop";
        c.globalCompositeOperation = "source-over";
        for (const q of px) K.r(X + q[0], Y + q[1], 1, 1, "#fff");
      }
    } else {
      const b = { w: foe.width, h: foe.height };
      for (const q of px) {
        const o = FXD[arm?.fall || cls](q[0], q[1], q[2], q[3], d, b);
        if (o) K.r(fx + o[0], Math.min(floor - 1, fy + o[1]), 1, 1, o[2]);
      }
    }
    drawHero(t, Math.round(hx + ox), Math.round(hy + oy));
    // the companion waits beside the hero, and joins in just before the blow
    if (kit.pet) {
      const { art, up } = GEAR_BY[kit.pet],
        home = { x: hx + PET_LAP - art[0].length / 2 - (1 - a) * 50, y: floor - up - art.length / 2 };
      drawPet(K, kit.pet, set ? 0 : fxCl(u, 950, 2050), home, f, t);
    }
    if (p > 0 && u < 1560) {
      if (set) set.draw(K, p, h, f, t, false, W, H);
      else if (arm) arm.draw(K, p, h, f, t);
      else FXA[cls](K, p, h, f, t, C);
    }
    if (u > 1490 && u < 1490 + boom) grandHit(K, f.x, f.y, fxCl(u, 1490, 1490 + boom), C, tier);
    c.restore();
    // sounds: the attack, the blow, then the victory as the text appears
    if (set) cue(500, "finisher", set.id, late / 1000 + 1);
    else if (arm) cue(500, "weapon", kit.held, 1);
    else cue(500, "attack", cls, 1);
    if (kit.pet && !set) cue(1350, "pet", kit.pet);
    cue(1500 + late, x.boss || set ? "bosshit" : "hit");
    cue(2050 + late, x.boss ? "boss" : x.end ? "finish" : "kill");
    if (u > 1900) say();
    else if (set && t > 350) words(set.move, `${set.name} set`);
  };
  const level = (t) => {
    sky();
    if (cls === "Wanderer")
      c.drawImage(bg, 70, 0, 14, 15, Math.round(96 - (bg.width - W) / 2), H - bg.height, 14, 15); // one moon is enough
    c.fillStyle = "rgba(8,8,20,.35)";
    c.fillRect(0, 0, W, H);
    const p = fxCl(t, 150, T - 350),
      x0 = Math.round(W / 2),
      y0 = floor - 14,
      lift =
        cls === "Mage" || cls === "Sage" || cls === "Starfarer"
          ? Math.round(fxOut(fxCl(p, 0.1, 0.4)) * 5 + Math.sin(t / 260))
          : 0;
    if (p > 0) FXL[cls](K, p, x0, y0, t, C, true);
    const jump = lift ? 0 : Math.round(Math.abs(Math.sin(fxCl(t, 1300, 2300) * 6.28)) * 5);
    drawHero(t, x0 - 12, floor - 24 - lift - jump);
    if (p > 0) FXL[cls](K, p, x0, y0, t, C, false);
    if (t < 260) {
      c.fillStyle = `rgba(255,255,255,${(1 - t / 260) * 0.8})`;
      c.fillRect(0, 0, W, H);
    }
    if (t > 700) say();
    cue(250, "level");
  };
  el._draw = x.kind === "fight" ? fight : level; // lets a test look at one moment
  const step = (n) => {
    if (done) return;
    if (!t0) t0 = n;
    const t = el._t ?? n - t0;
    now = t;
    (x.kind === "fight" ? fight : level)(t);
    if (t >= T) return end();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
