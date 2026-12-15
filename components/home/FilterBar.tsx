"use client";

import FilterDropdown from "./FilterDropdown";
import TypeDropdown from "./TypeDropdown";
import { Genre } from "@/lib/api";

// ALL  |  GENRE (hover to choose)  |  TYPE (hover to choose)
// The two filters work on their own and can be combined. "All" clears both.
export default function FilterBar({
  genres,
  genreCounts,
  types,
  typeCounts,
  activeGenre,
  activeType,
  onGenre,
  onType,
}: {
  genres: Genre[];
  genreCounts: Record<string, number>;
  types: string[];
  typeCounts: Record<string, number>;
  activeGenre: string | null;
  activeType: string | null;
  onGenre: (slug: string | null) => void;
  onType: (type: string | null) => void;
}) {
  const genreChoices = genres.map((g) => ({
    key: g.slug,
    label: g.name,
    count: genreCounts[g.slug] ?? 0,
  }));
  const typeChoices = types.map((t) => ({
    key: t,
    label: t.replace(/_/g, " "),
    count: typeCounts[t] ?? 0,
  }));
  const none = !activeGenre && !activeType;

  return (
    <nav
      aria-label="Filters"
      className="flex flex-wrap items-end justify-center gap-x-10 sm:gap-x-14 gap-y-2 mb-14 sm:mb-16"
    >
      <button
        type="button"
        className="mz-fd-all"
        data-on={none}
        aria-pressed={none}
        onClick={() => {
          onGenre(null);
          onType(null);
        }}
      >
        All
      </button>

      {genreChoices.length > 0 && (
        <FilterDropdown
          label="Genre"
          allLabel="All genres"
          choices={genreChoices}
          active={activeGenre}
          onSelect={onGenre}
        />
      )}

      {typeChoices.length > 1 && (
        <TypeDropdown
          label="Type"
          allLabel="All types"
          choices={typeChoices}
          active={activeType}
          onSelect={onType}
          align="right"
        />
      )}
    </nav>
  );
}