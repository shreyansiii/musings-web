import type { ContentPiece } from "@/lib/api";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api";

export type Series = {
  id: number;
  name: string;
  slug: string;
  description: string;
  cover_image: string | null;
  order: number;
  count: number;
  pieces: ContentPiece[];
};

export type HotPick = {
  id: number;
  order: number;
  kind: "series" | "piece";
  city: string;
  country: string;
  brand: string;
  note: string;
  latitude: number | null;
  longitude: number | null;
  series: Omit<Series, "pieces" | "count" | "order"> | null;
  piece: ContentPiece | null;
};

export const SERIES_COLORS = ["var(--pink)", "var(--green)", "var(--blue)", "#5b21b6"];
export const colorFor = (i: number) => SERIES_COLORS[i % SERIES_COLORS.length];

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`, { next: { revalidate: 60 } });
  if (!res.ok) throw new Error(`${path} failed: ${res.status}`);
  return res.json();
}

export const getSeries = () => get<Series[]>("/series/");
export const getHotPicks = () => get<HotPick[]>("/hot-picks/");

export const seriesForSlug = (all: Series[], slug: string): Series | null =>
  all.find((s) => s.pieces.some((p) => p.slug === slug)) ?? null;
