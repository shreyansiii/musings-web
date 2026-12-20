import Waterfall from "./Waterfall";
import HeroPhotos from "./HeroPhotos";
import Tagline from "./Tagline";
import FlickerText from "./FlickerText";
import MobileTicker from "./MobileTicker";
import { FallItem } from "@/lib/homeData";
import { titleFont, quoteFont } from "@/lib/titleFont";

// Full-width masthead: side columns sit at the screen edges, the title and
// photos sit in the middle. The title is set like a newspaper pull-quote: one
// big pink opening quote mark, a small gap, then the headline.
export default function Masthead({
  issueDate,
  fallLines,
}: {
  issueDate: string;
  fallLines: FallItem[];
}) {
  return (
    <section id="mz-intro-anchor" className="relative overflow-hidden text-center pt-8 sm:pt-12 pb-14 sm:pb-20">
      <Waterfall lines={fallLines} side="left" />
      <Waterfall lines={fallLines} side="right" />

      <div className="relative z-10 mx-auto px-8 md:px-4">
        <p
          className="mz-rise font-display text-sm sm:text-lg md:text-xl lg:text-2xl tracking-[0.26em] uppercase"
          style={{ color: "var(--text-muted)", animationDelay: "0.1s" }}
        >
          <span suppressHydrationWarning>{issueDate || "\u00A0"}</span>
          <span className="mx-3 sm:mx-5" style={{ color: "var(--pink)" }}>
            &#9679;
          </span>
          An Independent Magazine
        </p>

        <div className="mz-news mt-7 sm:mt-10">
          <span
            aria-hidden="true"
            className={`mz-news-q mz-rise ${quoteFont.className}`}
            style={{ animationDelay: "0.2s" }}
          >
            &ldquo;
          </span>

          <div className="mz-news-text">
            <h1
              className={`mz-rise mz-title mz-mast ${titleFont.className}`}
              style={{ animationDelay: "0.4s" }}
            >
              Musings
            </h1>
            <p
              className={`mz-rise mz-news-by ${titleFont.className}`}
              style={{ animationDelay: "0.4s" }}
            >
              BY SHREYANSI
            </p>
          </div>
        </div>

        {/* one pen line, the sentence written along it */}
        <FlickerText><Tagline start={0.6} /></FlickerText>

        <div
          className="mz-rise mz-rule mx-auto mt-8 sm:mt-10"
          style={{ animationDelay: "1.6s" }}
        />

        <MobileTicker lines={fallLines} />

        <HeroPhotos />
      </div>
    </section>
  );
}

