"use client";

import Wordmark from "@/components/Wordmark";
import { useEffect, useState } from "react";
import Link from "next/link";
import NavDropdown from "./NavDropdown";
import MobileMenu from "./MobileMenu";
import { titleFont } from "@/lib/titleFont";
import { CITIES, PEOPLE_GROUPS } from "@/lib/homeData";

// Floating pill header. Frosted glass after the first scroll, and a small
// "MUSINGS by Shreyansi" wordmark in the middle once the big title has gone.
import NavRoute from "./NavRoute";

export default function SiteHeader({ onSubscribe }: { onSubscribe: () => void }) {
  const [pos, setPos] = useState(0); // 0 = top, 1 = scrolled, 2 = past the masthead

  useEffect(() => {
    const on = () => {
      const y = window.scrollY;
      const next = y > 340 ? 2 : y > 8 ? 1 : 0;
      setPos((p) => (p === next ? p : next));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3">
      <NavRoute />
      <div
        className="mz-nav relative mx-auto max-w-6xl h-14 sm:h-16 px-3 sm:px-6 rounded-full flex items-center justify-between gap-3"
        data-scrolled={pos > 0}
      >
        <div className="hidden md:flex items-center">
          <NavDropdown
            label="Cities"
            title="Cities we've covered"
            items={CITIES}
            footer="& more to come :)"
          />
          <NavDropdown
            label="People"
            title="People associated with"
            groups={PEOPLE_GROUPS}
            footer="& many more talented individuals :)"
          />
        </div>
        <MobileMenu />

        {/* wordmark in the middle, appears after the masthead scrolls away */}
        <div className="absolute inset-x-0 flex justify-center pointer-events-none">
          <Link
            href="/"
            aria-label="Musings by Shreyansi, home"
            tabIndex={pos === 2 ? 0 : -1}
            className="flex items-baseline gap-3 whitespace-nowrap transition-opacity duration-300"
            style={{
              opacity: pos === 2 ? 1 : 0,
              pointerEvents: pos === 2 ? "auto" : "none",
            }}
          >
            <span className="sm:hidden"><Wordmark variant="stacked" className={`${titleFont.className} text-[11px] tracking-[0.02em]`} /></span><span className="hidden sm:inline"><Wordmark variant="inline" className={`${titleFont.className} text-xl lg:text-2xl tracking-[0.02em]`} /></span>
          </Link>
        </div>

        <div className="flex items-center gap-1 sm:gap-2">
          <div className="hidden md:flex items-center">
            <Link href="/about" className="mz-nl">
              About
            </Link>
            <Link href="/contact" className="mz-nl">
              Contact
            </Link>
          </div>
          <button
            id="subscribe-btn"
            onClick={onSubscribe}
            className="mz-solid text-[10px] min-[380px]:text-xs sm:text-sm px-2.5 min-[380px]:px-3 sm:px-5 py-1.5 min-[380px]:py-2 sm:py-2.5 rounded-full whitespace-nowrap"
          >
            Subscribe
          </button>
        </div>
      </div>
    </header>
  );
}
