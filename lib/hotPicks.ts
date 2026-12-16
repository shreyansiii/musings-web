export type HotPick = {
  brand?: string; // small label under the image, e.g. "National Geographic"
  place: string; // "City, Country": shown big on the green stamp
  title?: string; // overrides the title shown on the card
  note?: string; // extra line under the title
  match: RegExp; // finds the piece(s) in the feed (looks in title, subtitle, slug...)
};

// Edit this list to change what shows in "Hot Picks".
export const HOT_PICKS: HotPick[] = [
  {
    brand: "National Geographic",
    place: "Bristol, United Kingdom",
    title: "World Through Sound",
    match: /world through sound/i,
  },
  {
    brand: "POPxo",
    place: "New Delhi, India",
    match: /popxo|pop\s*xo/i,
  },
  {
    place: "Mumbai, India",
    note: "Prateek Kuhad's Cold/Mess  ·  Ritviz's Liggi  ·  Sage  ·  & more",
    match: /aditya\s+v[ae]rma/i,
  },
];