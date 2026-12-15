import type { ContentPiece } from "@/lib/api";
import { seriesOf } from "@/lib/seriesLinks";

// Search that understands: plurals ("videos"), small typos, partial words,
// content types, genres, series, and a few related words ("poetry" = poem).
// Every word must match; if nothing matches that way, pieces matching some of
// the words are shown instead.

type Field = { w: number; words: string[]; joined: string };

const STOP = new Set([
  "the", "a", "an", "of", "and", "in", "on", "by", "with", "about", "for", "to",
  "from", "show", "me", "all", "any", "some", "search", "find", "please", "my",
  "is", "are", "what", "how",
]);

// related words (keys are singular)
const SYN: Record<string, string[]> = {
  video: ["film", "movie"],
  movie: ["video", "film"],
  film: ["video", "movie"],
  watch: ["video", "film"],
  clip: ["video"],
  reel: ["video"],
  poetry: ["poem"],
  poet: ["poem"],
  verse: ["poem"],
  photo: ["photograph", "image"],
  photograph: ["photo"],
  photography: ["photo", "photograph"],
  picture: ["photo"],
  image: ["photo"],
  gallery: ["photo"],
  read: ["article", "essay"],
  write: ["article", "poem"],
  writing: ["article", "poem"],
  story: ["article"],
  music: ["sound", "song", "noise", "musician", "band"],
  song: ["music", "sound"],
  sound: ["music", "noise"],
  mental: ["mind", "meditation", "healing"],
  health: ["mind", "body", "meditation", "healing"],
  wellness: ["mind", "body", "meditation"],
  meditation: ["mind", "healing"],
  art: ["creative", "illustration", "visual"],
  visual: ["art", "photo", "illustration"],
  street: ["graffiti", "hip", "hop"],
  sport: ["fitness", "football"],
  fitness: ["sport"],
  tech: ["technology"],
  technology: ["tech"],
  interview: ["talk", "conversation", "tete"],
  talk: ["conversation", "interview"],
  conversation: ["talk", "interview"],
  fashion: ["style", "clothes"],
  style: ["fashion"],
  natgeo: ["national", "geographic"],
};

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const stem = (w: string) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const toWords = (s: string) => norm(s).split(" ").filter(Boolean).map(stem);

// are two words one typo apart?
function within1(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

const SKIP = /image|url|link|date|_at$|^id$|slug|genre|series|content_type|^title$|^subtitle$/i;

function build(p: ContentPiece): Field[] {
  const r = p as unknown as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const out: Field[] = [];
  const add = (w: number, text: string) => {
    const ws = toWords(text);
    if (ws.length) out.push({ w, words: ws, joined: ws.join(" ") });
  };

  add(6, s(r.title));
  add(5, p.genre?.name ?? "");
  add(5, s(r.content_type));
  add(4, seriesOf(p)?.name ?? "");
  add(3, s(r.subtitle));
  add(1, s(r.slug));

  // any other text the feed carries (summary, body, tags...)
  let other = "";
  for (const [k, v] of Object.entries(r)) {
    if (typeof v !== "string" || SKIP.test(k) || v.startsWith("http") || v.length > 20000) continue;
    other += " " + v;
  }
  add(1, other);
  return out;
}

function tokenScore(alts: [string, number][], fields: Field[]): number {
  let best = 0;
  for (const f of fields) {
    for (const [a, k] of alts) {
      let m = 0;
      if (f.words.includes(a)) m = 1;
      else if (a.length >= 2 && f.words.some((w) => w.startsWith(a))) m = 0.75;
      else if (a.length >= 3 && f.joined.includes(a)) m = 0.5;
      else if (a.length >= 5 && f.words.some((w) => within1(w, a))) m = 0.45;
      best = Math.max(best, f.w * m * k);
    }
  }
  return best;
}

export function smartSearch(pieces: ContentPiece[], query: string): ContentPiece[] {
  const tokens = toWords(query).filter((t) => !STOP.has(t));
  if (!tokens.length) return pieces;

  const alts = tokens.map((t): [string, number][] => [
    [t, 1],
    ...(SYN[t] ?? []).map((x): [string, number] => [stem(x), 0.85]),
  ]);

  const scored = pieces.map((p, idx) => {
    const fields = build(p);
    const per = alts.map((a) => tokenScore(a, fields));
    return {
      p,
      idx,
      all: per.every((x) => x > 0),
      hits: per.filter((x) => x > 0).length,
      total: per.reduce((x, y) => x + y, 0),
    };
  });

  const strict = scored.filter((x) => x.all);
  const pool = strict.length ? strict : scored.filter((x) => x.hits > 0);
  return pool
    .sort((a, b) => b.hits - a.hits || b.total - a.total || a.idx - b.idx)
    .map((x) => x.p);
}