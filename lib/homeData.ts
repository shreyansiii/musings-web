export type FilterOption = { key: string | null; label: string };
export type FallItem = { k: "title" | "genre" | "sub"; t: string; c?: string };

export const CITIES = [
  "New York City",
  "Mexico",
  "Sydney",
  "Bristol",
  "Bharatpur (Chitwan)",
  "Mumbai",
  "Kolkata",
  "Mirik ( Darjeeling )",
  "Kathmandu",
  "San Francisco",
  "Lalitpur",
];

export type PeopleItem = string | { name: string; note?: string };
export type PeopleGroup = { heading: string; items: PeopleItem[] };

// shown in the "People" dropdown, grouped
export const PEOPLE_GROUPS: PeopleGroup[] = [
  {
    heading: "Brands & platforms",
    items: [
      "National Geographic",
      "Amazon Prime",
      "Netflix",
      "POPxo",
      "Coke Studio Bharat",
      "Myntra",
      "Fujifilm",
    ],
  },
  {
    heading: "Studios & crews",
    items: ["Jugaad Motion Pictures", "Astro Boyz Crew"],
  },
  {
    heading: "Shows",
    items: ["The Summer I Turned Pretty", "Emily in Paris", "Off Campus"],
  },
  {
    heading: "Music",
    items: [
      { name: "Prateek Kuhad", note: "Cold/Mess" },
      { name: "Ritviz", note: "Liggi \u00B7 Sage" },
    ],
  },
];

// flat version (used by the phone menu)
export const PEOPLE: string[] = PEOPLE_GROUPS.flatMap((g) =>
  g.items.map((it) =>
    typeof it === "string" ? it : it.note ? `${it.name} \u2014 ${it.note}` : it.name
  )
);

// "hello" in the places the magazine has been, each in its own type style
// (non-English greetings written as unicode escapes so they paste safely)
export const GREETINGS = [
  { t: "hello", c: "font-accent text-xl" },
  { t: "\u0928\u092E\u0938\u094D\u0924\u0947", c: "font-slab italic text-lg" },
  { t: "hola", c: "font-display uppercase tracking-[0.2em] text-sm" },
  { t: "\u09A8\u09AE\u09B8\u09CD\u0995\u09BE\u09B0", c: "font-body text-base" },
  { t: "ciao", c: "font-accent text-xl" },
  { t: "\u3053\u3093\u306B\u3061\u306F", c: "font-slab italic text-lg" },
  { t: "bonjour", c: "font-display uppercase tracking-[0.2em] text-sm" },
];

// Words under the masthead, each in its own type style
export const TAGLINE = [
  { t: "Fashion", c: "font-accent text-3xl sm:text-4xl", pink: true },
  { t: "Street culture", c: "font-block uppercase tracking-[0.08em] text-lg sm:text-2xl", pink: false },
  { t: "Music", c: "font-slab italic text-2xl sm:text-3xl", pink: false },
  { t: "Spirituality", c: "font-display uppercase tracking-[0.28em] text-base sm:text-xl", pink: false },
  { t: "Visual arts", c: "font-accent text-3xl sm:text-4xl", pink: true },
  { t: "Sports & fitness", c: "font-block uppercase tracking-[0.08em] text-lg sm:text-2xl", pink: false },
];

export const lineClamp = (n: number): React.CSSProperties => ({
  display: "-webkit-box",
  WebkitLineClamp: n,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
});