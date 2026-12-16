import Link from "next/link";
import type { ContentPiece } from "@/lib/api";
import { HOT_PICKS, HotPick } from "@/lib/hotPicks";
import { partName, pieceText, seriesOf, shortName, sortParts } from "@/lib/seriesLinks";
import HandOutline from "./HandOutline";

// Drawn like a mapping diagram: locations on the left, the articles from
// there on the right, and an arrow from each place to its story.
export default function HotPicks({ pieces }: { pieces: ContentPiece[] }) {
  const cards: { key: string; pick: HotPick; parts: ContentPiece[]; title: string }[] = [];

  HOT_PICKS.forEach((h, i) => {
    const parts = sortParts(pieces.filter((p) => h.match.test(pieceText(p))));
    if (!parts.length) return;
    const info = seriesOf(parts[0]);
    const title =
      h.title ?? (parts.length > 1 && info ? shortName(info.name) : parts[0].title);
    cards.push({ key: String(i), pick: h, parts, title });
  });

  if (!cards.length) return null;

  return (
    <section aria-label="Hot picks" className="max-w-4xl mx-auto mb-20 sm:mb-28">
      <div className="text-center mb-10 sm:mb-14">
        <h2 className="font-block text-3xl sm:text-5xl tracking-[0.06em]">HOT PICKS</h2>
        <div className="mz-hot-rule" />
      </div>

      <div
        className="mz-map"
        style={{ ["--n" as string]: String(cards.length) } as React.CSSProperties}
      >
        <p className="mz-map-label mz-map-label-l font-display">Location</p>
        <p className="mz-map-label mz-map-label-r font-display">Article</p>
        <span className="mz-map-panel mz-map-panel-l" aria-hidden="true">
          <HandOutline kind="panel" seed={3} />
        </span>
        <span className="mz-map-panel mz-map-panel-r" aria-hidden="true">
          <HandOutline kind="panel" seed={8} />
        </span>

        {cards.map(({ key, pick, parts, title }, i) => {
          const first = parts[0];
          const [city, ...rest] = pick.place.split(",");
          const country = rest.join(",").trim();
          const href = `/piece/${first.slug}`;

          return (
            <div
              key={key}
              className="mz-map-row"
              style={{ ["--r" as string]: String(i + 3) } as React.CSSProperties}
            >
              <div className="mz-map-place" data-sep={i > 0}>
                <h3 className="mz-oval font-display">
                  <HandOutline
                    kind="tag"
                    seed={i + 11}
                    fill="var(--mz-green, #00ff00)"
                    stroke="var(--ink)"
                    strokeWidth={2}
                  />
                  <span className="mz-oval-t">
                    {country ? `${city.trim()}, ${country}` : city.trim()}
                  </span>
                </h3>
              </div>

              <div className="mz-map-wire" aria-hidden="true">
                <span className="mz-map-port mz-map-port-a" />
                <span className="mz-map-port mz-map-port-b" />
              </div>

              <div className="mz-map-story" data-sep={i > 0}>
                <Link
                  href={href}
                  className="mz-map-thumb"
                  aria-label={`${title}, from ${pick.place}`}
                >
                  {first.cover_image && (
                    <img src={first.cover_image} alt="" loading="lazy" decoding="async" />
                  )}
                </Link>

                <div className="mz-map-text">
                  {pick.brand && <p className="mz-map-brand font-display">{pick.brand}</p>}
                  <Link href={href} className="mz-map-title font-block">
                    {title}
                  </Link>

                  <div className="mz-map-links">
                    {parts.length > 1 ? (
                      parts.map((p, j) => (
                        <Link key={p.id} href={`/piece/${p.slug}`} className="mz-chip">
                          {partName(p, j)} <span aria-hidden="true">&rarr;</span>
                        </Link>
                      ))
                    ) : (
                      <Link href={href} className="mz-chip">
                        Read <span aria-hidden="true">&rarr;</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}