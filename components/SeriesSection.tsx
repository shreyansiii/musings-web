"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { actionLabel } from "@/lib/actionLabel";
import { ContentPiece } from "@/lib/api";
import { SERIES, piecesFor } from "@/lib/series";
import { getSeries, colorFor } from "@/lib/seriesApi";
import "@/components/series-fx.css";

type Group = { series: { title: string; blurb: string; color: string }; items: ContentPiece[] };

// ---------------------------------------------------------------------------
// Series carousel.
//
//  - Pick a series from the tabs.
//  - Swipe / drag / use the arrows or arrow keys through its pieces.
//  - The card in the middle is in full colour and lifted; the others sit back
//    in black & white. Click a side card to bring it to the middle; click the
//    middle card to open it.
//  - With a mouse, the card under the pointer tilts a little towards it.
//
// Built on native scroll-snap, so nothing runs while you are not touching it.
// The list of series lives in lib/series.ts.
// ---------------------------------------------------------------------------
const CARD_W = "var(--sw)";

export default function SeriesSection({ pieces }: { pieces: ContentPiece[] }) {
  const [apiGroups, setApiGroups] = useState<Group[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let off = false;
    getSeries()
      .then((list) => {
        if (off) return;
        setApiGroups(
          list
            .map((s, i) => ({
              series: { title: s.name, blurb: s.description, color: colorFor(i) },
              items: s.pieces,
            }))
            
        );
      })
      .catch(() => {
        if (!off) setFailed(true);
      });
    return () => {
      off = true;
    };
  }, []);

  const legacyGroups: Group[] = useMemo(
    () =>
      failed
        ? SERIES.map((s) => ({ series: s, items: piecesFor(s, pieces) })).filter(
            (g) => g.items.length > 0
          )
        : [],
    [pieces, failed]
  );

  const groups: Group[] = apiGroups ?? legacyGroups;

  const [sIdx, setSIdx] = useState(0);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const LIMIT = 3;
  const [showAll, setShowAll] = useState(false);
  const expanded = showAll || sIdx >= LIMIT;
  const trackRef = useRef<HTMLDivElement>(null);
  const ticking = useRef(false);
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const justDragged = useRef(false);

  // start hidden, jump to the first card with no animation, then fade in
  useEffect(() => {
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      trackRef.current?.scrollTo({ left: 0, behavior: "auto" });
      r2 = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [sIdx, groups.length]);

  if (groups.length === 0) return null;

  const group = groups[Math.min(sIdx, groups.length - 1)];
  const { series, items } = group;
  const count = items.length;

  const reduce = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const updateActive = () => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    const startMode = !!first && getComputedStyle(first).scrollSnapAlign.indexOf("start") >= 0;
    const mid = startMode
      ? el.scrollLeft + (parseFloat(getComputedStyle(el).paddingLeft) || 0) + first!.offsetWidth / 2
      : el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestD = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const h = c as HTMLElement;
      const d = Math.abs(h.offsetLeft + h.offsetWidth / 2 - mid);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setActive(best);
  };

  const onScroll = () => {
    if (ticking.current) return;
    ticking.current = true;
    requestAnimationFrame(() => {
      ticking.current = false;
      updateActive();
    });
  };

  const goTo = (i: number) => {
    const el = trackRef.current;
    const child = el?.children[Math.max(0, Math.min(count - 1, i))] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({
      left: getComputedStyle(child).scrollSnapAlign.indexOf("start") >= 0 ? child.offsetLeft - (parseFloat(getComputedStyle(el).paddingLeft) || 0) : child.offsetLeft + child.offsetWidth / 2 - el.clientWidth / 2,
      behavior: reduce() ? "auto" : "smooth",
    });
  };

  const pickSeries = (i: number) => {
    setSIdx(i); setPickerOpen(false);
    setActive(0);
    requestAnimationFrame(() => trackRef.current?.scrollTo({ left: 0 }));
  };

  // mouse drag (touch and trackpads already scroll natively)
  const onMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current;
    if (!el || e.button !== 0) return;
    drag.current = { x: e.clientX, left: el.scrollLeft, moved: false };
    el.style.scrollSnapType = "none";
    el.style.cursor = "grabbing";
  };
  const onMouseMove = (e: React.MouseEvent) => {
    const el = trackRef.current;
    const d = drag.current;
    if (!el || !d) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    el.scrollLeft = d.left - dx;
  };
  const endDrag = () => {
    const el = trackRef.current;
    if (!el || !drag.current) return;
    justDragged.current = drag.current.moved;
    drag.current = null;
    el.style.scrollSnapType = "";
    el.style.cursor = "";
    setTimeout(() => (justDragged.current = false), 0);
  };

  // tilt the hovered card towards the pointer (mouse only, no animation loop)
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse" || drag.current) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(px * 6).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  return (
    <section aria-labelledby="series-heading" className="mb-20 sm:mb-28">
      <style>{`
        .series-track { scrollbar-width: none; opacity: 0; transition: opacity .5s ease; }
        .series-track[data-ready="true"] { opacity: 1; }
        .series-track[data-ready="false"] .series-card { transition: none !important; }
        @media (prefers-reduced-motion: reduce) { .series-track { opacity: 1; transition: none; } }
        .series-track::-webkit-scrollbar { display: none; }

        .series-card {
          --rx: 0deg;
          --ry: 0deg;
          transition: transform .3s cubic-bezier(.3,.8,.2,1), opacity .45s ease, box-shadow .35s ease;
          will-change: transform;
        }
        /* black & white until the card is in the middle or hovered */
        .series-card img {
          filter: grayscale(1) contrast(1.05);
          transition: filter .6s ease, transform .7s cubic-bezier(.3,.8,.2,1);
        }
        .series-card[data-on="true"] img,
        .series-card:hover img { filter: grayscale(0) contrast(1); }
        .series-card:hover img { transform: scale(1.06); }

        @media (max-width: 899px) {
          /* a flick moves exactly one card, never skips */
          .series-track > .series-card { scroll-snap-stop: always; }
          .series-card {
            transition: transform .35s cubic-bezier(.22,.8,.2,1), opacity .35s ease;
            backface-visibility: hidden;
          }
          .series-card img { transition: filter .35s ease; }
          .series-card:hover img { transform: none; }
        }

        @media (min-width: 900px) {
          /* desktop smoothness */
          .series-card {
            transition: transform .3s cubic-bezier(.22,.8,.2,1), opacity .3s ease;
            contain: layout style;
            backface-visibility: hidden;
          }
          .series-card img {
            transition: filter .35s ease, transform .5s cubic-bezier(.22,.8,.2,1);
            transform: translateZ(0);
          }
          .series-track { scroll-behavior: auto; }
        }

        @keyframes series-fade {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: none; }
        }
        .series-fade { animation: series-fade .5s cubic-bezier(.2,.8,.2,1) both; }

        @media (prefers-reduced-motion: reduce) {
          .series-card, .series-card img { transition: none; }
          .series-fade { animation: none; }
        }
      `}</style>

      <div className="text-center">
        <p
          className="font-display tracking-[0.34em] uppercase mb-3 text-xl sm:text-2xl tracking-[0.24em]"
          style={{ color: "var(--pink)" }}
        >
          Collections
        </p>
        <h2
          id="series-heading"
          className="font-block text-3xl sm:text-5xl tracking-[0.06em]"
        >
          OUR SERIES
        </h2>
      </div>

      {/* series picker */}
      <div className="series-toggle-wrap">
        <button
          type="button"
          className="mz-hand-btn series-toggle"
          aria-expanded={pickerOpen}
          aria-controls="series-list"
          onClick={() => setPickerOpen((o) => !o)}
        >
          <span>{series.title}</span>
          <svg className="series-chev" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 5l5 5 5-5" />
          </svg>
        </button>
      </div>
      <div
        role="tablist"
        aria-label="Series" id="series-list" data-open={pickerOpen}
        className="series-picker flex flex-wrap justify-center gap-x-8 gap-y-2 mt-8 mb-6"
      >
        {groups.length > LIMIT && (
          <button
            type="button"
            role="button"
            className="mz-tab series-more"
            aria-expanded={expanded} aria-label={expanded ? "Show fewer series" : "Show all series"}
            onClick={() => {
              if (expanded) {
                setShowAll(false);
                if (sIdx >= LIMIT) pickSeries(0);
              } else {
                setShowAll(true);
              }
            }}
          >
            <span>{expanded ? "Less" : `+${groups.length - LIMIT}`}</span>
            <svg className="series-more-chev" width="12" height="12" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 5l5 5 5-5" />
            </svg>
          </button>
        )}
        {groups
          .map((g, i) => ({ g, i }))
          .filter(({ i }) => i < LIMIT || expanded)
          .map(({ g, i }) => (
          <button
            key={g.series.title}
            role="tab"
            aria-selected={i === sIdx}
            onClick={() => pickSeries(i)}
            className={"mz-tab" + (i >= LIMIT ? " series-extra" : "")} style={{ ["--k" as string]: i - LIMIT } as React.CSSProperties}
          >
            <span className="mz-tab-no">{String(i + 1).padStart(2, "0")}</span>
            <span>{g.series.title}</span>
            <span className={"mz-tab-count" + (g.items.length === 0 ? " series-soon-badge" : "")}>{g.items.length || "Soon"}</span>
          </button>
        ))}
      </div>

      <p
        key={series.title}
        className="series-fade font-slab text-lg sm:text-xl leading-snug text-center max-w-2xl mx-auto px-4"
        style={{ color: "var(--text-muted)" }}
      >
        {series.blurb}
      </p>

      {/* the carousel */}
      {count === 0 && (<div className="series-soon" role="status"><span className="series-soon-dot" aria-hidden="true" /><p className="series-soon-title font-block">COMING SOON</p><p className="series-soon-sub font-slab">Guess good stories take their time?</p></div>)}
      <div className="relative series-wrap" data-many={count > 2} data-empty={count === 0}>
<button
          onClick={() => goTo(active - 1)}
          
          aria-label="Previous"
          className="mz-outline series-arrow series-arrow-prev rounded-full flex items-center justify-center disabled:opacity-30"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 2L4 7l5 5" />
          </svg>
        </button>
<button
          onClick={() => goTo(active + 1)}
          
          aria-label="Next"
          className="mz-outline series-arrow series-arrow-next rounded-full flex items-center justify-center disabled:opacity-30"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 2l5 5-5 5" />
          </svg>
        </button>
        <div
          key={series.title}
          ref={trackRef}
          data-ready={ready}
          onScroll={onScroll}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={endDrag}
          onMouseLeave={endDrag}
          onClickCapture={(e) => {
            if (justDragged.current) e.preventDefault();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              goTo(active + 1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              goTo(active - 1);
            }
          }}
          tabIndex={0}
          aria-label={`${series.title}, ${items.length} pieces`}
          className="series-track relative flex gap-5 sm:gap-7 overflow-x-auto py-10 cursor-grab select-none outline-none"
          style={{
            scrollSnapType: "x mandatory",
            paddingInline: "var(--sp)",
            // full-bleed
            width: "100vw",
            marginLeft: "calc(50% - 50vw)",
            WebkitOverflowScrolling: "touch",
            overscrollBehaviorX: "contain",
          }}
        >
          {items.map((piece, i) => {
            const on = i === active;
            const no = String(i + 1).padStart(2, "0");
            return (
              <Link
                key={piece.id}
                href={`/piece/${piece.slug}`}
                draggable={false}
                data-on={on}
                onClick={(e) => {
                  // a side card first moves to the middle; the middle one opens
                  if (!on && window.matchMedia("(max-width: 899px)").matches) {
                    e.preventDefault();
                    goTo(i);
                  }
                }}
                onPointerMove={tilt}
                onPointerLeave={untilt}
                className="series-card group shrink-0 flex flex-col rounded-3xl overflow-hidden"
                style={{
                  width: CARD_W,
                  
                  background: "#fff",
                  border: "3px solid var(--mz-green, #00ff00)",
                  borderRadius: "2rem",
                  boxShadow: on ? "var(--shadow-lift)" : "var(--shadow-soft)",
                  transform: `perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) scale(${
                    on ? 1 : 0.92
                  })`,
                  opacity: on ? 1 : 0.7,
                }}
              >
                <div className="relative aspect-[4/3] md:aspect-[16/9] overflow-hidden">
                  {piece.cover_image && (
                    <img
                      src={piece.cover_image}
                      alt={piece.title}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div
                    className="absolute inset-x-0 bottom-0 h-1/2 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(to top, rgba(12,15,36,0.6), transparent)",
                    }}
                  />
                  <span
                    className="font-accent absolute left-4 bottom-2 text-white text-4xl leading-none"
                    aria-hidden="true"
                  >
                    {no}
                  </span>
                </div>

                <div className="flex flex-col flex-1 p-5">
                  <span
                    className="font-display text-[0.86rem] tracking-[0.22em] uppercase"
                    style={{ color: series.color }}
                  >
                    {piece.content_type}
                  </span>
                  <h3 className="font-block text-xl sm:text-2xl leading-snug break-words mt-2">
                    {piece.title}
                  </h3>
                  {piece.subtitle && (
                    <p
                      className="font-slab text-base mt-2 leading-snug"
                      style={{
                        color: "var(--text-muted)",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {piece.subtitle}
                    </p>
                  )}
                  <div className="mt-auto pt-5 flex items-center justify-between">
                    <span className="font-display text-[0.88rem] tracking-[0.22em] uppercase">
                      {on ? actionLabel(piece.content_type) : (<><span className="lbl-d">{actionLabel(piece.content_type)}</span><span className="lbl-m">Bring to front</span></>)}
                    </span>
                    <span className="mz-arrow" aria-hidden="true">&rarr;</span>
                  </div>
                </div>
              </Link>
            );
          })}

</div>
      </div>

      {/* arrows + dots */}
      <div className="flex items-center justify-center gap-5 -mt-2">
        

        <div className="flex items-center gap-2">
          {Array.from({ length: count }).map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: i === active ? 26 : 8,
                background: i === active ? series.color : "var(--border)",
              }}
            />
          ))}
        </div>

        
      </div>
    </section>
  );
}