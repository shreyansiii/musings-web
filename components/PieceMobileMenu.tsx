"use client";
/* eslint-disable react-hooks/set-state-in-effect */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { SeriesPart } from "@/components/SeriesMenu";

const css = `
  .pmm-bar { display:flex; align-items:center; min-height:3.75rem; padding:.5rem .75rem; }
  .pmm-burger, .pmm-item {
    display:inline-flex; align-items:center; gap:.6rem;
    font-family: var(--font-body), system-ui, sans-serif; font-weight:600; font-size:.8rem;
    padding:.35rem .8rem; border:2px solid #000;
    border-radius: var(--mz-hand, 26px 12px 24px 14px / 14px 24px 12px 26px);
    background: linear-gradient(100deg, var(--pink), var(--blue, #0000cd));
    color:#fff !important; box-shadow:2px 2px 0 #000; cursor:pointer; text-decoration:none;
  }
  .pmm-burger[aria-expanded="true"], .pmm-item[data-green="true"] {
    background: var(--mz-green, #00ff00); color:#000 !important;
  }
  .pmm-panel {
    position:absolute; top:100%; left:.75rem; right:.75rem; margin-top:.25rem;
    display:flex; flex-direction:column; gap:.45rem; padding:.7rem;
    background:#fff; border:2px solid #000; border-radius:1.25rem; box-shadow:4px 4px 0 #000;
    max-height: calc(100dvh - 5.5rem); overflow-y:auto;
  }
  .pmm-item { width:100%; justify-content:space-between; padding:.45rem .9rem; font-size:.82rem; }
  .pmm-chev { transition: transform .2s ease; }
  .pmm-chev[data-open="true"] { transform: rotate(180deg); }
  .pmm-list { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:.4rem; }
  .pmm-sub {
    display:block; padding:.6rem .85rem; border:1.5px solid #000; border-radius:.9rem;
    background:#fff; color:#000; text-decoration:none; font-weight:600; font-size:.85rem; line-height:1.3;
  }
  .pmm-sub small { display:block; margin-top:.15rem; font-weight:400; color:var(--text-muted); }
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
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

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
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
            {open ? (
              <path d="M5 5l14 14M19 5L5 19" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
          <span>Menu</span>
        </button>
      </div>

      {open && (
        <nav id="pmm-panel" className="pmm-panel" aria-label="Site menu">
          <Link href="/" className="pmm-item" onClick={close}>
            <span>&larr; Home</span>
          </Link>

          {parts.length > 0 && (
            <div>
              <button
                type="button"
                className="pmm-item"
                data-green={seriesOpen}
                aria-expanded={seriesOpen}
                onClick={() => setSeriesOpen((s) => !s)}
              >
                <span>Explore this series</span>
                <svg className="pmm-chev" data-open={seriesOpen} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </button>
              {seriesOpen && (
                <ul className="pmm-list" style={{ marginTop: "0.6rem" }}>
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
              )}
            </div>
          )}

          <Link href="/about" className="pmm-item" onClick={close}>
            <span>About</span>
          </Link>
          <Link href="/contact" className="pmm-item" onClick={close}>
            <span>Contact</span>
          </Link>
        </nav>
      )}
    </div>
  );
}