import type { Metadata } from "next";
import { displayFont, bodyFont, monoFont } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cakrawalalorong.vercel.app"),
  title: {
    default: "Cakrawala: Pawang Lorong | Tactical Dark Fantasy Nusantara RPG",
    template: "%s | Cakrawala: Pawang Lorong",
  },
  description:
    "Solo Raid Turn-Based Tactical RPG bernuansa Dark Fantasy Nusantara. Kendalikan Raka menembus rawa Geger Pratala menuju Candi Karangasem menghadapi Ratu Ambar Sari.",
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: "Cakrawala: Pawang Lorong",
    title: "Cakrawala: Pawang Lorong",
    description:
      "Turn-Based Tactical Solo Raid RPG Dark Fantasy Nusantara, Chapter 1: Ambang Candi Karangasem.",
    images: ["/assets/maps/map-geger-pratala.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cakrawala: Pawang Lorong",
    description: "Turn-Based Tactical Solo Raid RPG Dark Fantasy Nusantara.",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "VideoGame",
  name: "Cakrawala: Pawang Lorong",
  genre: ["Turn-Based Tactical RPG", "Dark Fantasy", "Solo Raid"],
  inLanguage: "id",
  applicationCategory: "Game",
  operatingSystem: "Web Browser",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased selection:bg-[#38E5D4] selection:text-[#0A0D0C]">
        <a className="skip-link" href="#main" aria-label="Skip to #main content">
          Lewati ke konten utama
        </a>
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
