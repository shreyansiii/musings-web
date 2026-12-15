"use client";

import { useEffect, useRef } from "react";

const PHOTOS = [
  { src: "/hero-portrait.png", alt: "Hand-drawn portrait illustration", lift: false },
  { src: "/hero-mirror.png", alt: "Mirror self-portrait photograph", lift: true },
  { src: "/hero-shadow.png", alt: "Shadow silhouette photograph", lift: false },
];

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// The three arched photographs. As you scroll they rise ONE BY ONE (left,
// then middle, then right), each a little later than the one before, with a
// slight tilt that straightens out. Scroll back up and they sink back in the
// same order.
export default function HeroPhotos() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const STAGGER = 0.14; // how much later each photo starts than the last
    const SPAN = 0.58; // how much of the scroll each photo's move takes
    let ticking = false;

    const apply = () => {
      ticking = false;
      const wrap = wrapRef.current;
      if (!wrap) return;
      const r = wrap.getBoundingClientRect();
      const vh = window.innerHeight;

      // 0 when the photos are just entering at the bottom, 1 when they have
      // mostly scrolled away at the top
      const u = clamp01((vh * 0.95 - r.top) / (vh * 0.95 + r.height * 0.6));

      innerRefs.current.forEach((el, i) => {
        if (!el) return;
        const e = ease(clamp01((u - i * STAGGER) / SPAN));
        const y = 80 - e * 150; // from 80px below to 70px above
        const rot = (0.5 - e) * (i % 2 ? -7 : 7);
        const s = 0.94 + e * 0.08;
        el.style.transform = `translate3d(0, ${y}px, 0) rotate(${rot}deg) scale(${s})`;
      });
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(apply);
      }
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className="mx-auto mt-10 sm:mt-14 grid grid-cols-3 gap-3 sm:gap-6 max-w-lg sm:max-w-xl px-2 pb-24 sm:pb-28"
    >
      {PHOTOS.map((p, i) => (
        // outer box: the arrival animation. inner box: the scroll movement.
        <div
          key={p.src}
          className="mz-rise"
          style={{
            animationDelay: `${2.5 + i * 0.22}s`,
            marginTop: p.lift ? 0 : "1.75rem",
          }}
        >
          <div
            ref={(el) => {
              innerRefs.current[i] = el;
            }}
            className="mz-photo-in"
          >
            <img
              src={p.src}
              alt={p.alt}
              decoding="async"
              className="w-full aspect-[3/4] object-cover rounded-t-full rounded-b-2xl"
              style={{ boxShadow: "var(--shadow-soft)" }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}