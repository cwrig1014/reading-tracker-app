// Where book details, covers, definitions and summaries come from: free public libraries on the web. No account and no key.
//   Open Library: look-up, page counts, covers.   Wiktionary (also through dictionaryapi.dev): definitions.   Wikipedia: summaries.
// Loaded before the main script. Everything fetched here is treated as plain text.
const SRC = {
  ol: "https://openlibrary.org",
  dict: "https://api.dictionaryapi.dev/api/v2/entries/en/",
  wikt: "https://en.wiktionary.org/api/rest_v1/page/definition/",
  wiki: "https://en.wikipedia.org/w/api.php",
};

// What went wrong with a look-up: cancelled, offline, rate_limited (too many requests) or down.
class SourceError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

// Fetches data, and tries once more if the site didn't answer. null means the site has nothing for it.
async function getJSON(url, signal) {
  try {
    return await getOnce(url, signal);
  } catch (e) {
    if (e.code !== "down") throw e;
    await new Promise((r) => setTimeout(r, 700));
    return getOnce(url, signal);
  }
}

// One try, given up after 15 seconds.
async function getOnce(url, signal) {
  let r;
  const t = new AbortController(),
    timer = setTimeout(() => t.abort(), 15000),
    stop = () => t.abort();
  signal?.addEventListener("abort", stop);
  if (signal?.aborted) t.abort();
  try {
    r = await fetch(url, { signal: t.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    if (r.status === 404) return null;
    if (r.status === 429) throw new SourceError("rate_limited");
    if (!r.ok) throw new SourceError("down");
    return await r.json();
  } catch (e) {
    if (signal?.aborted) throw new SourceError("cancelled");
    if (e instanceof SourceError) throw e;
    throw new SourceError(navigator.onLine === false ? "offline" : "down");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}

// Tidy text of at most n characters, or empty if it isn't text.
const str = (v, n) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "");

// Text for comparing: no accents, punctuation or capitals.
const plain = (s) =>
  String(s || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// A title for comparing, without its subtitle or a leading The.
const mainTitle = (t) => plain(String(t || "").split(/[:(]/)[0]).replace(/^(the|a|an) /, "");

// ---------- books: Open Library ----------
function genreFrom(subjects) {
  const s = (Array.isArray(subjects) ? subjects : []).slice(0, 60).map((x) => String(x).toLowerCase()),
    n = (re) => s.filter((x) => re.test(x)).length;
  const sf = n(/science[- ]?fiction|sci-?fi|space opera|dystopia|litrpg/),
    fa = n(/fantasy|dragons|wizards|magic/),
    fi = n(/\bfiction\b|\bnovel/) - n(/non-?fiction/);
  if (sf || fa) return fa > sf ? "Fantasy" : "Sci-fi";
  const non = [
    ["Philosophy", n(/philosoph|stoic|ethics/)],
    ["Science", n(/physics|astronom|cosmolog|biolog|chemist|mathemat|\bscience\b|evolution|neuroscien/)],
    ["History", n(/\bhistory\b|histor(y|ies) of|world war|civilization/)],
    ["Nonfiction", n(/non-?fiction|self-help|business|psycholog|biograph|memoir|econom|health/)],
  ].sort((a, b) => b[1] - a[1]);
  return fi > non[0][1] ? "Fiction" : non[0][1] ? non[0][0] : fi > 0 ? "Fiction" : "";
}

// The parts of each result to ask for.
const OL_FIELDS = "key,title,author_name,first_publish_year,number_of_pages_median,cover_i,subject";

// One search of Open Library, by title, author, isbn or q (anything).
const olRows = (p, signal) =>
  getJSON(
    `${SRC.ol}/search.json?${new URLSearchParams({ ...p, limit: "8", fields: OL_FIELDS })}`,
    signal,
  ).then((j) => (Array.isArray(j?.docs) ? j.docs : []).filter((d) => d && typeof d.title === "string"));

const olPages = (p) => (+p >= 20 && +p < 20000 ? Math.round(+p) : null);
const olCover = (c) => (Number.isInteger(c) && c > 0 ? "ol:" + c : "");

// A result in the app's own shape.
function olBook(d) {
  const ser = (Array.isArray(d.subject) ? d.subject : []).find((x) => /^series:/i.test(x));
  return {
    title: str(d.title, 120),
    author: str(Array.isArray(d.author_name) ? d.author_name[0] : "", 80),
    pages: olPages(d.number_of_pages_median),
    year: +d.first_publish_year || null,
    series: ser ? str(ser.slice(7).replace(/_/g, " "), 60) : "",
    genre: genreFrom(d.subject),
    cover: olCover(d.cover_i),
    key: /^\/works\/OL\d+W$/.test(d.key) ? d.key : "",
  };
}

async function olSearch(title, author, signal) {
  let docs = await olRows(author ? { title, author } : { q: title }, signal);
  if (!docs.length) docs = await olRows({ q: [title, author].filter(Boolean).join(" ") }, signal);
  return docs.map(olBook);
}

// The book with this ISBN, or null. The page count and cover come from that very edition when it has them.
async function lookupISBN(isbn, signal) {
  const [docs, ed] = await Promise.all([
      olRows({ isbn }, signal),
      getOnce(`${SRC.ol}/isbn/${isbn}.json`, signal).catch(() => null),
    ]),
    m = docs[0] ? olBook(docs[0]) : null;
  if (!m && typeof ed?.title !== "string") return null;
  const b = m || { title: str(ed.title, 120), author: "", pages: null, genre: "", cover: "" };
  b.pages = olPages(ed?.number_of_pages) || b.pages;
  b.cover = olCover(ed?.covers?.[0]) || b.cover;
  return b;
}

// The best three matches for a title. An exact title wins, then results with a page count and a cover.
// Study guides and summaries are left out unless you searched for one.
async function lookupBook(title, author, signal) {
  const all = await olSearch(title, author, signal),
    seen = new Set(),
    want = mainTitle(title);
  const ws = want.split(" ").filter((w) => w.length > 2),
    near = (m) => !ws.length || ws.filter((w) => plain(m.title).includes(w)).length * 2 >= ws.length;
  const knock =
    /\b(summary|summaries|summarized|workbook|study guide|companion|sparknotes|analysis of|adaptation)\b/i;
  return all
    .filter((m) => m.author && near(m) && (knock.test(title) || !knock.test(m.title + " " + m.author)))
    .filter((m) => {
      const k = mainTitle(m.title) + "|" + plain(m.author);
      return !seen.has(k) && seen.add(k);
    })
    .map((m, i) => ({
      m,
      s: (mainTitle(m.title) === want ? -10 : 0) + (m.pages ? 0 : 3) + (m.cover ? 0 : 2) + i,
    }))
    .sort((a, b) => a.s - b.s)
    .slice(0, 3)
    .map((x) => x.m);
}
// a cover is kept as "ol:<number>" (Open Library) or "my:<id>" (your own photo, kept on this phone)
const myPhotos = {};

// True for a well-formed cover.
const coverOk = (c) => typeof c === "string" && /^(ol:\d{1,12}|my:[a-z0-9]{1,30})$/.test(c);

// The picture address for a cover, or empty.
const coverSrc = (c) =>
  !coverOk(c)
    ? ""
    : c.startsWith("ol:")
      ? `https://covers.openlibrary.org/b/id/${c.slice(3)}-L.jpg`
      : myPhotos[c.slice(3)] || "";

// The library's record, with a cover, for a book already in the log. Title and author must both match, so a wrong cover never appears.
async function findMatch(b) {
  const want = mainTitle(b.title),
    last = plain(String(b.author || "").split(/,| and | & /)[0])
      .split(" ")
      .pop();
  const m = (await olSearch(b.title.split(": ")[0], b.author || "")).find(
    (m) =>
      m.cover &&
      (mainTitle(m.title) === want || plain(m.title).includes(want)) &&
      (!last || plain(m.author).includes(last)),
  );
  return m || null;
}

// ---------- words: Wiktionary ----------
const textOf = (h) => {
  const d = new DOMParser().parseFromString(String(h || ""), "text/html");
  d.querySelectorAll("style,script,ul,ol,dl").forEach((x) => x.remove());
  return str(d.body.textContent, 400);
};

// Every meaning of a word. dictionaryapi.dev is tried first, then Wiktionary itself.
async function rawSenses(word, signal) {
  let out = [],
    pron = "";
  try {
    const j = await getJSON(SRC.dict + encodeURIComponent(word), signal);
    if (Array.isArray(j))
      for (const e of j) {
        pron = pron || str(e?.phonetics?.find?.((p) => p?.text)?.text || e?.phonetic, 60);
        for (const m of e?.meanings || [])
          for (const d of m?.definitions || [])
            if (str(d?.definition, 400))
              out.push({ pos: str(m.partOfSpeech, 30).toLowerCase(), def: str(d.definition, 400) });
      }
  } catch (e) {
    if (e.code === "cancelled" || e.code === "offline") throw e;
  }
  if (!out.length) {
    const j = await getJSON(SRC.wikt + encodeURIComponent(word), signal);
    for (const m of Array.isArray(j?.en) ? j.en : [])
      for (const d of m?.definitions || []) {
        const t = textOf(d?.definition);
        if (t) out.push({ pos: str(m.partOfSpeech, 30).toLowerCase(), def: t });
      }
  }
  return { out, pron };
}

// Common words that say nothing about which meaning is right.
const STOP = new Set(
  "a an the of to in on for and or with by as is be was were are it its that this which from at his her their he she they not any some one who whom".split(
    " ",
  ),
);

// Drops common endings, so "walking" and "walked" match.
const stem = (w) => w.replace(/(ing|edly|ed|es|s|ly)$/, "");
// the meaning that shares the most words with the reader's sentence comes first; otherwise the dictionary's own order stands
function pickSenses(list, sentence) {
  const ctx = new Set(
    plain(sentence)
      .split(" ")
      .filter((w) => w.length > 2 && !STOP.has(w))
      .map(stem),
  );
  const dull = /\b(obsolete|archaic|dated|rare|dialect|vulgar|slang)\b/i;
  const r = list
    .map((x, i) => ({
      ...x,
      i,
      s:
        plain(x.def)
          .split(" ")
          .filter((w) => w.length > 2 && !STOP.has(w) && ctx.has(stem(w))).length *
          4 -
        i * 0.5 -
        (dull.test(x.def.slice(0, 40)) ? 4 : 0),
    }))
    .sort((a, b) => b.s - a.s || a.i - b.i);
  const top = r[0];
  if (!top) return null;
  const more = r
    .slice(1)
    .filter((x) => x.pos === top.pos && x.def !== top.def)
    .slice(0, 1);
  return { pos: top.pos, defs: [top, ...more].map((x) => x.def) };
}

// The meaning to show for a word, or null if no dictionary has it.
async function lookupWord(word, sentence, signal) {
  const tries = [...new Set([word.toLowerCase(), word])];
  for (const w of tries) {
    let { out, pron } = await rawSenses(w, signal);
    if (!out.length) continue;
    // "plural of palanquin" says little: add what the base word means
    const base = out[0].def.match(
      /^(?:\([^)]*\)\s*)?(?:plural|(?:simple )?past(?: tense)?(?: and past participle)?|present participle(?: and gerund)?|past participle|third-person singular[^.]*?|comparative(?: form)?|superlative(?: form)?|alternative (?:form|spelling)) of ([\p{L}-]+)/iu,
    );
    if (base && base[1].toLowerCase() !== w.toLowerCase()) {
      const b = await rawSenses(base[1], signal).catch(() => null);
      if (b?.out.length) {
        const p = pickSenses(b.out, sentence);
        return { def: `From “${base[1]}”: ${p.defs[0]}`.slice(0, 600), pos: p.pos, pron: pron || b.pron };
      }
    }
    const p = pickSenses(out, sentence);
    return {
      def: (p.defs.length > 1 ? p.defs.map((d, i) => `${i + 1}. ${d}`).join("  ") : p.defs[0]).slice(0, 600),
      pos: p.pos,
      pron,
    };
  }
  return null;
}

// ---------- summaries: Wikipedia, or Open Library's description when there is no article ----------
const wiki = (p, signal) =>
  getJSON(
    `${SRC.wiki}?${new URLSearchParams({ action: "query", format: "json", origin: "*", ...p })}`,
    signal,
  );

// Section headings that hold a story's plot, or a nonfiction book's ideas.
const PLOT =
    /^(plot|plot summary|plot synopsis|plot overview|synopsis|story|storyline|plot introduction|narrative)$/i,
  IDEAS =
    /^(summary|content|contents|overview|content summary|content overview|synopsis and themes|structure|themes|main ideas|key ideas|argument|arguments|thesis|premise|topics|description|background and content)$/i;

// Splits an article into its sections.
function sectionsOf(text) {
  const out = [{ level: 1, head: "", paras: [] }];
  for (const line of String(text || "").split("\n")) {
    const m = line.match(/^(={2,6})\s*(.+?)\s*\1\s*$/);
    if (m) out.push({ level: m[1].length, head: m[2], paras: [] });
    else if (line.trim()) out[out.length - 1].paras.push(line.trim());
  }
  return out;
}

// The paragraphs under the first heading that fits, along with its subheadings.
function pointsFrom(secs, re) {
  const i = secs.findIndex((s) => s.level === 2 && re.test(s.head));
  if (i < 0) return [];
  const pts = [];
  for (let j = i; j < secs.length && (j === i || secs[j].level > 2); j++)
    secs[j].paras.forEach((p, k) => {
      if (p.length > 30) pts.push({ h: j > i && !k ? str(secs[j].head, 90) : "", d: str(p, 1600) });
    });
  return pts.slice(0, 40);
}

// The Wikipedia article about a book.
async function bookArticle(b, signal) {
  const want = mainTitle(b.title),
    last = plain(String(b.author || "").split(/,| and | & /)[0])
      .split(" ")
      .pop();
  const j = await wiki(
    {
      generator: "search",
      gsrsearch: `${String(b.title).split(": ")[0]} ${b.author || ""} book`,
      gsrlimit: "6",
      prop: "description|pageprops",
      ppprop: "disambiguation",
    },
    signal,
  );
  const ps = Object.values(j?.query?.pages || {})
      .filter((p) => !p.pageprops)
      .sort((x, y) => x.index - y.index),
    desc = (p) => plain(p.description);
  // the title has to match, and the article has to be about a book, so a film or a person never slips in
  const fit = ps.filter((p) => {
    const t = String(p.title),
      n = mainTitle(t);
    return (
      (n === want || plain(t).includes(plain(b.title))) &&
      /\b(novel|novella|book|memoir|story|collection|treatise|essay|fiction|series|written|writings|work|literary|textbook|poem|play|by)\b/.test(
        desc(p) + " " + plain((t.match(/\(([^)]*)\)/) || [])[1]),
      ) &&
      !/\b(film|television|tv|album|song|video game|miniseries)\b/.test(desc(p))
    );
  });
  return (
    fit.find((p) => last && desc(p).includes(last)) || fit.find((p) => mainTitle(p.title) === want) || null
  );
}

// A summary: the plot section, else the ideas section, else the opening. Without an article, Open Library's description.
async function lookupSummary(b, signal) {
  let art = null;
  try {
    art = await bookArticle(b, signal);
    if (art) {
      const j = await wiki(
          { prop: "extracts", explaintext: "1", exsectionformat: "wiki", pageids: String(art.pageid) },
          signal,
        ),
        text = j?.query?.pages?.[art.pageid]?.extract,
        secs = sectionsOf(text),
        src = { from: "wikipedia", title: str(art.title, 200) };
      let pts = pointsFrom(secs, PLOT);
      if (pts.length) return { type: "fiction", points: pts, src };
      pts = pointsFrom(secs, IDEAS);
      if (pts.length)
        return {
          type: ["Fantasy", "Sci-fi", "Fiction"].includes(genreOf(b)) ? "fiction" : "nonfiction",
          points: pts,
          src,
        };
      const intro = (secs[0]?.paras || [])
        .filter((p) => p.length > 60)
        .slice(0, 4)
        .map((p) => ({ h: "", d: str(p, 1600) }));
      if (intro.length) return { type: "nonfiction", points: intro, src, about: true };
    }
  } catch (e) {
    if (["cancelled", "offline", "rate_limited"].includes(e.code)) throw e;
  }
  const m = (await olSearch(String(b.title).split(": ")[0], b.author || "", signal)).find(
    (m) => m.key && mainTitle(m.title) === mainTitle(b.title),
  );
  if (!m) return null;
  const w = await getJSON(SRC.ol + m.key + ".json", signal),
    d = typeof w?.description === "string" ? w.description : w?.description?.value;
  const pts = String(d || "")
    .split(/\n+|\r+/)
    .map((x) => x.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").trim())
    .filter((x) => x.length > 40 && !/^[-=_*\s]+$/.test(x))
    .slice(0, 6)
    .map((x) => ({ h: "", d: str(x, 1600) }));
  return pts.length
    ? { type: "nonfiction", points: pts, src: { from: "openlibrary", title: m.key.slice(7) }, about: true }
    : null;
}

// The credit line for a summary, or null if its source isn't one we know.
const srcLink = (s) =>
  s?.from === "wikipedia" && typeof s.title === "string"
    ? {
        name: "Wikipedia",
        url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(s.title.replace(/ /g, "_")),
        lic: ", CC BY-SA",
      }
    : s?.from === "openlibrary" && /^OL\d+W$/.test(s.title)
      ? { name: "Open Library", url: "https://openlibrary.org/works/" + s.title, lic: "" }
      : null;
