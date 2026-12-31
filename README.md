# Reading Log

A reading log that turns books into battles. It is a static site: no server, no account, no tracking.

- Each person's log is saved in their own browser (localStorage, with a second copy and cover photos in IndexedDB).
- Book details and covers: Open Library. Definitions: Wiktionary, also through dictionaryapi.dev. Summaries: Wikipedia. All free, with no key.
- To host it, serve this folder over HTTPS from any static host.
- `sw.js` keeps the app working offline. When you change a file, change the version in it so phones pick up the update.

Fonts: Figtree and VT323, under the SIL Open Font License (see `fonts/LICENSES.txt`).
