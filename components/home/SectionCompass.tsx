"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";

// N, E, S, W
const STOPS = [
  { label: "Intro", id: null },
  { label: "Hot Picks", id: "mz-hotpicks-anchor" },
  { label: "Our Series", id: "mz-series-anchor" },
  { label: "All Muses", id: "mz-muses-anchor" },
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
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [art, setArt] = useState(true);
  const drag = useRef({ on: false, x: 0, y: 0, last: { x: 0, y: 0 } });

  const clampPos = (x: number, y: number) => ({
    x: Math.min(window.innerWidth - 64, Math.max(8, x)),
    y: Math.min(window.innerHeight - 72, Math.max(8, y)),
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mz-compass") || "null");
      if (saved) setPos(clampPos(saved.x, saved.y));
    } catch {}
  }, []);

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
    const box = e.currentTarget.getBoundingClientRect();
    drag.current = { on: false, x: box.left, y: box.top, last: { x: box.left, y: box.top } };
    if (open) return;
    timer.current = setTimeout(() => {
      press.current.long = true;
      select(currentStop());
      setOpen(true);
    }, 350);
  };

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const s = press.current;
    if (!s.down) return;
    if (!s.long) {
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (!drag.current.on && Math.hypot(dx, dy) < 10) return;
      drag.current.on = true;
      clearTimeout(timer.current);
      drag.current.last = clampPos(drag.current.x + dx, drag.current.y + dy);
      setPos(drag.current.last);
      return;
    }
    if (!dial.current) return;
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
    if (drag.current.on) {
      try { localStorage.setItem("mz-compass", JSON.stringify(drag.current.last)); } catch {}
    } else if (s.long) {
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
              <circle cx="100" cy="100" r="96" fill="#fffdfb" />
              <path className="sc-ink" d="M100 3C155 5 196 46 197 99C195 155 154 198 99 196C45 197 3 153 4 101C6 44 47 6 100 3" fill="none" stroke="#e0359c" strokeWidth="2.5" />
              <path className="sc-ink" d="M104 7C152 6 193 52 192 103C194 150 148 192 101 193C50 194 8 148 8 98C9 50 52 4 104 7" fill="none" stroke="#0000cd" strokeWidth="1.2" />
              {art ? (
                <image className="sc-art" href="/compass-art.png" x="45" y="38" width="110" height="124" style={{ mixBlendMode: "multiply" }} onError={() => setArt(false)} />
              ) : (
                <g className="sc-art" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M66 82h17l7-10h20l7 10h17v46H66z" />
                  <circle cx="100" cy="105" r="16" />
                  <circle cx="100" cy="105" r="8" />
                </g>
              )}
              <g className="sc-needle" style={{ transform: `rotate(${angle}deg)` }}>
                <path d="M100 14L108 36L100 31L92 36Z" fill="#00ff00" stroke="#000" strokeWidth="1.5" />
              </g>
            </svg>
            {STOPS.map((s, i) => (
              <button key={s.label} type="button" className={`sc-stop sc-p${i} ${pick === i ? "on" : ""}`}
                onClick={() => go(i)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <button type="button" style={pos ? { left: pos.x, top: pos.y, right: "auto", bottom: "auto" } : undefined} className="sc-fab" aria-label="Section compass" aria-expanded={open}
        onPointerDown={down} onPointerMove={move} onPointerUp={up}
        onPointerCancel={() => { press.current.down = false; clearTimeout(timer.current); }}
        onClick={(e) => { if (e.detail === 0) setOpen(!open); }}>
        <svg viewBox="0 0 40 40" fill="none" stroke="#000" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="20" cy="6" r="3" />
          <path d="M18.5 8.6h3v2.2h-3z" fill="#fff" />
          <circle cx="20" cy="24" r="13" fill="#fff" />
          <circle cx="20" cy="24" r="9.5" strokeWidth="1" />
          <path d="M26.5 17.5L18.5 22.5L21.5 25.5Z" fill="#e0359c" />
          <path d="M13.5 30.5L18.5 22.5L21.5 25.5Z" fill="#fff" />
          <circle cx="20" cy="24" r="1.1" fill="#000" stroke="none" />
          <path d="M4.5 19Q2.5 24 4.5 29" stroke="#e0359c" strokeWidth="1.8" />
          <path d="M35.5 19Q37.5 24 35.5 29" stroke="#e0359c" strokeWidth="1.8" />
        </svg>
      </button>
    </div>
  );
}

const css = `
.sc{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.sc-fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:61;width:56px;height:56px;padding:0;border-radius:0;background:transparent;border:0;touch-action:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.28))}
.sc-veil{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:48px;touch-action:none;animation:sc-fade .35s ease both}
.sc-title{color:#fff;font-family:var(--font-display),serif;font-size:34px}
.sc-dial{position:relative;width:min(54vw,250px);aspect-ratio:1;animation:sc-in .6s cubic-bezier(.2,.9,.3,1.2) both}
.sc-dial svg{display:block;width:100%;height:100%}
.sc-needle,.sc-ticks{transform-origin:100px 100px}
.sc-needle{transition:transform .5s cubic-bezier(.34,1.5,.64,1)}
.sc-stop{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;padding:7px 12px;font-size:14px;color:#fff;background:#000;border:1px solid rgba(255,255,255,.35);border-radius:999px;transition:background .2s,color .2s}
.sc-stop.on{background:#00ff00;border-color:#00ff00;color:#000}
.sc-p0{left:50%;top:0}.sc-p1{left:100%;top:50%}.sc-p2{left:50%;top:100%}.sc-p3{left:0;top:50%}/*sc-pills-out*/.sc .sc-p0{transform:translate(-50%,-100%)}.sc .sc-p1{transform:translate(2px,-50%)}.sc .sc-p2{transform:translate(-50%,0)}.sc .sc-p3{transform:translate(calc(-100% - 2px),-50%)}.sc .sc-stop{padding:5px 10px;font-size:15px}
.sc-hint{color:rgba(255,255,255,.6);font-size:13px}
.sc .sc-stop{font-family:var(--font-display),system-ui,sans-serif;font-size:16px;background:#fff;color:#000;border:1.5px solid #000;box-shadow:2px 2px 0 #00ff00;animation:sc-fade .4s ease .25s both}
.sc .sc-stop.on{background:#00ff00;box-shadow:2px 2px 0 #e0359c}
.sc-ink{stroke-dasharray:640;animation:sc-ink 1.1s ease both}
.sc-art{animation:sc-fade .8s ease .3s both}
/*sc-gap*/.sc .sc-stop.sc-p0{transform:translate(-50%,calc(-100% - 10px))}.sc .sc-stop.sc-p1{transform:translate(10px,-50%)}.sc .sc-stop.sc-p2{transform:translate(-50%,10px)}.sc .sc-stop.sc-p3{transform:translate(calc(-100% - 10px),-50%)}
/*sc-fit*/.sc .sc-dial{width:min(42vw,230px)}.sc .sc-stop{font-size:14px;padding:5px 9px}.sc .sc-stop.sc-p1{transform:translate(6px,-50%)}.sc .sc-stop.sc-p3{transform:translate(calc(-100% - 6px),-50%)}
@keyframes sc-ink{from{stroke-dashoffset:640}}
@keyframes sc-fade{from{opacity:0}}
@keyframes sc-in{from{opacity:0;transform:scale(.6) rotate(-120deg)}}
@media (prefers-reduced-motion:reduce){.sc *{animation:none!important;transition:none!important}}
`;