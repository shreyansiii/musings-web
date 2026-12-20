import HomeLogoScroll from "../components/HomeLogoScroll";
import DimController from "../components/DimController";
import type { Metadata, Viewport } from "next";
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

// musings-seo
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://musingsbyshreyansi.vercel.app";
const SITE_NAME = "Musings by Shreyansi";
const SITE_TITLE = "Musings By Shreyansi - An Indie Magazine";
const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: SITE_TITLE };
const SITE_DESC =
  "An Independent Multimedia Magazine for unique creative perspectives from around the world. Exploring and celebrating wired, weird & flawed beauty.";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: ["Musings by Shreyansii", "Musings", "Shreyansi Musings"],
  url: SITE_URL,
  description: SITE_DESC,
  inLanguage: "en",
  publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
};

export const viewport: Viewport = { themeColor: "#741cb4" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: "%s | " + SITE_NAME },
  description: SITE_DESC,
  applicationName: SITE_NAME,
  keywords: [
    "Musings by Shreyansi",
    "Musings by Shreyansii",
    "Shreyansi musings",
    "Shreyansi",
    "online magazine",
    "stories",
    "interviews",
    "fashion",
    "street culture",
    "music",
    "spirituality",
    "sports",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    images: [OG_IMAGE],
    description: SITE_DESC,
    url: "/",
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESC, images: ["/og.png"] },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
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
