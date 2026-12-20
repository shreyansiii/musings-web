"use client";

import { memo, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ContentPiece } from "@/lib/api";
import { genreColor } from "@/lib/genreColor";
import { actionLabel } from "@/lib/actionLabel";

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

// Each block of 6 cards: big, wide + small, small + wide, big.
type Kind = "big" | "wide" | "small";
const PATTERN: Kind[] = ["big", "wide", "small", "small", "wide", "big"];

function kindOf(i: number, total: number): Kind {
  const k = PATTERN[i % 6];
  // a wide / small card left alone on the last row becomes a big one
  if (i === total - 1 && (i % 6 === 1 || i % 6 === 3)) return "big";
  return k;
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// Phones: every card except the very last zooms out as it leaves the top.
// Uses CSS scroll-driven animation where supported (smooth, off the main thread),
// otherwise a cached-measurement JS fallback.
function useZoomOut(gridRef: React.RefObject<HTMLDivElement | null>, pieces: ContentPiece[], on: boolean) {
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const list = Array.from(grid.children) as HTMLElement[];
    const clear = (el: HTMLElement) => {
      el.style.transform = el.style.opacity = el.style.pointerEvents = el.style.transition = el.style.willChange = "";
    };
    list.forEach(clear);
    delete grid.dataset.sd;
    if (!on || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const native = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("animation-timeline: view()");
    if (native) {
      grid.dataset.sd = "true";
      return () => {
        delete grid.dataset.sd;
      };
    }

    // ---- JS fallback ----
    let width = window.innerWidth;
    let vh = window.innerHeight;
    let frame = 0;
    let tops: number[] = [];
    let hs: number[] = [];
    let maxY = 0;

    const measure = () => {
      const first = list[0];
      if (!first) return;
      const y = window.scrollY;
      const base = grid.getBoundingClientRect().top + y;
      tops = list.map((el) => base + (el.offsetTop - grid.offsetTop));
      hs = list.map((el) => el.offsetHeight);
      maxY = document.documentElement.scrollHeight - window.innerHeight;
    };

    const apply = () => {
      frame = 0;
      const y = window.scrollY;
      list.forEach((el, i) => {
        if (i === list.length - 1) return;
        const top = tops[i];
        const h = hs[i];
        const start = Math.max(top - 92, top + h - vh + 16);
        let dur = Math.max(260, h * 0.9);
        if (start + dur > maxY) dur = Math.max(120, maxY - start);
        const p = clamp01((y - start) / dur);
        if (p === 0) {
          if (el.style.transform) clear(el);
          return;
        }
        const e = p * p * (3 - 2 * p);
        el.style.transition = "none";
        el.style.transformOrigin = "50% 55%"; el.style.transform = `perspective(900px) rotateX(${e * 22}deg) scale(${1 - e * 0.3})`;
        el.style.opacity = String(clamp01(1 - e * 1.5));
        el.style.pointerEvents = e > 0.7 ? "none" : "auto";
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const remeasure = () => {
      measure();
      schedule();
    };
    const resize = () => {
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        vh = window.innerHeight;
        remeasure();
      }
    };

    measure();
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("load", remeasure);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(remeasure) : null;
    ro?.observe(grid);
    ro?.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("load", remeasure);
      ro?.disconnect();
      list.forEach(clear);
    };
  }, [gridRef, pieces, on]);
}
function MuseGrid({ pieces }: { pieces: ContentPiece[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 899px)");
    const upd = () => setPhone(mq.matches);
    upd();
    mq.addEventListener("change", upd);
    return () => mq.removeEventListener("change", upd);
  }, []);
  useZoomOut(gridRef, pieces, phone);

  // reveal each card when it scrolls into view
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      cards.forEach((c) => (c.dataset.in = "true"));
      return;
    }
    grid.dataset.js = "true";
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const el = e.target as HTMLElement;
          if (e.isIntersecting && e.intersectionRatio >= 0.15) el.dataset.in = "true";
          else if (e.intersectionRatio === 0 && window.innerWidth > 899) el.dataset.in = "false";
        });
      },
      { threshold: [0, 0.15] }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, [pieces]);

  return (
    <div ref={gridRef} className="mg-grid max-w-[72rem] mx-auto">
      {pieces.map((piece, i) => {
        const kind = kindOf(i, pieces.length);
        const pubDate = (piece as unknown as { published_at?: string | null }).published_at;
        return (
          <Link
            key={piece.id}
            href={`/piece/${piece.slug}`}
            className={`mz-card mg-card mg-${kind} group relative flex flex-col`}
            style={{ zIndex: i + 1, ["--rot" as string]: i % 2 === 0 ? "-11deg" : "11deg", ["--d" as string]: `${(i % 3) * 90}ms` } as React.CSSProperties}
          >
            <div className="mz-box">
              <div className="mz-card-img mg-img relative" style={{ background: "var(--border)" }}>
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

              <div className="mg-text flex flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[0.95rem] tracking-[0.14em] uppercase">
                  <span style={{ color: genreColor(piece.genre.slug) }}>{piece.genre.name}</span>
                  <span className="mg-type" style={{ color: "var(--text-muted)" }}>{piece.content_type}</span>
                </div>

                <h3 className="mg-title font-block leading-tight mt-2.5 break-words">{piece.title}</h3>

                {piece.subtitle && (
                  <p className="mg-sub font-slab text-[1rem] mt-2 leading-snug" style={{ color: "var(--text-muted)" }}>
                    {piece.subtitle}
                  </p>
                )}

                <div className="mg-foot mt-auto pt-4 flex items-center justify-between gap-3">
                  <span className="font-body text-[0.95rem]" style={{ color: "var(--text-muted)" }}>
                    {pubDate
                      ? new Date(pubDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                      : ""}
                  </span>
                  <span className="mz-read inline-flex items-center gap-2">
                    {actionLabel(piece.content_type)} <span className="mz-arrow" aria-hidden="true">&rarr;</span>
                  </span>
                </div>
              </div>
            </div>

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