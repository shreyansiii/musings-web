import { Bodoni_Moda, Sacramento } from "next/font/google";

// The MUSINGS title: tall, light, high-contrast fashion capitals (closest free
// font to "Grass Free"). The optical-size axis keeps the hairlines visible at
// small sizes too.
export const titleFont = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal"],
  display: "swap",
});

// the big pink quote mark uses the same family
export const quoteFont = titleFont;

// Thin connected "one line" script for the tagline.
export const scriptFont = Sacramento({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});