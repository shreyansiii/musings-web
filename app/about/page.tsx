
"use client";

import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 sm:pt-24 pb-16 sm:pb-24">
      {/* Top-right nav: Home + Contact — sized down on mobile so it never overflows */}
      <div className="fixed top-3 right-3 sm:top-5 sm:right-6 z-50 flex items-center gap-1.5 sm:gap-4">
        <Link
          href="/"
          className="mz-solid text-[10px] min-[380px]:text-xs sm:text-sm px-2.5 min-[380px]:px-3 sm:px-5 py-1.5 min-[380px]:py-2 sm:py-2.5 rounded-full whitespace-nowrap"
        >Home</Link>
        <Link
          href="/contact"
          className="mz-solid text-[10px] min-[380px]:text-xs sm:text-sm px-2.5 min-[380px]:px-3 sm:px-5 py-1.5 min-[380px]:py-2 sm:py-2.5 rounded-full whitespace-nowrap"
        >Contact</Link>
      </div>

      <h1
        className="font-accent text-5xl sm:text-6xl md:text-7xl mb-6 sm:mb-8 break-words"
        style={{ color: "var(--green)" }}
      >
        About
      </h1>

      <div className="flex flex-col sm:flex-row gap-6 sm:gap-10 items-start mb-10 sm:mb-12">
        <img
          src="/hero-portrait.png"
          alt="Shreyansi portrait illustration"
          className="shadow-lg mx-auto sm:mx-0 shrink-0"
          style={{
            width: 130,
            maxWidth: "45vw",
            border: "2px solid var(--border)",
            borderRadius: "50% 48% 52% 49% / 52% 50% 50% 48%",
            transform: "rotate(-6deg)",
          }}
        />

        <div className="flex-1 min-w-0">
          <p
            className="font-body text-base sm:text-lg leading-relaxed"
            style={{ color: "var(--text)" }}
          >
            Every mind is unique. Every feeling is real and valid. Every story
            counts &amp; every journey matters. Founded in late July 2026,
            &apos;MUSINGS By Shreyansi&apos; is an independent magazine that
            gives all those thoughts inside your brain a place to belong.
            Think of it as a home for your brain!
          </p>

          <p
            className="font-body text-base sm:text-lg leading-relaxed mt-4"
            style={{ color: "var(--text)" }}
          >
            Over these past few months, we&apos;ve had the opportunity to work
            with people from some of the world&apos;s leading global brands,
            as well as supremely talented local brands, artists, and creatives
            &mdash; spanning National Geographic, POPxo, experiences from
            Ogilvy New York and Ogilvy Singapore, Amazon Prime, Astro Boyz
            Official, Coca-Cola / Sprite / EscKey+, The M&eacute;moire Studios,
            FluxBox, and so many more.
          </p>

          <p
            className="font-body text-base sm:text-lg leading-relaxed mt-4"
            style={{ color: "var(--text)" }}
          >
            Along the way, we&apos;ve had the privilege of connecting with an
            incredible range of creative talent &mdash; photographers,
            designers and animators, dancers and choreographers, graffiti
            artists, rappers, sound recordists, directors and cinematographers,
            FPV drone pilots, sports professionals, tech professionals,
            independent musicians, and many more.
          </p>

          <p
            className="font-body text-base sm:text-lg leading-relaxed mt-4"
            style={{ color: "var(--text)" }}
          >
            It&apos;s been an incredible journey of creativity, collaboration,
            and connection so far, and we&apos;re only getting started.
          </p>

          <p
            className="font-body text-base sm:text-lg leading-relaxed mt-4"
            style={{ color: "var(--text)" }}
          >
            Embracing the flawed and the flaws to curate the unimagined,
            featuring everybody &amp; everything, just stories worth sitting
            with. Cheers to your adventure with us!
          </p>
        </div>
      </div>

      <p
        className="font-body text-base sm:text-xl leading-relaxed"
        style={{ color: "var(--text-muted)" }}
      >
        Want to collaborate, or just say hello?{" "}
        <Link
          href="/contact"
          className="underline font-display"
          style={{ color: "var(--text)" }}
        >
          Get in touch
        </Link>
        .
      </p>
    </main>
  );
}


