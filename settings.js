// The Settings page: colors, sound, music, sync, backups and About. It opens from the gear at the end of the tab bar.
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
  paint(
    document.getElementById("setSound"),
    setChoice(
      "sound",
      [
        ["off", "Off"],
        ["on", "On"],
      ],
      rSound ? "on" : "off",
    ),
  );
  paint(
    document.getElementById("setMusic"),
    setChoice(
      "music",
      [
        ["off", "Off"],
        ["soft", "Soft"],
        ["on", "On"],
      ],
      rMusic,
    ),
  );
}

// Opens Settings at one section, such as "cloud" or "backup".
function openSettings(section) {
  document.querySelector('.tabs [data-tab="settings"]').click();
  document.getElementById(section)?.scrollIntoView({ block: "start" });
}

// The choices above: data-set says which setting, and data-v the new value.
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-set]");
  if (!t) return;
  if (t.dataset.set === "theme") {
    theme = t.dataset.v;
    try {
      localStorage.setItem(LS_THEME, theme);
    } catch (_) {}
    applyTheme();
  } else if (t.dataset.set === "music") {
    rMusic = t.dataset.v;
    try {
      localStorage.setItem("reading-music", rMusic);
    } catch (_) {}
    musicApply();
  } else {
    rSound = t.dataset.v === "on";
    try {
      localStorage.setItem("reading-sound", rSound ? "1" : "0");
    } catch (_) {}
    if (rSound) sfx("hello");
    else musicApply();
  }
  renderSettings();
});
