"use client";

import { useEffect, useRef } from "react";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const FUMES = [1, 2, 3];

// Green fume that rises slowly along the left and right edges. This component
// only decides WHEN it is visible (it fades in at "Our Series" and out before
// the footer) and pauses the animation while it is hidden. The drifting itself
// is pure CSS (transform + opacity), so it stays smooth.
export default function EdgeGlow() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    let lastP = -1;

    const apply = () => {
      ticking = false;
      const root = rootRef.current;
      if (!root) return;
      const vh = window.innerHeight;

      const anchor =
        document.getElementById("mz-series-anchor") ??
        document.getElementById("mz-muses-anchor");
      let p = anchor ? clamp01((vh * 0.9 - anchor.getBoundingClientRect().top) / (vh * 0.5)) : 0;

      const footer = document.querySelector("footer");
      if (footer) p *= clamp01((footer.getBoundingClientRect().top - vh * 0.45) / (vh * 0.5));

      if (Math.abs(p - lastP) > 0.004) {
        root.style.opacity = p.toFixed(3);
        root.dataset.on = p > 0.01 ? "1" : "0";
        lastP = p;
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(apply);
      }
    };

    apply();
    const later = setTimeout(apply, 900); // the sections above have loaded by then
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      clearTimeout(later);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={rootRef} className="mz-glow" data-on="0" aria-hidden="true">
      <div className="mz-glow-side mz-glow-l">
        {FUMES.map((n) => (
          <span key={n} className={`mz-fume mz-fume-${n}`} />
        ))}
      </div>
      <div className="mz-glow-side mz-glow-r">
        {FUMES.map((n) => (
          <span key={n} className={`mz-fume mz-fume-${n}`} />
        ))}
      </div>
    </div>
  );
}