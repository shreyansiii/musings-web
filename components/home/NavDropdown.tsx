"use client";

import { useEffect, useRef, useState } from "react";
import type { PeopleGroup } from "@/lib/homeData";

// Header dropdown ("CITIES", "PEOPLE"): opens on hover with a mouse, on tap
// on a phone, closes on Escape or a tap elsewhere. Give it a plain `items`
// list, or `groups` for a list with headings.
export default function NavDropdown({
  label,
  title,
  items,
  groups,
  footer,
}: {
  label: string;
  title: string;
  items?: string[];
  groups?: PeopleGroup[];
  footer: string;
}) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const hoverOpened = useRef(false);
  const canHover = () => window.matchMedia("(hover: hover)").matches;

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

  return (
    <div
      ref={boxRef}
      className="relative"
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
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => (hoverOpened.current ? true : !o));
          hoverOpened.current = false;
        }}
        className="mz-nl gap-1.5"
      >
        {label}
        <svg
          width="9"
          height="9"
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
        className={`absolute left-0 top-full pt-2 z-50 transition-all duration-200 ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-1 pointer-events-none"
        }`}
      >
        <div
          className={`mz-panel mz-navpanel ${
            groups ? "w-[21rem]" : "w-72"
          } max-w-[85vw] max-h-[72vh] overflow-y-auto rounded-2xl px-6 py-5`}
        >
          <p
            className="font-display text-[0.9rem] tracking-[0.26em] uppercase mb-3"
            style={{ color: "var(--pink)" }}
          >
            {title}
          </p>

          {groups ? (
            <div>
              {groups.map((g) => (
                <div key={g.heading} className="mz-nd-group">
                  <p className="mz-nd-h font-display">{g.heading}</p>
                  <ul className="font-body text-base leading-relaxed">
                    {g.items.map((it) =>
                      typeof it === "string" ? (
                        <li key={it}>{it}</li>
                      ) : (
                        <li key={it.name}>
                          <span>{it.name}</span>
                          {it.note && <span className="mz-nd-note"> {it.note}</span>}
                        </li>
                      )
                    )}
                  </ul>
                </div>
              ))}
            </div>
          ) : (
            <ul className="font-body text-base leading-relaxed">
              {(items ?? []).map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          )}

          <p className="font-accent text-base mt-3" style={{ color: "var(--text-muted)" }}>
            {footer}
          </p>
        </div>
      </div>
    </div>
  );
}