// Scanning a book's barcode with the camera, in the Add form and the first-run guide. The number can be typed in too.
// Loaded before main.js. The reader itself, barcode.js, is only fetched the first time someone scans.
// Pictures from the camera are looked at on the phone and never kept or sent.
const SCAN_SRC = "barcode.js?v=c0d88c5d1c";

// ---------- the number ----------
// Turns what was scanned or typed into a 13-digit ISBN, or "" if it isn't a valid one. Old 10-digit numbers work too.
function isbnOf(v) {
  let s = String(v || "")
    .toUpperCase()
    .replace(/[^0-9X]/g, "");
  const check13 = (t) => (10 - ([...t].reduce((a, c, i) => a + c * (i % 2 ? 3 : 1), 0) % 10)) % 10;
  if (/^\d{9}[\dX]$/.test(s)) {
    if ([...s].reduce((a, c, i) => a + (c === "X" ? 10 : +c) * (10 - i), 0) % 11) return "";
    s = "978" + s.slice(0, 9);
    s += check13(s);
  }
  return /^97[89]\d{10}$/.test(s) && check13(s.slice(0, 12)) === +s[12] ? s : "";
}

// ---------- the camera ----------
//   scanDone   called with the ISBN      scanCam   the camera while it's on      scanLast  the last number read
let scanDone = null,
  scanCam = null,
  scanLast = "",
  scanLoad = null;

const loadReader = () =>
  (scanLoad =
    scanLoad ||
    new Promise((ok, no) => {
      const s = document.createElement("script");
      s.src = SCAN_SRC;
      s.onload = ok;
      s.onerror = () => {
        s.remove();
        scanLoad = null;
        no(new Error("load"));
      };
      document.head.append(s);
    }));

// Opens the scanner, and calls done(isbn) once a book's number is read or typed.
function openScan(done) {
  let d = document.getElementById("scan");
  if (!d) {
    d = document.createElement("dialog");
    d.id = "scan";
    d.setAttribute("aria-label", "Scan a barcode");
    d.innerHTML = `<div class="scanview" hidden><video playsinline muted></video><i aria-hidden="true"></i></div>
      <p class="scansay" role="status"></p>
      <form class="scanform" novalidate><label class="f">Or type the number under the barcode<input id="scanNo" inputmode="numeric" autocomplete="off" maxlength="20" placeholder="978…"></label><button class="btn" type="submit">Look up</button></form>
      <button class="btn ghost" type="button" data-scan="close">Cancel</button>`;
    document.body.append(d);
    d.addEventListener("close", stopScan);
    d.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = isbnOf(document.getElementById("scanNo").value);
      if (n) gotScan(n);
      else scanSay("That isn't a full book number. It has 13 digits, or 10 on older books.");
    });
  }
  scanDone = done;
  scanLast = "";
  document.getElementById("scanNo").value = "";
  scanSay("Starting the camera…");
  d.showModal();
  document.activeElement?.blur(); // no keyboard until they want to type
  startScan(d);
}
const scanSay = (t) => (document.querySelector("#scan .scansay").textContent = t);

async function startScan(d) {
  const view = d.querySelector(".scanview"),
    video = d.querySelector("video");
  view.hidden = true;
  let cam;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("none");
    [cam] = await Promise.all([
      navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
      }),
      loadReader(),
    ]);
    if (!d.open) return cam.getTracks().forEach((t) => t.stop()); // closed while it was starting
    scanCam = cam;
    video.srcObject = cam;
    await video.play();
  } catch (e) {
    cam?.getTracks().forEach((t) => t.stop());
    scanCam = null;
    if (d.open)
      scanSay(
        e.name === "NotAllowedError"
          ? "The camera is blocked for this app. Allow it in your phone's settings, or type the number."
          : e.message === "load"
            ? "Couldn't load the scanner. Check your connection, or type the number."
            : "There's no camera to use here. Type the number instead.",
      );
    return;
  }
  view.hidden = false;
  scanSay("Point at the barcode on the back of the book.");
  const c = document.createElement("canvas"),
    x = c.getContext("2d", { willReadFrequently: true });
  // looks at the middle of the picture a few times a second. Two readings must agree, so a blurry misread doesn't count
  const look = () => {
    if (scanCam !== cam) return;
    const w = video.videoWidth,
      h = video.videoHeight;
    if (w && h) {
      const cw = Math.round(w * 0.92),
        ch = Math.round(h * 0.6);
      c.width = cw;
      c.height = ch;
      x.drawImage(video, (w - cw) / 2, (h - ch) / 2, cw, ch, 0, 0, cw, ch);
      const n = BarcodeReader.read(x.getImageData(0, 0, cw, ch));
      if (n && n === scanLast) {
        const book = isbnOf(n);
        if (book) return gotScan(book);
        scanSay("That's a store code. Look for the barcode whose number starts with 978.");
      }
      scanLast = n || scanLast;
    }
    setTimeout(look, 120);
  };
  look();
}

// Turns the camera off.
function stopScan() {
  scanCam?.getTracks().forEach((t) => t.stop());
  scanCam = null;
  const v = document.querySelector("#scan video");
  if (v) v.srcObject = null;
}

function gotScan(isbn) {
  const f = scanDone;
  scanDone = null;
  document.getElementById("scan").close();
  navigator.vibrate?.(40);
  f?.(isbn);
}
// the phone was locked, or another app was opened
document.addEventListener("visibilitychange", () => {
  if (document.hidden) document.getElementById("scan")?.close();
});

// A note when the book is already in the log.
function alreadyHere(m) {
  const b = inLog(m)?.[1],
    where = { reading: "you're reading it now", want: "it's in Up next", done: "you've finished it" };
  return b ? ` You already have this one: ${where[b.status] || "you stopped reading it"}.` : "";
}

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-scan]")?.dataset.scan;
  if (a === "close") document.getElementById("scan").close();
  else if (a === "add") openScan(scanForForm);
  else if (a === "guide") openScan(guideScan);
});

// Fills in the Add form from a scanned book.
async function scanForForm(isbn) {
  const hint = document.getElementById("lookupHint"),
    btn = document.getElementById("scanBtn");
  lookupCtl?.abort();
  document.getElementById("matches").innerHTML = "";
  btn.disabled = true;
  hint.textContent = "Looking it up…";
  try {
    const m = await lookupISBN(isbn);
    if (m) fillFrom(m);
    hint.textContent = m
      ? "Filled in from the barcode." + alreadyHere(m)
      : "That book isn't in the library's records. Type the title instead.";
  } catch (e) {
    hint.textContent = SRC_ERR[e.code] || SRC_ERR.down;
  }
  btn.disabled = false;
}
