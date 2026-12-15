import Wordmark from "@/components/Wordmark";
import Link from "next/link";
import "./footer.css";
import { titleFont } from "@/lib/titleFont";

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const COVERING = ["Visual Arts"];

// Green paint drips along the top edge. The edge itself is a 720px tile that
// repeats (see footer.css); a drop forms at the tip of the three longest drips
// of every tile, falls, and fades.
const TILE = 720;
const TIPS = [
  { x: 150, y: 76, dur: 6.5, delay: -1 },
  { x: 410, y: 90, dur: 8, delay: -4 },
  { x: 590, y: 66, dur: 7, delay: -2.5 },
];
const DROPS = [0, 1, 2, 3].flatMap((k) =>
  TIPS.map((t, i) => ({
    left: k * TILE + t.x,
    top: t.y,
    dur: t.dur,
    delay: t.delay - k * (0.7 + i * 0.3),
  }))
);

export function Footer() {
  return (
    <footer className="mz-ft">
      <div className="mz-drip" aria-hidden="true">
        {DROPS.map((d, i) => (
          <span
            key={i}
            className="mz-drop"
            style={{
              left: d.left,
              top: d.top,
              animationDuration: `${d.dur}s`,
              animationDelay: `${d.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="mz-ft-in">
        <div className="mz-ft-grid">
          <div>
            <Wordmark variant="stacked" className={`${titleFont.className} text-3xl sm:text-4xl tracking-[0.04em]`} />
            <p className="mz-ft-about font-body">
              An Independent Multimedia Magazine for unique creative perspectives from around the
              world. Exploring and celebrating wired, weird &amp; flawed beauty.
            </p>
          </div>

          <div>
            <h4 className="mz-ft-h font-display">Explore</h4>
            <ul className="mz-ft-list font-body">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mz-ft-h font-display">Covering</h4>
            <ul className="mz-ft-list font-body">
              {COVERING.map((t) => (
                <li key={t}>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mz-ft-bar font-body">
          <span>&copy; {new Date().getFullYear()} Musings By Shreyansi. All rights reserved.</span>
          <span>An Indie Magazine.</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
