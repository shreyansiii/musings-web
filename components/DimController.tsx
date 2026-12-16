"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function DimController({ targetId = "map-section" }: { targetId?: string }) {
  const overlay = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let io: IntersectionObserver | null = null;
    let tries = 0;
    const set = (v: string) => { if (overlay.current) overlay.current.style.opacity = v; };
    set("0");
    const timer = setInterval(() => {
      const el = document.getElementById(targetId);
      if (el) {
        clearInterval(timer);
        io = new IntersectionObserver(
          ([e]) => set(e.intersectionRatio > 0.5 ? "0.94" : "0"),
          { threshold: [0, 0.25, 0.5, 0.75, 1] }
        );
        io.observe(el);
      } else if (++tries > 40) clearInterval(timer);
    }, 250);
    return () => { clearInterval(timer); io?.disconnect(); set("0"); };
  }, [targetId, pathname]);

  return <div ref={overlay} className="dim-overlay" aria-hidden="true" />;
}