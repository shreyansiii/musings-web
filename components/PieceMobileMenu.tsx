"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SeriesPart } from "@/components/SeriesMenu";
import { partNumber, seriesOf } from "@/lib/series";
import "./series-menu.css";

const css = `
  .pmm-bar { display:flex; align-items:center; justify-content:space-between; gap:.5rem; min-height:3.25rem; padding:.4rem .75rem; }
  .pmm-bar .pmm-burger, .pmm-bar .pmm-series,
  .pmm-panel a.pmm-item {
    display:inline-flex; align-items:center; justify-content:center; gap:.4rem;
    font-family: var(--font-body), system-ui, sans-serif !important;
    font-weight:500 !important; font-size:.78rem !important; line-height:1.2 !important;
    letter-spacing:normal !important; text-transform:none !important;
    height:auto !important; min-height:0 !important;
    padding:.35rem .8rem !important; border:2px solid #000 !important;
    border-radius:18px 9px 16px 10px / 10px 16px 9px 18px !important;
    background: linear-gradient(100deg, var(--pink), var(--blue, #0000cd)) !important;
    color:#fff !important; -webkit-text-fill-color:#fff !important;
    box-shadow:2px 2px 0 #000 !important; cursor:pointer; text-decoration:none; white-space:nowrap;
  }
  @media (max-width:400px) {
    .pmm-bar .pmm-burger, .pmm-bar .pmm-series, .pmm-panel a.pmm-item { padding:.3rem .6rem !important; font-size:.7rem !important; }
  }
  .pmm-bar .pmm-burger[aria-expanded="true"], .pmm-bar .pmm-series[aria-expanded="true"] {
    background: var(--mz-green, #00ff00) !important; color:#000 !important; -webkit-text-fill-color:#000 !important;
  }
  .pmm-panel {
    position:absolute; top:100%; left:.75rem; right:auto; width:min(58vw, 11rem); margin-top:.25rem;
    display:flex; flex-direction:column; gap:.35rem; padding:.4rem;
    background:#fff; border:2px solid #000; border-radius:.9rem; box-shadow:2px 2px 0 #000;
    max-height: calc(100dvh - 5rem); overflow-y:auto;
  }
  .pmm-panel.pmm-wide {
    left:auto; right:.75rem; width:min(88vw, 22rem); padding:1rem; gap:0;
    background:var(--bg); color:var(--text);
    border:3px solid var(--pink, #e8a0bf); border-radius:1.5rem;
    box-shadow:0 20px 25px -5px rgba(0,0,0,.1), 0 8px 10px -6px rgba(0,0,0,.1);
  }
  .pmm-panel a.pmm-item { width:100%; justify-content:flex-start; }
  #pmm-panel { width:auto; align-items:flex-start; gap:.45rem; padding:0 0 4px; background:transparent; border:0; box-shadow:none; }
  #pmm-panel a.pmm-item { width:auto; min-width:5.5rem; justify-content:center; padding:.3rem .75rem !important; }
  /* pmm displace: same press-in effect on every menu button */
  .pmm-bar .pmm-burger, .pmm-bar .pmm-series, .pmm-panel a.pmm-item {
    transition: transform .15s ease, box-shadow .15s ease, background .2s ease, color .2s ease;
  }
  .pmm-bar .pmm-burger:is(:hover, :focus-visible, :active),
  .pmm-bar .pmm-series:is(:hover, :focus-visible, :active),
  .pmm-panel a.pmm-item:is(:hover, :focus-visible, :active) {
    transform: translate(2px, 2px) !important;
    box-shadow: 0 0 0 #000 !important;
  }
  /* remove the little scrollbar under the menu buttons */
  #pmm-panel { overflow: visible; max-height: none; }
  /* dark gradient behind the open menu, so the menu is the highlight */
  .pmm-scrim {
    position: fixed; inset: 0; z-index: 40;
    background: linear-gradient(to bottom, rgba(0,0,0,.7), rgba(0,0,0,.9));
    animation: pmm-fade .25s ease both;
  }
  @keyframes pmm-fade { from { opacity: 0; } to { opacity: 1; } }
  @media (min-width: 640px) { .pmm-scrim { display: none; } }
  @media (prefers-reduced-motion: reduce) { .pmm-scrim { animation: none; } }
  .pmm-chev { width:13px; height:13px; transition: transform .2s ease; }
  .pmm-chev[data-open="true"] { transform: rotate(180deg); }
  .pmm-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.25rem; }
  .pmm-panel a.mz-sm-row[data-here="true"] {
    background: linear-gradient(100deg, rgba(0,255,0,.30), rgba(0,255,0,.10));
  }
  /* pmm touch: bigger, well-spaced, tap-friendly buttons */
  .pmm-bar { min-height: 3.75rem; padding: .5rem .85rem; }
  .pmm-bar .pmm-burger, .pmm-bar .pmm-series, #pmm-panel a.pmm-item {
    min-height: 44px !important;
    padding: .6rem 1.1rem !important;
    font-size: .92rem !important;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
    user-select: none;
  }
  #pmm-panel { gap: .75rem; padding: .5rem 0 .9rem; margin-top: .35rem; }
  #pmm-panel a.pmm-item { min-width: 9rem; }
  .pmm-panel a.mz-sm-row { min-height: 44px; }
  @media (max-width: 380px) {
    .pmm-bar .pmm-burger, .pmm-bar .pmm-series, #pmm-panel a.pmm-item {
      font-size: .85rem !important;
      padding: .55rem .9rem !important;
    }
  }
`;

export default function PieceMobileMenu({
  parts,
  currentSlug,
}: {
  parts: SeriesPart[];
  currentSlug: string;
}) {
  const [open, setOpen] = useState(false);
  const [seriesOpen, setSeriesOpen] = useState(false);
  const pathname = usePathname();
  const rootRef = useRef<HTMLDivElement>(null);

  const current = parts.find((p) => p.slug === currentSlug);
  const series = current
    ? seriesOf({ slug: currentSlug, subtitle: current.subtitle, title: current.title })
    : null;

  useEffect(() => {
    setOpen(false);
    setSeriesOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open && !seriesOpen) return;
    const closeAll = () => {
      setOpen(false);
      setSeriesOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) closeAll();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, seriesOpen]);

  const close = () => {
    setOpen(false);
    setSeriesOpen(false);
  };

  return (
    <div ref={rootRef} className="sm:hidden">
      <style>{css}</style>
      <div className="pmm-bar">
        <button
          type="button"
          className="pmm-burger"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="pmm-panel"
          onClick={() => {
            setSeriesOpen(false);
            setOpen((o) => !o);
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          <span>Menu</span>
        </button>

        {parts.length > 0 && (
          <button
            type="button"
            className="pmm-series"
            aria-expanded={seriesOpen}
            aria-controls="pmm-series-panel"
            onClick={() => {
              setOpen(false);
              setSeriesOpen((s) => !s);
            }}
          >
            <span>Explore this series</span>
            <svg className="pmm-chev" data-open={seriesOpen} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}
      </div>

      {open && (
        <style>{`/* pmm-navdim */
          @media (max-width: 639px) {
            header.piece-bar {
              background: transparent !important;
              backdrop-filter: none !important;
              -webkit-backdrop-filter: none !important;
              border-bottom-color: transparent !important;
            }
          }
        `}</style>
      )}
      {open && typeof document !== "undefined" &&
        createPortal(<div className="pmm-scrim" aria-hidden="true" />, document.body)}
      {open && (
        <nav id="pmm-panel" className="pmm-panel" aria-label="Site menu">
          <Link href="/" className="pmm-item" onClick={close}>
            <span>&larr; Home</span>
          </Link>
          <Link href="/#mz-muses-anchor" className="pmm-item" onClick={close}>
            <span>All Muses</span>
          </Link>
          <Link href="/about" className="pmm-item" onClick={close}>
            <span>About</span>
          </Link>
          <Link href="/contact" className="pmm-item" onClick={close}>
            <span>Contact</span>
          </Link>
        </nav>
      )}

      {seriesOpen && parts.length > 0 && (
        <nav id="pmm-series-panel" className="pmm-panel pmm-wide" aria-label="Series">
          {series && (
            <p className="mz-sm-title font-display text-sm leading-snug">{series.title}</p>
          )}
          <p className="font-body text-sm leading-relaxed mb-3" style={{ color: "var(--text-muted)" }}>
            {parts.length} {parts.length === 1 ? "article" : "articles"}
          </p>
          <ul className="pmm-list">
            {parts.map((p, i) => {
              const here = p.slug === currentSlug;
              const sub = partNumber(p.subtitle);
              const n = sub < 999 ? sub : partNumber(p.title);
              return (
                <li key={p.id}>
                  <Link
                    href={`/piece/${p.slug}`}
                    aria-current={here ? "page" : undefined}
                    data-here={here}
                    className="mz-sm-row flex items-start gap-3 rounded-2xl px-3 py-2.5"
                    onClick={close}
                  >
                    <span className="mz-sm-part font-display text-sm mt-0.5 shrink-0 w-12" style={{ color: "var(--pink)" }}>
                      Part {n < 999 ? n : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="font-display block text-sm leading-snug">{p.title}</span>
                      {here && (
                        <span className="mz-sm-sub font-body block text-sm mt-0.5" style={{ color: "var(--text-muted)" }}>
                          You&apos;re reading this
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
}