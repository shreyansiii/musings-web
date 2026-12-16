"use client";

import { useEffect, useState } from "react";

type D = [number, number, number]; // [center x, half neck width, drop below the paint line]

// One seamless tile of organic paint drips (flat on top, blobby drips hanging below).
function makeTile(w: number, base: number, drips: D[]) {
  const f = (v: number) => v.toFixed(1);
  let p = `M0,0 L0,${base}`;
  let maxY = base;
  for (const [cx, hw, drop] of drips) {
    const r = hw + 3.5;
    const bottom = Math.max(base + drop, base + 15 + r * 1.9);
    maxY = Math.max(maxY, bottom);
    const y1 = bottom - r;
    const ya = y1 - r * 0.9;
    const L = cx - hw;
    const R = cx + hw;
    p += ` L${f(L - 14)},${base} Q${f(L)},${base} ${f(L)},${f(base + 14)}`;
    p += ` L${f(L)},${f(ya)} C${f(L)},${f(ya + r * 0.5)} ${f(cx - r)},${f(y1 - r * 0.5)} ${f(cx - r)},${f(y1)}`;
    p += ` A${f(r)},${f(r)} 0 0 0 ${f(cx + r)},${f(y1)}`;
    p += ` C${f(cx + r)},${f(y1 - r * 0.5)} ${f(R)},${f(ya + r * 0.5)} ${f(R)},${f(ya)}`;
    p += ` L${f(R)},${f(base + 14)} Q${f(R)},${base} ${f(R + 14)},${base}`;
  }
  p += ` L${w},${base} L${w},0 Z`;
  const h = Math.ceil(maxY + 2);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${p}" fill="#00ff00"/></svg>`;
  return { w, h, url: `url("data:image/svg+xml,${encodeURIComponent(svg)}")` };
}

const TOP = makeTile(480, 8, [
  [34, 6, 34], [100, 5, 72], [158, 7, 30], [224, 6, 94],
  [290, 5, 46], [344, 7, 66], [410, 5, 30], [452, 4, 52],
]);
const NAV = makeTile(380, 12, [
  [30, 5, 30], [84, 4, 16], [140, 6, 44], [196, 4, 18],
  [250, 5, 28], [304, 6, 42], [350, 4, 18],
]);

// fit a whole number of tiles into the available width so drips never get cut
function sized(avail: number, target: number, tile: { w: number; h: number }) {
  const n = Math.max(1, Math.round(avail / target));
  const w = avail / n;
  return { w, h: (tile.h * w) / tile.w };
}

type Pill = { l: number; w: number; t: number; b: number };

// find the rounded nav pill on the page and measure it
function findPill(): Pill | null {
  const root = document.querySelector("header") || document.querySelector("nav");
  if (!root) return null;
  let best: Element | null = null;
  let bw = 0;
  const all: Element[] = [root, ...Array.from(root.querySelectorAll("*"))];
  for (const el of all) {
    const rad = parseFloat(getComputedStyle(el).borderBottomLeftRadius) || 0;
    const r = el.getBoundingClientRect();
    if (rad >= 16 && r.height > 30 && r.height < 160 && r.width > bw) {
      best = el;
      bw = r.width;
    }
  }
  if (!best) return null;
  const r = best.getBoundingClientRect();
  return { l: r.left, w: r.width, t: r.top + window.scrollY, b: r.bottom + window.scrollY };
}

export default function TopDrip() {
  const [vw, setVw] = useState(1280);
  const [pill, setPill] = useState<Pill | null>(null);

  useEffect(() => {
    const run = () => {
      setVw(document.documentElement.clientWidth);
      if (window.scrollY > 4) return; // measure only at the top of the page
      const p = findPill();
      if (p) setPill(p);
    };
    run();
    const t1 = setTimeout(run, 400);
    const t2 = setTimeout(run, 1500);
    window.addEventListener("resize", run);
    window.addEventListener("load", run);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", run);
      window.removeEventListener("load", run);
    };
  }, []);

  const small = vw < 640;
  const p: Pill =
    pill ?? {
      l: Math.max(16, (vw - 1150) / 2),
      w: Math.min(1150, vw - 32),
      t: 28,
      b: small ? 86 : 92,
    };

  const band = sized(vw, small ? 300 : 480, TOP);
  const nav = sized(Math.max(120, p.w - 56), small ? 240 : 380, NAV);

  // keep the band's drips from showing over the pill itself
  const mt = Math.max(p.t, 28);
  const mask = {
    WebkitMaskImage: "linear-gradient(#000,#000), linear-gradient(#000,#000)",
    maskImage: "linear-gradient(#000,#000), linear-gradient(#000,#000)",
    WebkitMaskSize: `100% 100%, ${p.w}px ${Math.max(0, p.b - mt)}px`,
    maskSize: `100% 100%, ${p.w}px ${Math.max(0, p.b - mt)}px`,
    WebkitMaskPosition: `0 0, ${p.l}px ${mt}px`,
    maskPosition: `0 0, ${p.l}px ${mt}px`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskComposite: "xor",
    maskComposite: "exclude",
  } as React.CSSProperties;

  return (
    <div className="tdp-topdrip" aria-hidden="true">
      <div className="tdp-topglow" />

      <div className="tdp-band" style={{ height: band.h + 24, ...mask }}>
        <div className="tdp-bar" />
        <div
          className="tdp-tile"
          style={{
            height: band.h,
            backgroundImage: TOP.url,
            backgroundSize: `${band.w}px ${band.h}px`,
          }}
        />
      </div>

      <div
        className="tdp-nav"
        style={{
          left: p.l + 28,
          top: p.b - 4,
          width: p.w - 56,
          height: nav.h,
          backgroundImage: NAV.url,
          backgroundSize: `${nav.w}px ${nav.h}px`,
        }}
      />
    </div>
  );
}