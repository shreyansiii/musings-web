import HomeLogoScroll from "../components/HomeLogoScroll";
import DimController from "../components/DimController";
import type { Metadata } from "next";
import {
  Londrina_Solid,
  Russo_One,
  Caveat_Brush,
  Josefin_Slab,
  Figtree,
} from "next/font/google";
import "./globals.css";

// Chunky hand-drawn headings (the "Spigan" look)
const display = Londrina_Solid({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

// Heavy blocky title font (the "Randoshape" look)
const block = Russo_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-block",
  display: "swap",
});

// Loose brush-pen handwriting for accents
const script = Caveat_Brush({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});

// Thin elegant slab for subtitles (the "Gentle" look)
const slab = Josefin_Slab({
  subsets: ["latin"],
  variable: "--font-slab",
  display: "swap",
});

// Clean, readable body text
const body = Figtree({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MUSINGS by Shreyansi",
  description: "Fashion, street culture, music, spirituality, sports.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${block.variable} ${script.variable} ${slab.variable} ${body.variable}`}
    >
      <body className="antialiased"><DimController /><HomeLogoScroll />{children}</body>
    </html>
  );
}

// import type { Metadata } from "next";
// import { Bricolage_Grotesque, Figtree, Instrument_Serif } from "next/font/google";
// import "./globals.css";

// // Bold headings, buttons, genre bar
// const display = Bricolage_Grotesque({
//   subsets: ["latin"],
//   variable: "--font-display",
//   display: "swap",
// });

// // Clean body text
// const body = Figtree({
//   subsets: ["latin"],
//   variable: "--font-body",
//   display: "swap",
// });

// // Elegant accent text ("Subscribe", "more coming…", intro words)
// const serif = Instrument_Serif({
//   subsets: ["latin"],
//   weight: "400",
//   style: ["normal", "italic"],
//   variable: "--font-serif",
//   display: "swap",
// });

// export const metadata: Metadata = {
//   title: "MUSINGS by Shreyansi",
//   description: "Fashion, street culture, music, spirituality, sports.",
// };

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <html lang="en">
//       <body
//         className={`${display.variable} ${body.variable} ${serif.variable} antialiased`}
//       >
//         <DimController /><HomeLogoScroll />{children}
//       </body>
//     </html>
//   );
// }



// import type { Metadata } from "next";
// import { Bebas_Neue, Literata } from "next/font/google";
// import "./globals.css";

// const display = Bebas_Neue({
//   weight: "400",
//   subsets: ["latin"],
//   variable: "--font-display",
// });

// const body = Literata({
//   subsets: ["latin"],
//   variable: "--font-body",
// });

// export const metadata: Metadata = {
//   title: "MUSINGS by Shreyansi",
//   description: "Fashion, street culture, music, spirituality, sports.",
// };

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <html lang="en">
//       <head>
//         <link rel="preconnect" href="https://fonts.googleapis.com" />
//         <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
//         <link
//           href="https://fonts.googleapis.com/css2?family=Yuyu&display=swap"
//           rel="stylesheet"
//         />
//       </head>
//       <body className={`${display.variable} ${body.variable} antialiased`}>
//         <DimController /><HomeLogoScroll />{children}
//       </body>
//     </html>
//   );
// }
