"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { partNumber, seriesOf } from "@/lib/series";
import "./series-menu.css";

// ---------------------------------------------------------------------------
// "Explore this series" button for article pages.
//
// Hover the button (or tap it on a phone) and a list of every article in the
// series drops down, with the one you are reading marked. It renders nothing
// when the article is not part of a series.
//
// The article page works out the list on the server and passes it in as
// `parts`, so there is no extra loading on the page.
// ---------------------------------------------------------------------------
export type SeriesPart = {
  id: number | string;
  slug: string;
  title: string;
  subtitle?: string | null;
};

export default function SeriesMenu({
  slug,
  subtitle,
  parts,
  align = "left",
}: {
  slug: string;
  subtitle?: string | null;
  parts: SeriesPart[];
  align?: "left" | "right"; // which edge of the button the list lines up with
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const hoverOpened = useRef(false);
  const canHover = () => window.matchMedia("(hover: hover)").matches;

  const series = seriesOf({ slug, subtitle, title: parts.find((p) => p.slug === slug)?.title });

  // close on Escape or a tap elsewhere
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!series || parts.length === 0) return null;

  const color = "var(--pink)";

  return (
    <div
      ref={boxRef}
      className="relative inline-block"
      onMouseEnter={() => {
        if (canHover()) {
          hoverOpened.current = true;
          setOpen(true);
        }
      }}
      onMouseLeave={() => {
        if (canHover()) {
          hoverOpened.current = false;
          setOpen(false);
        }
      }}
    >
      {/* same hand-drawn gradient button as everywhere else; green while open / hovered */}
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => {
          // a click right after a hover-open should not close it again
          setOpen((o) => (hoverOpened.current ? true : !o));
          hoverOpened.current = false;
        }}
        className="flex items-center gap-2 px-5 py-2.5 whitespace-nowrap rounded-full bg-black text-white border border-black hover:bg-white hover:text-black transition-colors duration-200"
      >
        Explore this series
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
          aria-hidden="true"
        >
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>

      {/* the top padding keeps the panel "attached" so the hover doesn't drop */}
      <div
        aria-hidden={!open}
        className={`absolute ${
          align === "right" ? "right-0" : "left-0"
        } top-full pt-3 z-40 transition-all duration-200 ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-1 pointer-events-none"
        }`}
      >
        <div
          className="w-[min(22rem,88vw)] rounded-3xl border-[3px] p-4 shadow-xl"
          style={{
            background: "var(--bg)",
            borderColor: "var(--pink, #e8a0bf)",
            color: "var(--text)",
          }}
        >
          <p className="mz-sm-title font-display text-sm sm:text-base leading-snug">
            {series.title}
          </p>
          <p
            className="font-body text-sm sm:text-sm leading-relaxed mb-3"
            style={{ color: "var(--text-muted)" }}
          >
            {parts.length} {parts.length === 1 ? "article" : "articles"}
          </p>

          <ul className="flex flex-col gap-1">
            {parts.map((p, i) => {
              const here = p.slug === slug;
              const sub = partNumber(p.subtitle);
              const n = sub < 999 ? sub : partNumber(p.title);
              return (
                <li key={p.id}>
                  <Link
                    href={`/piece/${p.slug}`}
                    tabIndex={open ? 0 : -1}
                    aria-current={here ? "page" : undefined}
                    data-here={here}
                    className="mz-sm-row flex items-start gap-3 rounded-2xl px-3 py-2.5"
                  >
                    <span
                      className="mz-sm-part font-display text-sm mt-0.5 shrink-0 w-12"
                      style={{ color }}
                    >
                      Part {n < 999 ? n : i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="font-display block text-sm sm:text-base leading-snug">
                        {p.title}
                      </span>
                      {here && (
                        <span
                          className="mz-sm-sub font-body block text-sm mt-0.5"
                          style={{ color: "var(--text-muted)" }}
                        >
                          You&apos;re reading this
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
