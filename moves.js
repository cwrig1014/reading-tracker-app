// What gear does in a battle: every weapon has its own attack, companions join in, and a matching set ends a fight with
// a special finishing move. It is all for show. Nothing here changes XP, damage or levels.
// Loaded after fx.js and gear.js, before rpg.js and main.js. Drawn with fxKit from fx.js.

const FIRE = ["#fff3c4", "#ffc34f", "#e8703f", "#ad4332"];
const fxMix = (a, b, s) => a + (b - a) * s;

// Draws a piece of gear from its letters, centered on x, y. size is how big each letter is, turn is in radians.
function drawArt(K, rows, x, y, size = 1, flip = false, turn = 0) {
  const pal = K.pal || GP; // K.pal has the colors chosen for a class weapon
  const w = rows[0].length,
    h = rows.length,
    cos = Math.cos(turn),
    sin = Math.sin(turn),
    dot = turn % (Math.PI / 2) ? Math.ceil(size * 1.3) : size; // turned letters overlap a little, so no gaps show
  rows.forEach((r, j) => {
    for (let i = 0; i < w; i++) {
      if (!pal[r[i]]) continue;
      const u = ((flip ? w - 1 - i : i) - (w - 1) / 2) * size,
        v = (j - (h - 1) / 2) * size;
      K.r(x + u * cos - v * sin - size / 2, y + u * sin + v * cos - size / 2, dot, dot, pal[r[i]]);
    }
  });
}
// a curved cut, drawn from one end to the other as s goes from 0 to 1. from and to are angles
function cut(K, x, y, r, from, to, s, light, dark, thick = 3) {
  for (let i = 0; i <= 44; i++) {
    const z = i / 44;
    if (z > s * 1.5 || z < s * 1.5 - 0.75) continue;
    const a = from + (to - from) * z,
      w = Math.max(1, Math.round(Math.sin(z * 3.14) * thick));
    K.r(x + Math.cos(a) * r, y + Math.sin(a) * r, w, w, z > s * 1.5 - 0.3 ? light : dark);
  }
}
// loose fire from one place to another. s is how far the front of it has come
function fireStream(K, x0, y0, x1, y1, s, t, n = 46, wide = 9) {
  for (let i = 0; i < n; i++) {
    const z = (fxHash(i) + t / 420) % 1;
    if (z > s) continue;
    const off = (fxHash(i + 60) - 0.5) * wide * z * 2;
    K.ball(
      fxMix(x0, x1, z),
      fxMix(y0, y1, z) + off - z * 2,
      1 + z * 2.4 * fxHash(i + 30),
      FIRE[Math.min(3, Math.floor(fxHash(i + 90) * 2 + z * 2.4))],
    );
  }
}
// a blade of ice pointing up
function crystal(K, x, y, h, lean = 0) {
  for (let j = 0; j < h; j++) {
    const w = Math.max(1, Math.round((h - j) / 3.2));
    K.r(x - w / 2 + (lean * j) / h, y - j, w, 1, "#9fe3ee");
    K.r(x - w / 2 + (lean * j) / h, y - j, 1, 1, "#ffffff");
  }
}
function lightning(K, x0, y0, x1, y1, seed) {
  let px = x0,
    py = y0;
  for (let i = 1; i <= 6; i++) {
    const nx = fxMix(x0, x1, i / 6) + (i < 6 ? (fxHash(seed + i) - 0.5) * 14 : 0),
      ny = fxMix(y0, y1, i / 6);
    K.line(px, py, nx, ny, "#7bd0ff", 3);
    K.line(px, py, nx, ny, "#ffffff", 1);
    [px, py] = [nx, ny];
  }
}

// ---------- weapons ----------
// draw   the attack: p runs 0..1 from wind-up to impact, h and f are the hero's and the monster's centers, t is the time
// c      two colors for the impact      fall   how a beaten monster comes apart, in FXD of fx.js      leap   jumps in to strike
const WEAPONS = {
  torch: {
    c: ["#ffc34f", "#fff3c4"],
    fall: "burn",
    draw(K, p, h, f, t) {
      const x0 = h.x + 9,
        y0 = h.y - 9,
        s = fxCl(p, 0.4, 1),
        at = (z) => [fxMix(x0, f.x, z), fxMix(y0, f.y, z) - Math.sin(z * 3.14) * 16];
      if (s <= 0) {
        const q = fxCl(p, 0, 0.4);
        K.ball(x0, y0, 1 + q * 4, FIRE[2]);
        K.ball(x0, y0 + 0.5, q * 2.6, FIRE[0]);
        for (let i = 0; i < 6; i++)
          K.r(x0 - 5 + fxHash(i) * 10, y0 - ((t / 60 + i * 3) % 12), 1, 1, FIRE[i % 4]);
      } else
        for (let k = 9; k >= 0; k--) {
          const z = s - k * 0.045;
          if (z > 0) K.ball(...at(z), Math.max(1, 4 - k * 0.38), FIRE[Math.min(3, Math.floor(k / 2.4))]);
        }
    },
  },
  oak: {
    c: ["#93b56a", "#e0ffc0"],
    fall: "Wanderer",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.2, 0.85),
        x0 = h.x + 9,
        y0 = h.y + 11,
        y1 = f.y + 9;
      for (let i = 0; i < 70 * s; i++) {
        const z = i / 70,
          x = fxMix(x0, f.x, z),
          y = fxMix(y0, y1, z) - Math.abs(Math.sin(z * 15)) * 5;
        K.r(x, y, 2, 2, i % 5 ? "#573c2b" : "#a57a50");
        if (i % 8 === 4) {
          K.r(x - 1, y - 2, 2, 2, "#66895a");
          K.r(x + 1, y - 3, 1, 1, "#93b56a");
        }
      }
      // thorns burst up under the monster
      const q = fxOut(fxCl(p, 0.72, 1));
      for (let i = 0; i < 5 && q > 0; i++)
        for (let j = 0; j < (10 + (i % 2) * 7) * q; j++)
          K.r(
            f.x - 12 + i * 6 + Math.sin(j / 3 + i) * 1.5,
            y1 - j,
            j > 9 ? 1 : 2,
            1,
            j % 4 ? "#573c2b" : "#93b56a",
          );
    },
  },
  sword: {
    c: ["#b4c0cf", "#ffffff"],
    fall: "Chronicler",
    leap: true,
    draw(K, p, h, f) {
      const a = fxCl(p, 0.5, 0.76),
        b = fxCl(p, 0.72, 1);
      if (a > 0 && a < 1) cut(K, f.x - 2, f.y, 15, -2.6, 0.7, a, "#ffffff", "#7c8aa0");
      if (b > 0) cut(K, f.x - 2, f.y, 16, 2.6, -0.7, b, "#ffffff", "#b4c0cf", 4);
    },
  },
  quill: {
    c: ["#8ea2ff", "#eef2f6"],
    fall: "ink",
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.1, 0.9),
        at = (z) => [
          fxMix(h.x + 10, f.x + 3, z) + Math.sin(z * 25) * 4,
          fxMix(h.y - 2, f.y, z) - Math.cos(z * 25) * 5 + 5 * (1 - z),
        ];
      for (let i = 0; i < 130 * s; i++) {
        const [x, y] = at(i / 130);
        K.r(x, y, 2, 2, "#2e3f9a");
        if (i % 2) K.r(x, y, 1, 1, "#8ea2ff");
      }
      const [x, y] = at(s);
      if (p < 0.93) drawArt(K, GEAR_BY.quill.art, x + 3, y - 6 + Math.sin(t / 50), 1);
      const q = fxCl(p, 0.88, 1);
      for (let i = 0; i < 12 && q > 0; i++) {
        const a = fxHash(i) * 6.28;
        K.ball(
          f.x + Math.cos(a) * q * 14,
          f.y + Math.sin(a) * q * 11,
          1 + fxHash(i + 8) * 2.4,
          i % 3 ? "#2e3f9a" : "#8ea2ff",
        );
      }
    },
  },
  axe: {
    c: ["#b4c0cf", "#eef2f6"],
    fall: "Tactician",
    draw(K, p, h, f) {
      const s = fxCl(p, 0.3, 1),
        x = fxMix(h.x + 8, f.x, s),
        y = fxMix(h.y - 6, f.y, s) - Math.sin(s * 3.14) * 18;
      if (s <= 0) return;
      for (let k = 1; k < 5; k++) {
        const z = Math.max(0, s - k * 0.06);
        K.r(
          fxMix(h.x + 8, f.x, z),
          fxMix(h.y - 6, f.y, z) - Math.sin(z * 3.14) * 18,
          2,
          2,
          k > 2 ? "#4d596d" : "#b4c0cf",
        );
      }
      drawArt(K, gearRows({ ...GEAR_BY.axe, long: 13 }), x, y, 1, false, Math.floor(s * 14) * (Math.PI / 4));
    },
  },
  frost: {
    c: ["#9fe3ee", "#ffffff"],
    fall: "freeze",
    draw(K, p, h, f, t) {
      const x0 = h.x + 10,
        y0 = h.y - 9,
        q = fxCl(p, 0, 0.35);
      for (let i = 0; i < 10 && q < 1; i++) {
        const a = i * 0.63 + t / 200,
          r = (1 - q) * 14;
        K.r(x0 + Math.cos(a) * r, y0 + Math.sin(a) * r, 1, 1, i % 2 ? "#ffffff" : "#9fe3ee");
      }
      for (let i = 0; i < 6; i++) {
        const s = fxCl(p, 0.3 + i * 0.07, 0.62 + i * 0.07);
        if (s <= 0 || s >= 1) continue;
        const ty = f.y - 9 + i * 3.6,
          x = fxMix(x0, f.x, s),
          y = fxMix(y0, ty, s);
        K.line(x - 6, y - ((ty - y0) / (f.x - x0)) * 6, x, y, "#3f9ec0", 2);
        K.r(x, y, 3, 2, "#ffffff");
      }
      const g = fxOut(fxCl(p, 0.75, 1));
      if (g > 0)
        for (let i = 0; i < 5; i++)
          crystal(K, f.x - 12 + i * 6, f.y + 11, (8 + ((i * 5) % 9)) * g, (i - 2) * 2);
    },
  },
  scythe: {
    c: ["#a47fc4", "#ffffff"],
    fall: "Chronicler",
    leap: true,
    draw(K, p, h, f, t) {
      const s = fxCl(p, 0.55, 1);
      for (let i = 0; i < 9; i++) {
        const z = (fxHash(i) + t / 900) % 1;
        K.r(f.x - 16 + fxHash(i + 5) * 32, f.y + 12 - z * 26, 2, 2, z > 0.6 ? "#50306a" : "#a47fc4");
      }
      if (s > 0) {
        cut(K, f.x + 2, f.y + 2, 19, -3, 0.9, s, "#ffffff", "#744a94", 6);
        cut(K, f.x + 2, f.y + 2, 16, -3, 0.9, fxCl(s, 0.1, 1), "#d9b8ff", "#50306a", 3);
      }
    },
  },
  dragonblade: {
    c: ["#e8703f", "#fff3c4"],
    fall: "burn",
    draw(K, p, h, f, t) {
      const q = fxCl(p, 0, 0.3),
        s = fxCl(p, 0.28, 0.62);
      if (q < 1)
        for (let i = 0; i < 12; i++)
          K.r(h.x + 5 + fxHash(i) * 9, h.y - 2 - ((t / 40 + i * 5) % 20), 1, 1, FIRE[i % 4]);
      if (s > 0) fireStream(K, h.x + 9, h.y - 8, f.x + 4, f.y, s, t, 70, 12);
      const g = fxCl(p, 0.66, 1);
      for (let i = 0; i < 9 && g > 0; i++)
        K.ball(
          f.x - 12 + i * 3,
          f.y + 10 - fxHash(i) * 24 * g - ((t / 70 + i) % 4),
          2.6 - fxHash(i + 4),
          FIRE[(i + Math.floor(t / 90)) % 4],
        );
    },
  },
};

// ---------- companions ----------
// How each one joins in. leap: bounds over and back. fly: swoops. spit: stays put and breathes fire.
// Some are drawn looking left, and are turned around to face the fight: see FACES_LEFT in gear.js.
// The newer ones say so themselves, as move in classgear.js.
const PET_MOVE = {
  slimelet: "leap",
  cat: "leap",
  mimic: "leap",
  bat: "fly",
  raven: "fly",
  owl: "fly",
  wisp: "fly",
  drake: "spit",
};
// The companion at moment q: 0 is at home, 0.5 is the bite, 1 is back again. home is its center beside the hero.
function drawPet(K, id, q, home, f, t) {
  const g = GEAR_BY[id],
    left = FACES_LEFT.includes(id),
    move = PET_MOVE[id] || g.move,
    rare = g.tier > 2, // Gold and Mythic ones leave a trail
    col = PART_COLOR[PARTICLES[id]] || ["#ffffff", "#ffc34f"],
    hit = g.hit || FIRE,
    rows = g.art2 && Math.floor(t / (q > 0 && q < 1 ? 110 : 550)) % 2 ? g.art2 : g.art;
  if (!(q > 0 && q < 1)) return drawArt(K, rows, home.x, home.y, 1, left);
  if (move === "spit") {
    const s = fxCl(q, 0.1, 0.55);
    for (let k = 5; k >= 0; k--) {
      const z = s - k * 0.06;
      if (z > 0 && s < 1)
        K.ball(
          fxMix(home.x + 5, f.x, z),
          fxMix(home.y - 2, f.y, z) - Math.sin(z * 3.14) * 9,
          2.6 + (g.tier - 1) * 0.5 - k * 0.35,
          hit[Math.min(3, k >> 1)],
        );
    }
    if (q > 0.5 && q < 0.8) bite(K, f, (q - 0.5) / 0.3, g.tier, [hit[0], hit[1]]);
    return drawArt(K, rows, home.x + (q < 0.25 ? 1 : 0), home.y, 1, left);
  }
  const back = q > 0.5,
    s = back ? 1 - (q - 0.5) * 2 : q * 2,
    lift = move === "leap" ? Math.sin(s * 3.14) * 15 : Math.sin(s * 3.14) * 9 + Math.sin(s * 12) * 2;
  if (rare)
    for (let i = 1; i < 6 + g.tier * 2; i++) {
      const z = fxCl(s - i * 0.035 * (back ? -1 : 1), 0, 1);
      K.r(
        fxMix(home.x, f.x - 7, z) + fxHash(i) * 4 - 2,
        fxMix(home.y, f.y, z) - Math.sin(z * 3.14) * (move === "leap" ? 15 : 9) + fxHash(i + 9) * 7 - 3,
        i < 5 ? 2 : 1,
        i < 5 ? 2 : 1,
        col[i % col.length],
      );
    }
  drawArt(K, rows, fxMix(home.x, f.x - 7, s), fxMix(home.y, f.y, s) - lift, 1, back !== left);
  if (q > 0.46 && q < 0.72) bite(K, f, (q - 0.46) / 0.26, g.tier, col);
}
// Where it lands. Rarer companions hit with more.
function bite(K, f, s, tier = 1, col = ["#ffc34f"]) {
  const n = 4 + tier * 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.28 + 0.4,
      r = 3 + s * (6 + tier * 3);
    K.r(f.x - 4 + Math.cos(a) * r, f.y + Math.sin(a) * r, 2, 2, i % 2 ? "#ffffff" : col[i % col.length]);
  }
  if (tier > 2) K.ring(f.x - 2, f.y, 2 + s * (8 + tier * 2), col[1] || "#ffffff", tier > 3 ? 1 : 2, 1);
}

// ---------- matching sets ----------
// tier   how rare it is, 1 to 4, which also sets how long and how big the move is
// kit    the pieces; each piece belongs to one set at most, and the other slots can hold anything
// move   the finishing move's name      draw   like a weapon's, and called twice: back is true behind the monster
// W and H are the size of the picture.
const dark = (K, W, H, a) => {
  K.c.fillStyle = `rgba(8,8,20,${a})`;
  K.c.fillRect(0, 0, W, H);
};
const SETS = [
  {
    id: "wild",
    tier: 1,
    name: "Wildwood",
    move: "Old Forest’s Grasp",
    kit: { hat: "cap", robe: "moss", held: "oak" },
    c: ["#93b56a", "#e0ffc0"],
    fall: "Wanderer",
    draw(K, p, h, f, t, back, W, H) {
      const floor = H - 3;
      // trunks rise around the monster and lean in over it
      for (let i = 0; i < 6; i++) {
        if (i % 2 === (back ? 1 : 0)) continue;
        const q = fxOut(fxCl(p, 0.18 + i * 0.07, 0.55 + i * 0.07)),
          x = f.x - 22 + i * 9,
          n = 46 * q;
        for (let j = 0; j < n; j++) {
          const w = Math.max(2, Math.round(5 - j / 12)),
            X = x + (f.x - x) * (j / 46) ** 2 * 0.9 + Math.sin(j / 6 + i) * 1.4;
          K.r(X - w / 2, floor - j, w, 1, back ? "#38261d" : "#573c2b");
          if (!back) K.r(X - w / 2, floor - j, 1, 1, "#a57a50");
          if (j % 9 === 5) K.ball(X + (i % 2 ? 3 : -3), floor - j, 2.6, back ? "#2a3d2c" : "#66895a");
        }
      }
      const s = fxCl(p, 0.7, 1);
      if (!back && s > 0)
        for (let i = 0; i < 9; i++)
          K.ball(
            f.x - 17 + i * 4.3,
            floor - 44 + Math.abs(i - 4) * 1.5,
            5 * s,
            i % 2 ? "#446040" : "#66895a",
          );
      if (!back)
        for (let i = 0; i < 26; i++) {
          const z = (p * 1.6 + fxHash(i)) % 1;
          K.r(fxHash(i + 9) * W + Math.sin(z * 9 + i) * 4, z * H, 2, 1, i % 3 ? "#93b56a" : "#ffc34f");
        }
    },
  },
  {
    id: "knight",
    tier: 1,
    name: "Knight’s Oath",
    move: "Triple Slash",
    kit: { hat: "helm", robe: "crimson", held: "sword" },
    c: ["#ffc34f", "#ffffff"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        const q = fxOut(fxCl(p, 0, 0.25));
        K.banner(h.x - 24, H - 44, 41, q, t, "#a8292f", "#ffc34f");
        K.banner(h.x + 16, H - 44, 41, q, t + 250, "#a8292f", "#ffc34f");
        return;
      }
      [
        [0.3, -2.7, 0.6, 20],
        [0.46, 2.7, -0.6, 21],
        [0.62, -0.2, -3.2, 20],
      ].forEach(([at, a, b, r], i) => {
        const s = fxCl(p, at, at + 0.17);
        if (s > 0 && s < 1) cut(K, f.x, f.y, r, a, b, s, "#ffffff", i === 1 ? "#ffc34f" : "#b4c0cf", 5);
      });
      // then one great sword from above
      const s = fxIn(fxCl(p, 0.8, 1));
      if (p > 0.72) {
        const y = fxMix(-34, f.y - 14, s);
        drawArt(K, GEAR_BY.sword.art, f.x, y, 3, false, Math.PI);
        for (let i = 0; i < 5; i++)
          K.line(f.x - 8 + i * 4, y - 26 - fxHash(i) * 10, f.x - 8 + i * 4, y - 20, "#ffe9a0");
      }
    },
  },
  {
    id: "delver",
    tier: 1,
    name: "Cave Delver",
    move: "Bat Swarm",
    kit: { hat: "candle", held: "torch", pet: "bat" },
    c: ["#a47fc4", "#ffc34f"],
    fall: "dusk",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        dark(K, W, H, 0.55 * fxCl(p, 0, 0.2));
        K.ball(h.x + 8, h.y - 6, 16 + Math.sin(t / 90), "rgba(255,195,79,.16)");
        return;
      }
      const g = GEAR_BY.bat;
      for (let i = 0; i < 22; i++) {
        const s = fxCl(p, 0.1 + fxHash(i) * 0.45, 0.5 + fxHash(i) * 0.5);
        if (s <= 0 || s >= 1) continue;
        // in from the dark on the left, then round and round the monster
        const a = s * 9 + i,
          r = (1 - s) * 40 + 9;
        drawArt(
          K,
          Math.floor(t / 80 + i) % 2 && g.art2 ? g.art2 : g.art,
          fxMix(-12, f.x + Math.cos(a) * r * 0.7, Math.min(1, s * 1.7)),
          fxMix(4 + fxHash(i + 3) * 30, f.y + Math.sin(a) * r * 0.5, Math.min(1, s * 1.7)),
        );
      }
    },
  },
  {
    id: "storm",
    tier: 2,
    name: "Northern Storm",
    move: "Thunderfall",
    kit: { hat: "horns", held: "axe", pet: "raven" },
    c: ["#7bd0ff", "#ffffff"],
    fall: "Tactician",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0, 0.3));
      if (back) {
        dark(K, W, H, 0.5 * q);
        for (let i = 0; i < 16; i++)
          K.ball(
            ((i * 9 + t / 60) % (W + 20)) - 10,
            -7 + q * 9 + fxHash(i) * 4,
            7 + fxHash(i + 4) * 4,
            i % 3 ? "#2e3645" : "#4d596d",
          );
        for (let i = 0; i < 5; i++) {
          const a = t / 420 + i * 1.257;
          K.raven(f.x + Math.cos(a) * 26, f.y - 20 + Math.sin(a) * 6, t + i * 70, "#0b0a12");
        }
        return;
      }
      for (let i = 0; i < 40; i++)
        K.line(
          fxHash(i) * W - ((t / 9 + i * 13) % 30) * 0.2,
          (fxHash(i + 7) * H + t / 6) % H,
          fxHash(i) * W - 1,
          ((fxHash(i + 7) * H + t / 6) % H) + 3,
          "#4d6a8a",
        );
      [0.4, 0.6, 0.76, 0.92].forEach((at, i) => {
        if (p < at || p > at + 0.09) return;
        lightning(
          K,
          f.x + (i - 1.5) * 14,
          2,
          f.x + (i === 3 ? 0 : (i - 1) * 7),
          f.y + 10,
          i * 9 + Math.floor(t / 60),
        );
        if (i === 3) lightning(K, f.x + 20, 2, f.x, f.y + 10, 50 + Math.floor(t / 60));
      });
    },
  },
  {
    id: "tide",
    tier: 3,
    name: "Deep Tide",
    move: "Frozen Wave",
    kit: { robe: "tide", held: "frost", pet: "slimelet" },
    c: ["#9fe3ee", "#ffffff"],
    fall: "freeze",
    draw(K, p, h, f, t, back, W, H) {
      if (back) return;
      const floor = H - 3,
        s = fxCl(p, 0.15, 0.8),
        x = fxMix(-34, f.x + 16, fxOut(s)),
        ice = fxCl(p, 0.8, 0.95);
      // a wave higher at the front, with a lip that curls over
      if (s > 0)
        for (let i = 0; i < 46; i++) {
          const X = x - i,
            n = 34 * Math.exp(-((i - 7) ** 2) / 190) + Math.sin(i / 3 + t / 130) * (ice ? 0 : 1.4);
          if (X > W || X < 0 || n < 2) continue;
          K.r(X, floor - n, 1, n, i % 7 === 3 ? "#3f9ec0" : "#1f5a78");
          K.r(X, floor - n, 1, 3, i < 13 ? "#ffffff" : "#9fe3ee");
          if (i < 7 && X + 5 < W) K.r(X + 5, floor - n + 1 + (6 - i) / 2, 1, 2, "#ffffff"); // curls over
          if (ice > 0 && (i * 7) % 11 < ice * 11) K.r(X, floor - n + 3, 1, n * 0.7, "#9fe3ee");
        }
      if (s > 0 && s < 1)
        for (let i = 0; i < 14; i++)
          K.r(x + 2 + fxHash(i) * 9, floor - 30 + fxHash(i + 5) * 26 - ((t / 40 + i) % 7), 1, 1, "#ffffff");
      if (ice > 0)
        for (let i = 0; i < 7; i++)
          crystal(K, f.x - 18 + i * 6, floor, (14 + ((i * 7) % 15)) * fxOut(ice), (i - 3) * 2);
    },
  },
  {
    id: "night",
    tier: 2,
    name: "Night Scribe",
    move: "Moonlit Verse",
    kit: { hat: "owlhood", held: "quill", pet: "owl" },
    c: ["#8ea2ff", "#fff3c4"],
    fall: "ink",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        const q = fxOut(fxCl(p, 0, 0.45));
        dark(K, W, H, 0.45 * q);
        const y = fxMix(H + 20, 22, q);
        K.ball(f.x, y, 19, "#f2ecd0");
        K.ball(f.x - 6, y - 4, 3, "#d8cfa8");
        K.ball(f.x + 7, y + 5, 4, "#d8cfa8");
        return;
      }
      // lines of writing circle the monster, closing in
      const r = fxMix(44, 11, fxIn(fxCl(p, 0.3, 0.96)));
      for (let i = 0; i < 44 * fxCl(p, 0.15, 0.5); i++) {
        const a = i * 0.143 + t / 480,
          X = f.x + Math.cos(a) * r,
          Y = f.y + Math.sin(a) * r * 0.5;
        K.r(X, Y, 1 + (i % 2), 2 + (i % 3), i % 5 ? "#8ea2ff" : "#eef2f6");
        if (i % 4 === 1) K.r(X + 1, Y - 1, 2, 1, "#8ea2ff");
      }
      for (let i = 0; i < 12; i++) {
        const z = (p * 1.3 + fxHash(i)) % 1;
        K.r(fxHash(i + 9) * W + Math.sin(z * 8 + i) * 6, z * H, 3, 1, i % 2 ? "#ded2b4" : "#a57a50");
      }
      const s = fxCl(p, 0.86, 1);
      if (s > 0)
        for (let k = -5; k <= 5; k++)
          K.r(f.x + k * 1.6, 20, 1, (f.y - 12) * s, k % 2 ? "#fff3c4" : "#ffffff");
    },
  },
  {
    id: "grave",
    tier: 2,
    name: "The Reaper",
    move: "Soul Harvest",
    kit: { hat: "bone", held: "scythe", pet: "wisp" },
    c: ["#a47fc4", "#ffffff"],
    fall: "Chronicler",
    draw(K, p, h, f, t, back, W, H) {
      if (back) {
        dark(K, W, H, 0.55 * fxCl(p, 0, 0.25));
        for (let i = 0; i < 9; i++) {
          const z = (p * 1.5 + fxHash(i)) % 1;
          K.c.globalAlpha = 0.75 * (1 - z);
          drawArt(K, GEAR_BY.wisp.art, fxHash(i + 4) * W, H + 4 - z * 52, 1, i % 2 === 0);
          K.c.globalAlpha = 1;
        }
        return;
      }
      // one huge scythe hangs from above and swings down through the monster
      const s = fxCl(p, 0.45, 1),
        turn = Math.PI + fxMix(-1.5, 0.55, fxIn(s)),
        rows = gearRows({ ...GEAR_BY.scythe, long: 15 });
      if (p > 0.3) {
        K.c.globalAlpha = fxCl(p, 0.3, 0.42);
        drawArt(K, rows, f.x + 4 + Math.sin(turn) * 22, f.y - 36 - Math.cos(turn) * 22, 3, false, turn);
        K.c.globalAlpha = 1;
      }
      if (s > 0.55) cut(K, f.x + 4, f.y - 34, 42, 0.3, 2.5, fxCl(s, 0.55, 1), "#ffffff", "#744a94", 6);
    },
  },
  {
    id: "royal",
    tier: 3,
    name: "Royal Treasury",
    move: "Coin Storm",
    kit: { hat: "crown", robe: "gilded", pet: "mimic" },
    c: ["#ffc34f", "#fff3c4"],
    fall: "coins",
    draw(K, p, h, f, t, back, W, H) {
      if (back) return;
      for (let i = 0; i < 60; i++) {
        const s = fxCl(p, 0.1 + fxHash(i) * 0.5, 0.4 + fxHash(i) * 0.5),
          x = f.x - 24 + fxHash(i + 11) * 48,
          end = H - 4 - fxHash(i + 2) * 7 * p;
        if (s <= 0) continue;
        const y = fxMix(-6, end, fxIn(s)),
          w = s < 1 ? 1 + (Math.floor(t / 70 + i) % 3) : 3;
        K.r(x - w / 2, y, w, 3, i % 4 ? "#ffc34f" : "#ffe9a0");
        K.r(x - w / 2, y + 2, w, 1, "#8f632d");
      }
      // a giant mimic drops in and snaps shut on the monster
      const s = fxIn(fxCl(p, 0.74, 1)),
        m = GEAR_BY.mimic;
      if (p > 0.72) drawArt(K, s > 0.75 ? m.art : m.art2 || m.art, f.x, fxMix(-20, f.y - 2, s), 4);
    },
  },
  {
    id: "dragon",
    tier: 4,
    name: "Dragonfire",
    move: "Dragon’s Breath",
    kit: { hat: "dragonhelm", held: "dragonblade", pet: "drake" },
    c: ["#e8703f", "#fff3c4"],
    fall: "burn",
    draw(K, p, h, f, t, back, W, H) {
      const q = fxOut(fxCl(p, 0.05, 0.38)),
        g = GEAR_BY.drake,
        y = fxMix(-26, 17, q) + Math.sin(t / 150) * 1.5,
        x = fxMix(-26, h.x + 4, q);
      if (back) {
        dark(K, W, H, 0.42 * q);
        // a grown dragon comes down behind the hero
        drawArt(K, Math.floor(t / 170) % 2 && g.art2 ? g.art2 : g.art, x, y, 4, true);
        return;
      }
      const s = fxCl(p, 0.42, 0.62);
      if (s > 0) fireStream(K, x + 15, y - 1, f.x + 8, f.y + 2, s, t, 120, 20);
      const b = fxCl(p, 0.6, 1);
      for (let i = 0; i < 26 && b > 0; i++)
        K.ball(
          f.x - 26 + i * 2.1,
          H - 4 - fxHash(i) * 26 * b - ((t / 60 + i * 2) % 5),
          3.2 - fxHash(i + 4) * 1.6,
          FIRE[(i + Math.floor(t / 80)) % 4],
        );
    },
  },
];
const setOf = (id) => SETS.find((s) => Object.values(s.kit).includes(id)); // the set a piece belongs to
const wornSet = (kit) => SETS.find((s) => Object.entries(s.kit).every(([k, id]) => kit?.[k] === id));

// More ways for a beaten monster to come apart, used by the weapons above. They work like the rest of FXD in fx.js.
Object.assign(FXD, {
  // burns from the feet up, and the ash drifts away
  burn(x, y, c, r, d, b) {
    const from = ((b.h - y) / b.h) * 0.3 + r * 0.3,
      s = fxCl(d, from, from + 0.4);
    if (s >= 1) return null;
    return [
      x + Math.sin(r * 30 + s * 5) * s * 5,
      y - s * (6 + r * 20),
      s > 0 ? FIRE[Math.min(3, Math.floor(s * 5))] : d > 0.05 ? "#3a1a16" : c,
    ];
  },
  // carried off into the dark
  dusk(x, y, c, r, d, b) {
    const o = FXD.Mage(x, y, c, r, d, b);
    return o && [o[0], o[1], o[2] === c ? c : r > 0.5 ? "#744a94" : "#a47fc4"];
  },
  // turns to ice, waits a moment, then shatters
  freeze(x, y, c, r, d, b) {
    const ice = r < 0.35 ? "#ffffff" : r < 0.75 ? "#9fe3ee" : "#3f9ec0";
    if (d < 0.35) return [x, y, ice];
    const o = FXD.Tactician(x, y, ice, r, (d - 0.35) / 0.65, b);
    return o;
  },
  // loses its shape and runs off as ink
  ink(x, y, c, r, d, b) {
    const o = FXD.Scholar(x, y, c, r, d, b);
    return o && [o[0], o[1], r < d * 1.6 ? (r < 0.2 ? "#8ea2ff" : "#2e3f9a") : c];
  },
  // bursts into coins
  coins(x, y, c, r, d, b) {
    if (r > 0.6 - d * 0.3 || d > 0.8 + r * 0.2) return d < 0.08 ? [x, y, "#ffe9a0"] : null;
    const v = (r * 90) % 1;
    return [
      x + (v - 0.5) * 60 * d,
      Math.min(b.h - 1 - v * 3, y - Math.sin(v * 3) * 24 * d + 50 * d * d),
      v > 0.5 ? "#ffc34f" : v > 0.2 ? "#ffe9a0" : "#bd8c43",
    ];
  },
});

// ---------- on Home ----------
// The attack after logging pages, drawn over the battle: the weapon's own move, then the companion's.
// Gives the moment the blow lands, in milliseconds.
function strikeFx(id, kit, first) {
  const field = document.querySelector("#v-home .field"),
    you = document.querySelector("#you .spr"),
    mon = document.querySelector(`[data-mon="${id}"]`);
  if (!field || !you || !mon) return;
  const S = 4, // the hero's pixels are this big here
    box = field.getBoundingClientRect(),
    mid = (e) => {
      const r = e.getBoundingClientRect();
      return { x: (r.left + r.width / 2 - box.left) / S, y: (r.top + r.height / 2 - box.top) / S };
    },
    h = mid(you),
    f = mid(mon),
    pet = kit.pet && document.querySelector("#you .pet"),
    home = pet && mid(pet),
    cv = document.createElement("canvas"),
    W = (cv.width = Math.ceil(box.width / S)),
    H = (cv.height = Math.ceil(box.height / S));
  field.querySelector(".movefx")?.remove();
  cv.className = "movefx";
  cv.style.cssText = `width:${W * S}px;height:${H * S}px`;
  field.append(cv);
  const c = cv.getContext("2d"),
    K = Object.assign(fxKit(c, W, H), { pal: gearPal(GEAR_BY[kit.held], kit), held: kit.held }),
    w = WEAPONS[kit.held],
    from = first - 60, // the companion sets off as the blow lands
    tier = GEAR_BY[kit.held]?.tier || 0,
    T = Math.max(pet ? from + 900 : 0, first + 200 + tier * 60);
  // The one standing by the hero goes while the drawn one is away. It's looked up each time, because the Mage's
  // casting pose replaces it halfway through.
  const hide = (on) => document.querySelector("#you .pet")?.classList.toggle("away", on);
  let t0 = 0;
  const step = (n) => {
    t0 = t0 || n;
    const t = n - t0;
    if (t > T || !cv.isConnected) {
      cv.remove();
      hide(false);
      return;
    }
    c.clearRect(0, 0, W, H);
    if (w?.sky && t < first) veil(K, w.sky[0], w.sky[1] * 0.6 * fxCl(t / first, 0, 0.25));
    if (w && t < first) w.draw(K, t / first, h, f, t);
    if (w && t >= first) grandHit(K, f.x, f.y, fxCl(t, first, first + 200 + tier * 60), w.c, tier, 0.62);
    if (pet && t > from) {
      hide(true);
      drawPet(K, kit.pet, fxCl(t, from, from + 850), home, f, t);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  if (pet) setTimeout(() => sfx("pet", kit.pet), from + 330);
}

// ---------- on the Hero tab ----------
// Shows a weapon, a companion or a whole set in action, against a monster you've already met.
function watchMove(kit, head, text) {
  if (fxCalm()) return toast("Your phone is set to reduce motion, so moves aren't shown.");
  const s = rpgState(),
    cls = dressing(),
    m = BEAST[[...beastLog().keys()].pop()] || BEASTS[0];
  playFx({
    kind: "fight",
    cls,
    region: regionOf(s.lvl),
    foe: m[5],
    anim: animSrc(m[0]),
    head,
    text,
    kit: inMyColors({ ...myKit(cls), ...kit }, cls),
  });
}

let setsAll = false; // whether the whole list of sets is open

// One set in a row: its pieces, how many you have, and a button to wear it, or to watch its finishing move. Tap it to zoom in.
function setRow({ s, ps, own, hide }, worn) {
  const on = s === worn,
    see = `<span class="minis" aria-hidden="true">${ps.map((g) => `<span class="mini gearbox gr${g.tier} ${g.own ? "own" : ""}">${g.secret ? `<b class="qm">?</b>` : gearArt(g, { hat: 2, armor: 2, robe: 3, held: 2, pet: 3 }[g.slot])}</span>`).join("")}</span><span class="gsname"><b>${hide ? "???" : s.name}</b><small>${hide ? "Hides a secret piece" : `<em class="gr${s.tier}">${GRADES[s.tier].name}</em> ${on ? "Wearing it" : `${own} of ${ps.length}`}`}</small></span>`;
  return `<div class="gset ${on ? "worn" : ""}">${hide ? `<div class="gsee">${see}</div>` : `<button type="button" class="gsee" data-cu="set" data-id="${s.id}" aria-label="Zoom in on the ${s.name} set, ${GRADES[s.tier].name}, ${on ? "wearing it" : `${own} of ${ps.length} pieces`}">${see}</button>`}${
    hide
      ? ""
      : own === ps.length && !on
        ? `<button class="btn primary" type="button" data-gm="wear" data-id="${s.id}">Wear</button>`
        : `<button class="btn" type="button" data-gm="set" data-id="${s.id}" aria-label="Watch ${s.move}">Watch</button>`
  }</div>`;
}

// The sets on the Hero tab: the class's own, then the ones any class can wear. Of those, only the finished ones show until the
// list is opened. reads is the genre that earns the class's.
function setsHTML(all, kit, cls, reads) {
  const by = Object.fromEntries(all.map((g) => [g.id, g])),
    worn = wornSet(kit),
    rows = (list) =>
      list.map((s) => {
        const ps = Object.values(s.kit).map((id) => by[id]);
        return { s, ps, own: ps.filter((g) => g.own).length, hide: ps.some((g) => g.secret) };
      }),
    mine = rows(SETS.filter((s) => s.cls === cls)).sort((a, b) => a.s.tier - b.s.tier),
    any = rows(SETS.filter((s) => !s.cls)).sort(
      (a, b) => (b.s === worn) - (a.s === worn) || b.own / b.ps.length - a.own / a.ps.length,
    ),
    done = (l) => `${l.filter((r) => r.own === r.ps.length).length} of ${l.length}`,
    draw = (l) => l.map((r) => setRow(r, worn)).join("");
  const shown = setsAll ? any : any.filter((r) => r.own === r.ps.length);
  return `<section class="win"><div class="wh"><h2>${cls} sets</h2><span>${done(mine)}</span></div>
    <p class="gsay">Wear a whole set, and every monster you beat falls to its finishing move. Reading ${reads} earns these.</p>${draw(mine)}
    <div class="wh sub"><h3>Sets for every class</h3><span>${done(any)}</span></div>${draw(shown)}
    ${shown.length < any.length || setsAll ? `<button class="btn ghost" type="button" data-gm="all">${setsAll ? "Show fewer" : `Show all ${any.length}`}</button>` : ""}</section>`;
}

// data-gm says what to do.
document.addEventListener("click", (e) => {
  const d = e.target.closest("[data-gm]")?.dataset;
  if (!d) return;
  if (d.gm === "all") {
    setsAll = !setsAll;
    return render();
  }
  if (d.gm === "piece") {
    const g = GEAR_BY[d.id];
    return watchMove(
      { hat: null, armor: null, robe: null, [g.slot]: g.id, ...(g.slot === "pet" ? { held: null } : {}) },
      g.name,
      g.slot === "pet" ? "Joins every attack" : "Its own attack",
    );
  }
  const s = SETS.find((x) => x.id === d.id);
  if (d.gm === "set") watchMove(s.kit, s.move, `${s.name} set`);
  else gearWear({ ...myKit(dressing()), ...s.kit });
});
