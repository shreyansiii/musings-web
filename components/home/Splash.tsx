
"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GREETINGS } from "@/lib/homeData";
import {
  Abril_Fatface as InkBold,
  Bodoni_Moda as InkThin,
  Sacramento as InkScript,
} from "next/font/google";
import { Playfair_Display } from "next/font/google";
import { Abril_Fatface } from "next/font/google";
import { titleFont, scriptFont } from "@/lib/titleFont";

const creativeFont2 = Playfair_Display({
  style: ["italic"],
  subsets: ["latin"],
  display: "swap",
});

const boldFont = Abril_Fatface({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const MIX_FONTS = [
  boldFont.className,
  scriptFont.className,
  titleFont.className,
  boldFont.className,
  titleFont.className,
  boldFont.className,
  titleFont.className,
  boldFont.className,
  titleFont.className,
  boldFont.className,
];

const PINK = "var(--pink, #d63aa6)";
const WHITE = "#fff";
const BLACK = "#000";

type Kind =
  | "ink"
  | "l"
  | "r"
  | "u"
  | "d"
  | "rot"
  | "pop"
  | "drop"
  | "flip"
  | "blur"
  | "wave"
  | "stretch"
  | "zoom"
  | "bounce"
  | "splat"
  | "mix";

const LETTER_KINDS: Kind[] = [
  "drop",
  "flip",
  "blur",
  "wave",
  "stretch",
  "zoom",
  "bounce",
  "splat",
  "mix",
];

const MASKED: Kind[] = ["l", "r", "u", "d"];

const Z: [string, string, string, string] = [
  "0%",
  "0%",
  "0deg",
  "1",
];

const IN: Record<Kind, [string, string, string, string]> = {
  l: ["-110%", "0%", "0deg", "1"],
  r: ["110%", "0%", "0deg", "1"],
  u: ["0%", "110%", "0deg", "1"],
  d: ["0%", "-110%", "0deg", "1"],
  rot: ["0%", "35%", "-90deg", "0.5"],
  pop: ["0%", "0%", "-14deg", "0.2"],
  ink: Z,
  drop: Z,
  flip: Z,
  blur: Z,
  wave: Z,
  stretch: Z,
  zoom: Z,
  bounce: Z,
  splat: Z,
  mix: Z,
};

const LETTER_OUT: [string, string, string, string] = [
  "0%",
  "-30%",
  "0deg",
  "0.9",
];

const OUT: Record<Kind, [string, string, string, string]> = {
  l: ["110%", "0%", "0deg", "1"],
  r: ["-110%", "0%", "0deg", "1"],
  u: ["0%", "-110%", "0deg", "1"],
  d: ["0%", "110%", "0deg", "1"],
  rot: ["0%", "-35%", "90deg", "0.5"],
  pop: ["0%", "0%", "14deg", "0.2"],
  ink: LETTER_OUT,
  drop: LETTER_OUT,
  flip: LETTER_OUT,
  blur: LETTER_OUT,
  wave: LETTER_OUT,
  stretch: LETTER_OUT,
  zoom: LETTER_OUT,
  bounce: LETTER_OUT,
  splat: LETTER_OUT,
  mix: LETTER_OUT,
};

type Wd = {
  t: string;
  cls?: string;
  c: string;
  k: Kind;
  at: number;
};

type Line = {
  fs: string;
  words: Wd[];
};

type Scene = {
  s: number;
  e: number;
  bg?: string;
  lines: Line[];
  side?: {
    fs: string;
    words: Wd[];
  };
};

const RAW: Scene[] = [
  {
    // hi there,
    s: 0.2,
    e: 1.7,
    lines: [
      {
        fs: "clamp(6rem, 30vw, 16rem)",
        words: [
          {
            t: "HI",
            cls: "font-block",
            c: PINK,
            k: "zoom",
            at: 0,
          },
        ],
      },
      {
        fs: "clamp(2.6rem, 12vw, 7rem)",
        words: [
          {
            t: "THERE,",
            cls: "font-display",
            c: WHITE,
            k: "bounce",
            at: 0.2,
          },
        ],
      },
    ],
    side: {
      fs: "clamp(0.9rem, 2.6vw, 1.6rem)",
      words: [
        {
          t: "NAMASTE",
          cls: "font-display",
          c: PINK,
          k: "blur",
          at: 0.45,
        },
        {
          t: "HOLA",
          cls: "font-display",
          c: WHITE,
          k: "blur",
          at: 0.52,
        },
        {
          t: "CIAO",
          cls: "font-display",
          c: WHITE,
          k: "blur",
          at: 0.59,
        },
        {
          t: "SALUT",
          cls: "font-display",
          c: PINK,
          k: "blur",
          at: 0.66,
        },
      ],
    },
  },
  {
    // here's to ideas &
    s: 1.8,
    e: 4.3,
    lines: [
      {
        fs: "clamp(1.6rem, 6vw, 3.4rem)",
        words: [
          {
            t: "HERE'S",
            cls: "font-display",
            c: WHITE,
            k: "flip",
            at: 0,
          },
          {
            t: "TO",
            cls: "font-slab mzk-it",
            c: PINK,
            k: "r",
            at: 0.2,
          },
        ],
      },
      {
        fs: "clamp(3.4rem, 17vw, 10rem)",
        words: [
          {
            t: "IDEAS",
            cls: "mzk-inkw-ideas",
            c: WHITE,
            k: "ink",
            at: 0.1,
          },
          {
            t: "&",
            cls: "font-accent",
            c: PINK,
            k: "rot",
            at: 1.4,
          },
        ],
      },
    ],
  },
  {
    // creativity (pink screen)
    s: 4.4,
    e: 6.0, // faster CREATIVITY
    bg: PINK,
    lines: [
      {
        fs: "clamp(1.8rem, 9.6vw, 7.5rem)",
        words: [
          {
            t: "CREATIVITY",
            cls: "mzk-inkw",
            c: BLACK,
            k: "ink",
            at: 0.1,
          },
        ],
      },
      {
        fs: "clamp(2rem, 8vw, 5rem)",
        words: [
          {
            t: "",
            cls: "mzk-bar",
            c: WHITE,
            k: "l",
            at: 0.3,
          },
        ],
      },
    ],
  },
];

const SPEED = 0.6; // lower = faster overall

const SCENES: Scene[] = RAW.map((sc) => ({
  ...sc,
  s: sc.s * SPEED,
  e: sc.e * SPEED,
  lines: sc.lines.map((ln) => ({
    ...ln,
    words: ln.words.map((w) => ({
      ...w,
      at: w.at * SPEED,
    })),
  })),
  side: sc.side && {
    ...sc.side,
    words: sc.side.words.map((w) => ({
      ...w,
      at: w.at * SPEED,
    })),
  },
}));

// ---- chain scene: FROM turns up, around slides out, the turns, WORLD slides ----

const S4 = SCENES[SCENES.length - 1].e + 0.05;
const CHAIN_STEP = 0.5;
const CH_END = S4 + CHAIN_STEP * 3 + 0.8;

const dl = (t: number) =>
  ({
    "--d": `${(S4 + t).toFixed(2)}s`,
  }) as CSSProperties;

// ---- greetings + exit ----

const GREET_START = CH_END + 0.5;
const GREET_STEP = Math.min(0.24, 2 / Math.max(GREETINGS.length, 1));
const LAST_GREET_END =
  GREET_START + (GREETINGS.length - 1) * GREET_STEP + GREET_STEP * 1.4;

const EXIT_DELAY = LAST_GREET_END + 0.1;
const EXIT_TOTAL = 1.5;
const SKIP_TOTAL = 2.0;

// ---- drip columns: fixed pseudo-random so server and browser agree ----

const rnd = (n: number) => {
  let x = Math.imul(n + 1, 2654435761);
  x = Math.imul(x ^ (x >>> 15), 2246822507);
  x = Math.imul(x ^ (x >>> 13), 3266489909);
  x ^= x >>> 16;

  return (x >>> 0) / 4294967296;
};

const COLS = Array.from({ length: 22 }, (_, i) => {
  const t = Math.pow(rnd(i * 3 + 1), 1.6);

  return {
    fw: (0.6 + rnd(i * 3 + 2) * 1.1).toFixed(2),
    tail: (t * 34).toFixed(1),
    cd: (rnd(i * 3 + 3) * 0.8).toFixed(2),
    cu: (1.1 + t * 1.0 + rnd(i + 90) * 0.4).toFixed(2),
  };
});

const inkBold = InkBold({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const inkThin = InkThin({
  subsets: ["latin"],
  axes: ["opsz"], weight: "variable",
  style: ["normal"],
  display: "swap",
});

const inkScript = InkScript({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

type InkLetter = {
  ch: string;
  k: "b" | "t" | "s";
  f: string;
  fs: number;
  dy: number;
  rt: number;
  ml?: number;
  mr?: number;
};

// ---- ink letter helper: declared ONCE ----

const mk = (
  ch: string,
  k: "b" | "t" | "s",
  dy = 0,
  rt = 0,
  fs = 1,
  ml = 0
): InkLetter => ({
  ch,
  k,
  dy,
  rt,
  fs,
  ml: ml || undefined,
  f:
    k === "t"
      ? inkThin.style.fontFamily
      : k === "s"
        ? inkScript.style.fontFamily
        : inkBold.style.fontFamily,
});

const INK: InkLetter[] = [
  mk("C", "b", 0, -2),
  mk("R", "t", -0.02, 1.5, 1.06),
  mk("E", "b", 0.01, -1),
  mk("A", "t", -0.02, 2, 1.06),
  mk("T", "b", 0.02, -1.5),
  mk("I", "t", -0.02, 1, 1.06),
  mk("V", "b", 0.01, 2),
  mk("I", "t", -0.02, -1, 1.06),
  mk("T", "b", 0.02, 1.5),
  mk("Y", "t", -0.01, -2, 1.06),
];

// ---- INK_SETS: declared ONCE ----

const INK_SETS: Record<string, InkLetter[]> = {
  IDEAS: [
    mk("I", "b", 0, -2),
    mk("D", "t", -0.02, 2, 1.06),
    mk("E", "b", 0.02, -1.5),
    mk("A", "t", -0.02, 1.5, 1.06),
    mk("S", "b", 0.01, -2),
  ],
};

function InkWord({
  w,
  s,
  e,
}: {
  w: Wd;
  s: number;
  e: number;
}) {
  const o = LETTER_OUT;

  const style = {
    "--d": `${(s + w.at).toFixed(2)}s`,
    "--e": `${e.toFixed(2)}s`,
    "--otx": o[0],
    "--oty": o[1],
    "--or": o[2],
    "--os": o[3],
    color: w.c,
  } as CSSProperties;

  return (
    <span className="mzk-nm">
      <span
        className={`mzk-w mzk-lw mzk-ink ${w.cls ?? ""}`}
        style={style}
      >
        {(INK_SETS[w.t] ?? INK).map((l, i) => (
          <span
            key={i}
            className="mzk-ink-l"
            data-k={l.k}
            style={
              {
                "--ci": i,
                "--dy": `${l.dy}em`,
                "--rt": `${l.rt}deg`,
                fontFamily: l.f,
                fontSize: `${l.fs}em`,
                marginLeft: l.ml ? `${l.ml}em` : undefined,
                marginRight: l.mr ? `${l.mr}em` : undefined,
              } as CSSProperties
            }
          >
            {l.ch}
          </span>
        ))}
      </span>
    </span>
  );
}

function Word({
  w,
  s,
  e,
}: {
  w: Wd;
  s: number;
  e: number;
}) {
  if (w.k === "ink") {
    return <InkWord w={w} s={s} e={e} />;
  }

  const i = IN[w.k];
  const o = OUT[w.k];
  const letters = LETTER_KINDS.includes(w.k);

  const style = {
    "--d": `${(s + w.at).toFixed(2)}s`,
    "--e": `${e.toFixed(2)}s`,
    "--itx": i[0],
    "--ity": i[1],
    "--ir": i[2],
    "--is": i[3],
    "--otx": o[0],
    "--oty": o[1],
    "--or": o[2],
    "--os": o[3],
    color: w.c,
    background: w.cls?.includes("mzk-bar") ? w.c : undefined,
  } as CSSProperties;

  const word = (
    <span
      className={`mzk-w ${letters ? "mzk-lw" : ""} ${w.cls ?? ""}`}
      style={style}
    >
      {letters
        ? w.t.split("").map((ch, ci) => (
            <span
              key={ci}
              className={`mzk-ch mzk-c-${w.k} ${
                w.k === "mix" ? MIX_FONTS[ci % MIX_FONTS.length] : ""
              }`}
              style={{ "--ci": ci } as CSSProperties}
            >
              {ch}
            </span>
          ))
        : w.t}
    </span>
  );

  return MASKED.includes(w.k) ? (
    <span className="mzk-m">{word}</span>
  ) : (
    <span className="mzk-nm">{word}</span>
  );
}

// Opening splash: kinetic typography scenes, then a chain where one word turns
// 90 degrees and the next slides out of its end, greetings flash, then the
// black melts upward as uneven drips. Click anywhere to skip.

export default function Splash({
  onSkip,
  onDone,
}: {
  onSkip: () => void;
  onDone: () => void;
}) {
  const [phase, setPhase] = useState<"in" | "go" | "skip">("in");

  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // after the greetings: start the drip exit

  useEffect(() => {
    const t = setTimeout(
      () => setPhase((p) => (p === "in" ? "go" : p)),
      EXIT_DELAY * 1000
    );

    return () => clearTimeout(t);
  }, []);

  // when the exit has played: tell the page

  useEffect(() => {
    if (phase === "in") return;

    const t = setTimeout(
      () => doneRef.current(),
      (phase === "go" ? EXIT_TOTAL : SKIP_TOTAL) * 1000
    );

    return () => clearTimeout(t);
  }, [phase]);

  return (
    <div
      aria-hidden="true"
      style={{ "--xd": `${EXIT_DELAY.toFixed(2)}s` } as CSSProperties}
      className={`mz-splash mzk mzk-${phase}`}
      onClick={() => {
        if (phase !== "in") return;

        setPhase("skip");
        onSkip();
      }}
    >
      <div className="mzk-base" />

      <div className="mzk-cols">
        {COLS.map((c, i) => (
          <span
            key={i}
            className="mzk-col"
            style={
              {
                "--fw": c.fw,
                "--tail": `${c.tail}vh`,
                "--cd": `${c.cd}s`,
                "--cu": `${c.cu}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="mzk-clip">
        {SCENES.map((sc, si) => (
          <div
            key={si}
            className="mzk-scene"
            style={
              {
                "--s": `${sc.s}s`,
                "--dur": `${(sc.e - sc.s + 0.45).toFixed(2)}s`,
                "--we": `${(sc.e + 0.05).toFixed(2)}s`,
                background: sc.bg ?? "transparent",
              } as CSSProperties
            }
          >
            <div className="mzk-stack">
              {sc.lines.map((ln, li) => (
                <div
                  key={li}
                  className="mzk-line"
                  style={{ fontSize: ln.fs }}
                >
                  {ln.words.map((w, wi) => (
                    <Word key={wi} w={w} s={sc.s} e={sc.e} />
                  ))}
                </div>
              ))}
            </div>

            {sc.side && (
              <div
                className="mzk-side"
                style={{ fontSize: sc.side.fs }}
              >
                {sc.side.words.map((w, wi) => (
                  <Word key={wi} w={w} s={sc.s} e={sc.e} />
                ))}
              </div>
            )}
          </div>
        ))}

        {/* chain scene */}

        <div
          className="mzk-scene"
          style={
            {
              "--s": `${S4.toFixed(2)}s`,
              "--dur": `${(CH_END - S4 + 0.45).toFixed(2)}s`,
              "--we": `${(CH_END + 0.05).toFixed(2)}s`,
              background: "transparent",
            } as CSSProperties
          }
        >
          <div className="mzk-chain">
            <div className="mzk-ch-from font-display">
              <span
                className="mzk-cr"
                style={{ ...dl(0), color: WHITE }}
              >
                FROM
              </span>
            </div>

            <div className="mzk-ch-around">
              <span
                className="mzk-cs mzk-cs-l font-accent"
                style={{ ...dl(CHAIN_STEP), color: PINK }}
              >
                around
              </span>
            </div>

            <div className="mzk-ch-the font-slab">
              <span
                className="mzk-cr mzk-it"
                style={{ ...dl(CHAIN_STEP * 2), color: WHITE }}
              >
                the
              </span>
            </div>

            <div className="mzk-ch-world">
              <span
                className="mzk-cs mzk-cs-l font-block"
                style={{ ...dl(CHAIN_STEP * 3), color: PINK }}
              >
                WORLD
              </span>
            </div>
          </div>
        </div>

        <ul className="mzk-hello">
          {GREETINGS.map((g, i) => (
            <li
              key={g.t}
              style={{
                animationDelay: `${
                  (GREET_START + i * GREET_STEP).toFixed(2)
                }s`,
                animationDuration: `${(GREET_STEP * 1.4).toFixed(2)}s`,
              }}
            >
              <span className={g.c}>{g.t}</span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mz-s-skip font-display">TAP TO SKIP</p>
    </div>
  );
}





// "use client";

// import { useEffect, useRef, useState, type CSSProperties } from "react";
// import { GREETINGS } from "@/lib/homeData";
// import { Abril_Fatface as InkBold, Bodoni_Moda as InkThin, Sacramento as InkScript } from "next/font/google";
// import { Playfair_Display } from "next/font/google";
// const creativeFont2 = Playfair_Display({ style: ["italic"], subsets: ["latin"], display: "swap" });
// import { Abril_Fatface } from "next/font/google";
// import { titleFont, scriptFont } from "@/lib/titleFont";
// const boldFont = Abril_Fatface({ weight: "400", subsets: ["latin"], display: "swap" });

// const MIX_FONTS = [boldFont.className, scriptFont.className, titleFont.className, boldFont.className, titleFont.className, boldFont.className, titleFont.className, boldFont.className, titleFont.className, boldFont.className];
// const PINK = "var(--pink, #d63aa6)";
// const WHITE = "#fff";
// const BLACK = "#000";

// type Kind = "ink" | "l" | "r" | "u" | "d" | "rot" | "pop" | "drop" | "flip" | "blur" | "wave" | "stretch" | "zoom" | "bounce" | "splat" | "mix";
// const LETTER_KINDS: Kind[] = ["drop", "flip", "blur", "wave", "stretch", "zoom", "bounce", "splat", "mix"];
// const MASKED: Kind[] = ["l", "r", "u", "d"];

// const Z: [string, string, string, string] = ["0%", "0%", "0deg", "1"];
// const IN: Record<Kind, [string, string, string, string]> = {
//   l: ["-110%", "0%", "0deg", "1"],
//   r: ["110%", "0%", "0deg", "1"],
//   u: ["0%", "110%", "0deg", "1"],
//   d: ["0%", "-110%", "0deg", "1"],
//   rot: ["0%", "35%", "-90deg", "0.5"],
//   pop: ["0%", "0%", "-14deg", "0.2"],
//   ink: Z, drop: Z, flip: Z, blur: Z, wave: Z, stretch: Z, zoom: Z, bounce: Z, splat: Z, mix: Z,
// };
// const LETTER_OUT: [string, string, string, string] = ["0%", "-30%", "0deg", "0.9"];
// const OUT: Record<Kind, [string, string, string, string]> = {
//   l: ["110%", "0%", "0deg", "1"],
//   r: ["-110%", "0%", "0deg", "1"],
//   u: ["0%", "-110%", "0deg", "1"],
//   d: ["0%", "110%", "0deg", "1"],
//   rot: ["0%", "-35%", "90deg", "0.5"],
//   pop: ["0%", "0%", "14deg", "0.2"],
//   ink: LETTER_OUT, drop: LETTER_OUT, flip: LETTER_OUT, blur: LETTER_OUT, wave: LETTER_OUT, stretch: LETTER_OUT, zoom: LETTER_OUT, bounce: LETTER_OUT, splat: LETTER_OUT, mix: LETTER_OUT,
// };

// type Wd = { t: string; cls?: string; c: string; k: Kind; at: number };
// type Line = { fs: string; words: Wd[] };
// type Scene = { s: number; e: number; bg?: string; lines: Line[]; side?: { fs: string; words: Wd[] } };

// const RAW: Scene[] = [
//   {
//     // hi there,
//     s: 0.2,
//     e: 1.7,
//     lines: [
//       { fs: "clamp(6rem, 30vw, 16rem)", words: [{ t: "HI", cls: "font-block", c: PINK, k: "zoom", at: 0 }] },
//       { fs: "clamp(2.6rem, 12vw, 7rem)", words: [{ t: "THERE,", cls: "font-display", c: WHITE, k: "bounce", at: 0.2 }] },
//     ],
//     side: {
//       fs: "clamp(0.9rem, 2.6vw, 1.6rem)",
//       words: [
//         { t: "NAMASTE", cls: "font-display", c: PINK, k: "blur", at: 0.45 },
//         { t: "HOLA", cls: "font-display", c: WHITE, k: "blur", at: 0.52 },
//         { t: "CIAO", cls: "font-display", c: WHITE, k: "blur", at: 0.59 },
//         { t: "SALUT", cls: "font-display", c: PINK, k: "blur", at: 0.66 },
//       ],
//     },
//   },
//   {
//     // here's to ideas &
//     s: 1.8, e: 4.3,
//     lines: [
//       {
//         fs: "clamp(1.6rem, 6vw, 3.4rem)",
//         words: [
//           { t: "HERE'S", cls: "font-display", c: WHITE, k: "flip", at: 0 },
//           { t: "TO", cls: "font-slab mzk-it", c: PINK, k: "r", at: 0.2 },
//         ],
//       },
//       {
//         fs: "clamp(3.4rem, 17vw, 10rem)",
//         words: [
//           { t: "IDEAS", cls: "mzk-inkw-ideas", c: WHITE, k: "ink", at: 0.1 },
//           { t: "&", cls: "font-accent", c: PINK, k: "rot", at: 1.4 },
//         ],
//       },
//     ],
//   },
//   {
//     // creativity (pink screen)
//     s: 4.4, e: 6.0, // faster CREATIVITY
//     bg: PINK,
//     lines: [
//       {
//         fs: "clamp(1.8rem, 9.6vw, 7.5rem)",
//         words: [{ t: "CREATIVITY", cls: "mzk-inkw", c: BLACK, k: "ink", at: 0.1 }],
//       },
//       { fs: "clamp(2rem, 8vw, 5rem)", words: [{ t: "", cls: "mzk-bar", c: WHITE, k: "l", at: 0.7 }] },
//     ],
//   },
// ];

// const SPEED = 0.6; // lower = faster overall
// const SCENES: Scene[] = RAW.map((sc) => ({
//   ...sc,
//   s: sc.s * SPEED,
//   e: sc.e * SPEED,
//   lines: sc.lines.map((ln) => ({
//     ...ln,
//     words: ln.words.map((w) => ({ ...w, at: w.at * SPEED })),
//   })),
//   side: sc.side && {
//     ...sc.side,
//     words: sc.side.words.map((w) => ({ ...w, at: w.at * SPEED })),
//   },
// }));

// // ---- chain scene: FROM turns up, around slides out, the turns, WORLD slides ----
// const S4 = SCENES[SCENES.length - 1].e + 0.05; // start of chain scene
// const CHAIN_STEP = 0.5; // gap between each chained word
// const CH_END = S4 + CHAIN_STEP * 3 + 0.8;
// const dl = (t: number) => ({ "--d": `${(S4 + t).toFixed(2)}s` }) as CSSProperties;

// // ---- greetings + exit ----
// const GREET_START = CH_END + 0.5; // after WORLD has diffused // greetings start as WORLD lands
// const GREET_STEP = Math.min(0.24, 2 / Math.max(GREETINGS.length, 1));
// const LAST_GREET_END = GREET_START + (GREETINGS.length - 1) * GREET_STEP + GREET_STEP * 1.4;
// const EXIT_DELAY = LAST_GREET_END + 0.1; // curtain starts right after the last greeting // drip starts the moment the last greeting ends
// const EXIT_TOTAL = 1.5; // seconds the drip exit takes
// const SKIP_TOTAL = 2.0;

// // ---- drip columns: fixed pseudo-random so server and browser agree ----
// const rnd = (n: number) => {
//   let x = Math.imul(n + 1, 2654435761);
//   x = Math.imul(x ^ (x >>> 15), 2246822507);
//   x = Math.imul(x ^ (x >>> 13), 3266489909);
//   x ^= x >>> 16;
//   return (x >>> 0) / 4294967296;
// };
// const COLS = Array.from({ length: 22 }, (_, i) => {
//   const t = Math.pow(rnd(i * 3 + 1), 1.6);
//   return {
//     fw: (0.6 + rnd(i * 3 + 2) * 1.1).toFixed(2),
//     tail: (t * 34).toFixed(1),
//     cd: (rnd(i * 3 + 3) * 0.8).toFixed(2),
//     cu: (1.1 + t * 1.0 + rnd(i + 90) * 0.4).toFixed(2),
//   };
// });

// const inkBold = InkBold({ weight: "400", subsets: ["latin"], display: "swap" });
// const inkThin = InkThin({ subsets: ["latin"], axes: ["opsz"], weight: "variable", style: ["normal"], display: "swap" });
// const inkScript = InkScript({ weight: "400", subsets: ["latin"], display: "swap" });

// type InkLetter = { ch: string; k: "b" | "t" | "s"; f: string; fs: number; dy: number; rt: number; ml?: number; mr?: number };
// const mk = (ch: string, k: "b" | "t" | "s", dy = 0, rt = 0, fs = 1, ml = 0): InkLetter => ({
//   ch, k, dy, rt, fs, ml: ml || undefined,
//   f: k === "t" ? inkThin.style.fontFamily : k === "s" ? inkScript.style.fontFamily : inkBold.style.fontFamily,
// });
// const mk = (ch: string, k: "b" | "t" | "s", dy = 0, rt = 0, fs = 1, ml = 0): InkLetter => ({
//   ch, k, dy, rt, fs, ml: ml || undefined,
//   f: k === "t" ? inkThin.style.fontFamily : k === "s" ? inkScript.style.fontFamily : inkBold.style.fontFamily,
// });
// const INK: InkLetter[] = [
//   mk("C", "b", 0, -2),
//   mk("R", "t", -0.02, 1.5, 1.06),
//   mk("E", "b", 0.01, -1),
//   mk("A", "t", -0.02, 2, 1.06),
//   mk("T", "b", 0.02, -1.5),
//   mk("I", "t", -0.02, 1, 1.06),
//   mk("V", "b", 0.01, 2),
//   mk("I", "t", -0.02, -1, 1.06),
//   mk("T", "b", 0.02, 1.5),
//   mk("Y", "t", -0.01, -2, 1.06),
// ];
// const INK_SETS: Record<string, InkLetter[]> = {
//   IDEAS: [
//     mk("I", "b", 0, -2),
//     mk("D", "t", -0.02, 2, 1.06),
//     mk("E", "b", 0.02, -1.5),
//     mk("A", "t", -0.02, 1.5, 1.06),
//     mk("S", "b", 0.01, -2),
//   ],
// };
// const INK_SETS: Record<string, InkLetter[]> = {
//   IDEAS: [
//     mk("I", "b", 0, -2),
//     mk("D", "t", -0.02, 2, 1.06),
//     mk("E", "b", 0.02, -1.5),
//     mk("A", "t", -0.02, 1.5, 1.06),
//     mk("S", "b", 0.01, -2),
//   ],
// };

// function InkWord({ w, s, e }: { w: Wd; s: number; e: number }) {
//   const o = LETTER_OUT;
//   const style = {
//     "--d": `${(s + w.at).toFixed(2)}s`,
//     "--e": `${e.toFixed(2)}s`,
//     "--otx": o[0], "--oty": o[1], "--or": o[2], "--os": o[3],
//     color: w.c,
//   } as CSSProperties;
//   return (
//     <span className="mzk-nm">
//       <span className={`mzk-w mzk-lw mzk-ink ${w.cls ?? ""}`} style={style}>
//         {(INK_SETS[w.t] ?? INK).map((l, i) => (
//           <span
//             key={i}
//             className="mzk-ink-l"
//             data-k={l.k}
//             style={{
//               "--ci": i,
//               "--dy": `${l.dy}em`,
//               "--rt": `${l.rt}deg`,
//               fontFamily: l.f,
//               fontSize: `${l.fs}em`,
//               marginLeft: l.ml ? `${l.ml}em` : undefined,
//               marginRight: l.mr ? `${l.mr}em` : undefined,
//             } as CSSProperties}
//           >
//             {l.ch}
//           </span>
//         ))}
//       </span>
//     </span>
//   );
// }
// function Word({ w, s, e }: { w: Wd; s: number; e: number }) {
//   if (w.k === "ink") return <InkWord w={w} s={s} e={e} />;
//   const i = IN[w.k];
//   const o = OUT[w.k];
//   const letters = LETTER_KINDS.includes(w.k);
//   const style = {
//     "--d": `${(s + w.at).toFixed(2)}s`,
//     "--e": `${e.toFixed(2)}s`,
//     "--itx": i[0],
//     "--ity": i[1],
//     "--ir": i[2],
//     "--is": i[3],
//     "--otx": o[0],
//     "--oty": o[1],
//     "--or": o[2],
//     "--os": o[3],
//     color: w.c,
//     background: w.cls?.includes("mzk-bar") ? w.c : undefined,
//   } as CSSProperties;
//   const word = (
//     <span className={`mzk-w ${letters ? "mzk-lw" : ""} ${w.cls ?? ""}`} style={style}>
//       {letters
//         ? w.t.split("").map((ch, ci) => (
//             <span key={ci} className={`mzk-ch mzk-c-${w.k} ${w.k === "mix" ? MIX_FONTS[ci % MIX_FONTS.length] : ""}`} style={{ "--ci": ci } as CSSProperties}>
//               {ch}
//             </span>
//           ))
//         : w.t}
//     </span>
//   );
//   return MASKED.includes(w.k) ? <span className="mzk-m">{word}</span> : <span className="mzk-nm">{word}</span>;
// }

// // Opening splash: kinetic typography scenes, then a chain where one word turns
// // 90 degrees and the next slides out of its end, greetings flash, then the
// // black melts upward as uneven drips. Click anywhere to skip.
// export default function Splash({
//   onSkip,
//   onDone,
// }: {
//   onSkip: () => void;
//   onDone: () => void;
// }) {
//   const [phase, setPhase] = useState<"in" | "go" | "skip">("in");
//   const doneRef = useRef(onDone);
//   doneRef.current = onDone;

//   // after the greetings: start the drip exit
//   useEffect(() => {
//     const t = setTimeout(() => setPhase((p) => (p === "in" ? "go" : p)), EXIT_DELAY * 1000);
//     return () => clearTimeout(t);
//   }, []);

//   // when the exit has played: tell the page
//   useEffect(() => {
//     if (phase === "in") return;
//     const t = setTimeout(
//       () => doneRef.current(),
//       (phase === "go" ? EXIT_TOTAL : SKIP_TOTAL) * 1000
//     );
//     return () => clearTimeout(t);
//   }, [phase]);

//   return (
//     <div
//       aria-hidden="true" style={{ "--xd": `${EXIT_DELAY.toFixed(2)}s` } as CSSProperties}
//       className={`mz-splash mzk mzk-${phase}`}
//       onClick={() => {
//         if (phase !== "in") return;
//         setPhase("skip");
//         onSkip();
//       }}
//     >
//       <div className="mzk-base" />
//       <div className="mzk-cols">
//         {COLS.map((c, i) => (
//           <span
//             key={i}
//             className="mzk-col"
//             style={{ "--fw": c.fw, "--tail": `${c.tail}vh`, "--cd": `${c.cd}s`, "--cu": `${c.cu}s` } as CSSProperties}
//           />
//         ))}
//       </div>

//       <div className="mzk-clip">
//         {SCENES.map((sc, si) => (
//           <div
//             key={si}
//             className="mzk-scene"
//             style={
//               {
//                 "--s": `${sc.s}s`,
//                 "--dur": `${(sc.e - sc.s + 0.45).toFixed(2)}s`,
//                 "--we": `${(sc.e + 0.05).toFixed(2)}s`,
//                 background: sc.bg ?? "transparent",
//               } as CSSProperties
//             }
//           >
//             <div className="mzk-stack">
//               {sc.lines.map((ln, li) => (
//                 <div key={li} className="mzk-line" style={{ fontSize: ln.fs }}>
//                   {ln.words.map((w, wi) => (
//                     <Word key={wi} w={w} s={sc.s} e={sc.e} />
//                   ))}
//                 </div>
//               ))}
//             </div>
//             {sc.side && (
//               <div className="mzk-side" style={{ fontSize: sc.side.fs }}>
//                 {sc.side.words.map((w, wi) => (
//                   <Word key={wi} w={w} s={sc.s} e={sc.e} />
//                 ))}
//               </div>
//             )}
//           </div>
//         ))}

//         {/* chain scene */}
//         <div
//           className="mzk-scene"
//           style={
//             {
//               "--s": `${S4.toFixed(2)}s`,
//               "--dur": `${(CH_END - S4 + 0.45).toFixed(2)}s`,
//               "--we": `${(CH_END + 0.05).toFixed(2)}s`,
//               background: "transparent",
//             } as CSSProperties
//           }
//         >
//           <div className="mzk-chain">
//             <div className="mzk-ch-from font-display">
//               <span className="mzk-cr" style={{ ...dl(0), color: WHITE }}>FROM</span>
//             </div>
//             <div className="mzk-ch-around">
//               <span className="mzk-cs mzk-cs-l font-accent" style={{ ...dl(CHAIN_STEP), color: PINK }}>around</span>
//             </div>
//             <div className="mzk-ch-the font-slab">
//               <span className="mzk-cr mzk-it" style={{ ...dl(CHAIN_STEP * 2), color: WHITE }}>the</span>
//             </div>
//             <div className="mzk-ch-world">
//               <span className="mzk-cs mzk-cs-l font-block" style={{ ...dl(CHAIN_STEP * 3), color: PINK }}>WORLD</span>
//             </div>
//           </div>
//         </div>

//         <ul className="mzk-hello">
//           {GREETINGS.map((g, i) => (
//             <li
//               key={g.t}
//               style={{
//                 animationDelay: `${(GREET_START + i * GREET_STEP).toFixed(2)}s`,
//                 animationDuration: `${(GREET_STEP * 1.4).toFixed(2)}s`,
//               }}
//             >
//               <span className={g.c}>{g.t}</span>
//             </li>
//           ))}
//         </ul>
//       </div>

//       <p className="mz-s-skip font-display">TAP TO SKIP</p>
//     </div>
//   );
// }
