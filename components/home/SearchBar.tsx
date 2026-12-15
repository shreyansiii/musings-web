"use client";

import { useEffect, useState } from "react";

// What the search box "types" to itself while it is empty
const WORDS = [
  "all",
  "articles",
  "poems",
  "photo essays",
  "videos",
  "visual arts",
  "fashion",
  "street culture",
  "music",
  "interviews",
];

export default function SearchBar({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const [text, setText] = useState("");

  // typewriter: types a word, holds, erases it, moves to the next
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText("articles, poems & more");
      return;
    }

    let w = 0;
    let i = 0;
    let erasing = false;
    let t: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      const word = WORDS[w];
      if (!erasing) {
        i++;
        setText(word.slice(0, i));
        if (i === word.length) {
          erasing = true;
          t = setTimeout(tick, 1500);
          return;
        }
        t = setTimeout(tick, 90);
      } else {
        i--;
        setText(word.slice(0, i));
        if (i === 0) {
          erasing = false;
          w = (w + 1) % WORDS.length;
          t = setTimeout(tick, 350);
          return;
        }
        t = setTimeout(tick, 45);
      }
    };

    t = setTimeout(tick, 600);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="w-full max-w-lg mx-auto mb-14 sm:mb-20 relative">
      <svg
        className="absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="var(--text-muted)"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>

      <input
        type="text"
        aria-label="Search articles, poems and more"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full font-body text-lg pl-12 pr-5 py-3.5 rounded-full outline-none"
      />

      {!value && (
        <span aria-hidden="true" className="mz-search-ph font-body">
          Search&nbsp;
          <span className="mz-search-word">{text}</span>
          <span className="mz-caret" />
        </span>
      )}
    </div>
  );
}