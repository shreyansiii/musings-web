"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

// N, E, S, W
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
  const [pick, setPick] = useState(0);
  const [angle, setAngle] = useState(0);
  const dial = useRef<HTMLDivElement>(null);
  const press = useRef({ down: false, long: false, moved: false, wasOpen: false, x: 0, y: 0, pick: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const frame = useRef(0);

  const select = (i: number) => {
    press.current.pick = i;
    setPick(i);
    setAngle((a) => a + ((((i * 90 - a) % 360) + 540) % 360) - 180);
    navigator.vibrate?.(8);
  };

  const currentStop = () => {
    let now = 0;
    STOPS.forEach((s, i) => {
      const el = s.id ? document.getElementById(s.id) : null;
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) now = i;
    });
    return now;
  };

  useEffect(() => () => {
    clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
  }, []);

  const slideTo = (id: string | null) => {
    cancelAnimationFrame(frame.current);
    const root = document.documentElement;
    const from = window.scrollY;
    const start = performance.now();
    root.style.scrollBehavior = "auto";
    const step = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - start) / 1000));
      const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, from + (topOf(id) - from) * e);
      if (p < 1) frame.current = requestAnimationFrame(step);
      else root.style.scrollBehavior = "";
    };
    frame.current = requestAnimationFrame(step);
  };

  const go = (i: number) => {
    select(i);
    setTimeout(() => {
      setOpen(false);
      slideTo(STOPS[i].id);
    }, 380);
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(press.current, { down: true, long: false, moved: false, wasOpen: open, x: e.clientX, y: e.clientY });
    if (open) return;
    timer.current = setTimeout(() => {
      press.current.long = true;
      select(currentStop());
      setOpen(true);
    }, 350);
  };

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const s = press.current;
    if (!s.down || !s.long || !dial.current) return;
    if (!s.moved && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 24) return;
    s.moved = true;
    const r = dial.current.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    const i = (Math.round((Math.atan2(x, -y) * 2) / Math.PI) + 4) % 4;
    if (i !== s.pick) select(i);
  };

  const up = () => {
    const s = press.current;
    if (!s.down) return;
    s.down = false;
    clearTimeout(timer.current);
    if (s.long) {
      if (s.moved) go(s.pick);
    } else if (s.wasOpen) {
      setOpen(false);
    } else {
      select(currentStop());
      setOpen(true);
    }
  };

  return (
    <div className="sc md:hidden" onContextMenu={(e) => e.preventDefault()}>
      <style>{css}</style>

      {open && (
        <div className="sc-veil" onClick={() => setOpen(false)}>
          <p className="sc-title">{STOPS[pick].label}</p>
          <div className="sc-dial" ref={dial} onClick={(e) => e.stopPropagation()}>
            <svg viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r="96" fill="none" stroke="#fff" strokeOpacity=".35" />
              <circle cx="100" cy="100" r="72" fill="none" stroke="#fff" strokeOpacity=".15" />
              <g className="sc-ticks">
                {Array.from({ length: 72 }, (_, i) => (
                  <line key={i} x1="100" x2="100" y1="7" y2={i % 9 ? 11 : 17} stroke="#fff"
                    strokeOpacity=".5" transform={`rotate(${i * 5} 100 100)`} />
                ))}
              </g>
              <path d="M100 100L140 60L112 100L140 140L100 112L60 140L88 100L60 60L100 88Z" fill="#fff" fillOpacity=".12" />
              <g className="sc-needle" style={{ transform: `rotate(${angle}deg)` }}>
                <path d="M100 26L112 100H88Z" fill="#ff2e93" />
                <path d="M100 174L112 100H88Z" fill="#fff" fillOpacity=".3" />
              </g>
              <circle cx="100" cy="100" r="7" fill="#000" stroke="#00ff00" strokeWidth="3" />
            </svg>
            {STOPS.map((s, i) => (
              <button key={s.label} type="button" className={`sc-stop sc-p${i} ${pick === i ? "on" : ""}`}
                onClick={() => go(i)}>
                {s.label}
              </button>
            ))}
          </div>
          <p className="sc-hint">Slide toward a place and let go, or tap it</p>
        </div>
      )}

      <button type="button" className="sc-fab" aria-label="Section compass" aria-expanded={open}
        onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={() => { press.current.down = false; clearTimeout(timer.current); }}
        onClick={(e) => { if (e.detail === 0) setOpen(!open); }}>
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <circle cx="20" cy="20" r="17" fill="none" stroke="#fff" strokeOpacity=".35" />
          <path d="M20 5L25 20H15Z" fill="#ff2e93" />
          <path d="M20 35L25 20H15Z" fill="#fff" />
        </svg>
      </button>
    </div>
  );
}

const css = `
.sc{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.sc-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:61;width:56px;height:56px;padding:6px;border-radius:50%;background:#000;touch-action:none;box-shadow:0 6px 20px rgba(0,0,0,.3)}
.sc-veil{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:48px;touch-action:none;animation:sc-fade .35s ease both}
.sc-title{color:#fff;font-family:var(--font-display),serif;font-size:34px}
.sc-dial{position:relative;width:min(66vw,270px);aspect-ratio:1;animation:sc-in .6s cubic-bezier(.2,.9,.3,1.2) both}
.sc-dial svg{display:block;width:100%;height:100%}
.sc-needle,.sc-ticks{transform-origin:100px 100px}
.sc-needle{transition:transform .5s cubic-bezier(.34,1.5,.64,1)}
.sc-stop{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;padding:7px 12px;font-size:14px;color:#fff;background:#000;border:1px solid rgba(255,255,255,.35);border-radius:999px;transition:background .2s,color .2s}
.sc-stop.on{background:#00ff00;border-color:#00ff00;color:#000}
.sc-p0{left:50%;top:0}.sc-p1{left:100%;top:50%}.sc-p2{left:50%;top:100%}.sc-p3{left:0;top:50%}
.sc-hint{color:rgba(255,255,255,.6);font-size:13px}
@keyframes sc-fade{from{opacity:0}}
@keyframes sc-in{from{opacity:0;transform:scale(.6) rotate(-120deg)}}
@media (prefers-reduced-motion:reduce){.sc *{animation:none!important;transition:none!important}}
`;