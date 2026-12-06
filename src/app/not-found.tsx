import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404: Lorong Tidak Dikenal",
  description: "Jalur ini tertelan kabut Geger Pratala dan belum terpetakan.",
};

export default function NotFound() {
  return (
    <div className="min-h-dvh flex items-center justify-center px-6 py-16 relative overflow-hidden">
      <div className="stone-panel max-w-lg w-full p-8 text-center space-y-6 rounded">
        <div className="mx-auto w-16 h-16 flex items-center justify-center border border-[#38E5D4]/40 bg-[#0A0D0C]">
          <svg viewBox="0 0 48 48" className="w-9 h-9 text-[#38E5D4]" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M24 4L42 24L24 44L6 24Z" />
            <path d="M18 18L30 30M30 18L18 30" stroke="#D89B48" />
          </svg>
        </div>
        <div className="space-y-2">
          <p className="font-mono-tab text-xs tracking-widest uppercase text-[#ADB5A8]">404 · Retakan Dimensi</p>
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight text-[#EAE6DC]">
            Lorong Tidak Dikenal
          </h1>
          <p className="text-sm sm:text-base text-[#ADB5A8]">
            Jalur ini tertelan kabut Geger Pratala dan belum terpetakan oleh Pramoedya. Kembali ke Padepokan Karanganyar sebelum Waskita Anda terkikis.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-seal rounded-sm">
            Kembali ke Padepokan
          </Link>
          <Link href="/kompendium" className="btn-stone rounded-sm">
            Buka Jurnal Kompendium
          </Link>
        </div>
      </div>
    </div>
  );
}
