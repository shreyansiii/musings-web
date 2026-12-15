"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ContentPiece } from "@/lib/api";
import { genreColor } from "@/lib/genreColor";

// Number of grid columns currently shown: 1 on phones, 2 on tablets, 3 on desktop.
function useColumns() {
  const [columns, setColumns] = useState(3);
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setColumns(w < 640 ? 1 : w < 1024 ? 2 : 3);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return columns;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// The little text in the hover bubble: the piece's excerpt / description if the
// feed has one, otherwise a short friendly line.
const BLURB_KEYS = [
  "excerpt", "summary", "description", "blurb", "teaser", "intro", "standfirst", "body", "content", "text",
];

function blurbOf(p: ContentPiece): string {
  const r = p as unknown as Record<string, unknown>;
  for (const k of BLURB_KEYS) {
    const v = r[k];
    if (typeof v !== "string") continue;
    const plain = v
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (plain.length > 20 && plain !== (p.subtitle ?? "").trim()) {
      return plain.length > 170 ? plain.slice(0, 167).trimEnd() + "\u2026" : plain;
    }
  }
  return `A ${p.content_type.replace(/_/g, " ")} from ${p.genre.name}. Tap to read it.`;
}

type RowGeo = { row: number; top: number; h: number };

// Scroll animation. A row stays perfectly still while it is on screen. The
// effect starts only once the WHOLE row has been in view (its bottom is on
// screen) and its top reaches the header, so every card is clearly seen first.
//  - the left and right card spin away (direction flips every row)
//  - the central card zooms out, sinking behind the next row
// Scroll back up and it all reverses. Smooth because positions are measured
// once (and again only when the grid changes size), and only rows that are
// actually moving are touched.
function useScrollEffects(
  cardRefs: React.MutableRefObject<(HTMLAnchorElement | null)[]>,
  pieces: ContentPiece[],
  columns: number
) {
  useEffect(() => {
    const leaveFrom = 92; // px: the header line the row must reach before it starts leaving
    const list = cardRefs.current;
    list.length = pieces.length;

    let rows: RowGeo[] = [];
    const active = new Set<number>(); // rows that currently carry a transform
    const settled = new Set<number>(); // rows already in their final state
    let ticking = false;
    let needMeasure = false;
    let dead = false;

    const clearRow = (row: number) => {
      const start = row * columns;
      for (let i = start; i < Math.min(start + columns, list.length); i++) {
        const el = list[i];
        if (!el) continue;
        el.style.transform = "";
        el.style.opacity = "";
        el.style.pointerEvents = "";
        el.style.willChange = "";
      }
    };

    // start clean (the number of columns may have changed)
    for (let r = 0; r * columns < list.length; r++) clearRow(r);

    const measure = () => {
      const first = list.find(Boolean);
      const grid = first?.parentElement as HTMLElement | null | undefined;
      if (!first || !grid) {
        rows = [];
        return;
      }
      const gridDoc = grid.getBoundingClientRect().top + window.scrollY;
      const gridOff = grid.offsetTop;
      const out: RowGeo[] = [];
      for (let r = 0; r * columns < list.length; r++) {
        const lead = list[r * columns];
        if (lead) out.push({ row: r, top: gridDoc + (lead.offsetTop - gridOff), h: lead.offsetHeight });
      }
      rows = out;
    };

    const apply = () => {
      ticking = false;
      if (dead) return;
      if (needMeasure) {
        needMeasure = false;
        measure();
      }
      const y = window.scrollY;
      const vh = window.innerHeight;

      for (const g of rows) {
        // the effect starts when the top reaches the header AND the whole row has been on screen
        const startY = Math.max(g.top - leaveFrom, g.top + g.h - vh + 16);
        const raw = (y - startY) / Math.max(260, g.h * 0.9);

        if (raw <= 0) {
          if (active.has(g.row)) {
            clearRow(g.row);
            active.delete(g.row);
            settled.delete(g.row);
          }
          continue;
        }

        const done = raw >= 1;
        if (done) {
          if (settled.has(g.row)) continue; // already in its final state
          settled.add(g.row);
        } else {
          settled.delete(g.row);
        }
        active.add(g.row);

        const start = g.row * columns;
        const end = Math.min(start + columns, list.length);
        const rowIsOdd = g.row % 2 === 1;

        for (let i = start; i < end; i++) {
          const el = list[i];
          if (!el) continue;
          const col = i - start;
          const central = columns >= 3 ? col > 0 && col < columns - 1 : columns === 1;

          if (central) {
            const rp = clamp01(raw);
            const e = rp * rp * (3 - 2 * rp); // smooth start and end
            el.style.transformOrigin = "center center";
            el.style.transform = `translate3d(0, ${(e * g.h * 0.5).toFixed(1)}px, 0) scale(${(1 - e * 0.42).toFixed(3)})`;
            el.style.opacity = (1 - e * 0.92).toFixed(3);
            el.style.pointerEvents = e > 0.7 ? "none" : "auto";
          } else {
            const progress = Math.min(raw, 1) ** 1.5;
            let direction = 0;
            if (columns > 1) {
              const mid = (columns - 1) / 2;
              if (col < mid) direction = rowIsOdd ? -1 : 1;
              else if (col > mid) direction = rowIsOdd ? 1 : -1;
            }
            const scale = 1 - progress * 0.4;
            const rotate = progress * 60 * direction;
            const translateX = progress * 40 * direction;
            el.style.transformOrigin = "center top";
            el.style.transform = `translateX(${translateX.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(2)}deg)`;
            el.style.opacity = (1 - progress * 0.95).toFixed(3);
            el.style.pointerEvents = progress > 0.7 ? "none" : "auto";
          }

          // only keep a layer for cards that are moving right now
          el.style.willChange = done ? "" : "transform, opacity";
        }
      }
    };

    const schedule = () => {
      if (!ticking && !dead) {
        ticking = true;
        requestAnimationFrame(apply);
      }
    };
    const remeasure = () => {
      needMeasure = true;
      schedule();
    };

    measure();
    apply();

    const first = list.find(Boolean);
    const grid = first?.parentElement;
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(remeasure) : null;
    if (ro && grid) ro.observe(grid);
    if (document.fonts) document.fonts.ready.then(remeasure);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure);
    return () => {
      dead = true;
      ro?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
    };
  }, [cardRefs, pieces, columns]);
}

function MuseGrid({ pieces }: { pieces: ContentPiece[] }) {
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const columns = useColumns();
  useScrollEffects(cardRefs, pieces, columns);

  return (
    <div className="grid gap-x-8 gap-y-12 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-3xl lg:max-w-[72rem] mx-auto">
      {pieces.map((piece, i) => {
        const pubDate = (piece as unknown as { published_at?: string | null }).published_at;
        return (
          <Link
            key={piece.id}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            href={`/piece/${piece.slug}`}
            className="mz-card group relative flex flex-col"
            // later rows sit on top of earlier ones
            style={{ zIndex: Math.floor(i / columns) + 1 }}
          >
            <div className="mz-box">
              <div
                className="mz-card-img relative aspect-[16/10]"
                style={{ background: "var(--border)" }}
              >
                {piece.cover_image && (
                  <img
                    src={piece.cover_image}
                    alt={piece.title}
                    loading="lazy"
                    decoding="async"
                    className="mz-photo w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="flex flex-1 flex-col pt-4">
                <div className="flex items-center gap-3 font-display text-[0.95rem] tracking-[0.14em] uppercase">
                  <span style={{ color: genreColor(piece.genre.slug) }}>{piece.genre.name}</span>
                  <span style={{ color: "var(--text-muted)" }}>{piece.content_type}</span>
                </div>

                <h3 className="font-block text-[1.2rem] sm:text-[1.35rem] leading-tight mt-2.5 break-words">
                  {piece.title}
                </h3>

                {piece.subtitle && (
                  <p
                    className="font-slab text-[1rem] mt-2 leading-snug"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {piece.subtitle}
                  </p>
                )}

                {/* pushed to the bottom, so every card's date + READ line up */}
                <div className="mt-auto pt-4 flex items-center justify-between gap-3">
                  <span className="font-body text-[0.95rem]" style={{ color: "var(--text-muted)" }}>
                    {pubDate
                      ? new Date(pubDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : ""}
                  </span>
                  <span className="mz-read inline-flex items-center gap-2">
                    Read <span className="mz-arrow" aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </div>

            {/* on hover the card dims and this chat bubble sits in the centre */}
            <span
              className={`mz-bubble ${i % 2 === 0 ? "mz-bubble-pink" : "mz-bubble-blue"}`}
              aria-hidden="true"
            >
              {blurbOf(piece)}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export default memo(MuseGrid);