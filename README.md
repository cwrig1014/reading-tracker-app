# Reading Log

A reading log that turns books into battles. Log the page you're on, and you hit the monster guarding that part of the book.

**Use it:** https://cwrig1014.github.io/reading-tracker-app/

## Put it on your phone

It installs from the browser, with no app store. Afterwards it opens from its own icon, fills the screen, and works without a connection.

**iPhone or iPad**

1. Open the link above in **Safari**.
2. Tap the **Share** button (a square with an arrow pointing up). If you don't see it, tap **•••** first.
3. Tap **Add to Home Screen**. You may need to scroll down or tap **More**.
4. Leave **Open as Web App** on if you see it, then tap **Add**.
5. Open **Reading Log** from its new icon, and use the icon from then on. Safari keeps a separate log.

**Android**

1. Open the link in **Chrome**.
2. Tap **Add to Home Screen** on the welcome screen, or open the **⋮** menu and choose **Add to Home screen** or **Install app**.
3. Open it from its new icon.

**Computer:** in Chrome or Edge, click the install icon at the right end of the address bar. It also works in any browser without installing.

To use one log on several devices, turn on **Settings → Sync across devices** and sign in with the same Google account on each. New versions arrive by themselves when you open the app online.

## Add friends

Open **Friends**, sign in with Google, and pick a name. Send your code to a friend, or type in theirs. Once they accept, you see each other's hero, level, XP, streak, reading totals, current book (you can turn that off) and recommendations. Email, notes, words and the rest of the library are never shared.

## About the code

It is a static site: plain JavaScript, HTML and CSS, with no framework and nothing to build. No account is needed and there is no tracking.

## Where to find things

| File | What it does |
|---|---|
| `index.html` | The page: empty boxes for each screen, the Add form, and the order the files load in |
| `main.js` | The log itself, saving, Up next, Stats, and what most buttons do. **Start here.** |
| `rpg.js` | The game: XP, levels, monsters, quests, achievements, the bestiary, and the Home screen |
| `timer.js` | The reading timer, reading speed, and the time left in a book |
| `moves.js` | What gear does in battle: weapon attacks, companions, and the sets' finishing moves |
| `classmoves.js` | The same for the class gear, starting with the Silver sets |
| `bronzemoves.js`, `goldmoves.js`, `mythicmoves.js`, `secondmoves.js` | The attacks and finishing moves of the other class sets, grander as they get rarer. The last has the second Bronze, Silver and Gold sets |
| `quotes.js` | Saved quotes, and their page beside Words |
| `import.js` | Bringing books from a Goodreads export |
| `scan.js` | The barcode scanner. `barcode.js` is the reader it loads, built from ZXing with `src/barcode-entry.js` |
| `words.js` | The Words page in Journal, and practice cards |
| `library.js` | The Library: shelf, covers and list, with search, filters and sorting |
| `shell.js` | The banner and tab icons, and test mode |
| `ease.js` | Undo messages, pinned books, and the next book in a series |
| `backup.js` | Backup and restore |
| `settings.js` | The Settings page, with light and dark colors |
| `sources.js` | Look-ups: Open Library, Wiktionary and Wikipedia |
| `guide.js` | The first-run guide: picking a first book, setting it up, and the tip in the first battle |
| `host.js` | Saving on the phone, finding covers, the install steps and backup reminders |
| `cloud.js` | Optional sync |
| `social.js` | The Friends tab: codes, requests, and what friends see |
| `medals.js` | Achievements: the list, their pictures and frames, and their page on Hero |
| `closeup.js` | The close-up view of a look, a piece of gear, a monster or an achievement |
| `gearmenu.js` | The pop-up with every piece of one kind, opened from a slot beside the hero |
| `classgear.js` | Each class's seven sets of gear, the colors they can have, and the newer companions |
| `pets.js` | The companions’ pictures and animation, made by a drawing script |
| `gear.js` | The gear on the Hero tab: every hat, robe, weapon and companion, how each is earned, and dressing the hero |
| `fx.js` | Battle and level-up scenes |
| `sound.js` | Sound effects and music, made on the spot by a tiny synthesizer |
| `art.js`, `anim.js`, `field.js`, `gearfit.js` | Pictures, written as long strings of text |
| `sw.js` | Makes the app work offline |
| `firebase.js` | Google's Firebase library, bundled. Not meant to be read; its source is `src/fb-entry.js` |
| `*.css` | The look. `main.css` is the base, and the others build on it in the order `index.html` lists them. `light.css` holds light mode, and `grim.css` holds the dark fantasy colors and the pixel frames for both modes |

## How it works

1. The log is two plain objects: `books` and `words`. The top of `main.js` lists what a book holds, and the top of `words.js` does the same for a word.
2. `render()` draws the open tab from them.
3. A button carries its action, such as `data-act="start"`. One click handler per file reads it and changes the log.
4. Then `render()` runs again, and `persist(id)` saves that book.

The game is never stored. `rpgState()` works it out from the log each time, so correcting a page also corrects your XP. Only which monster lives in each book, and what has already been announced, is remembered.

Short names used throughout: `b` is a book, `id` its key, `w` a word, `k` a day such as `"2026-12-31"`, `h` a piece of HTML being built, and `el` an element on the page.

## Changing it

- Edit a file, then **change the version (`V`) in `sw.js`**, or phones keep showing the old copy.
- A push to `main` updates the live site within a few minutes.
- To try it on a computer, run `python3 -m http.server` in this folder and open http://localhost:8000.
- **Monsters are remembered by their place in `BEASTS` (`art.js`).** Add new ones at the end, and never remove or reorder them.
- `preview.png` is the picture shown when someone shares the link.
- To add an achievement, add a line in `achievements()` and a 14 by 14 picture in `MEDAL_PICS` (`medals.js`). Its grade (1 bronze to 4 mythic) picks the frame. Never change an existing id. When adding several at once, raise `ACH_SET` so people get one message about them.
- To add gear, add an entry to `GEAR` (`gear.js`). It then fits every hero by itself. Gear for one class goes in `CLASS_GEAR` (`classgear.js`). Keep the ids of existing pieces.
- Text from people or websites must go through `esc()` before it is placed in a page.
- To rebuild `firebase.js`: `npm i firebase esbuild`, then `npx esbuild src/fb-entry.js --bundle --minify --format=iife --target=safari15,chrome100 --outfile=firebase.js`

## Where the data goes

- Each person's log stays in their own browser (localStorage, with a second copy and cover photos in IndexedDB).
- Looking up a book or word sends only that title, author or word to Open Library, Wiktionary (also through dictionaryapi.dev) or Wikipedia. All are free and need no key.
- Sync is optional. It uses Google sign-in and Cloud Firestore, and `firestore.rules` lets each person reach only their own log.
- Friends is optional too. It stores a card (`profiles`), a friend code (`codes`) and friendships (`friends`). Only accepted friends can read a card, and codes can't be listed. **A change to `firestore.rules` has to be published in the Firebase console**; pushing the file doesn't do it.
- The Firebase settings in `cloud.js` are public by design; the rules are what protect the data.

## Credits

Book details and covers: Open Library. Definitions: Wiktionary (CC BY-SA). Summaries: Wikipedia (CC BY-SA). Fonts: Figtree and VT323, under the SIL Open Font License (see `fonts/LICENSES.txt`). Firebase JS SDK: Apache License 2.0 (https://github.com/firebase/firebase-js-sdk). Barcode reader: ZXing for JavaScript, Apache License 2.0 (https://github.com/zxing-js/library, `src/ZXING-LICENSE.txt`).
