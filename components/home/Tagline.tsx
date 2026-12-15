import { scriptFont } from "@/lib/titleFont";

const WORDS = ["The", "Visual", "World", "Through", "Every", "Possible", "Perspective", "!"];

// the two pen lines: one runs in from the left, one runs out to the right
const LEFT = "M0 33 C 36 33, 64 30, 100 31 S 164 33, 190 25 C 196 21, 200 18, 200 16";
const RIGHT = "M0 18 C 6 16, 18 24, 40 30 S 100 34, 140 32 S 190 30, 200 34";

// One continuous pen line: it runs in from the left, the sentence is written
// along it word by word, and the line runs out to the right. A pink spark then
// keeps travelling along the line, and the words float gently.
// `now` plays at once (splash); otherwise it waits for the masthead reveal.
export default function Tagline({
  start = 2.2,
  step = 0.3,
  pre = 0.9,
  now = false,
}: {
  start?: number;
  step?: number;
  pre?: number;
  now?: boolean;
}) {
  const vars = {
    ["--s" as string]: `${start}s`,
    ["--st" as string]: `${step}s`,
    ["--b" as string]: `${pre}s`,
  } as React.CSSProperties;

  return (
    <div className={`mz-tl ${now ? "mz-tl-now" : ""}`} style={vars}>
      <svg
        className="mz-tl-line mz-tl-line-l"
        viewBox="0 0 200 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="mz-tl-base" pathLength={1} d={LEFT} />
        <path className="mz-tl-spark" pathLength={1} d={LEFT} />
      </svg>

      <p
        className={`mz-tl-text ${scriptFont.className}`}
        aria-label="The Visual World Through Every Possible Perspective !"
      >
        {WORDS.map((w, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={`mz-tl-w ${w === "!" ? "mz-tl-bang" : ""}`}
            style={{ ["--i" as string]: String(i) } as React.CSSProperties}
          >
            {w}
          </span>
        ))}
      </p>

      <svg
        className="mz-tl-line mz-tl-line-r"
        viewBox="0 0 200 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="mz-tl-base" pathLength={1} d={RIGHT} />
        <path className="mz-tl-spark" pathLength={1} d={RIGHT} />
      </svg>
    </div>
  );
}