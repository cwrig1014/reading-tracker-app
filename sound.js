// Sound effects and music. Nothing is recorded: every sound is made on the spot from the simple waves old consoles
// used, a buzzy pulse, a soft triangle and plain noise. The music is written for this app.
// Loaded before fx.js and rpg.js, which call sfx() by name. All of it is off until turned up in Settings.
//
// Notes are written as a letter and octave, such as "D5" or "Bb4". Times are in seconds, volumes from 0 to 1.

// ---------- settings ----------
// Three volumes from 0 (off) to 100, kept on this device: sound effects, the small sounds of buttons, and music.
const LS_VOL = "reading-volume";
let vol = { effects: 0, taps: 0, music: 0 };
try {
  const v = JSON.parse(localStorage.getItem(LS_VOL) || "null");
  if (v) for (const k in vol) vol[k] = Math.min(100, Math.max(0, Math.round(+v[k]) || 0));
  else {
    // before there were sliders, these were switches
    if (localStorage.getItem("reading-sound") === "1") vol = { ...vol, effects: 75, taps: 60 };
    vol.music = { soft: 42, on: 70 }[localStorage.getItem("reading-music")] || 0;
  }
} catch (_) {}
// How loud each is with its slider all the way up. The curve makes the slider feel even to the ear.
const LOUDEST = { effects: 2.2, taps: 1.6, music: 0.75 };
const gainOf = (k) => LOUDEST[k] * (vol[k] / 100) ** 1.6;
const anySound = () => vol.effects + vol.taps + vol.music > 0;

// ---------- the instruments ----------
// "D5" to its pitch in hertz.
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (n) => {
  const [, l, a, o] = n.match(/^([A-G])([#b]?)(\d)$/);
  return 440 * 2 ** ((SEMI[l] + (a === "#" ? 1 : a === "b" ? -1 : 0) + (o - 4) * 12 - 9) / 12);
};

// The instruments for one audio context. `out` is where they play to.
function soundKit(ctx, out) {
  // a pulse wave that is high for part of each cycle: 0.5 is hollow, 0.25 bright, 0.125 thin and reedy
  const waves = {};
  const pulse = (duty) => {
    if (waves[duty]) return waves[duty];
    const n = 32,
      re = new Float32Array(n),
      im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
    return (waves[duty] = ctx.createPeriodicWave(re, im));
  };
  const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // quick start, steady body, soft end, so notes never click
  const shape = (g, t, d, v, fall) => {
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(v, t + 0.006);
    if (fall) g.gain.exponentialRampToValueAtTime(Math.max(0.0008, v * 0.02), t + d);
    else {
      g.gain.setValueAtTime(v, t + Math.max(0.007, d * 0.7));
      g.gain.linearRampToValueAtTime(0, t + d);
    }
  };
  return {
    // one note. f: a note name or hertz. to: slide to this pitch. wave: a pulse width, or "triangle" or "sine".
    // fall: fade out like a plucked string instead of holding. wobble: vibrato, in hertz
    tone({ t, f, to, d = 0.12, v = 0.2, wave = 0.5, fall = true, wobble = 0, dest = out }) {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        hz = (x) => (typeof x === "string" ? pitch(x) : x);
      if (typeof wave === "number") o.setPeriodicWave(pulse(wave));
      else o.type = wave;
      o.frequency.setValueAtTime(hz(f), t);
      if (to) o.frequency.exponentialRampToValueAtTime(hz(to), t + d);
      if (wobble) {
        const l = ctx.createOscillator(),
          a = ctx.createGain();
        l.frequency.value = 5.5;
        a.gain.setValueAtTime(0, t);
        a.gain.linearRampToValueAtTime(wobble, t + d * 0.6);
        l.connect(a).connect(o.frequency);
        l.start(t);
        l.stop(t + d + 0.02);
      }
      shape(g, t, d, v, fall);
      o.connect(g).connect(dest);
      o.start(t);
      o.stop(t + d + 0.02);
    },
    // a burst of noise: wind, impacts, drums. f and to: the filter's pitch at the start and end
    noise({ t, d = 0.1, v = 0.2, f = 2000, to, kind = "bandpass", q = 0.8, fall = true, dest = out }) {
      const s = ctx.createBufferSource(),
        b = ctx.createBiquadFilter(),
        g = ctx.createGain();
      s.buffer = hiss;
      s.loop = true;
      b.type = kind;
      b.Q.value = q;
      b.frequency.setValueAtTime(f, t);
      if (to) b.frequency.exponentialRampToValueAtTime(to, t + d);
      shape(g, t, d, v, fall);
      s.connect(b).connect(g).connect(dest);
      s.start(t, Math.random() * 0.5);
      s.stop(t + d + 0.02);
    },
  };
}

// ---------- sound effects ----------
// Several notes in a row: `gap` seconds apart, each like tone().
const run = (K, t, notes, gap, o = {}) =>
  notes.forEach((f, i) => K.tone({ t: t + i * gap, f, d: gap * 1.5, ...o }));
// Several notes at once.
const chord = (K, t, notes, o = {}) => notes.forEach((f) => K.tone({ t, f, ...o }));

// How each hero attacks. L is the time until the blow lands, so the same sound fits a quick hit and a full scene.
const ATTACK = {
  // the staff charges, then three bolts fly
  Mage(K, t, L) {
    run(K, t, ["D5", "F5", "G#5", "B5", "D6", "F6"], (L * 0.45) / 6, { wave: 0.25, v: 0.14 });
    for (let i = 0; i < 3; i++)
      K.tone({ t: t + L * (0.45 + i * 0.13), f: 1900, to: 420, d: L * 0.26, v: 0.17, wave: 0.125 });
  },
  // gathers starlight, then a long beam
  Starfarer(K, t, L) {
    K.tone({ t, f: 110, to: 880, d: L * 0.45, v: 0.1, wave: 0.25, fall: false });
    K.tone({ t: t + L * 0.45, f: 990, to: 740, d: L * 0.6, v: 0.13, wave: 0.125, fall: false, wobble: 40 });
    K.noise({ t: t + L * 0.45, d: L * 0.55, v: 0.07, f: 5000, to: 1800 });
  },
  // rings of a deep temple bell
  Sage(K, t, L) {
    for (let i = 0; i < 3; i++) {
      K.tone({ t: t + L * i * 0.27, f: "D4", d: 0.6, v: 0.13, wave: "sine" });
      K.tone({ t: t + L * i * 0.27, f: 811, d: 0.4, v: 0.05, wave: "sine" });
    }
  },
  // a flask tumbles through the air and bursts
  Scholar(K, t, L) {
    K.tone({ t: t + L * 0.15, f: 420, to: 1100, d: L * 0.32, v: 0.09, wave: "triangle", fall: false });
    K.tone({ t: t + L * 0.47, f: 1100, to: 380, d: L * 0.33, v: 0.09, wave: "triangle", fall: false });
    K.noise({ t: t + L * 0.8, d: 0.2, v: 0.09, f: 6000, to: 2500, kind: "highpass" });
    run(K, t + L * 0.84, [520, 690, 600, 840], 0.045, { wave: "sine", v: 0.1 });
  },
  // wingbeats and cawing, then a scythe
  Chronicler(K, t, L) {
    for (let i = 0; i < 4; i++) K.noise({ t: t + L * i * 0.13, d: 0.09, v: 0.5, f: 800, to: 400 });
    for (const x of [0.08, 0.3])
      K.tone({ t: t + L * x, f: 520, to: 340, d: 0.14, v: 0.14, wave: 0.125, wobble: 60 });
    K.noise({ t: t + L * 0.66, d: L * 0.34, v: 0.55, f: 900, to: 5200, q: 2 });
  },
  // a quick strummed tune
  Bard(K, t, L) {
    run(K, t, ["D5", "A5", "F5", "C6", "A5", "D6"], L / 7, { wave: 0.25, v: 0.11 });
    run(K, t, ["D4", "F4", "A4"], (L * 2) / 7, { wave: "triangle", v: 0.13 });
  },
  // a leap, a held breath, and a blade coming down
  Tactician(K, t, L) {
    K.tone({ t: t + L * 0.2, f: 150, to: 480, d: L * 0.3, v: 0.1, wave: 0.5 });
    K.noise({ t: t + L * 0.68, d: L * 0.3, v: 0.5, f: 5200, to: 900, q: 2 });
    K.tone({ t: t + L * 0.96, f: 2350, d: 0.28, v: 0.06, wave: 0.125 });
  },
  // a volley of arrows
  Wanderer(K, t, L) {
    for (let i = 0; i < 5; i++) {
      K.tone({ t: t + L * (0.12 + i * 0.12), f: 300, to: 140, d: 0.07, v: 0.24, wave: "triangle" });
      K.noise({ t: t + L * (0.14 + i * 0.12), d: L * 0.24, v: 0.4, f: 1600, to: 4200, q: 3 });
    }
  },
};

const SFX = {
  attack: (K, t, cls, L = 1) => (ATTACK[cls] || ATTACK.Wanderer)(K, t, L),
  // the blow lands
  hit(K, t) {
    K.noise({ t, d: 0.16, v: 0.55, f: 2200, to: 500 });
    K.tone({ t, f: 620, to: 180, d: 0.12, v: 0.13, wave: 0.5 });
    K.tone({ t, f: 210, to: 55, d: 0.2, v: 0.34, wave: "triangle" });
  },
  // ...on something much larger, which then comes apart
  bosshit(K, t) {
    K.tone({ t, f: 520, to: 110, d: 0.45, v: 0.15, wave: 0.5 });
    K.noise({ t, d: 0.5, v: 0.5, f: 1800, to: 350 });
    K.noise({ t, d: 0.9, v: 0.36, f: 900, to: 70, kind: "lowpass" });
    K.tone({ t, f: 150, to: 32, d: 0.8, v: 0.44, wave: "triangle" });
    for (let i = 0; i < 5; i++)
      K.noise({ t: t + 0.18 + i * 0.13, d: 0.12, v: 0.17, f: 500 - i * 60, to: 120 });
  },
  // a monster falls: a minor climb that ends on a bright major chord
  kill(K, t) {
    run(K, t, ["D5", "F5", "A5", "D6"], 0.075, { wave: 0.25, v: 0.13 });
    chord(K, t + 0.31, ["F#5", "A5", "D6"], { wave: 0.25, v: 0.085, d: 0.65 });
    K.tone({ t: t + 0.31, f: "D3", d: 0.6, v: 0.22, wave: "triangle" });
    run(K, t + 0.36, ["F#6", "A6", "D7"], 0.07, { wave: 0.125, v: 0.04 });
  },
  // a boss falls: three great chords, with drums under them
  boss(K, t) {
    [
      [0, 0.34, "Bb2", ["D4", "F4", "Bb4", "D5"]],
      [0.36, 0.34, "C3", ["E4", "G4", "C5", "E5"]],
      [0.72, 1.7, "D3", ["F#4", "A4", "D5", "F#5", "A5"]],
    ].forEach(([at, d, low, high]) => {
      chord(K, t + at, high, { wave: 0.5, v: 0.075, d, fall: false });
      K.tone({ t: t + at, f: low, d, v: 0.28, wave: "triangle", fall: false });
      K.noise({ t: t + at, d: 0.22, v: 0.24, f: 300, to: 60, kind: "lowpass" });
      K.noise({ t: t + at, d: 0.3, v: 0.06, f: 7000, kind: "highpass" });
    });
    run(K, t + 0.95, ["D6", "F#6", "A6", "D7", "A6", "D7"], 0.11, { wave: 0.125, v: 0.05, d: 0.3 });
  },
  // a new level: climbs through three chords to the top
  level(K, t) {
    [
      ["D4", "F4", "A4", "D5"],
      ["F4", "A4", "C5", "F5"],
      ["G4", "B4", "D5", "G5"],
    ].forEach((c, i) => run(K, t + i * 0.26, c, 0.065, { wave: 0.25, v: 0.12 }));
    chord(K, t + 0.8, ["A4", "D5", "F#5", "A5"], { wave: 0.5, v: 0.075, d: 1.1, fall: false });
    K.tone({ t: t + 0.8, f: "D3", d: 1.2, v: 0.26, wave: "triangle", fall: false });
    run(K, t + 0.85, ["A5", "D6", "F#6", "A6", "D7"], 0.09, { wave: 0.125, v: 0.055, d: 0.35 });
  },
  // a finished book: a page turns, and a quiet, satisfied tune
  finish(K, t) {
    K.noise({ t, d: 0.2, v: 0.13, f: 2200, to: 5200, q: 0.7 });
    run(K, t + 0.2, ["A4", "D5", "E5", "F#5", "A5"], 0.13, { wave: "triangle", v: 0.26, d: 0.35 });
    chord(K, t + 0.85, ["D5", "F#5", "A5", "D6"], { wave: 0.25, v: 0.06, d: 1.2 });
    K.tone({ t: t + 0.85, f: "D3", d: 1.2, v: 0.22, wave: "triangle" });
  },
  // each weapon's attack. at is when it lands, in seconds
  weapon(K, t, id, at) {
    const own = WEAPONS[id]?.snd; // class weapons bring their own sound: see classmoves.js
    if (own) return own(K, t, at);
    const end = t + at;
    if (id === "torch" || id === "dragonblade") {
      const big = id === "dragonblade";
      K.noise({ t: t + at * 0.3, d: at * 0.8, v: big ? 0.42 : 0.28, f: 500, to: big ? 1500 : 2200 });
      K.noise({ t: t + at * 0.35, d: at * 0.7, v: big ? 0.3 : 0.14, f: 260, to: 120, kind: "lowpass" });
      if (big) K.tone({ t: t + at * 0.25, f: 90, to: 150, d: at * 0.7, v: 0.2, wave: 0.25, wobble: 30 });
    } else if (id === "frost")
      run(K, t + at * 0.3, ["A6", "E6", "B6", "F#6", "C7", "G6"], at * 0.1, {
        wave: 0.125,
        v: 0.06,
        d: 0.18,
      });
    else if (id === "oak") {
      for (let i = 0; i < 6; i++)
        K.noise({ t: t + at * (0.2 + i * 0.12), d: 0.07, v: 0.3, f: 420 + i * 70, to: 200 });
      K.tone({ t: t + at * 0.2, f: 70, to: 120, d: at * 0.7, v: 0.22, wave: "triangle" });
    } else if (id === "quill") {
      for (let i = 0; i < 7; i++)
        K.noise({ t: t + at * (0.1 + i * 0.12), d: 0.05, v: 0.16, f: 3800 - (i % 2) * 1400, to: 2600 });
      K.noise({ t: end - 0.06, d: 0.14, v: 0.26, f: 700, to: 200 });
    } else if (id === "axe")
      for (let i = 0; i < 5; i++)
        K.noise({ t: t + at * (0.3 + i * 0.14), d: 0.08, v: 0.2 + i * 0.03, f: 900, to: 1700 });
    // the sword and the scythe cut the air twice, the scythe lower
    else
      for (const k of [0.5, 0.74])
        K.noise({
          t: t + at * k,
          d: 0.13,
          v: 0.34,
          f: id === "scythe" ? 1100 : 2600,
          to: id === "scythe" ? 3000 : 5600,
        });
  },
  // a companion joins in: a little of a monster's voice
  pet(K, t, id) {
    const [kind, p] = PET_VOICE[id] || GEAR_BY[id]?.voice || ["squeak", 1];
    VOICE[kind](
      { tone: (o) => K.tone({ ...o, v: o.v * 0.7 }), noise: (o) => K.noise({ ...o, v: o.v * 0.7 }) },
      t,
      p,
    );
  },
  // a whole set's finishing move: something gathers, rises, and strikes. at is when it lands, in seconds
  finisher(K, t, id, at) {
    K.noise({ t, d: at, v: 0.3, f: 90, to: 420, kind: "lowpass" });
    run(K, t + at * 0.12, ["D4", "F4", "A4", "D5", "F5", "A5", "D6"], (at * 0.8) / 7, {
      wave: 0.25,
      v: 0.09,
      d: 0.22,
    });
    K.tone({ t, f: 55, to: 110, d: at, v: 0.24, wave: "triangle", fall: false });
    const own = SETS.find((s) => s.id === id)?.snd;
    if (own) return own(K, t, at);
    const v = (k, kind, p) => VOICE[kind](K, t + at * k, p);
    if (id === "dragon") v(0.3, "dragon", 1);
    else if (id === "delver") [0.2, 0.4, 0.6].forEach((k, i) => v(k, "flutter", 1.1 + i * 0.15));
    else if (id === "grave") v(0.25, "moan", 0.8);
    else if (id === "storm")
      [0.4, 0.6, 0.76].forEach((k) => K.noise({ t: t + at * k, d: 0.4, v: 0.5, f: 1600, to: 90 }));
    else if (id === "tide") K.noise({ t: t + at * 0.2, d: at * 0.65, v: 0.4, f: 300, to: 1900 });
    else if (id === "royal")
      for (let i = 0; i < 12; i++)
        K.tone({ t: t + at * (0.2 + i * 0.055), f: 1900 + ((i * 370) % 900), d: 0.09, v: 0.05, wave: 0.125 });
    else if (id === "wild") [0.3, 0.45, 0.6].forEach((k) => v(k, "creak", 0.8));
    else [0.3, 0.46, 0.62].forEach((k) => K.noise({ t: t + at * k, d: 0.14, v: 0.34, f: 2600, to: 5600 }));
  },
  // putting gear on: a rustle and a bright click. Taking it off is softer and falls
  equip(K, t) {
    K.noise({ t, d: 0.09, v: 0.22, f: 1500, to: 3200 });
    run(K, t + 0.06, ["D5", "A5"], 0.055, { wave: 0.25, v: 0.11, d: 0.12 });
  },
  unequip(K, t) {
    K.noise({ t, d: 0.1, v: 0.18, f: 2200, to: 900 });
  },
  achievement(K, t) {
    run(K, t, ["A5", "D6"], 0.09, { wave: 0.25, v: 0.12, d: 0.3 });
    run(K, t + 0.2, ["F#6", "A6", "D7"], 0.05, { wave: 0.125, v: 0.05, d: 0.2 });
  },
  quest(K, t) {
    run(K, t, ["D5", "D5", "A5"], 0.11, { wave: 0.5, v: 0.11, d: 0.16 });
    chord(K, t + 0.33, ["F5", "D6"], { wave: 0.25, v: 0.08, d: 0.4 });
  },
  // practice: a word you knew, and one to see again (soft, not a buzzer)
  right: (K, t) => run(K, t, ["A5", "D6"], 0.075, { wave: 0.25, v: 0.12, d: 0.2 }),
  wrong: (K, t) => run(K, t, ["F4", "D4"], 0.13, { wave: "triangle", v: 0.24, d: 0.22 }),
  // a monster's own noise, by its key
  beast(K, t, who) {
    const [kind, p] = BEAST_VOICE[who] || ["growl", 1],
      even = (EVEN[kind] || 1) * (p < 0.75 ? 1.25 : 1),
      at = (play) => (o) => play({ ...o, v: o.v * even });
    VOICE[kind]({ tone: at(K.tone), noise: at(K.noise) }, t, p);
  },
  // a taste of the volume while setting it
  hello: (K, t) => run(K, t, ["D5", "A5", "D6"], 0.08, { wave: 0.25, v: 0.12 }),
};
// ---------- monster voices ----------
// One voice per kind of creature. p is how high it is: 1 is ordinary, 2 is small and shrill, 0.5 is huge.
// Bigger creatures also take longer over it.
const VOICE = {
  squeak(K, t, p) {
    for (let i = 0; i < 2; i++)
      K.tone({ t: t + i * 0.11, f: 1300 * p, to: 2000 * p, d: 0.08, v: 0.1, wave: 0.25, fall: false });
  },
  flutter(K, t, p) {
    for (let i = 0; i < 4; i++) K.noise({ t: t + i * 0.06, d: 0.05, v: 0.4, f: 900 * p, to: 500 * p });
    K.tone({ t: t + 0.1, f: 2500 * p, to: 1700 * p, d: 0.14, v: 0.09, wave: 0.125, wobble: 180 });
  },
  blob(K, t, p) {
    K.tone({ t, f: 170 * p, to: 430 * p, d: 0.13, v: 0.26, wave: 0.5, fall: false });
    K.tone({ t: t + 0.14, f: 390 * p, to: 200 * p, d: 0.17, v: 0.26, wave: "triangle" });
  },
  puff(K, t, p) {
    K.tone({ t, f: 330 * p, to: 500 * p, d: 0.07, v: 0.2, wave: "triangle" });
    K.noise({ t: t + 0.06, d: 0.3, v: 0.3, f: 2600 * p, to: 900 * p });
  },
  cackle(K, t, p) {
    [1, 1.25, 1.1, 0.9].forEach((x, i) =>
      K.tone({ t: t + i * 0.085, f: 430 * p * x, to: 330 * p * x, d: 0.07, v: 0.15, wave: 0.25 }),
    );
  },
  rattle(K, t, p) {
    [0, 0.05, 0.09, 0.17, 0.21, 0.29].forEach((x, i) =>
      K.tone({ t: t + x, f: (i % 2 ? 900 : 1250) * p, to: 700 * p, d: 0.035, v: 0.2, wave: "triangle" }),
    );
  },
  skitter(K, t, p) {
    for (let i = 0; i < 7; i++)
      K.noise({ t: t + i * 0.042, d: 0.02, v: 0.5, f: (i % 2 ? 3200 : 2300) * p, q: 5 });
    K.noise({ t: t + 0.3, d: 0.18, v: 0.22, f: 4200 * p, to: 2600 * p, q: 2 });
  },
  groan(K, t, p) {
    const d = 0.6 / Math.sqrt(p);
    K.tone({ t, f: 165 * p, to: 105 * p, d, v: 0.15, wave: 0.125, fall: false, wobble: 9 });
    K.tone({ t, f: 330 * p, to: 215 * p, d, v: 0.1, wave: "triangle", fall: false, wobble: 14 });
  },
  moan(K, t, p) {
    K.tone({ t, f: 390 * p, to: 640 * p, d: 0.36, v: 0.17, wave: "sine", fall: false, wobble: 22 });
    K.tone({ t: t + 0.32, f: 640 * p, to: 330 * p, d: 0.5, v: 0.17, wave: "sine", wobble: 26 });
  },
  growl(K, t, p) {
    const d = 0.42 / Math.sqrt(p);
    K.tone({ t, f: 120 * p, to: 88 * p, d, v: 0.2, wave: 0.125, fall: false, wobble: 26 * p });
    K.tone({ t, f: 243 * p, to: 170 * p, d, v: 0.11, wave: 0.25, fall: false, wobble: 34 * p });
    K.noise({ t, d, v: 0.25, f: 650 * p, to: 420 * p });
  },
  howl(K, t, p) {
    K.tone({ t, f: 300 * p, to: 590 * p, d: 0.24, v: 0.15, wave: 0.25, fall: false });
    K.tone({ t: t + 0.23, f: 590 * p, to: 410 * p, d: 0.6, v: 0.15, wave: 0.25, wobble: 11 });
  },
  hiss(K, t, p) {
    K.noise({ t, d: 0.5, v: 0.3, f: 5200 * p, to: 3300 * p, q: 1.5, fall: false });
    K.tone({ t, f: 210 * p, to: 150 * p, d: 0.3, v: 0.07, wave: 0.125 });
  },
  roar(K, t, p) {
    const d = 0.62 / Math.sqrt(p);
    K.tone({ t, f: 150 * p, to: 230 * p, d: d * 0.3, v: 0.2, wave: 0.25, fall: false });
    K.tone({ t: t + d * 0.28, f: 230 * p, to: 80 * p, d: d * 0.75, v: 0.22, wave: 0.25, wobble: 20 * p });
    K.noise({ t, d, v: 0.4, f: 900 * p, to: 330 * p });
  },
  creak(K, t, p) {
    for (let i = 0; i < 6; i++)
      K.tone({ t: t + i * (0.05 + i * 0.008), f: (300 + i * 38) * p, d: 0.03, v: 0.17, wave: 0.125 });
    K.noise({ t: t + 0.42, d: 0.09, v: 0.4, f: 700 * p, to: 300 * p });
  },
  chant(K, t, p) {
    [1, 1.059, 0.891].forEach((x, i) => {
      K.tone({ t: t + i * 0.19, f: 196 * p * x, d: 0.25, v: 0.13, wave: 0.25, fall: false, wobble: 4 });
      K.tone({ t: t + i * 0.19, f: 294 * p * x, d: 0.25, v: 0.09, wave: "triangle", fall: false });
    });
  },
  stone(K, t, p) {
    const d = 0.5 / Math.sqrt(p);
    K.noise({ t, d, v: 0.6, f: 420 * p, to: 230 * p, q: 1.5, fall: false });
    K.tone({ t: t + d * 0.8, f: 210 * p, to: 70 * p, d: 0.2, v: 0.32, wave: "triangle" });
    K.noise({ t: t + d * 0.8, d: 0.1, v: 0.45, f: 1100 * p, to: 400 * p });
  },
  clank(K, t, p) {
    for (const [x, f] of [
      [0, 820],
      [0.13, 640],
    ]) {
      K.tone({ t: t + x, f: f * p, d: 0.26, v: 0.1, wave: 0.125 });
      K.tone({ t: t + x, f: f * p * 1.51, d: 0.2, v: 0.08, wave: "sine" });
      K.noise({ t: t + x, d: 0.04, v: 0.35, f: 4200 * p });
    }
  },
  screech(K, t, p) {
    K.tone({ t, f: 1050 * p, to: 1750 * p, d: 0.11, v: 0.12, wave: 0.125, fall: false });
    K.tone({ t: t + 0.1, f: 1750 * p, to: 800 * p, d: 0.38, v: 0.13, wave: 0.125, wobble: 70 * p });
    K.noise({ t: t + 0.1, d: 0.3, v: 0.14, f: 3200 * p, to: 1700 * p });
  },
  crackle(K, t, p) {
    [0, 0.05, 0.13, 0.17, 0.26, 0.33, 0.38].forEach((x, i) =>
      K.noise({ t: t + x, d: 0.03, v: 0.5, f: (1500 + (i % 3) * 1100) * p, q: 2 }),
    );
    K.noise({ t, d: 0.5, v: 0.2, f: 700 * p, to: 1700 * p });
  },
  stare(K, t, p) {
    K.tone({ t, f: 415 * p, d: 0.7, v: 0.12, wave: "sine", fall: false });
    K.tone({ t, f: 440 * p, d: 0.7, v: 0.12, wave: "sine", fall: false });
    K.tone({ t: t + 0.2, f: 950 * p, to: 470 * p, d: 0.4, v: 0.07, wave: 0.125, wobble: 45 });
  },
  gurgle(K, t, p) {
    [210, 330, 180, 280, 150].forEach((f, i) =>
      K.tone({ t: t + i * 0.09, f: f * p, to: f * p * 1.6, d: 0.1, v: 0.24, wave: "triangle" }),
    );
    K.tone({ t, f: 110 * p, to: 78 * p, d: 0.6, v: 0.1, wave: 0.25, fall: false });
  },
  // the dead lords and vampires: a cold chord on an organ
  organ(K, t, p) {
    const d = 0.8 / Math.sqrt(p);
    [1, 1.189, 1.414].forEach((x) =>
      K.tone({ t, f: 294 * p * x, d, v: 0.075, wave: 0.5, fall: false, wobble: 3 }),
    );
    K.tone({ t, f: 147 * p, d, v: 0.16, wave: "triangle", fall: false });
  },
  dragon(K, t, p) {
    const d = 0.95 / Math.sqrt(p);
    K.noise({ t, d: 0.2, v: 0.25, f: 500 * p, to: 1500 * p, fall: false });
    K.tone({ t: t + 0.14, f: 250 * p, to: 78 * p, d, v: 0.2, wave: 0.125, wobble: 24 * p });
    K.tone({ t: t + 0.14, f: 376 * p, to: 112 * p, d, v: 0.12, wave: 0.25, wobble: 30 * p });
    K.noise({ t: t + 0.16, d, v: 0.45, f: 1700 * p, to: 330 * p });
  },
};
// Who speaks with which voice, and how high: "name:pitch". Names are the monsters' keys in art.js.
// A new monster needs a line here, or it falls back to a growl.
const SPEAKS = {
  squeak: "cave-rat:1 plague-rat:0.76",
  flutter: "cave-bat:1 blood-bat:0.78",
  blob: "green-slime:1 blue-slime:1.22 tar-slime:0.72 king-slime:0.5",
  puff: "sporeling:1 blue-cap:1.3",
  cackle: "goblin:1 goblin-archer:1.18 goblin-shaman:0.86 goblin-king:0.62 hedge-witch:1.45 imp:1.75",
  rattle: "skeleton:1 skeleton-archer:1.16 skeleton-guard:0.84 bone-mage:1.34 skeleton-lord:0.6",
  skitter: "grave-spider:1 skull-spider:0.82 brood-mother:0.55",
  groan: "zombie:1 plague-doctor:1.35 witherwood:0.7 old-treant:0.5",
  gurgle: "drowned:1 deep-horror:0.72 abyss-horror:0.55",
  moan: "ghost:1 wraith:0.8 phantom:1.22 frost-wraith:1.45",
  growl: "grey-wolf:1.2 dire-wolf:0.9 hellhound:0.72 mimic:1.5 gilded-mimic:1.75",
  howl: "werewolf:1",
  hiss: "grass-serpent:1.15 marsh-serpent:0.9 basilisk:0.7 hydra:0.5",
  roar: "orc:1.25 orc-raider:1.4 orc-warlord:0.8 cave-troll:0.95 frost-troll:1.08 minotaur:0.88 cyclops:0.7 mountain-giant:0.5 labyrinth-king:0.6 arch-demon:0.42",
  creak: "twigling:1.3",
  chant:
    "orc-warlock:0.8 cultist:1 dragon-cultist:1.12 dragon-priest:0.9 jade-priest:1.25 lich:0.7 plague-lich:0.62 high-priest:0.5",
  stone: "gargoyle:1.25 stone-golem:0.85 ice-golem:1.1 crystal-golem:1.5 furnace-golem:0.7",
  clank: "haunted-armor:1 blood-knight:1.15 death-knight:0.72 dragon-knight:0.86",
  screech: "harpy:1 snow-harpy:1.2 raven-lord:0.62 green-wyvern:0.76 frost-wyvern:0.88 storm-wyvern:0.69",
  crackle: "fire-elemental:0.8 frost-elemental:1.5 storm-elemental:1.1",
  stare: "watcher:1 void-watcher:0.72",
  organ: "vampire:1 vampire-bride:1.33 vampire-lord:0.7 reaper:0.5 arch-lich:0.6",
  dragon:
    "green-dragon:1.2 white-dragon:1.35 bone-dragon:1.06 storm-dragon:1.12 black-dragon:0.92 shadow-dragon:0.84 ancient-red:0.66 elder-wyrm:0.52",
};
// Some kinds of sound seem louder than others. These bring them to about the same level.
const EVEN = { flutter: 2.1, skitter: 2.4, creak: 2, crackle: 1.8, puff: 1.3, blob: 0.75, stone: 1.2 };
const PET_VOICE = {
  slimelet: ["blob", 1.7],
  cat: ["hiss", 1.6],
  bat: ["squeak", 1.3],
  raven: ["screech", 1.2],
  mimic: ["growl", 1.5],
  wisp: ["moan", 2],
  drake: ["crackle", 1.3],
  owl: ["howl", 1.7],
};
const BEAST_VOICE = {};
for (const kind in SPEAKS)
  for (const x of SPEAKS[kind].split(" ")) {
    const [who, p] = x.split(":");
    BEAST_VOICE[who] = [kind, +p];
  }

// Tiny sounds for pressing things. The first four take turns, so tapping around never repeats one note.
const TAPS = [
  (K, t) => K.tone({ t, f: "D5", d: 0.05, v: 0.13, wave: "triangle" }),
  (K, t) => K.tone({ t, f: "F5", d: 0.045, v: 0.12, wave: "triangle" }),
  (K, t) => {
    K.noise({ t, d: 0.02, v: 0.16, f: 2600, q: 2 });
    K.tone({ t, f: "A4", d: 0.05, v: 0.12, wave: "triangle" });
  },
  (K, t) => K.tone({ t, f: "C5", to: "D5", d: 0.05, v: 0.13, wave: "triangle" }),
];
// Changing tabs: like a page being set down.
const TAB_TAP = (K, t) => {
  K.noise({ t, d: 0.05, v: 0.14, f: 1500, to: 3000 });
  K.tone({ t: t + 0.02, f: "A4", d: 0.06, v: 0.12, wave: "triangle" });
};

// How long the music steps back for each of the bigger sounds.
const DUCK = { kill: 1.2, boss: 2.6, bosshit: 1, level: 2.2, finish: 2.2 };

// ---------- the music: "The Long Night" ----------
// Thirty-two bars in D minor. Each bar is [chord, melody], and a melody is notes with their length in eighths ("R" rests).
const SONG_BPM = 88;
const CHORDS = {
  Dm: ["D3", "F3", "A3", "D4"],
  Bb: ["Bb2", "D3", "F3", "Bb3"],
  Gm: ["G2", "Bb3", "D4", "G4"],
  A: ["A2", "C#3", "E3", "A3"],
  Eb: ["Eb3", "G3", "Bb3", "Eb4"],
  C: ["C3", "E3", "G3", "C4"],
  F: ["F2", "A3", "C4", "F4"],
};
const SONG = [
  // the watch begins
  ["Dm", "A4:3 D5:1 F5:4"],
  ["Bb", "F5:2 D5:4 Bb4:2"],
  ["Gm", "G4:3 Bb4:1 D5:4"],
  ["A", "C#5:4 E5:2 C#5:2"],
  ["Dm", "A4:3 D5:1 F5:2 A5:2"],
  ["Bb", "Bb5:3 A5:1 F5:4"],
  ["Eb", "G5:3 F5:1 Eb5:4"],
  ["A", "E5:2 C#5:2 A4:4"],
  // the march
  ["Dm", "D5:2 A5:4 F5:2"],
  ["C", "E5:3 F5:1 G5:4"],
  ["Bb", "F5:3 D5:1 Bb4:4"],
  ["A", "C#5:2 E5:2 A5:4"],
  ["Gm", "Bb5:3 A5:1 G5:4"],
  ["Dm", "F5:3 E5:1 D5:4"],
  ["A", "E5:2 A5:2 C#5:4"],
  ["Dm", "D5:6 R:2"],
  // a light on the hill
  ["F", "C5:2 F5:2 A5:4"],
  ["C", "G5:3 E5:1 C5:4"],
  ["Gm", "Bb4:2 D5:2 G5:4"],
  ["Dm", "F5:3 E5:1 D5:4"],
  ["Bb", "D5:2 F5:2 Bb5:4"],
  ["F", "A5:3 G5:1 F5:4"],
  ["Eb", "G5:2 Bb5:2 G5:4"],
  ["A", "A5:4 E5:4"],
  // embers
  ["Dm", "D5:6 R:2"],
  ["F", "A4:6 R:2"],
  ["Bb", "Bb4:4 D5:4"],
  ["Gm", "G4:6 R:2"],
  ["Dm", "F5:6 R:2"],
  ["Bb", "D5:6 R:2"],
  ["A", "C#5:4 E5:4"],
  ["A", "A4:6 R:2"],
];
const STEP = 60 / SONG_BPM / 2; // one eighth note

// The melody by step: step number -> [note, length].
const TUNE = {};
SONG.forEach(([, m], bar) => {
  let at = bar * 8;
  for (const x of m.split(" ")) {
    const [n, l] = x.split(":");
    if (n !== "R") TUNE[at] = [n, +l];
    at += +l;
  }
});

// The band: four layers that fade in and out, so one piece suits every screen.
function band(ctx, out) {
  const K = soundKit(ctx, out),
    layer = {};
  // the melody and the plucked notes echo, as if in a stone hall
  const echo = ctx.createDelay(1),
    again = ctx.createGain(),
    wet = ctx.createGain(),
    soft = ctx.createBiquadFilter();
  echo.delayTime.value = STEP * 1.5;
  again.gain.value = 0.34;
  wet.gain.value = 0.38;
  soft.type = "lowpass";
  soft.frequency.value = 2400;
  echo.connect(soft).connect(again).connect(echo);
  soft.connect(wet).connect(out);
  for (const n of ["lead", "pluck", "bass", "drum", "choir"]) {
    layer[n] = ctx.createGain();
    layer[n].connect(out);
    if (n === "lead" || n === "pluck") layer[n].connect(echo);
  }
  return {
    layer,
    // everything that starts on one eighth note
    play(step, t) {
      const at = step % (SONG.length * 8),
        bar = Math.floor(at / 8),
        i = at % 8,
        c = CHORDS[SONG[bar][0]],
        embers = bar >= 24;
      const m = TUNE[at];
      if (m)
        K.tone({
          t,
          f: m[0],
          d: m[1] * STEP * 0.95,
          v: 0.13,
          wave: 0.25,
          fall: false,
          wobble: m[1] > 2 ? 4 : 0,
          dest: layer.lead,
        });
      // plucked chord notes, up and back down
      if (!embers || i % 2 === 0)
        K.tone({
          t,
          f: pitch(c[[0, 1, 2, 3, 2, 1, 2, 1][i]]) * 2,
          d: STEP * 1.1,
          v: 0.055,
          wave: 0.125,
          dest: layer.pluck,
        });
      const low = pitch(c[0]) / (c[0].endsWith("3") ? 2 : 1);
      if (embers ? i === 0 : [0, 3, 4, 6].includes(i)) {
        const f = i === 6 ? low * 2 : low,
          d = embers ? STEP * 7 : STEP * (i === 0 ? 2.6 : i === 4 ? 1.8 : 0.9);
        K.tone({ t, f, d, v: 0.24, wave: "triangle", fall: false, dest: layer.bass });
        // the same line an octave up and quieter, because a phone's speaker can't play the low one
        K.tone({ t, f: f * 2, d, v: 0.045, wave: 0.5, fall: false, dest: layer.bass });
      }
      // a low held chord, only heard when a boss is waiting
      if (i === 0)
        for (const n of c.slice(1))
          K.tone({ t, f: n, d: STEP * 7.8, v: 0.045, wave: 0.5, fall: false, dest: layer.choir });
      if (embers) return;
      if (i === 0 || i === 4 || (i === 3 && bar % 2)) {
        K.tone({ t, f: 120, to: 42, d: 0.16, v: 0.3, wave: "triangle", dest: layer.drum });
        K.noise({ t, d: 0.03, v: 0.06, f: 900, dest: layer.drum });
      }
      if (i === 2 || i === 6) K.noise({ t, d: 0.12, v: 0.11, f: 1700, to: 1100, dest: layer.drum });
      if (i % 2 === 1) K.noise({ t, d: 0.025, v: 0.035, f: 8000, kind: "highpass", dest: layer.drum });
    },
  };
}
// How loud each layer is: at rest on most screens, in full on Home when a monster is waiting, and heavier for a boss.
const MOODS = {
  calm: { lead: 0.55, pluck: 0.9, bass: 0.7, drum: 0, choir: 0 },
  battle: { lead: 0.9, pluck: 0.8, bass: 1, drum: 0.8, choir: 0 },
  boss: { lead: 1, pluck: 0.7, bass: 1.1, drum: 1.1, choir: 1 },
};
function moodNow() {
  if (tab !== "home" || rBeast) return "calm";
  const now = activeBook(),
    foe = now && foeAt(now[0], beaten(now[1]));
  return !foe ? "calm" : foe[3] ? "boss" : "battle";
}

// ---------- playing it ----------
let snd = null; // {ctx, kit, tapKit, gain, duck, band...}: made on the first tap once anything is turned up
function soundOn() {
  if (!anySound()) return null;
  if (!snd) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    // on an iPhone: respect the silent switch, and mix with whatever else is playing instead of stopping it
    try {
      if (navigator.audioSession) navigator.audioSession.type = "ambient";
    } catch (_) {}
    const ctx = new AC(),
      limit = ctx.createDynamicsCompressor(),
      duck = ctx.createGain(),
      gain = {};
    limit.connect(ctx.destination);
    duck.connect(limit);
    for (const k in vol) {
      gain[k] = ctx.createGain();
      gain[k].gain.value = k === "music" ? 0 : gainOf(k);
      gain[k].connect(k === "music" ? duck : limit);
    }
    snd = {
      ctx,
      gain,
      duck,
      kit: soundKit(ctx, gain.effects),
      tapKit: soundKit(ctx, gain.taps),
      band: band(ctx, gain.music),
      step: 0,
      next: 0,
      timer: null,
    };
  }
  if (snd.ctx.state !== "running" && !document.hidden) snd.ctx.resume().catch(() => {});
  return snd;
}

// Play a sound effect by name. Anything after the name is passed to it. Sound must never break the app, so errors stop here.
let sfxAt = 0; // when the last effect played
function sfx(name, ...more) {
  if (!vol.effects) return;
  sfxAt = Date.now();
  try {
    const s = soundOn();
    if (!s || document.hidden) return;
    const t = s.ctx.currentTime + 0.02;
    SFX[name](s.kit, t, ...more);
    if (DUCK[name]) {
      s.duck.gain.cancelScheduledValues(t);
      s.duck.gain.setTargetAtTime(0.22, t, 0.05);
      s.duck.gain.setTargetAtTime(1, t + DUCK[name], 0.5);
    }
  } catch (_) {}
}

// Play the small sound of a button. It waits an instant first: if the press set off an effect, such as an attack,
// the tap stays quiet so the two don't pile up.
let tapN = 0;
addEventListener("click", (e) => {
  const b = e.target.closest?.("button, summary, a");
  if (!b || !vol.taps) return;
  setTimeout(() => {
    if (Date.now() - sfxAt < 60) return;
    try {
      const s = soundOn();
      if (s) (b.dataset.tab ? TAB_TAP : TAPS[tapN++ % TAPS.length])(s.tapKit, s.ctx.currentTime + 0.01);
    } catch (_) {}
  });
});

// Keeps the music going: every tenth of a second, line up the notes for the next half second.
function musicTick() {
  const s = snd;
  if (!s || s.ctx.state !== "running") return;
  const now = s.ctx.currentTime;
  if (s.next < now) s.next = now + 0.1;
  while (s.next < now + 0.5) {
    if (s.step % 8 === 0) {
      const m = MOODS[moodNow()];
      for (const n in m) s.band.layer[n].gain.setTargetAtTime(m[n], s.next, 0.6);
    }
    s.band.play(s.step, s.next);
    s.step = (s.step + 1) % (SONG.length * 8);
    s.next += STEP;
  }
}
// Make everything match the sliders: set the volumes, and start or stop the music.
function soundApply() {
  try {
    const s = soundOn();
    if (!s) {
      if (snd) {
        clearInterval(snd.timer);
        snd.timer = null;
        snd.ctx.suspend();
      }
      return;
    }
    for (const k in vol) s.gain[k].gain.setTargetAtTime(gainOf(k), s.ctx.currentTime, 0.08);
    if (!vol.music) {
      clearInterval(s.timer);
      s.timer = null;
    } else if (!s.timer) {
      s.step = 0;
      s.timer = setInterval(() => {
        try {
          musicTick();
        } catch (_) {}
      }, 100);
    }
  } catch (_) {}
}
// Phones only allow sound after a tap, so it starts, or picks up again, with the next one.
for (const kind of ["touchend", "click"])
  document.addEventListener(
    kind,
    () => {
      if (anySound() && (!snd || snd.ctx.state !== "running")) soundApply();
    },
    { capture: true, passive: true },
  );
// Quiet when the app is in the background.
document.addEventListener("visibilitychange", () => {
  if (!snd) return;
  if (document.hidden) snd.ctx.suspend().catch(() => {});
  else soundOn();
});
