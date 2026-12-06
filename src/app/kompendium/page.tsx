import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CODEX_ENTRIES } from "@/game/lore-data";
import { RajahSigilIcon, ScrollCodexIcon } from "@/components/NusantaraIcons";

export const metadata: Metadata = {
  title: "Kompendium & Bestiary Geger Pratala",
  description:
    "Arsip lengkap tokoh, lore Waskita, peta Padepokan Karanganyar hingga Candi Karangasem, dan bestiary penghuni Lorong.",
};

export default function KompendiumPage() {
  const tokoh = CODEX_ENTRIES.filter((e) => e.category === "tokoh");
  const bestiary = CODEX_ENTRIES.filter((e) => e.category === "bestiary");
  const lore = CODEX_ENTRIES.filter((e) => e.category === "lore");

  return (
    <div className="min-h-dvh bg-[#0A0D0C] text-[#EAE6DC] px-4 py-8 sm:px-8 max-w-6xl mx-auto space-y-12">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE6DC]/15 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center border border-[#38E5D4]/45 bg-[#131816]">
            <ScrollCodexIcon className="w-5 h-5 text-[#38E5D4]" />
          </div>
          <div>
            <p className="font-mono-tab text-[11px] uppercase tracking-widest text-[#38E5D4]">
              Arsip Padepokan Karanganyar
            </p>
            <h1 className="font-display text-2xl sm:text-4xl text-[#EAE6DC]">Kompendium Geger Pratala</h1>
          </div>
        </div>
        <Link href="/" className="btn-seal text-xs sm:text-sm">
          <RajahSigilIcon className="w-4 h-4" />
          <span>Masuk Gerbang Raid</span>
        </Link>
      </header>

      {/* Lore Pillars */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl text-[#D89B48]">Kronik & Ilmu Waskita</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {lore.map((entry) => (
            <article key={entry.id} className="border-t border-[#EAE6DC]/20 pt-4 space-y-2">
              <h3 className="font-display text-lg text-[#EAE6DC]">{entry.title}</h3>
              <p className="text-xs font-mono-tab text-[#38E5D4]">{entry.subtitle}</p>
              <p className="text-sm text-[#ADB5A8] leading-relaxed">{entry.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Tokoh */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl text-[#38E5D4]">Tokoh & Penjaga Padepokan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tokoh.map((entry) => (
            <article key={entry.id} className="stone-panel p-4 space-y-3 flex flex-col justify-between">
              {entry.image && (
                <div className="bg-[#0A0D0C] p-3 flex justify-center h-56">
                  <Image
                    src={entry.image}
                    alt={entry.title}
                    width={240}
                    height={320}
                    className="h-full w-auto object-contain"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <h3 className="font-display text-base text-[#EAE6DC]">{entry.title}</h3>
                <p className="font-mono-tab text-[11px] text-[#D89B48]">{entry.subtitle}</p>
                <p className="text-xs text-[#ADB5A8] leading-relaxed">{entry.summary}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bestiary */}
      <section className="space-y-4">
        <h2 className="font-display text-xl sm:text-2xl text-[#E05A52]">Bestiary Chapter 1</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bestiary.map((entry) => (
            <article key={entry.id} className="stone-panel p-4 space-y-3 flex flex-col justify-between">
              {entry.image && (
                <div className="bg-[#0A0D0C] p-3 flex justify-center h-52">
                  <Image
                    src={entry.image}
                    alt={entry.title}
                    width={240}
                    height={300}
                    className="h-full w-auto object-contain"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <h3 className="font-display text-base text-[#EAE6DC]">{entry.title}</h3>
                <p className="font-mono-tab text-[11px] text-[#E05A52]">{entry.subtitle}</p>
                <p className="text-xs text-[#ADB5A8] leading-relaxed">{entry.summary}</p>
                {entry.statsSummary && (
                  <p className="font-mono-tab text-[11px] text-[#38E5D4] pt-1">{entry.statsSummary}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Map */}
      <section className="stone-panel p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5 space-y-3">
          <p className="font-mono-tab text-xs uppercase tracking-widest text-[#D89B48]">Peta Taktis Chapter 1</p>
          <h2 className="font-display text-2xl text-[#EAE6DC]">Dari Karanganyar ke Telaga Mustika</h2>
          <p className="text-sm text-[#ADB5A8] leading-relaxed">
            Tujuh titik strategis membentang dari terasering Padepokan Karanganyar, menyeberangi jembatan Kali Wening, menyusuri Rawa Belantara, hingga gerbang tenggelam Candi Karangasem.
          </p>
          <Link href="/" className="btn-seal inline-flex text-xs sm:text-sm">
            Mulai Solo Raid Sekarang
          </Link>
        </div>
        <div className="lg:col-span-7 border border-[#EAE6DC]/15 bg-[#0A0D0C]">
          <Image
            src="/assets/maps/map-geger-pratala.jpg"
            alt="Peta Ilustrasi Geger Pratala"
            width={620}
            height={1300}
            className="w-full max-h-[420px] object-cover object-center"
          />
        </div>
      </section>
    </div>
  );
}
