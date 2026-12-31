// The Settings page: colors, sound, music, sharing, sync, backups and About. It opens from the gear at the end of the tab bar.
// Its boxes are written out in index.html. Sync is filled in by cloud.js, and backups are handled by backup.js.
// Loaded before the main script; uses its globals.

// ---------- light and dark ----------
// The choice is kept on this device: "dark" (the usual look), "light", or "auto" to match the phone.
// A short script at the top of index.html applies it before anything is drawn, so the wrong colors never flash.
const LS_THEME = "reading-theme";
let theme = "dark";
try {
  const t = localStorage.getItem(LS_THEME);
  if (["light", "auto"].includes(t)) theme = t;
} catch (_) {}
const phoneIsDark = matchMedia("(prefers-color-scheme: dark)");

// Sets data-theme on the page, which switches the colors in light.css, and the color of the browser's own bar.
function applyTheme() {
  const look = theme === "auto" ? (phoneIsDark.matches ? "dark" : "light") : theme;
  document.documentElement.dataset.theme = look;
  document.querySelector('meta[name="theme-color"]').content = look === "light" ? "#e9ebf6" : "#141936";
}
applyTheme();
phoneIsDark.addEventListener("change", applyTheme);

// ---------- the page ----------
// Two or three choices side by side: [value, label] pairs, with the current one pressed.
const setChoice = (name, options, now) =>
  options
    .map(
      ([v, label]) =>
        `<button type="button" data-set="${name}" data-v="${v}" aria-pressed="${v === now}">${label}</button>`,
    )
    .join("");

// Draws the parts of the page that change.
function renderSettings() {
  paint(
    document.getElementById("setTheme"),
    setChoice(
      "theme",
      [
        ["dark", "Dark"],
        ["light", "Light"],
        ["auto", "Match phone"],
      ],
      theme,
    ),
  );
  for (const k in vol) drawVolume(k);
}

// Puts one volume slider and the number beside it in line with the setting.
function drawVolume(k) {
  const s = document.getElementById("vol-" + k);
  s.value = vol[k];
  s.style.setProperty("--at", vol[k] + "%"); // how much of the bar is filled
  document.getElementById("volN-" + k).textContent = vol[k] ? vol[k] + "%" : "Off";
}

// Dragging a volume slider: the change is heard right away, and letting go plays a sample.
document.getElementById("volumes").addEventListener("input", (e) => {
  const k = e.target.dataset.vol;
  if (!k) return;
  vol[k] = +e.target.value;
  drawVolume(k);
  soundApply();
  try {
    localStorage.setItem(LS_VOL, JSON.stringify(vol));
  } catch (_) {}
});
document.getElementById("volumes").addEventListener("change", (e) => {
  const k = e.target.dataset.vol;
  if (k === "effects") sfx("hello");
  if (k === "taps" && vol.taps) {
    const s = soundOn();
    if (s) TAPS.forEach((f, i) => f(s.tapKit, s.ctx.currentTime + 0.05 + i * 0.13));
  }
});

// Opens Settings at one section, such as "cloud" or "backup".
function openSettings(section) {
  document.querySelector('.tabs [data-tab="settings"]').click();
  document.getElementById(section)?.scrollIntoView({ block: "start" });
}

// ---------- sharing the app ----------
const APP_URL = "https://cwrig1014.github.io/reading-tracker-app/";

// Opens the phone's own share menu with a message and the app's link. Where there isn't one, it copies them instead.
async function shareApp(text) {
  try {
    if (navigator.share) return await navigator.share({ text, url: APP_URL });
  } catch (e) {
    if (e.name === "AbortError") return; // they closed the menu
  }
  try {
    await navigator.clipboard.writeText(`${text} ${APP_URL}`);
    toast("Copied. Paste it in a message to a friend.");
  } catch (_) {
    toast("The link is " + APP_URL);
  }
}
document
  .getElementById("shareBtn")
  .addEventListener("click", () =>
    shareApp("Try Reading Log. It tracks your books and turns your reading into a pixel RPG."),
  );

// The color choices: data-v is the new value.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-set]");
  if (!t) return;
  theme = t.dataset.v;
  try {
    localStorage.setItem(LS_THEME, theme);
  } catch (_) {}
  applyTheme();
  renderSettings();
});
