"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Kind = "panel" | "tag";
type P = { x: number; y: number };

function rng(seed: number) {
  let s = Math.imul(seed + 1, 2654435761) >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// points around a rounded rectangle (corner radius r), clockwise from the top edge
function basePoints(w: number, h: number, m: number, r: number): P[] {
  const L = m;
  const T = m;
  const R = w - m;
  const B = h - m;
  const pts: P[] = [];
  const edge = (x1: number, y1: number, x2: number, y2: number) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.round(len / 28));
    for (let i = 0; i < n; i++) {
      pts.push({ x: x1 + ((x2 - x1) * i) / n, y: y1 + ((y2 - y1) * i) / n });
    }
  };
  const arc = (cx: number, cy: number, a0: number, a1: number) => {
    const n = 10;
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
    }
  };
  edge(L + r, T, R - r, T);
  arc(R - r, T + r, -Math.PI / 2, 0);
  edge(R, T + r, R, B - r);
  arc(R - r, B - r, 0, Math.PI / 2);
  edge(R - r, B, L + r, B);
  arc(L + r, B - r, Math.PI / 2, Math.PI);
  edge(L, B - r, L, T + r);
  arc(L + r, T + r, Math.PI, (3 * Math.PI) / 2);
  return pts;
}

// smooth CLOSED curve through the points (Catmull-Rom turned into Bezier curves)
function smoothClosed(pts: P[]): string {
  const n = pts.length;
  let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d + "Z";
}

// A proper rounded rectangle drawn with one smooth, very slightly wavy line.
// It closes exactly where it started: no overshoot, nothing sticking out.
function outlinePath(w: number, h: number, kind: Kind, seed: number): string {
  const m = kind === "panel" ? 5 : 3;
  const amp = kind === "panel" ? 1.8 : 0.7;
  const r = Math.max(4, Math.min(kind === "panel" ? 30 : 14, (w - 2 * m) / 2, (h - 2 * m) / 2));

  const raw = basePoints(w, h, m, r);
  const base = raw.filter(
    (p, i) => i === 0 || Math.hypot(p.x - raw[i - 1].x, p.y - raw[i - 1].y) > 0.5
  );
  const n = base.length;

  const rand = rng(seed);
  const p1 = rand() * Math.PI * 2;
  const p2 = rand() * Math.PI * 2;
  // whole numbers of waves, so the line meets itself seamlessly
  const f1 = 2 + Math.floor(rand() * 2);
  const f2 = 5 + Math.floor(rand() * 2);

  const wobble = (u: number) =>
    amp *
    (0.62 * Math.sin(Math.PI * 2 * f1 * u + p1) + 0.38 * Math.sin(Math.PI * 2 * f2 * u + p2));

  const pts = base.map((b, i) => {
    const a = base[(i - 1 + n) % n];
    const c = base[(i + 1) % n];
    const tx = c.x - a.x;
    const ty = c.y - a.y;
    const len = Math.hypot(tx, ty) || 1;
    const off = wobble(i / n);
    return { x: b.x + (ty / len) * off, y: b.y + (-tx / len) * off };
  });
  return smoothClosed(pts);
}

// A smooth hand-drawn outline that fills its (positioned) parent.
// It draws itself the first time it scrolls into view.
export default function HandOutline({
  kind = "panel",
  seed = 1,
  fill = "#fff",
  stroke = "var(--pink)",
  strokeWidth = 3,
}: {
  kind?: Kind;
  seed?: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      setSize((s) => {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        return s && s.w === w && s.h === h ? s : { w, h };
      });
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => {
      ro?.disconnect();
      io.disconnect();
    };
  }, []);

  const d = useMemo(
    () => (size && size.w > 40 && size.h > 20 ? outlinePath(size.w, size.h, kind, seed) : ""),
    [size, kind, seed]
  );

  return (
    <span ref={ref} className="mz-ho" data-in={seen ? "1" : ""} aria-hidden="true">
      {size && d && (
        <svg width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`}>
          <path d={d} style={{ fill, stroke: "none" }} />
          <path
            className="mz-ho-line"
            d={d}
            pathLength={1}
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ stroke, strokeWidth }}
          />
        </svg>
      )}
    </span>
  );
}