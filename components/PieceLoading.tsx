"use client";

import { useEffect, useState } from "react";

const HEADLINES = [
"Ayy, you’ve got good taste!",
"Ayy, you’ve got amazing taste!",
"Ayy, you’ve got extraordinary taste!",
"My hunch was right, your choices are quite exquisite!",
"My hunch was right, your choices are impeccable!",
"My hunch was right, your choices are immaculate!",
"My hunch was right, your choices are always on point!",
"My hunch was right, your choices are chef’s kiss!",
"Called it. You have exquisite taste!",
"I knew you’d pick this one. Flawless choice!",
];

// shown only from Dec 20 to Jan 15
const NEWYEAR = [
"Cheers! Even the champagne is impressed by your taste. HAPPY NEW YEAR 2027 !",
"Well, well. Even the new year is taking notes on your taste.",

];

export default function PieceLoading() {
const [line, setLine] = useState<string | null>(null);

// picked after load so server and browser never disagree
useEffect(() => {
const d = new Date();
const festive =
(d.getMonth() === 11 && d.getDate() >= 20) ||
(d.getMonth() === 0 && d.getDate() <= 15);
const pool = festive ? [...NEWYEAR, ...NEWYEAR, ...HEADLINES] : HEADLINES;
setLine(pool[Math.floor(Math.random() * pool.length)]);
}, []);

return (
<div className="mz-pl" role="status" aria-live="polite">
<div className="mz-pl-inner">
<h2 className={`mz-pl-head font-block ${line ? "mz-pl-on" : ""}`}>
{line ?? HEADLINES[0]}
</h2>
<p className="mz-pl-sub font-body">
Please be patient while we put together the best experience, just for you.
</p>
<span className="mz-pl-line" aria-hidden="true" />
</div>

<style>{`
.mz-pl {
position: fixed; inset: 0; z-index: 80;
display: flex; align-items: center; justify-content: center;
padding: 1.5rem; text-align: center;
background: linear-gradient(180deg, #fff 0%, #f6eefb 100%);
}
.mz-pl-inner { max-width: 32rem; }
.mz-pl-head {
font-size: clamp(1.8rem, 7vw, 3rem);
line-height: 1.1; color: #000; margin: 0 0 1rem;
opacity: 0; transform: translateY(0.4em);
}
.mz-pl-head.mz-pl-on { animation: mzPlIn 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards; }
.mz-pl-sub {
font-size: clamp(0.95rem, 3.2vw, 1.1rem);
line-height: 1.6; color: #6b6f8a; margin: 0 0 1.8rem;
opacity: 0; animation: mzPlIn 0.7s ease 0.35s forwards;
}
.mz-pl-line {
display: block; width: 7rem; height: 2px; margin: 0 auto;
background: #d63aa6; transform-origin: left center;
animation: mzPlPen 1.6s ease-in-out infinite;
}
@keyframes mzPlIn { to { opacity: 1; transform: none; } }
@keyframes mzPlPen {
0% { transform: scaleX(0); transform-origin: left center; }
50% { transform: scaleX(1); transform-origin: left center; }
51% { transform: scaleX(1); transform-origin: right center; }
100% { transform: scaleX(0); transform-origin: right center; }
}
@media (prefers-reduced-motion: reduce) {
.mz-pl-head, .mz-pl-sub { animation: none !important; opacity: 1; transform: none; }
.mz-pl-line { animation: none; }
}
`}</style>
</div>
);
}
