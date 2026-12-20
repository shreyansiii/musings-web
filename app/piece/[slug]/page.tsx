/* eslint-disable @next/next/no-img-element */

import type { Metadata } from "next";
import Link from "next/link";
import { getContentPieceBySlug, getContentPieces } from "@/lib/api";
import { genreGradient } from "@/lib/genreColor";
import { piecesFor, seriesOf } from "@/lib/series";
import SeriesMenu, { SeriesPart } from "@/components/SeriesMenu";
import { notFound } from "next/navigation";
import PieceBody from "@/components/PieceBody";
import PieceMobileMenu from "@/components/PieceMobileMenu";

const clamp = (n: number): React.CSSProperties => ({
  display: "-webkit-box",
  WebkitLineClamp: n,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
});

const pieceStyles = `
  nav[aria-label="More articles"] { display: none !important; }
  @media (max-width: 639px) {
    header.piece-bar.piece-bar a.piece-pill,
    header.piece-bar.piece-bar .piece-bar-series button {
      font-size: 0.75rem !important;
      padding: 0.45rem 0.8rem !important;
      border-width: 1.5px !important;
      box-shadow: 2px 2px 0 #000 !important;
    }
  }
  .newspaper-body { overflow-wrap: anywhere; }
  .newspaper-body img, .newspaper-body video,
  .newspaper-body iframe, .newspaper-body embed { max-width: 100% !important; height: auto; }
  .newspaper-body iframe { width: 100%; aspect-ratio: 16 / 9; }
  .newspaper-body table { display: block; max-width: 100%; overflow-x: auto; }
  .newspaper-body pre { max-width: 100%; overflow-x: auto; }

  /* Consistent Subscribe-style navigation typography */
  header.piece-bar a.piece-pill,
  header.piece-bar .piece-bar-series button {
    display: inline-flex !important;
    align-items: center !important;
    justify-content: center !important;

    font-family: var(--font-body), system-ui, sans-serif !important;
    font-size: 0.875rem !important;
    font-weight: 600 !important;
    font-style: normal !important;
    letter-spacing: normal !important;
    text-transform: none !important;

    -webkit-font-smoothing: antialiased !important;
    -moz-osx-font-smoothing: grayscale !important;
    text-rendering: optimizeLegibility !important;

    border: 2px solid #000 !important;
    border-radius: var(--mz-hand, 26px 12px 24px 14px / 14px 24px 12px 26px) !important;

    background: linear-gradient(100deg, var(--pink), var(--blue, #0000cd)) !important;
    color: #fff !important;
    -webkit-text-fill-color: #fff !important;

    box-shadow: 3px 3px 0 #000 !important;
    text-shadow: none !important;
    -webkit-text-stroke: 0 !important;

    filter: none !important;
    transform: none !important;
    white-space: nowrap !important;

    padding: 0.45rem 0.9rem !important;
    transition: background 0.2s ease, color 0.2s ease, transform 0.2s ease;
  }

  /* Consistent green hover */
  header.piece-bar a.piece-pill:hover,
  header.piece-bar .piece-bar-series button:hover,
  header.piece-bar .piece-bar-series button[aria-expanded="true"] {
    background: var(--mz-green, #00ff00) !important;
    background-image: none !important;
    color: #000 !important;
    -webkit-text-fill-color: #000 !important;
  }

  header.piece-bar a.piece-pill::before,
  header.piece-bar a.piece-pill::after {
    display: none !important;
    content: none !important;
  }

  /* mobile menu hover fix: green background, black text */
  header.piece-bar.piece-bar a:is(:hover, :focus-visible, :active),
  header.piece-bar.piece-bar button:is(:hover, :focus-visible, :active),
  header.piece-bar.piece-bar a:is(:hover, :focus-visible, :active) *,
  header.piece-bar.piece-bar button:is(:hover, :focus-visible, :active) * {
    background-color: var(--mz-green, #00ff00) !important;
    background-image: none !important;
    color: #000 !important;
    -webkit-text-fill-color: #000 !important;
  }
  header.piece-bar.piece-bar a:is(:hover, :focus-visible, :active) *,
  header.piece-bar.piece-bar button:is(:hover, :focus-visible, :active) * {
    background: transparent !important;
  }

  /* Green Lifestyle and Article chips */
  .piece-chip,
  .piece-chip:hover,
  .piece-chip:focus {
    background: var(--mz-green, #00ff00) !important;
    background-color: var(--mz-green, #00ff00) !important;
    background-image: none !important;
    color: #000 !important;
    -webkit-text-fill-color: #000 !important;
    border: 2px solid #000 !important;
    border-radius: var(--mz-hand, 26px 12px 24px 14px / 14px 24px 12px 26px) !important;
    box-shadow: 3px 3px 0 #000 !important;
    text-shadow: none !important;
    transform: none !important;
    cursor: default;
  }
`;

// Big black previous / next button. On large screens these sit in the gutters
// beside the article and stay on screen while you scroll (sticky).
function SideNav({
  href,
  dir,
  title,
}: {
  href: string;
  dir: "prev" | "next";
  title: string;
}) {
  const label = dir === "prev" ? "Previous" : "Next";
  return (
    <Link
      href={href}
      aria-label={`${label}: ${title}`}
      className="mz-bigbtn w-36"
    >
      <span className="mz-arrow" aria-hidden="true">
        {dir === "prev" ? "\u2190" : "\u2192"}
      </span>
      <span
        className="font-display text-[0.86rem] tracking-[0.3em] uppercase"
        style={{ color: "rgba(255,255,255,0.6)" }}
      >
        {label}
      </span>
      <span
        className="font-accent text-base leading-snug"
        style={{ ...clamp(4), color: "rgba(255,255,255,0.92)" }}
      >
        {title}
      </span>
    </Link>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const piece = await getContentPieceBySlug(slug).catch(() => null);
  if (!piece) return { title: "Not found" };
  const text = (piece.body || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const description = [piece.subtitle, text].filter(Boolean).join(" - ").slice(0, 160);
  const images = piece.cover_image ? [piece.cover_image] : ["/og.png"];
  return {
    title: piece.title,
    description,
    alternates: { canonical: `/piece/${slug}` },
    openGraph: {
      type: "article",
      title: piece.title,
      description,
      url: `/piece/${slug}`,
      publishedTime: piece.published_at || undefined,
      images,
    },
    twitter: { card: "summary_large_image", title: piece.title, description, images },
  };
}

export default async function PiecePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const piece = await getContentPieceBySlug(slug);

  if (!piece) {
    notFound();
  }

  const tagGradient = genreGradient(piece.genre?.slug ?? "");
  const typePurple = "#7c3aed";

  const dateStr = piece.published_at
    ? new Date(piece.published_at).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "UNDATED";

  let previousPiece: { slug: string; title: string } | null = null;
  let nextPiece: { slug: string; title: string } | null = null;

  if (piece.genre?.slug) {
    try {
      const genrePieces = await getContentPieces(piece.genre.slug);
      const currentIndex = genrePieces.findIndex((p) => p.slug === slug);

      if (currentIndex > 0) {
        previousPiece = genrePieces[currentIndex - 1];
      }

      if (currentIndex !== -1 && currentIndex < genrePieces.length - 1) {
        nextPiece = genrePieces[currentIndex + 1];
      }
    } catch {
      previousPiece = null;
      nextPiece = null;
    }
  }

  // If this article belongs to one of your series, collect every article of
  // that series for the "Explore this series" dropdown.
  let seriesParts: SeriesPart[] = [];
  const series = seriesOf(piece);
  if (series) {
    try {
      const all = await getContentPieces();
      seriesParts = piecesFor(series, all).map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle,
      }));
    } catch {
      seriesParts = [];
    }
  }

  return (
    <>
      <style>{pieceStyles}</style>

      {/* Sticky top bar: stays on screen while you read. */}
      <header
        className="piece-bar sticky top-0 z-50"
        style={{
          background: "rgba(255,255,255,0.86)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 min-h-16 py-2 hidden sm:flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/" className="piece-pill">
              &larr; Home
            </Link>
            <Link href="/#mz-muses-anchor" className="piece-pill">
              All Muses
            </Link>
            <div className="piece-bar-series">
              <SeriesMenu
                slug={piece.slug}
                subtitle={piece.subtitle}
                parts={seriesParts}
                align="left"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/about" className="piece-pill">
              About
            </Link>
            <Link href="/contact" className="piece-pill">
              Contact
            </Link>
          </div>
        </div>
        <PieceMobileMenu parts={seriesParts} currentSlug={piece.slug} />
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-14 relative overflow-x-clip">
        {/* Three columns on big screens: previous | article | next.
            Below lg it is just the article, with previous/next underneath. */}
        <div className="lg:grid lg:grid-cols-[minmax(9rem,1fr)_minmax(0,48rem)_minmax(9rem,1fr)] lg:gap-4">
          {/* left side: PREVIOUS (sticky) */}
          <aside className="hidden lg:flex items-start justify-end pt-24">
            {previousPiece && (
              <div className="sticky top-[34vh]">
                <SideNav
                  href={`/piece/${previousPiece.slug}`}
                  dir="prev"
                  title={previousPiece.title}
                />
              </div>
            )}
          </aside>

          {/* the article column */}
          <div className="min-w-0">
            <div className="sketchy-wrap mt-2 sm:mt-6">
              <svg
                className="sketchy-edge sketchy-top"
                viewBox="0 0 300 28"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M0,14 C35,3 65,24 100,12 C135,1 165,23 200,10 C230,0 265,20 300,13"
                  stroke="var(--pink)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <svg
                className="sketchy-edge sketchy-bottom"
                viewBox="0 0 300 28"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M0,15 C30,26 70,4 105,16 C140,27 170,3 205,15 C240,26 270,5 300,14"
                  stroke="var(--pink)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <svg
                className="sketchy-edge sketchy-left"
                viewBox="0 0 28 300"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M14,0 C3,35 24,65 12,100 C1,135 23,165 10,200 C0,230 20,265 13,300"
                  stroke="var(--pink)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <svg
                className="sketchy-edge sketchy-right"
                viewBox="0 0 28 300"
                preserveAspectRatio="none"
                fill="none"
              >
                <path
                  d="M15,0 C26,30 4,70 16,105 C27,140 3,170 15,205 C26,240 5,270 14,300"
                  stroke="var(--pink)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <article
                className="sketchy-frame px-5 pt-4 pb-6 sm:px-12 sm:pt-6 sm:pb-12"
                style={{ background: "var(--surface)" }}
              >
        <PieceBody />
                <div
                  className="flex items-center justify-end font-display text-[0.9rem] sm:text-sm tracking-[0.28em] uppercase pb-3"
                  style={{ color: "var(--text-muted)" }}
                >
                  <span>{dateStr}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <span
                    className="piece-chip mz-chip mz-chip-fill"
                    style={
                      {
                        background: tagGradient,
                        "--chip-bg": tagGradient,
                      } as React.CSSProperties
                    }
                  >
                    {piece.genre?.name}
                  </span>
                  <span
                    className="piece-chip mz-chip mz-chip-fill"
                    style={
                      {
                        background: typePurple,
                        "--chip-bg": typePurple,
                      } as React.CSSProperties
                    }
                  >
                    {piece.content_type}
                  </span>
                </div>

                <h1 className="mz-ink-text font-block text-3xl sm:text-5xl md:text-6xl leading-[1.12] sm:leading-[1.08] tracking-tight mt-5 sm:mt-6 break-words [overflow-wrap:anywhere]">
                  {piece.title}
                </h1>

                {piece.subtitle && (
                  <p
                    className="font-slab text-xl sm:text-2xl mt-4 leading-snug"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {piece.subtitle}
                  </p>
                )}

                {piece.cover_image && piece.content_type !== "video" && (
                  <img
                    src={piece.cover_image}
                    alt={piece.title}
                    className="w-full mt-6 sm:mt-8"
                    style={{ border: "1px solid var(--border)" }}
                  />
                )}

                <div
                  className="newspaper-body mt-8 sm:mt-10 leading-relaxed text-base sm:text-lg md:text-xl break-words"
                  style={{ color: "var(--text)" }}
                  dangerouslySetInnerHTML={{ __html: piece.body }}
                />

                {piece.media_files?.length > 0 && (
                  <div className="mt-10 sm:mt-12 space-y-6">
                    {piece.media_files.map((media) => (
                      <div key={media.id}>
                        {media.kind === "image" && (
                          <img
                            src={media.file}
                            alt={media.caption}
                            className="w-full h-auto"
                          />
                        )}

                        {media.kind === "audio" && (
                          <audio controls src={media.file} className="w-full" />
                        )}

                        {media.kind === "video" && (
                          <video controls src={media.file} className="w-full h-auto" />
                        )}

                        {media.caption && (
                          <p
                            className="font-accent text-base sm:text-lg mt-1"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {media.caption}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </div>

            {/* Phones and tablets: previous / next under the article */}
            {(previousPiece || nextPiece) && (
              <nav
                aria-label="More articles"
                className="lg:hidden grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-10"
              >
                {previousPiece ? (
                  <Link
                    href={`/piece/${previousPiece.slug}`}
                    className="mz-bigbtn !items-start !text-left"
                  >
                    <span
                      className="font-display text-[0.86rem] tracking-[0.3em] uppercase"
                      style={{ color: "rgba(255,255,255,0.6)" }}
                    >
                      &larr; Previous
                    </span>
                    <span className="font-block text-lg leading-snug">
                      {previousPiece.title}
                    </span>
                  </Link>
                ) : (
                  <span className="hidden sm:block" />
                )}

                {nextPiece && (
                  <Link
                    href={`/piece/${nextPiece.slug}`}
                    className="mz-bigbtn !items-start sm:!items-end !text-left sm:!text-right"
                  >
                    <span
                      className="font-display text-[0.86rem] tracking-[0.3em] uppercase"
                      style={{ color: "rgba(255,255,255,0.6)" }}
                    >
                      Next &rarr;
                    </span>
                    <span className="font-block text-lg leading-snug">
                      {nextPiece.title}
                    </span>
                  </Link>
                )}
              </nav>
            )}
          </div>

          {/* right side: NEXT (sticky) */}
          <aside className="hidden lg:flex items-start justify-start pt-24">
            {nextPiece && (
              <div className="sticky top-[34vh]">
                <SideNav
                  href={`/piece/${nextPiece.slug}`}
                  dir="next"
                  title={nextPiece.title}
                />
              </div>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}
