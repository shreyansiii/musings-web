"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ContentPiece } from "@/lib/api";
import { HOT_PICKS, HotPick } from "@/lib/hotPicks";
import { partName, pieceText, seriesOf, shortName, sortParts } from "@/lib/seriesLinks";
import { LAND_DOTS, OCEAN_DOTS, LAT_TOP, LAT_SPAN } from "./worldDots";

// [keyword in the place name, latitude, longitude]
const COORDS: [string, number, number][] = [
  ["new delhi", 28.6, 77.2],
  ["new york", 40.7, -74.0],
  ["mexico", 19.4, -99.1],
  ["sydney", -33.9, 151.2],
  ["bristol", 51.5, -2.6],
  ["bharatpur", 27.7, 84.4],
  ["chitwan", 27.6, 84.4],
  ["mumbai", 19.1, 72.9],
  ["kolkata", 22.6, 88.4],
  ["mirik", 26.9, 88.2],
  ["darjeeling", 27.0, 88.3],
  ["kathmandu", 27.7, 85.3],
  ["lalitpur", 27.7, 85.3],
  ["san francisco", 37.8, -122.4],
  ["nepal", 28.0, 84.0],
  ["india", 22.0, 79.0],
  ["paris", 48.9, 2.3],
  ["london", 51.5, -0.1],
  ["tokyo", 35.7, 139.7],
  ["delhi", 28.6, 77.2],
];

const ZOOM = 2.2;
const MAP_W = (100 * 360) / LAT_SPAN; // map width in container-height units
const STICKY_TOP = 104;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

function locate(place: string, i: number, n: number) {
  const p = place.toLowerCase();
  const hit = COORDS.find(([k]) => p.includes(k));
  if (hit) {
    return {
      x: clamp((hit[2] + 180) / 360, 0.03, 0.97),
      y: clamp((LAT_TOP - hit[1]) / LAT_SPAN, 0.05, 0.95),
    };
  }
  return { x: 0.15 + 0.7 * (n > 1 ? i / (n - 1) : 0.5), y: 0.4 };
}

// put map point (fx, fy) at screen spot (cx, cy), zoomed by s
function camera(fx: number, fy: number, s: number, cx = "var(--cx)", cy = "var(--cy)") {
  const x = clamp(fx, 0.04, 0.96);
  const y = clamp(fy, 0.05, 0.95);
  return `translate(calc(${cx} - ${(x * s * MAP_W).toFixed(2)}cqh), calc(${cy} - ${(y * s * 100).toFixed(2)}cqh)) scale(${s})`;
}

function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) * 50;
  const my = (a.y + b.y) * 50;
  const lift = Math.hypot((b.x - a.x) * 100, (b.y - a.y) * 100) * 0.2;
  return `M${a.x * 100},${a.y * 100} Q${mx},${my - lift} ${b.x * 100},${b.y * 100}`;
}

type Card = { key: string; pick: HotPick; parts: ContentPiece[]; title: string };

export default function HotPicks({ pieces }: { pieces: ContentPiece[] }) {
  const cards: Card[] = [];
  HOT_PICKS.forEach((h, i) => {
    const parts = sortParts(pieces.filter((p) => h.match.test(pieceText(p))));
    if (!parts.length) return;
    const info = seriesOf(parts[0]);
    const title = h.title ?? (parts.length > 1 && info ? shortName(info.name) : parts[0].title);
    cards.push({ key: String(i), pick: h, parts, title });
  });

  const n = cards.length;
  const wrapRef = useRef<HTMLElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [inView, setInView] = useState(false);
  const [flown, setFlown] = useState(false);

  // entrance plays once, when the section first scrolls into view
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [n]);

  // after the world has swept in, the camera flies down to the first place
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setFlown(true), 2600);
    return () => clearTimeout(t);
  }, [inView]);

  useEffect(() => {
    if (!n) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const sec = sectionRef.current;
      const st = stickyRef.current;
      if (!sec || !st) return;
      const rect = sec.getBoundingClientRect();
      const scrollable = Math.max(1, rect.height - st.offsetHeight);
      const progress = clamp((STICKY_TOP - rect.top) / scrollable, 0, 0.9999);
      setIdx(Math.floor(progress * n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [n]);

  if (!n) return null;

  const jumpTo = (i: number) => {
    const sec = sectionRef.current;
    const st = stickyRef.current;
    if (!sec || !st) return;
    const rect = sec.getBoundingClientRect();
    const scrollable = rect.height - st.offsetHeight;
    window.scrollTo({
      top: window.scrollY + rect.top - STICKY_TOP + ((i + 0.5) / n) * scrollable,
      behavior: "smooth",
    });
  };

  const pts = cards.map((c, i) => locate(c.pick.place, i, n));
  const cur = pts[idx];
  const s = flown ? ZOOM : 1;
  const mapTransform = flown
    ? camera(cur.x, cur.y, ZOOM)
    : camera(0.5, 0.5, 1, "50cqw", "50cqh");

  return (
    <section
      ref={wrapRef}
      aria-label="Hot picks"
      data-in={inView}
      data-fly={flown}
      className="hp3sec max-w-5xl mx-auto mb-20 sm:mb-28"
    >
      <div className="text-center mb-8 sm:mb-10">
        <h2 className="font-block text-3xl sm:text-5xl tracking-[0.06em]" aria-label="HOT PICKS">
          <span className="hp3-ttl" aria-hidden="true">
            {"HOT PICKS".split("").map((ch, i) => (
              <span key={i} style={{ ["--i" as string]: i } as React.CSSProperties}>
                {ch === " " ? "\u00A0" : ch}
              </span>
            ))}
          </span>
        </h2>
        <div className="mz-hot-rule" />
      </div>

      <div ref={sectionRef} style={{ height: `calc(100vh + ${n * 70}vh)` }}>
        <div ref={stickyRef} id="map-section" className="hp3-sticky">
          <div className="hp3-panel">
            <span className="hp3-glow hp3-glow-a" aria-hidden="true" />
            <span className="hp3-glow hp3-glow-b" aria-hidden="true" />

            {/* ---------- dotted world ---------- */}
            <div className="hp3-map" style={{ transform: mapTransform }} aria-hidden="true">
              <svg className="hp3-world" viewBox={`0 0 360 ${LAT_SPAN}`} preserveAspectRatio="none">
                <path d={OCEAN_DOTS} className="hp3-ocean" />
                <path d={LAND_DOTS[0]} className="hp3-land hp3-land-0" />
                <path d={LAND_DOTS[1]} className="hp3-land hp3-land-1" />
                <path d={LAND_DOTS[2]} className="hp3-land hp3-land-2" />
              </svg>

              <svg className="hp3-route" viewBox="0 0 100 100" preserveAspectRatio="none">
                {pts.slice(1, idx + 1).map((p, k) => (
                  <path
                    key={k + "-" + (k === idx - 1 ? idx : "o")}
                    d={arc(pts[k], p)}
                    vectorEffect="non-scaling-stroke"
                    className={k === idx - 1 ? "hp3-leg hp3-leg-new" : "hp3-leg"}
                  />
                ))}
              </svg>

              {pts.map((p, i) => (
                <span
                  key={cards[i].key}
                  className="hp3-pin"
                  data-on={i === idx}
                  style={{
                    left: `${p.x * 100}%`,
                    top: `${p.y * 100}%`,
                    transform: `translate(-50%, -50%) scale(${1 / s})`,
                  }}
                >
                  <i />
                </span>
              ))}
            </div>

            {/* the green dot stays put; the world slides under it */}
            <span className="hp3-me" aria-hidden="true">
              <i />
            </span>

            {/* ---------- place + article ---------- */}
            {cards.map(({ key, pick, parts, title }, i) => {
              const first = parts[0];
              const [city, ...rest] = pick.place.split(",");
              const country = rest.join(",").trim();
              const href = `/piece/${first.slug}`;
              const state = i === idx ? "active" : i < idx ? "past" : "next";
              const on = state === "active";
              let k = 0;
              return (
                <article
                  key={key}
                  className="hp3-card"
                  data-state={state}
                  aria-hidden={!on}
                >
                  <div className="hp3-place">
                    <h3 className="hp3-city" aria-label={city.trim()}>
                      {city
                        .trim()
                        .split(" ")
                        .map((word, wi) => (
                          <Fragment key={wi}>
                            <span className="hp3-w" aria-hidden="true">
                              {word.split("").map((ch) => (
                                <span
                                  key={k}
                                  className="hp3-l"
                                  style={{ ["--i" as string]: k++ } as React.CSSProperties}
                                >
                                  {ch}
                                </span>
                              ))}
                            </span>{" "}
                          </Fragment>
                        ))}
                    </h3>
                    {country && <p className="hp3-country font-display">{country}</p>}
                    <p className="hp3-count font-block">
                      {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
                    </p>
                  </div>

                  <div className="hp3-story">
                    <Link
                      href={href}
                      className="hp3-thumb"
                      tabIndex={on ? 0 : -1}
                      aria-label={`${title}, from ${pick.place}`}
                    >
                      {first.cover_image && (
                        <img src={first.cover_image} alt="" loading="lazy" decoding="async" />
                      )}
                    </Link>

                    {pick.brand && <p className="hp3-brand font-display">{pick.brand}</p>}
                    <Link href={href} className="hp3-title" tabIndex={on ? 0 : -1}>
                      {title}
                    </Link>
                    {pick.note && <p className="hp3-note font-display">{pick.note}</p>}
                    {first.excerpt && <p className="hp3-excerpt">{first.excerpt}</p>}

                    <div className="hp3-links">
                      {parts.length > 1 ? (
                        parts.map((p, j) => (
                          <Link
                            key={p.id}
                            href={`/piece/${p.slug}`}
                            className="hp3-chip"
                            tabIndex={on ? 0 : -1}
                          >
                            {partName(p, j)} <span aria-hidden="true">&rarr;</span>
                          </Link>
                        ))
                      ) : (
                        <Link href={href} className="hp3-chip" tabIndex={on ? 0 : -1}>
                          Read <span aria-hidden="true">&rarr;</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            <div className="hp3-dots">
              {cards.map((c, i) => (
                <button
                  key={c.key}
                  type="button"
                  className="hp3-dotbtn"
                  data-on={i === idx}
                  onClick={() => jumpTo(i)}
                  aria-label={`Go to ${c.pick.place}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}