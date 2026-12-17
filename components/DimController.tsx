"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function DimController() {
  const overlay = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    let io: IntersectionObserver | null = null;
    let tries = 0;
    const set = (v: string) => { if (overlay.current) overlay.current.style.opacity = v; };
    set("0");
    const timer = setInterval(() => {
      const el = document.getElementById("map-section") || document.querySelector(".hp3-sticky");
      if (el) {
        clearInterval(timer);
        io = new IntersectionObserver(
          ([e]) => set(e.intersectionRatio > 0.5 ? "0.95" : "0"),
          { threshold: [0, 0.25, 0.5, 0.75, 1] }
        );
        io.observe(el);
      } else if (++tries > 60) clearInterval(timer);
    }, 250);
    return () => { clearInterval(timer); io?.disconnect(); set("0"); };
  }, [pathname]);

  return (
    <div
      ref={overlay}
      aria-hidden="true"
      style={{
        position: "fixed", inset: 0, background: "#000", opacity: 0,
        pointerEvents: "none", zIndex: 40, transition: "opacity 1.2s ease",
      }}
    />
  );
}