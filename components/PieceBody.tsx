"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getContentPieces } from "@/lib/api";
import "./piece-page.css";

const norm = (s: string) => s.toLowerCase().replace(/[_\s]+/g, " ").trim();

// Finds the small pill (above the title) that holds `text`
function findPill(root: Element, text: string): HTMLElement | null {
  const want = norm(text);
  const h1 = root.querySelector("h1");
  const all = Array.from(root.querySelectorAll<HTMLElement>("a, span, div, p"));
  for (const el of all) {
    if (el.children.length > 0) continue;
    if (norm(el.textContent ?? "") !== want) continue;
    if (h1 && !(h1.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING)) continue;
    let pill: HTMLElement = el;
    while (
      pill.parentElement &&
      pill.parentElement !== root &&
      norm(pill.parentElement.textContent ?? "") === want
    ) {
      pill = pill.parentElement;
    }
    return pill;
  }
  return null;
}

// Marks the page (so the article-page-only styles apply here and nowhere else)
// and tags the genre and content-type pills so they get our blue and green.
export default function PieceBody() {
  const pathname = usePathname() ?? "";

  useEffect(() => {
    document.body.dataset.piece = "1";
    return () => {
      delete document.body.dataset.piece;
    };
  }, []);

  useEffect(() => {
    let off = false;
    let slug = pathname.split("/").filter(Boolean).pop() ?? "";
    try {
      slug = decodeURIComponent(slug);
    } catch {
      /* keep the raw slug */
    }

    getContentPieces()
      .then((all) => {
        if (off) return;
        const me = all.find((p) => p.slug === slug);
        const root = document.querySelector("article") ?? document.querySelector("main");
        if (!me || !root) return;
        const g = findPill(root, me.genre.name);
        const t = findPill(root, me.content_type);
        if (g) g.dataset.pill = "genre";
        if (t) t.dataset.pill = "type";
      })
      .catch(() => {
        /* pills simply keep their normal look */
      });
    return () => {
      off = true;
    };
  }, [pathname]);

  return null;
}