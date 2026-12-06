"use client";

import type { SaveState } from "@/game/types";
import { RajahSigilIcon, TrophyIcon } from "./NusantaraIcons";

interface Props {
  mode: "victory" | "defeat";
  save: SaveState;
  defeatReason?: string;
  recordedCode?: string | null;
  recordedScore?: number | null;
  onRetryCheckpoint: () => void;
  onReturnHub: () => void;
  onOpenLeaderboard: () => void;
}

export function RaidSummary({
  mode,
  save,
  defeatReason,
  recordedCode,
  recordedScore,
  onRetryCheckpoint,
  onReturnHub,
  onOpenLeaderboard,
}: Props) {
  const isVictory = mode === "victory";

  return (
    <section
      id="main"
      className="relative z-10 min-h-dvh flex items-center justify-center px-4 py-12"
    >
      <div className="stone-panel max-w-2xl w-full p-6 sm:p-10 space-y-6 text-center">
        <div
          className={`mx-auto w-16 h-16 flex items-center justify-center border ${
            isVictory ? "border-[#38E5D4]/60 bg-[#38E5D4]/10" : "border-[#E05A52]/60 bg-[#E05A52]/10"
          }`}
        >
          {isVictory ? (
            <TrophyIcon className="w-8 h-8 text-[#D89B48]" />
          ) : (
            <RajahSigilIcon className="w-8 h-8 text-[#E05A52]" />
          )}
        </div>

        <div className="space-y-2">
          <p className="font-mono-tab text-xs uppercase tracking-[0.22em] text-[#9CA397]">
            {isVictory ? "Raid Chapter 1 Diselesaikan" : "Waskita atau Raga Runtuh"}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl text-[#EAE6DC]">
            {isVictory ? "Telaga Mustika Terpulihkan" : "Tumbang di Lorong"}
          </h1>
          <p className="text-sm text-[#9CA397] max-w-lg mx-auto">
            {isVictory
              ? "Ratu Ambar Sari tunduk di bawah pendaran Rajah Lorong. Retakan Telaga Mustika mulai tertutup, membuka jalan menuju bab berikutnya."
              : defeatReason || "Kabut korosi menelan fokus Raka sebelum sempat kembali ke Padepokan."}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left font-mono-tab text-xs">
          <div className="p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C]">
            <span className="block text-[10px] text-[#9CA397]">TOTAL GILIRAN</span>
            <span className="text-lg font-bold text-[#EAE6DC]">{save.turnCount}</span>
          </div>
          <div className="p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C]">
            <span className="block text-[10px] text-[#9CA397]">SISA HP</span>
            <span className="text-lg font-bold text-[#EAE6DC]">{save.rakaHp}</span>
          </div>
          <div className="p-3 border border-[#38E5D4]/25 bg-[#0A0D0C]">
            <span className="block text-[10px] text-[#9CA397]">SISA WASKITA</span>
            <span className="text-lg font-bold text-[#38E5D4]">{save.rakaWaskita}</span>
          </div>
          <div className="p-3 border border-[#D89B48]/25 bg-[#0A0D0C]">
            <span className="block text-[10px] text-[#9CA397]">
              {isVictory ? "SKOR HALL" : "KUPING"}
            </span>
            <span className="text-lg font-bold text-[#D89B48]">
              {isVictory ? (recordedScore ?? "—") : save.kuping}
            </span>
          </div>
        </div>

        {isVictory && recordedCode && (
          <div className="p-3 border border-[#38E5D4]/35 bg-[#38E5D4]/10 text-xs font-mono-tab text-[#38E5D4]">
            Tercatat di Hall of Pawang dengan Kode Rekor: {recordedCode}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {!isVictory && (
            <button type="button" onClick={onRetryCheckpoint} className="btn-seal flex-1 text-sm">
              Coba Ulang Encounter
            </button>
          )}
          <button
            type="button"
            onClick={onReturnHub}
            className={`${isVictory ? "btn-seal" : "btn-stone"} flex-1 text-sm`}
          >
            Kembali ke Padepokan Karanganyar
          </button>
          {isVictory && (
            <button type="button" onClick={onOpenLeaderboard} className="btn-stone btn-seal-amber flex-1 text-sm">
              Lihat Hall of Pawang
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
