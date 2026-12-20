import type { MetadataRoute } from "next";
import { getContentPieces } from "@/lib/api";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://musingsbyshreyansi.vercel.app";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const base: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];
  try {
    const all = await getContentPieces();
    return [
      ...base,
      ...all.map((p) => ({
        url: `${SITE}/piece/${p.slug}`,
        lastModified: p.published_at ? new Date(p.published_at) : now,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    return base;
  }
}
