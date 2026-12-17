"use client";

import { useEffect, useRef } from "react";
import "./HeroPhotos.css";

const PHOTOS = [
  { src: "/hero-mirror.png", alt: "Mirror self-portrait photograph", tone: "var(--blue)", tape: "rgba(0, 0, 205, 0.42)", deco: "clip" },
  { src: "/hero-shadow.png", alt: "Shadow silhouette photograph", tone: "var(--pink)", tape: "rgba(224, 53, 156, 0.5)", deco: "tape" },
];

function Frame() {
  return (
    <svg className="hp-frame" viewBox="0 0 100 114" preserveAspectRatio="none" aria-hidden="true">
      <path className="hp-fa" d="M2,3 C25,0 70,4 98,2 C100,33 99,76 98,112 C70,114 30,111 2,113 C0,76 3,38 2,3 Z" />
      <path className="hp-fb" d="M-1,1 C30,3 65,-1 99,3 C101,38 97,81 100,113 C65,111 35,115 1,112 C-2,76 1,33 -1,1 Z" />
    </svg>
  );
}

function Clip() {
  return (
    <svg className="hp-clip" viewBox="0 0 24 60" aria-hidden="true">
      <path d="M7 42 V13 a6 6 0 0 1 12 0 V46 a9 9 0 0 1 -18 0 V17" />
    </svg>
  );
}

// Two polaroids. They drop in together, bounce once, flash, and the print
// "develops" into colour. Re-plays each time the section re-enters. While
// scrolling, only the picture inside drifts a little (the cards stay level).
// With a mouse, the card tilts in 3D towards the pointer.
export default function HeroPhotos() {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      wrap.dataset.in = "true";
      return;
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) wrap.dataset.in = "true";
      },
      { threshold: 0 }
    );
    io.observe(wrap);

    let ticking = false;
    const drift = () => {
      ticking = false;
      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight; if (r.top < vh && r.bottom > 0) wrap.dataset.in = "true";
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      wrap.style.setProperty("--py", `${((0.5 - p) * 46).toFixed(1)}px`);
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(drift);
      }
    };
    drift();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll); window.addEventListener("pageshow", onScroll);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll); window.removeEventListener("pageshow", onScroll);
    };
  }, []);

  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(px * 14).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-py * 14).toFixed(2)}deg`);
  };
  const untilt = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  return (
    <div
      ref={wrapRef}
      className="hq-wrap mx-auto mt-10 sm:mt-14 grid grid-cols-2 gap-5 sm:gap-10 max-w-md sm:max-w-3xl px-3 pb-24 sm:pb-28"
    >
      {PHOTOS.map((p, i) => (
        <div key={p.src} className="hq-slot" style={{ ["--i" as string]: i } as React.CSSProperties}>
          <div className="hq-card">
            <figure
              className="hq-polaroid"
              style={{ ["--tone" as string]: p.tone } as React.CSSProperties}
              onPointerMove={tilt}
              onPointerLeave={untilt}
            >
              <div className="hq-photo">
                <img src={p.src} alt={p.alt} decoding="async" />
                <span className="hq-flash" aria-hidden="true" />
              </div>
              <Frame />
              {p.deco === "clip" ? <Clip /> : <span className="hp-tape" style={{ background: p.tape }} aria-hidden="true" />}
            </figure>
          </div>
        </div>
      ))}
    </div>
  );
}