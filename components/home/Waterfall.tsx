import { FallItem } from "@/lib/homeData";

// Two tilted columns of snippets that keep flowing past the masthead, at the
// far left and right of the screen. Left = italic titles falling down,
// right = bold caps rising up. The list is rendered twice for a seamless loop.
export default function Waterfall({
  lines,
  side,
}: {
  lines: FallItem[];
  side: "left" | "right";
}) {
  const list: FallItem[] = lines.length
    ? lines
    : [
        { k: "title", t: "Ideas & creativity" },
        { k: "genre", t: "Fashion" },
        { k: "sub", t: "Street culture, music & more" },
        { k: "title", t: "From around the world" },
        { k: "genre", t: "Music" },
      ];
  const rows = [...list, ...list];

  return (
    <div
      aria-hidden="true"
      className={`mz-fall hidden lg:block ${
        side === "left" ? "mz-fall-l text-left" : "mz-fall-r text-right"
      }`}
    >
      <div className="mz-fall-tilt">
        <div
          className="mz-fall-track"
          style={{
            animationDuration: `${Math.max(30, list.length * 6) * (side === "left" ? 1 : 1.2)}s`,
            animationDirection: side === "left" ? "normal" : "reverse",
          }}
        >
          {rows.map((it, i) => (
            <p
              key={i}
              className={`mz-fall-line mz-fk-${it.k}`}
              style={{
                animationDelay: `${(i % 7) * -0.9}s`,
                animationDuration: `${5 + (i % 4)}s`,
                ...(it.k === "genre" && it.c ? { color: it.c } : {}),
              }}
            >
              {it.t}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}