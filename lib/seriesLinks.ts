import type { ContentPiece } from "@/lib/api";

// "( i/ii )", "[ ii ]", "{ ii / ii }" at the end of a title or subtitle
const MARK = /[(\[{]\s*([ivx]+|\d+)\s*(?:\/\s*([ivx]+|\d+)\s*)?[)\]}]\s*$/i;

const ROMAN: Record<string, number> = {
  i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10,
};
const NUMERALS = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

const toNum = (s?: string): number => {
  if (!s) return 0;
  const t = s.toLowerCase();
  return /^\d+$/.test(t) ? parseInt(t, 10) : ROMAN[t] ?? 0;
};

const rec = (p: ContentPiece) => p as unknown as Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : "");

const normKey = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const stemOf = (s: string) => s.replace(MARK, "").replace(/[\s\-\u2013\u2014:,]+$/, "").trim();

export type SeriesInfo = { key: string; name: string; order: number; total: number };

// If your API already sends a series on each piece, use that
function explicitSeries(r: Record<string, unknown>): { key: string; name: string } | null {
  for (const f of ["series", "series_name", "series_title", "series_slug"]) {
    const v = r[f];
    if (!v) continue;
    if (typeof v === "string") return { key: normKey(v), name: v };
    if (typeof v === "number") return { key: String(v), name: String(v) };
    if (typeof v === "object") {
      const o = v as Record<string, unknown>;
      const name = str(o.title) || str(o.name) || str(o.slug);
      const key = str(o.slug) || (o.id != null ? String(o.id) : "") || name;
      if (key) return { key: key.toLowerCase(), name: name || key };
    }
  }
  return null;
}

// Which series (if any) a piece belongs to, and which part it is
export function seriesOf(p: ContentPiece): SeriesInfo | null {
  const r = rec(p);
  const title = str(r.title);
  const sub = str(r.subtitle);
  const tm = title.match(MARK);
  const sm = sub.match(MARK);
  const m = tm ?? sm;
  const order = m ? toNum(m[1]) : 0;
  const total = m ? toNum(m[2]) : 0;

  const ex = explicitSeries(r);
  if (ex) return { ...ex, order, total };
  if (!m) return null;

  const name = stemOf(tm ? title : sub);
  return name ? { key: normKey(name), name, order, total } : null;
}

const dateOf = (p: ContentPiece) => {
  const d = Date.parse(str(rec(p).published_at));
  return Number.isNaN(d) ? 0 : d;
};

export function sortParts(list: ContentPiece[]): ContentPiece[] {
  return [...list].sort((a, b) => {
    const oa = seriesOf(a)?.order || 99;
    const ob = seriesOf(b)?.order || 99;
    return oa - ob || dateOf(a) - dateOf(b);
  });
}

// every part of the series this piece belongs to (null if it is not in one)
export function seriesSiblings(all: ContentPiece[], me: ContentPiece) {
  const mine = seriesOf(me);
  if (!mine) return null;
  const same = all.filter((p) => seriesOf(p)?.key === mine.key);
  if (same.length < 2) return null;
  return { name: mine.name, parts: sortParts(same) };
}

export function partName(p: ContentPiece, i: number): string {
  const o = seriesOf(p)?.order || i + 1;
  return `Part ${NUMERALS[o] ?? o}`;
}

// "Stories, The Story Way! - A Series Exploring ..." -> "Stories, The Story Way!"
export function shortName(name: string): string {
  return name.split(/\s+[-\u2013\u2014]\s+a series/i)[0].trim();
}

// all the text of a piece in one string (used to find hot picks)
export function pieceText(p: ContentPiece): string {
  const strings = Object.values(rec(p)).filter((v): v is string => typeof v === "string");
  return [...strings, p.genre?.name ?? ""].join(" ");
}