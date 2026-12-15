"use client";

import { useEffect, useRef, useState } from "react";

export type FilterChoice = { key: string; label: string; count?: number };

// One filter ("Genre" or "Type"). Shows what is picked right now; hover (or
// tap on a phone) opens a clean list to choose from.
export default function FilterDropdown({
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
        aria-haspopup="listbox"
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
        className={`absolute top-full pt-3 z-30 transition-all duration-200 ${
          align === "right" ? "right-0" : "left-0"
        } ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-1 pointer-events-none"
        }`}
      >
        <div className="mz-panel min-w-[15rem] max-w-[85vw] max-h-[60vh] overflow-auto rounded-2xl py-2">
          <ul role="listbox" aria-label={label}>
            <li>
              <button
                type="button"
                className="mz-fd-opt"
                data-on={active === null}
                onClick={() => pick(null)}
              >
                {allLabel}
              </button>
            </li>
            {choices.map((c) => (
              <li key={c.key}>
                <button
                  type="button"
                  className="mz-fd-opt"
                  data-on={active === c.key}
                  onClick={() => pick(c.key)}
                >
                  <span>{c.label}</span>
                  {c.count !== undefined && <small>{c.count}</small>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}