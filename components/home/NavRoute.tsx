"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import "./NavRoute.css";

// Route drawn on a 1000-wide grid; x is scaled to the real width so nothing is stretched.
const RAW =
  "M0,12 C40,5 70,19 120,13 S190,4 240,12 C285,18 310,9 360,7 S430,17 490,14 C540,11 560,19 620,15 S700,5 750,10 C800,15 830,20 880,12 S950,7 1000,12";

// checkpoints = real sections of the homepage
const STOPS = [
  { label: "Intro", sel: "#mz-intro-anchor" },
  { label: "Hot Picks", sel: ".hp3sec" },
  { label: "Our Series", sel: "#mz-series-anchor" },
  { label: "All Muses", sel: "#mz-muses-anchor" },
];
const OFFSET = 96; // px kept clear under the sticky nav

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function NavRoute() {
  const wrap = useRef<HTMLDivElement>(null);
  const base = useRef<SVGPathElement>(null);
  const done = useRef<SVGPathElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const end = useRef<HTMLButtonElement>(null);
  const stopEls = useRef<(HTMLButtonElement | null)[]>([]);
  const [w, setW] = useState(1000);

  const d = useMemo(
    () => RAW.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_m, x, y) => `${((+x * w) / 1000).toFixed(1)},${y}`),
    [w]
  );

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const upd = () => setW(Math.max(200, Math.round(el.getBoundingClientRect().width)));
    upd();
    const ro = new ResizeObserver(upd);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const path = base.current;
    const fill = done.current;
    const dt = dot.current;
    const box = wrap.current;
    if (!path || !fill || !dt || !box) return;
    const total = path.getTotalLength();
    fill.style.strokeDasharray = `${total}`;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fracs: (number | null)[] = STOPS.map(() => null);
    let cur = 0;
    let target = 0;
    let raf = 0;
    let arrived = false;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let hovering = false;

    // where each section sits on the route
    const measure = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      STOPS.forEach((s, i) => {
        const btn = stopEls.current[i];
        const target = document.querySelector(s.sel) as HTMLElement | null;
        if (!btn) return;
        if (!target) {
          fracs[i] = null;
          btn.style.display = "none";
          return;
        }
        const top = target.getBoundingClientRect().top + window.scrollY;
        const f = clamp01((top - OFFSET) / max);
        fracs[i] = f;
        const pt = path.getPointAtLength(total * f);
        btn.style.display = "";
        btn.style.left = `${pt.x}px`;
        btn.style.top = `${pt.y}px`;
      });
    };

    const paint = (p: number) => {
      const pt = path.getPointAtLength(total * p);
      fill.style.strokeDashoffset = String(total * (1 - p));
      dt.style.transform = `translate(${pt.x}px, ${pt.y}px)`;
      fracs.forEach((f, i) => {
        const el = stopEls.current[i];
        if (el && f !== null) el.dataset.on = String(p >= f - 0.002);
      });
      const now = p > 0.985;
      if (now !== arrived) {
        arrived = now;
        if (end.current) end.current.dataset.on = String(now);
      }
    };
    const read = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? clamp01(window.scrollY / max) : 0;
    };
    const tick = () => {
      raf = 0;
      cur += (target - cur) * (reduce ? 1 : 0.12);
      if (Math.abs(target - cur) < 0.0004) cur = target;
      paint(cur);
      if (cur !== target) raf = requestAnimationFrame(tick);
    };

    // first time the route appears in a visit: pulse the checkpoints and say what they do
    let hinted = false;
    try { hinted = sessionStorage.getItem("nr-hint") === "1"; } catch {}
    const touch = window.matchMedia("(hover: none)").matches;
    const hintEl = box.querySelector(".nr-hint") as HTMLElement | null;
    if (hintEl) hintEl.textContent = touch ? "Tap a dot to jump to a section" : "Hover a dot, click to jump";
    let hintTimer: ReturnType<typeof setTimeout> | undefined;
    const showHint = () => {
      if (hinted) return;
      hinted = true;
      try { sessionStorage.setItem("nr-hint", "1"); } catch {}
      box.dataset.hint = "true";
      hintTimer = setTimeout(() => {
        box.dataset.hint = "false";
        if (!hovering) box.dataset.show = "false";
      }, 5000);
    };

    // visible only while scrolling (or while you hover / focus it)
    const show = () => {
      box.dataset.show = "true"; showHint();
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => {
        if (!hovering && box.dataset.hint !== "true") box.dataset.show = "false";
      }, touch ? 3800 : 1500);
    };
    const onScroll = () => {
      read();
      show();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onEnter = () => { hovering = true; show(); };
    const onLeave = () => { hovering = false; show(); };
    const onResize = () => { measure(); read(); if (!raf) raf = requestAnimationFrame(tick); };

    // click a checkpoint: glide to that section
    const clicks: [HTMLButtonElement, () => void][] = [];
    STOPS.forEach((s, i) => {
      const btn = stopEls.current[i];
      if (!btn) return;
      const fn = () => {
        const t = document.querySelector(s.sel) as HTMLElement | null;
        if (!t) return;
        const top = t.getBoundingClientRect().top + window.scrollY - OFFSET;
        window.scrollTo({ top: Math.max(0, top), behavior: reduce ? "auto" : "smooth" });
      };
      btn.addEventListener("click", fn);
      clicks.push([btn, fn]);
    });

    measure();
    read();
    cur = target;
    paint(cur);

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null;
    ro?.observe(document.body);
    window.addEventListener("load", onResize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    box.addEventListener("pointerenter", onEnter);
    box.addEventListener("pointerleave", onLeave);
    box.addEventListener("focusin", onEnter);
    box.addEventListener("focusout", onLeave);
    return () => {
      ro?.disconnect();
      window.removeEventListener("load", onResize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      box.removeEventListener("pointerenter", onEnter);
      box.removeEventListener("pointerleave", onLeave);
      box.removeEventListener("focusin", onEnter);
      box.removeEventListener("focusout", onLeave);
      clicks.forEach(([b, f]) => b.removeEventListener("click", f));
      if (hintTimer) clearTimeout(hintTimer);
      if (hideTimer) clearTimeout(hideTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [d]);

  return (
    <div ref={wrap} className="nr-wrap" data-show="false">
      <svg className="nr-svg" width={w} height={24} viewBox={`0 0 ${w} 24`} aria-hidden="true">
        <path ref={base} className="nr-base" d={d} />
        <path ref={done} className="nr-done" d={d} />
      </svg>
      {STOPS.map((s, i) => (
        <button
          key={s.label}
          ref={(el) => { stopEls.current[i] = el; }}
          type="button"
          className="nr-stop"
          data-on="false"
          aria-label={`Go to ${s.label}`}
        >
          <span className="nr-tip">{s.label}</span>
        </button>
      ))}
      <span className="nr-hint" aria-hidden="true" />
      <span ref={dot} className="nr-dot" aria-hidden="true" />
      <button
        ref={end}
        type="button"
        className="nr-x"
        data-on="false"
        aria-label="Go to End"
        onClick={() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" })}
      >
        <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2L12 12M12 2L2 12" /></svg>
        <span className="nr-tip nr-endtip">End</span>
      </button>
    </div>
  );
}