"use client";

import { useState } from "react";
import { GREETINGS } from "@/lib/homeData";
import { titleFont } from "@/lib/titleFont";

// letters that arrive one by one
function Letters({ text, start, step }: { text: string; start: number; step: number }) {
  return (
    <>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          className="mz-sp-let"
          style={{ animationDelay: `${(start + i * step).toFixed(2)}s` }}
        >
          {ch}
        </span>
      ))}
    </>
  );
}

// Opening splash: every word of "Ideas & creativity from around the world"
// arrives in its own typeface and its own way, greetings from different
// places float in, then the white sheet slides up. Click anywhere to skip.
export default function Splash({
  onSkip,
  onDone,
}: {
  onSkip: () => void;
  onDone: () => void;
}) {
  const [leaving, setLeaving] = useState(false);

  return (
    <div
      aria-hidden="true"
      className={`mz-splash ${leaving ? "mz-splash-skip" : ""}`}
      onClick={() => {
        if (leaving) return;
        setLeaving(true);
        onSkip();
      }}
      onAnimationEnd={(e) => {
        if (e.animationName === "mz-splash-out" || e.animationName === "mz-splash-skip") {
          onDone();
        }
      }}
    >
      <span className="mz-sp-blob mz-sp-blob-a" />
      <span className="mz-sp-blob mz-sp-blob-b" />

      <div className="mz-sp">
        <p className="mz-sp-ideas font-block">
          <Letters text="IDEAS" start={0.3} step={0.09} />
        </p>

        <div className="mz-sp-row">
          <span className="mz-sp-amp font-accent">&amp;</span>
          <span className={`mz-sp-cre ${titleFont.className}`}>
            <Letters text="creativity" start={1.7} step={0.07} />
            <svg className="mz-sp-squig" viewBox="0 0 300 12" aria-hidden="true">
              <path
                pathLength="1"
                d="M2 7 C 30 0, 60 12, 90 6 S 150 0, 180 7 S 240 12, 298 4"
              />
            </svg>
          </span>
        </div>

        <div className="mz-sp-from">
          <span className="mz-sp-w mz-sp-w1 font-display">FROM</span>
          <span className="mz-sp-w mz-sp-w2 font-slab">around</span>
          <span className="mz-sp-w mz-sp-w3 font-accent">the</span>
          <span className="mz-sp-w mz-sp-w4 font-block">WORLD</span>
        </div>

        <ul className="mz-s-hello">
          {GREETINGS.map((g, i) => (
            <li
              key={g.t}
              className={g.c}
              style={{ animationDelay: `${(4.9 + i * 0.1).toFixed(2)}s` }}
            >
              {g.t}
            </li>
          ))}
        </ul>
      </div>
      <p className="mz-s-skip font-display">TAP TO SKIP</p>
    </div>
  );
}