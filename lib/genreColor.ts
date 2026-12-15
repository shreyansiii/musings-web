// Colours for genre tags, filter labels and the genre bar: pink, purple and
// dark blue. Each one is dark enough for white text on top and readable as
// text on white.
//
//   genreColor(key)    -> one solid colour
//   genreGradient(key) -> a rich two-colour gradient for tags and badges
//
// `key` can be a number (position in a list) or a string (a genre slug).
const SOLID = ["#e0359c", "#7c3aed", "#1e3a8a", "#c026d3", "#be185d", "#4c1d95"];
const PARTNER = ["#7c3aed", "#1e3a8a", "#e0359c", "#e0359c", "#7c3aed", "#e0359c"];

function pick(key: number | string): number {
  const n = SOLID.length;
  if (typeof key === "number") return ((key % n) + n) % n;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return h % n;
}

export function genreColor(key: number | string): string {
  return SOLID[pick(key)];
}

export function genreGradient(key: number | string): string {
  const i = pick(key);
  return `linear-gradient(135deg, ${SOLID[i]} 0%, ${PARTNER[i]} 100%)`;
}