"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { FallItem } from "@/lib/homeData";

const H = 1400;
const PATH = "M13 0" + Array.from({ length: 20 }, (_, i) =>
  ` q ${i % 2 ? -10 : 10} 35 0 70`).join("");

function Stream({ items, side }: { items: FallItem[]; side: "left" | "right" }) {
  const one = useRef<SVGTextElement>(null);
  const flow = useRef<SVGTextPathElement>(null);

  // pink words to green, everything else stays
  useEffect(() => {
    flow.current?.querySelectorAll("tspan").forEach((el) => {
      const [r, g, b] = (getComputedStyle(el).fill.match(/\d+/g) || []).map(Number);
      if (r > 180 && g < 130 && b > 90) el.style.fill = "#00ff00";
    });
  }, [items]);

  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      const len = one.current?.getComputedTextLength() ?? 0;
      if (len > 0) flow.current?.setAttribute("startOffset", String(((t * 0.022) % len) - len));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const words = (key: number) =>
    items.map((l, i) => (
      <tspan key={`${key}-${i}`} fill={l.k === "genre" ? "#00ff00" : "var(--text-muted)"}>
        {l.t + "\u00A0\u00A0\u2022\u00A0\u00A0"}
      </tspan>
    ));

  return (
    <svg className={`mw-svg mw-${side}`} width="26" height={H} viewBox={`0 0 26 ${H}`}>
      <path id={`mw-${side}`} d={PATH} fill="none" />
      <text ref={one} className="font-accent" fontSize="13" visibility="hidden">{words(0)}</text>
      <text className="font-accent" fontSize="13">
        <textPath ref={flow} href={`#mw-${side}`}>
          {[0, 1, 2].map(words)}
        </textPath>
      </text>
    </svg>
  );
}

export default function MobileTicker({ lines }: { lines: FallItem[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState<FallItem[]>([]);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem("mz-fall") || "[]")); } catch {}
  }, []);
  useEffect(() => {
    if (lines.length) try { localStorage.setItem("mz-fall", JSON.stringify(lines)); } catch {}
  }, [lines]);
  const items = lines.length ? lines : saved;
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    let target: HTMLElement | null = null;
    const fade = () => {
      const card = document.querySelector(".hp3sec") || document.getElementById("mz-hotpicks-anchor");
      const touched = !!card && card.getBoundingClientRect().top < window.innerHeight * 0.8;
      if (box.current) box.current.style.opacity = touched ? "0" : "1";
    };
    fade();
    window.addEventListener("scroll", fade, { passive: true });
    window.addEventListener("resize", fade);
    return () => {
      window.removeEventListener("scroll", fade);
      window.removeEventListener("resize", fade);
    };
  }, [mounted, lines]);

  if (!mounted || !items.length) return null;
  const half = Math.ceil(items.length / 2);
  return createPortal(
    <div ref={box} className="mw md:hidden" aria-hidden="true">
      <style>{css}</style>
      <Stream items={items.slice(0, half)} side="left" />
      <Stream items={items.slice(half)} side="right" />
    </div>,
    document.body
  );
}

const css = `
.mw{position:fixed;left:0;right:0;top:44px;bottom:0;z-index:5;overflow:hidden;pointer-events:none;transition:opacity 1.2s ease;-webkit-mask:linear-gradient(#000 85%,transparent);mask:linear-gradient(#000 85%,transparent)}
.mw-svg{position:absolute;top:0;opacity:.6}
.mw-left{left:10px}
.mw-right{right:10px}
.mw-svg{clip-path:inset(0 0 100% 0)}
body:has(main.mz-ready) .mw-svg{animation:mw-drip 7s cubic-bezier(.35,.1,.65,.9) 0s both}
body:has(main.mz-ready) .mw::before,body:has(main.mz-ready) .mw::after{content:"";position:absolute;left:19px;top:0;width:7px;height:11px;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:#00ff00;animation:mw-drop 7s cubic-bezier(.35,.1,.65,.9) 0s both}
body:has(main.mz-ready) .mw::after{left:auto;right:19px;animation-delay:0s}
.mw-right{animation-delay:0s!important}
@keyframes mw-drip{from{clip-path:inset(0 0 1400px 0)}to{clip-path:inset(0 0 calc(1400px - 100vh) 0)}}
@keyframes mw-drop{0%{top:0;opacity:0}8%{opacity:1}90%{opacity:1}100%{top:100vh;opacity:0}}
`;