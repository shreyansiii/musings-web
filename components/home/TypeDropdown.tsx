"use client";

import { useEffect, useRef, useState } from "react";
import type { FilterChoice } from "./FilterDropdown";

const S = {
  width: 26,
  height: 26,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

// one little icon per content type
const ICONS: Record<string, React.ReactNode> = {
  article: (
    <svg {...S}>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  ),
  poem: (
    <svg {...S}>
      <path d="M20 4c-7 0-12 4-13 11l-2 5 5-2c7-1 11-6 11-13z" />
      <path d="M9 15l7-7" />
    </svg>
  ),
  photo_essay: (
    <svg {...S}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="M3 17l5-4 4 3 3-2 6 4" />
    </svg>
  ),
  video: (
    <svg {...S}>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="M10 9.5v5l4.5-2.5z" />
    </svg>
  ),
};
const FALLBACK = (
  <svg {...S}>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 8v8M8 12h8" />
  </svg>
);
const iconFor = (key: string) =>
  ICONS[key.toLowerCase().replace(/[\s-]+/g, "_")] ?? FALLBACK;

// The "Type" filter: hover (or tap on a phone) opens a panel of tiles, one
// per content type, each with an icon and how many pieces it has.
export default function TypeDropdown({
  label,
  allLabel,
  choices,
  active,
  onSelect,
  align = "left",
}: {
  label: string;
  allLabel: string;
  choices: FilterChoice[];
  active: string | null;
  onSelect: (key: string | null) => void;
  align?: "left" | "right";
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

  const current = choices.find((c) => c.key === active);
  const pick = (key: string | null) => {
    onSelect(key);
    setOpen(false);
  };
  const total = choices.reduce((n, c) => n + (c.count ?? 0), 0);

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
        data-set={!!current}
        onClick={() => {
          setOpen((o) => (hoverOpened.current ? true : !o));
          hoverOpened.current = false;
        }}
        className="mz-fd-btn"
      >
        <span className="mz-fd-k">{label}</span>
        <span className="mz-fd-v">{current ? current.label : "All"}</span>
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-300 self-center"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
          aria-hidden="true"
        >
          <path d="M2 4l4 4 4-4" />
        </svg>
      </button>

      {/* the top padding keeps the panel "attached" so the hover doesn't drop */}
      <div
        aria-hidden={!open}
        className={`absolute top-full pt-3 z-30 transition-all duration-200 ${align === "right" ? "right-0" : "left-0"} ${
          open ? "opacity-100 translate-y-0 pointer-events-auto visible" : "opacity-0 -translate-y-1 pointer-events-none invisible"
        }`}
      >
        <div className="mz-panel mz-tp rounded-2xl p-3" data-open={open}>
          <button
            type="button"
            className="mz-tile mz-tile-all"
            data-on={active === null}
            style={{ ["--td" as string]: "0s" } as React.CSSProperties}
            onClick={() => pick(null)}
          >
            <span className="mz-tile-l">{allLabel}</span>
            <span className="mz-tile-c">{total}</span>
          </button>

          {choices.map((c, i) => (
            <button
              key={c.key}
              type="button"
              className="mz-tile"
              data-on={active === c.key}
              style={{ ["--td" as string]: `${(i + 1) * 0.06}s` } as React.CSSProperties}
              onClick={() => pick(c.key)}
            >
              {iconFor(c.key)}
              <span>
                <span className="mz-tile-l block">{c.label}</span>
                {c.count !== undefined && (
                  <span className="mz-tile-c block mt-1">
                    {c.count} {c.count === 1 ? "piece" : "pieces"}
                  </span>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}