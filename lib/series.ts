import type { ContentPiece } from "@/lib/api";

// ---------------------------------------------------------------------------
// Your series, in ONE place (used by the homepage carousel and by the
// "Explore this series" button on article pages).
//
// To add a series, add an entry here. A piece belongs to a series when:
//   - its SUBTITLE contains `match` (not case sensitive), or
//   - its TITLE contains `titleContains`, or
//   - its slug is in `slugs`, or
//   - its slug contains `slugContains`.
// ---------------------------------------------------------------------------
export type Series = {
  title: string;
  blurb: string;
  match: string;
  slugs?: string[];
  slugContains?: string;
  titleContains?: string;
  color: string;
};

export const SERIES: Series[] = [
  {
    title: "WORLD THROUGH COLOURS, OR NONE?",
    blurb:
      "A series of perspectives & perception. Two photographers, one who shoots black-and-white analogue and one who finds joy in vivid colour, on how differently (or similarly) they see the world.",
    match: "world through colours",
    color: "var(--pink)",
  },
  {
    title: "THE SHAPE OF MEDITATION",
    blurb:
      "A series exploring healing through sound's absence, vibration & noise. Perspectives from a noise artist, a sound healing practitioner and a monk-mindset.",
    match: "shape of meditation",
    color: "var(--green)",
  },
  {
    title: "STORIES, THE STORY WAY!",
    blurb:
      "A series exploring visual storytelling. Different visual artists on how they see, perceive and interpret the world.",
    match: "stories, the story way",
    color: "var(--blue)",
  },
  {
    title: "WORLD THROUGH SOUND",
    blurb:
      "A two-part conversation with Drew Sewell, the Bristol sound recordist behind National Geographic's wildlife epics.",
    match: "world through sound",
    titleContains: "world through sound",
    slugContains: "world-through-sound",
    color: "#5b21b6",
  },
];

const ROMAN: Record<string, number> = {
  i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10,
};

// "... [ i / ii ]", "... (ii)", "... (1)"  ->  part number, so parts stay in order
export function partNumber(subtitle: string | null | undefined): number {
  const m = (subtitle ?? "").match(/[(\[]\s*(\d+|[ivx]+)\b/i);
  if (!m) return 999;
  const raw = m[1].toLowerCase();
  return /^\d+$/.test(raw) ? parseInt(raw, 10) : ROMAN[raw] ?? 999;
}

// part number from the subtitle, or from the title when the subtitle has none
const orderOf = (p: { title?: string | null; subtitle?: string | null }) => {
  const n = partNumber(p.subtitle);
  return n < 999 ? n : partNumber(p.title);
};

// does this piece belong to this series?
function inSeries(
  s: Series,
  p: { slug: string; subtitle?: string | null; title?: string | null }
): boolean {
  const slug = p.slug.toLowerCase();
  const title = (p.title ?? "").toLowerCase();
  return (
    !!s.slugs?.includes(p.slug) ||
    (!!s.slugContains && slug.includes(s.slugContains.toLowerCase())) ||
    (!!s.titleContains && title.includes(s.titleContains.toLowerCase())) ||
    (p.subtitle ?? "").toLowerCase().includes(s.match.toLowerCase())
  );
}

// every piece of a series, in part order
export function piecesFor(series: Series, all: ContentPiece[]) {
  return all.filter((p) => inSeries(series, p)).sort((a, b) => orderOf(a) - orderOf(b));
}

// which series (if any) does this piece belong to?
export function seriesOf(piece: {
  slug: string;
  subtitle?: string | null;
  title?: string | null;
}): Series | null {
  return SERIES.find((s) => inSeries(s, piece)) ?? null;
}