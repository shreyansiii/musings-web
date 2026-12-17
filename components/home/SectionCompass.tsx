"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

// N, E, S, W on the dial, in page order
const STOPS = [
  { label: "Intro", id: null },
  { label: "Hot picks", id: "mz-hotpicks-anchor" },
  { label: "Our series", id: "mz-series-anchor" },
  { label: "All muses", id: "mz-muses-anchor" },
];

const topOf = (id: string | null) => {
  const el = id ? document.getElementById(id) : null;
  return el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 90) : 0;
};

export default function SectionCompass() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(0);
  const [pick, setPick] = useState(0);
  const [angle, setAngle] = useState(0);
  const dragging = useRef(false);
  const frame = useRef(0);

  // turn the needle the short way round
  const point = (deg: number) =>
    setAngle((a) => a + ((((deg - a) % 360) + 540) % 360) - 180);

  useEffect(() => {
    const onScroll = () => {
      let now = 0;
      STOPS.forEach((s, i) => {
        const el = s.id ? document.getElementById(s.id) : null;
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) now = i;
      });
      setCurrent(now);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) point(current * 90);
  }, [current, open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const slideTo = (id: string | null) => {
    cancelAnimationFrame(frame.current);
    const root = document.documentElement;
    const from = window.scrollY;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo(0, topOf(id));
      return;
    }

    root.style.scrollBehavior = "auto";
    const duration = Math.min(1400, 600 + Math.abs(topOf(id) - from) * 0.25);
    const start = performance.now();
    const stop = () => {
      cancelAnimationFrame(frame.current);
      root.style.scrollBehavior = "";
      window.removeEventListener("touchstart", stop);
    };
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / duration));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      // target is re-read each frame in case images load on the way
      window.scrollTo(0, from + (topOf(id) - from) * e);
      if (p < 1) frame.current = requestAnimationFrame(step);
      else stop();
    };
    window.addEventListener("touchstart", stop, { passive: true });
    frame.current = requestAnimationFrame(step);
  };

  const choose = (i: number) => {
    setPick(i);
    point(i * 90);
    setTimeout(() => {
      setOpen(false);
      slideTo(STOPS[i].id);
    }, 450);
  };

  const follow = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    const deg = (Math.atan2(x, -y) * 180) / Math.PI;
    point(deg);
    const i = (Math.round(deg / 90) + 4) % 4;
    setPick(i);
    return i;
  };

  return (
    <div className="sc md:hidden">
      <style>{css}</style>

      {open && (
        <div className="sc-veil" onClick={() => setOpen(false)}>
          <div
            className="sc-dial"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest("button")) return;
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              follow(e);
            }}
            onPointerMove={(e) => dragging.current && follow(e)}
            onPointerUp={(e) => {
              if (!dragging.current) return;
              dragging.current = false;
              choose(follow(e));
            }}
            onPointerCancel={() => (dragging.current = false)}
          >
            <div className="sc-ticks" />
            <div className="sc-needle" style={{ transform: `rotate(${angle}deg)` }} />
            <div className="sc-pin" />
            {STOPS.map((s, i) => (
              <button
                key={s.label}
                type="button"
                className={`sc-stop sc-p${i} ${pick === i ? "on" : ""}`}
                onClick={() => choose(i)}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className="sc-hint">Spin the needle or tap a place</p>
        </div>
      )}

      <button
        type="button"
        className="sc-fab"
        aria-label={open ? "Close compass" : "Open compass"}
        aria-expanded={open}
        onClick={() => {
          setPick(current);
          setOpen(!open);
        }}
      >
        <span className="sc-mini" style={{ transform: `rotate(${angle}deg)` }} />
      </button>
    </div>
  );
}

const css = `
.sc-fab{position:fixed;right:18px;bottom:calc(18px + env(safe-area-inset-bottom,0px));z-index:61;width:58px;height:58px;border-radius:50%;background:#fff;border:2px solid #000;box-shadow:3px 3px 0 #000;display:grid;place-items:center}
.sc-mini,.sc-needle{transition:transform .45s cubic-bezier(.34,1.4,.64,1)}
.sc-mini{width:12px;height:38px;background:linear-gradient(#ff2e93 50%,#0000cd 50%);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.sc-veil{position:fixed;inset:0;z-index:60;background:rgba(255,255,255,.75);backdrop-filter:blur(6px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;animation:sc-fade .25s ease both}
.sc-dial{position:relative;width:min(78vw,300px);aspect-ratio:1;border-radius:50%;background:#fff;border:2px solid #000;box-shadow:5px 5px 0 #000;touch-action:none;animation:sc-spin .55s cubic-bezier(.2,.9,.3,1.2) both}
.sc-ticks{position:absolute;inset:12px;border-radius:50%;background:repeating-conic-gradient(#000 0 .8deg,transparent .8deg 15deg);-webkit-mask:radial-gradient(closest-side,transparent 90%,#000 91%);mask:radial-gradient(closest-side,transparent 90%,#000 91%);opacity:.35}
.sc-needle{position:absolute;left:calc(50% - 9px);top:24%;width:18px;height:52%;background:linear-gradient(#ff2e93 50%,#0000cd 50%);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.sc-pin{position:absolute;left:calc(50% - 7px);top:calc(50% - 7px);width:14px;height:14px;border-radius:50%;background:#00ff00;border:2px solid #000}
.sc-stop{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;padding:7px 13px;font-size:14px;background:#fff;border:2px solid #000;border-radius:999px;transition:background .2s}
.sc-stop.on{background:#00ff00}
.sc-p0{left:50%;top:13%}.sc-p1{left:83%;top:50%}.sc-p2{left:50%;top:87%}.sc-p3{left:17%;top:50%}
.sc-hint{font-size:14px;color:#000}
@keyframes sc-fade{from{opacity:0}}
@keyframes sc-spin{from{transform:scale(.3) rotate(-200deg);opacity:0}}
@media (prefers-reduced-motion:reduce){.sc *{animation:none!important;transition:none!important}}
`;