import localFont from "next/font/local";

export const displayFont = localFont({
  src: [
    { path: "../fonts/display-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/display-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-display",
  display: "swap",
});

export const bodyFont = localFont({
  src: [
    { path: "../fonts/body-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/body-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/body-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/body-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

export const monoFont = localFont({
  src: [
    { path: "../fonts/mono-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/mono-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/mono-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
});
