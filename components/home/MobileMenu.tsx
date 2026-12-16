"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CITIES, PEOPLE } from "@/lib/homeData";

// Phone version of the header menu: About, Contact, Cities and People.
export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const group = (name: string, items: string[]) => (
    <details className="border-t" style={{ borderColor: "var(--border)" }}>
      <summary className="font-display text-sm tracking-[0.2em] uppercase py-3 cursor-pointer">
        {name}
      </summary>
      <ul className="font-body text-base pb-3 pl-1 leading-relaxed">
        {items.map((it) => (
          <li key={it}>{it}</li>
        ))}
      </ul>
    </details>
  );

  return (
    <div ref={boxRef} className="relative md:hidden">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="mz-nl mz-burger gap-2"
      >
        <svg
          width="16"
          height="10"
          viewBox="0 0 16 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M1 1h14M1 9h9" />
        </svg>
        <span className="sr-only">Menu</span>
      </button>
      {open && (
        <div className="mz-panel absolute left-0 top-full mt-3 w-64 rounded-2xl px-5 py-3 z-50">
          <Link href="/about" className="block font-display text-sm tracking-[0.2em] uppercase py-3">
            About
          </Link>
          <Link
            href="/contact"
            className="block font-display text-sm tracking-[0.2em] uppercase py-3 border-t"
            style={{ borderColor: "var(--border)" }}
          >
            Contact
          </Link>
          {group("Cities", CITIES)}
          {group("People", PEOPLE)}
        </div>
      )}
    </div>
  );
}