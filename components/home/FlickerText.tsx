"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function FlickerText({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || el.dataset.done) return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    el.dataset.done = "1";

    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);

    const anims: Animation[] = [];
    nodes.forEach((node) => {
      const parent = node.parentElement;
      if (!parent || !node.textContent?.trim() || parent.closest("style")) return;
      const svg = parent instanceof SVGElement;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach((word) => {
        if (!word.trim()) return void frag.append(word);
        // keep each word together so lines break as before
        const group = svg ? document.createDocumentFragment() : document.createElement("span");
        if (group instanceof HTMLElement) group.style.whiteSpace = "nowrap";
        Array.from(word).forEach((ch) => {
          const s = svg
            ? document.createElementNS("http://www.w3.org/2000/svg", "tspan")
            : document.createElement("span");
          s.textContent = ch;
          group.append(s);
          const o = svg ? "fillOpacity" : "opacity";
          const a = s.animate(
            [0, 1, 0.1, 0.9, 0, 1].map((v) => ({ [o]: v })),
            { duration: 900, delay: Math.random() * 1500, fill: "both" }
          );
          a.pause();
          anims.push(a);
        });
        frag.append(group);
      });
      node.replaceWith(frag);
    });

    // start once the splash is over
    const wait = setInterval(() => {
      if (!document.querySelector("main.mz-ready")) return;
      clearInterval(wait);
      anims.forEach((a) => a.play());
    }, 200);
  }, []);

  return <div ref={box}>{children}</div>;
}