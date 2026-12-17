"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SeriesPart } from "@/components/SeriesMenu";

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
  .pmm-burger[aria-expanded="true"], .pmm-series[aria-expanded="true"] {
    background: var(--mz-green, #00ff00) !important; color:#000 !important; -webkit-text-fill-color:#000 !important;
  }
  .pmm-panel {
    position:absolute; top:100%; left:.75rem; right:auto; width:min(58vw, 11rem); margin-top:.25rem;
    display:flex; flex-direction:column; gap:.35rem; padding:.4rem;
    background:#fff; border:2px solid #000; border-radius:.9rem; box-shadow:2px 2px 0 #000;
    max-height: calc(100dvh - 5rem); overflow-y:auto;
  }
  .pmm-panel.pmm-wide { left:auto; right:.75rem; width:min(84vw, 18rem); }
  .pmm-panel a.pmm-item { width:100%; justify-content:flex-start; }
  .pmm-chev { width:13px; height:13px; transition: transform .2s ease; }
  .pmm-chev[data-open="true"] { transform: rotate(180deg); }
  .pmm-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.3rem; }
  .pmm-sub {
    display:block; padding:.35rem .6rem; border:1.5px solid #000; border-radius:.7rem;
    background:#fff; color:#000; text-decoration:none; font-weight:600; font-size:.78rem; line-height:1.25;
  }
  .pmm-sub small { display:block; margin-top:.1rem; font-weight:400; font-size:.7rem; color:var(--text-muted); }
  .pmm-sub[aria-current="page"] { background: var(--mz-green, #00ff00); }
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
        <nav id="pmm-panel" className="pmm-panel" aria-label="Site menu">
          <Link href="/" className="pmm-item" onClick={close}>
            <span>&larr; Home</span>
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
          <ul className="pmm-list">
            {parts.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/piece/${p.slug}`}
                  className="pmm-sub"
                  aria-current={p.slug === currentSlug ? "page" : undefined}
                  onClick={close}
                >
                  {p.title}
                  {p.subtitle && <small>{p.subtitle}</small>}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}