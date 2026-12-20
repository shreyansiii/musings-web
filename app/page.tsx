"use client";

/* eslint-disable react-hooks/set-state-in-effect */

import { useEffect, useMemo, useRef, useState } from "react";
import {
  getGenres,
  getContentPieces,
  searchContentPieces,
  Genre,
  ContentPiece,
} from "@/lib/api";
import { genreColor } from "@/lib/genreColor";
import { smartSearch } from "@/lib/smartSearch";
import SeriesSection from "@/components/SeriesSection";
import Splash from "@/components/home/Splash";
import SiteHeader from "@/components/home/SiteHeader";
import Masthead from "@/components/home/Masthead";
import HotPicks from "@/components/home/HotPicks";
import SearchBar from "@/components/home/SearchBar";
import FilterBar from "@/components/home/FilterBar";
import MuseGrid from "@/components/home/MuseGrid";
import SubscribeModal from "@/components/home/SubscribeModal";
import EdgeGlow from "@/components/home/EdgeGlow";
import Footer from "@/components/Footer";
import Pagination from "@/components/home/Pagination";
import type { FallItem } from "@/lib/homeData";
import TopDrip from "@/components/home/TopDrip";
import SectionCompass from "@/components/home/SectionCompass";
import "@/components/home/home.css";
import "@/components/home/hotpicks-fx.css";

export default function HomePage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [pieces, setPieces] = useState<ContentPiece[]>([]);
  // full unfiltered feed, used by hot picks, the series carousel, search and counts
  const [allPieces, setAllPieces] = useState<ContentPiece[]>([]);
  const allRef = useRef<ContentPiece[]>([]);
  const [activeGenre, setActiveGenre] = useState<string | null>(null);
  const [contentTypes, setContentTypes] = useState<string[]>([]);
  const [activeType, setActiveType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showSubscribe, setShowSubscribe] = useState(false);
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  // Splash: plays once per browser tab session. Add ?splash to the URL to
  // replay it any time. `ready` starts the masthead's slow reveal, which is
  // timed to begin just as the splash sheet starts sliding away.
  const [showSplash, setShowSplash] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let seen = false;
    try {
      const force = new URLSearchParams(window.location.search).has("splash");
      seen = !force && !!sessionStorage.getItem("musings-splash");
    } catch {
      /* private mode: just play it */
    }
    if (seen) {
      setShowSplash(false);
      setReady(true);
      return;
    }
    const t = setTimeout(() => setReady(true), 6600);
    return () => clearTimeout(t);
  }, []);
  const finishSplash = () => {
    setShowSplash(false);
    setReady(true);
    try {
      sessionStorage.setItem("musings-splash", "1");
    } catch {
      /* ignore */
    }
  };

  // Month + year in the masthead (set after load so it never mismatches)
  const [issueDate, setIssueDate] = useState("");
  useEffect(() => {
    setIssueDate(
      new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })
    );
  }, []);

  useEffect(() => {
    getGenres()
      .then(setGenres)
      .catch(() => setError("Could not load genres. Is the backend awake?"));
  }, []);

  // Content types + the full feed, once.
  useEffect(() => {
    getContentPieces()
      .then((all) => {
        setContentTypes(Array.from(new Set(all.map((p) => p.content_type))));
        allRef.current = all;
        setAllPieces(all);
      })
      .catch(() => {
        /* the main fetch below already shows an error if the backend is down */
      });
  }, []);

  // Search = instant smart results from the feed we already have, then the
  // backend adds anything extra it finds. Genre filtering is instant too.
  useEffect(() => {
    const q = searchQuery.trim();

    // no search: filter the feed we already have
    if (!q && allRef.current.length > 0) {
      setError(null);
      setPieces(
        activeGenre
          ? allRef.current.filter((p) => p.genre.slug === activeGenre)
          : allRef.current
      );
      setLoading(false);
      return;
    }

    // search
    if (q) {
      const local = allRef.current.length > 0 ? smartSearch(allRef.current, q) : [];
      setPieces(local);
      setError(null);
      setLoading(local.length === 0);

      let cancelled = false;
      const timeoutId = setTimeout(() => {
        searchContentPieces(q)
          .then((data) => {
            if (cancelled) return;
            const seen = new Set(local.map((p) => p.id));
            setPieces([...local, ...data.filter((p) => !seen.has(p.id))]);
            setLoading(false);
          })
          .catch(() => {
            if (cancelled) return;
            setLoading(false);
            if (local.length === 0 && allRef.current.length === 0) {
              setError("Search failed. Is the backend awake?");
            }
          });
      }, 350);

      return () => {
        cancelled = true;
        clearTimeout(timeoutId);
      };
    }

    // feed not loaded yet: ask the backend for the genre
    setLoading(true);
    let cancelled = false;
    const timeoutId = setTimeout(() => {
      getContentPieces(activeGenre ?? undefined)
        .then((data) => {
          if (cancelled) return;
          setError(null);
          setPieces(data);
          setLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          console.error("content fetch failed:", err);
          setError("Could not load content. Is the backend awake?");
          setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [activeGenre, searchQuery, allPieces]);

  // Content type filter on top of whatever the genre/search returned.
  const visiblePieces = useMemo(
    () => (activeType ? pieces.filter((p) => p.content_type === activeType) : pieces),
    [pieces, activeType]
  );

  // How many pieces each genre / type has (shown in the filter lists)
  const genreCounts = useMemo(() => {
    const m: Record<string, number> = {};
    allPieces.forEach((p) => {
      m[p.genre.slug] = (m[p.genre.slug] || 0) + 1;
    });
    return m;
  }, [allPieces]);

  const typeCounts = useMemo(() => {
    const m: Record<string, number> = {};
    allPieces.forEach((p) => {
      m[p.content_type] = (m[p.content_type] || 0) + 1;
    });
    return m;
  }, [allPieces]);

  // Snippets that flow down the sides of the masthead (real titles/subtitles)
  const fallLines = useMemo(() => {
    const out: FallItem[] = [];
    allPieces.slice(0, 12).forEach((p) => {
      out.push({ k: "title", t: p.title });
      out.push({ k: "genre", t: p.genre.name, c: genreColor(p.genre.slug) });
      if (p.subtitle) out.push({ k: "sub", t: p.subtitle });
    });
    return out;
  }, [allPieces]);

  // What the list below is called
  const searching = !!searchQuery.trim();
  const showSeries = !searching; // stays put while you filter, so nothing jumps
  const activeGenreName = genres.find((g) => g.slug === activeGenre)?.name;
  const listTitle = searching
    ? "SEARCH RESULTS"
    : activeGenreName || activeType
    ? [activeGenreName, activeType?.replace(/_/g, " ")]
        .filter(Boolean)
        .join(" \u00B7 ")
        .toUpperCase()
    : "ALL MUSES";
  const listCount = visiblePieces.length;
  const pageCount = Math.max(1, Math.ceil(listCount / PAGE_SIZE));
  const pageItems = visiblePieces.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  useEffect(() => { setPage(1); }, [activeGenre, activeType, searchQuery]);
  const goTo = (n: number) => {
    setPage(n);
    document.getElementById("mz-muses-anchor")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {showSplash && <Splash onSkip={() => setReady(true)} onDone={finishSplash} />}

      {/* <TopDrip /> */}
      <SiteHeader onSubscribe={() => setShowSubscribe(true)} />

      <main className={ready ? "mz-ready" : ""}>
        <Masthead issueDate={issueDate} fallLines={fallLines} />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
          {/* ---------------- hot picks ---------------- */}
          <div id="mz-hotpicks-anchor"><HotPicks pieces={allPieces} /></div>

          {/* ---------------- search ---------------- */}
          <SearchBar value={searchQuery} onChange={setSearchQuery} />

          {error && <p className="text-red-500 mb-6 text-center px-4">{error}</p>}

          {/* ---------------- series carousel ---------------- */}
          {showSeries && <div id="mz-series-anchor"><SeriesSection pieces={allPieces} /></div>}

          {/* ---------------- all muses ---------------- */}
          <div id="mz-muses-anchor" className="text-center mb-8 sm:mb-10">
            <h2 className="font-block text-3xl sm:text-5xl tracking-[0.06em]">{listTitle}</h2>
            <div className="mz-rule mx-auto mt-4" />
            {!loading && (
              <p
                className="font-accent text-lg sm:text-xl mt-4"
                style={{ color: "var(--text-muted)" }}
              >
                {listCount} {listCount === 1 ? "muse" : "muses"}
                {!searching && !activeGenre && !activeType ? ", newest first" : ""}
              </p>
            )}
          </div>

          {/* ---------------- filters: All / Genre / Type ---------------- */}
          <FilterBar
            genres={genres}
            genreCounts={genreCounts}
            types={contentTypes}
            typeCounts={typeCounts}
            activeGenre={activeGenre}
            activeType={activeType}
            onGenre={setActiveGenre}
            onType={setActiveType}
          />

          {loading ? (
            <p className="font-accent text-2xl text-center" style={{ color: "var(--text-muted)" }}>
              loading&hellip;
            </p>
          ) : visiblePieces.length === 0 ? (
            <p
              className="font-accent text-2xl text-center px-4"
              style={{ color: "var(--text-muted)" }}
            >
              {searching ? "nothing found, try another word." : "nothing published here yet."}
            </p>
          ) : (
            <>
              <MuseGrid pieces={pageItems} />
              <Pagination page={page} pageCount={pageCount} onPage={goTo} />
            </>
          )}
        </div>
      </main>

      <SubscribeModal open={showSubscribe} onClose={() => setShowSubscribe(false)} />
      <EdgeGlow />
      {ready && <SectionCompass />}
      <Footer />
    </>
  );
}


