"use client";

import { useState } from "react";
import { MAP_NODES } from "@/game/lore-data";
import type { Difficulty, PlayerProfile, SaveState } from "@/game/types";
import {
  CompassMapIcon,
  KerisIcon,
  RajahSigilIcon,
  ScrollCodexIcon,
  SettingsGearIcon,
  TrophyIcon,
} from "./NusantaraIcons";

interface Props {
  player: PlayerProfile;
  slots: SaveState[];
  onContinue: (slot: SaveState) => void;
  onStartNewRaid: (slotNumber: number, difficulty: Difficulty) => void;
  onOpenPadepokan: (slot: SaveState) => void;
  onOpenCodex: () => void;
  onOpenLeaderboard: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function MainMenu({
  player,
  slots,
  onContinue,
  onStartNewRaid,
  onOpenPadepokan,
  onOpenCodex,
  onOpenLeaderboard,
  onOpenSettings,
  onLogout,
}: Props) {
  const [showNewModal, setShowNewModal] = useState(false);
  const [chosenSlot, setChosenSlot] = useState(1);
  const [chosenDiff, setChosenDiff] = useState<Difficulty>("biasa");

  const latestSlot = [...slots].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  )[0];

  const latestNode = latestSlot ? MAP_NODES.find((n) => n.id === latestSlot.currentNodeId) : null;

  return (
    <section id="main" className="relative z-10 min-h-dvh flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-10 max-w-7xl mx-auto">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE6DC]/14 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center border border-[#38E5D4]/45 bg-[#131816]">
            <RajahSigilIcon className="w-5 h-5 text-[#38E5D4]" />
          </div>
          <div>
            <p className="font-mono-tab text-[11px] uppercase tracking-widest text-[#38E5D4]">
              {player.pawangCode}
            </p>
            <p className="text-sm font-semibold text-[#EAE6DC]">{player.username}</p>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs sm:text-sm" aria-label="Navigasi Utama">
          <button type="button" onClick={onOpenCodex} className="nav-draw py-2 flex items-center gap-1.5">
            <ScrollCodexIcon className="w-4 h-4 text-[#38E5D4]" />
            <span>Kompendium</span>
          </button>
          <button type="button" onClick={onOpenLeaderboard} className="nav-draw py-2 flex items-center gap-1.5">
            <TrophyIcon className="w-4 h-4 text-[#D89B48]" />
            <span>Hall of Pawang</span>
          </button>
          <button type="button" onClick={onOpenSettings} className="nav-draw py-2 flex items-center gap-1.5">
            <SettingsGearIcon className="w-4 h-4 text-[#9CA397]" />
            <span>Pengaturan</span>
          </button>
          <button type="button" onClick={onLogout} className="nav-draw py-2 text-[#E05A52]">
            Keluar
          </button>
        </nav>
      </header>

      {/* Main Composition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-8">
        {/* Left: Title & Command Stack */}
        <div className="lg:col-span-7 space-y-7">
          <div className="space-y-3">
            <p className="font-mono-tab text-xs uppercase tracking-[0.22em] text-[#D89B48]">
              Chapter 1 — Ambang Candi Karangasem
            </p>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[#EAE6DC] leading-[0.94]">
              CAKRAWALA:
              <span className="block text-[#38E5D4] mt-1">PAWANG LORONG</span>
            </h1>
            <p className="text-sm sm:text-base text-[#9CA397] max-w-xl leading-relaxed">
              Tembus kabut korosi Geger Pratala dari Padepokan Karanganyar menuju Telaga Mustika.
              Kendalikan kuda-kuda Pencak Silat, bilah Keris Pusaka, dan kewarasan Waskita Anda.
            </p>
          </div>

          {/* Primary Menu Stack */}
          <div className="space-y-3 max-w-md">
            {latestSlot && (
              <button
                type="button"
                onClick={() => onContinue(latestSlot)}
                className="btn-seal w-full justify-between text-left px-5 py-4"
              >
                <div>
                  <span className="block text-sm font-bold uppercase tracking-wider">
                    Lanjutkan Raid ({latestSlot.raidCode})
                  </span>
                  <span className="block text-xs opacity-80 font-mono-tab mt-0.5">
                    Ch.{latestSlot.chapter} · {latestNode?.name || latestSlot.currentNodeId} · HP {latestSlot.rakaHp} / Waskita {latestSlot.rakaWaskita}
                  </span>
                </div>
                <KerisIcon className="w-5 h-5 shrink-0" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className={`${latestSlot ? "btn-stone" : "btn-seal"} w-full justify-between px-5 py-3.5`}
            >
              <span className="font-semibold">Mulai Raid Baru (Chapter 1)</span>
              <CompassMapIcon className="w-5 h-5 text-[#38E5D4]" />
            </button>

            {latestSlot && (
              <button
                type="button"
                onClick={() => onOpenPadepokan(latestSlot)}
                className="btn-stone btn-seal-amber w-full justify-between px-5 py-3.5"
              >
                <span className="font-semibold">Padepokan Karanganyar & Loadout</span>
                <RajahSigilIcon className="w-5 h-5 text-[#D89B48]" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button type="button" onClick={onOpenCodex} className="btn-stone text-xs sm:text-sm">
                <ScrollCodexIcon className="w-4 h-4 text-[#38E5D4]" />
                <span>Jurnal Lorong</span>
              </button>
              <button type="button" onClick={onOpenLeaderboard} className="btn-stone text-xs sm:text-sm">
                <TrophyIcon className="w-4 h-4 text-[#D89B48]" />
                <span>Hall of Pawang</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Visual Showcase Frame */}
        <div className="lg:col-span-5 stone-panel p-5 space-y-4">
          <div className="flex items-center justify-between text-xs font-mono-tab text-[#9CA397]">
            <span>GEGER PRATALA</span>
            <span className="text-[#38E5D4]">TARGET: RATU AMBAR SARI</span>
          </div>

          <div className="relative grid grid-cols-2 gap-3 items-end bg-[#0A0D0C] border border-[#EAE6DC]/12 p-4 overflow-hidden min-h-[280px]">
            <div className="flex flex-col items-center">
              <img
                src="/assets/characters/raka-combat.png"
                alt="Raka Pawang Lorong"
                className="h-56 w-auto object-contain drop-shadow-[0_12px_20px_rgba(56,229,212,0.2)]"
              />
              <span className="font-mono-tab text-[11px] text-[#38E5D4] mt-2">RAKA (PAWANG)</span>
            </div>
            <div className="flex flex-col items-center">
              <img
                src="/assets/enemies/ratu-ambar-sari.png"
                alt="Ratu Ambar Sari Boss"
                className="h-56 w-auto object-contain animate-float-slow drop-shadow-[0_12px_20px_rgba(224,90,82,0.2)]"
              />
              <span className="font-mono-tab text-[11px] text-[#D89B48] mt-2">RATU AMBAR SARI</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center font-mono-tab text-xs">
            <div className="p-2.5 border border-[#EAE6DC]/10 bg-[#0A0D0C]">
              <span className="block text-[10px] text-[#9CA397]">ZONA</span>
              <span className="text-[#EAE6DC]">7 NODE</span>
            </div>
            <div className="p-2.5 border border-[#EAE6DC]/10 bg-[#0A0D0C]">
              <span className="block text-[10px] text-[#9CA397]">BESTIARY</span>
              <span className="text-[#EAE6DC]">3 CREEP + BOSS</span>
            </div>
            <div className="p-2.5 border border-[#EAE6DC]/10 bg-[#0A0D0C]">
              <span className="block text-[10px] text-[#9CA397]">SAVE</span>
              <span className="text-[#38E5D4]">{player.isGuest ? "LOKAL" : "NEON CLOUD"}</span>
            </div>
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9CA397] border-t border-[#EAE6DC]/12 pt-4">
        <span>Cakrawala: Pawang Lorong — Nusantara Dark Fantasy Tactical Raid</span>
        <span className="font-mono-tab">ESC: Pause &bull; Audio &bull; Waskita Engine</span>
      </footer>

      {/* New Raid Modal */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Mulai Raid Baru"
        >
          <div className="stone-panel max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-[#EAE6DC]/14 pb-3">
              <h2 className="font-display text-xl text-[#EAE6DC]">Mulai Raid Baru — Chapter 1</h2>
              <button type="button" onClick={() => setShowNewModal(false)} className="btn-stone text-xs px-3 py-1.5 min-h-[38px]">
                Batal
              </button>
            </div>

            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-wider text-[#9CA397]">Pilih Slot Penyimpanan</span>
              <div className="grid grid-cols-3 gap-2">
                {[1, 2, 3].map((num) => {
                  const occ = slots.find((s) => s.slotNumber === num);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setChosenSlot(num)}
                      className={`p-3 border text-left transition-colors ${
                        chosenSlot === num
                          ? "border-[#38E5D4] bg-[#38E5D4]/12"
                          : "border-[#EAE6DC]/15 bg-[#0A0D0C]"
                      }`}
                    >
                      <span className="block font-mono-tab text-xs text-[#38E5D4]">SLOT {num}</span>
                      <span className="block text-[11px] text-[#9CA397] mt-1 truncate">
                        {occ ? `${occ.difficulty.toUpperCase()} · ${occ.raidCode}` : "Kosong"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-wider text-[#9CA397]">Tingkat Kesulitan Raid</span>
              <div className="grid grid-cols-1 gap-2">
                {(
                  [
                    ["biasa", "Pawang Biasa", "130 HP / 100 Waskita — Seimbang untuk eksplorasi perdana."],
                    ["satria", "Satria Karanganyar", "115 HP / 95 Waskita — Musuh +10% tangguh, Skor x1.25."],
                    ["tulah", "Kutukan Tulah", "105 HP / 85 Waskita — Musuh +25% HP & +15% damage, Skor x1.5."],
                  ] as const
                ).map(([diff, title, desc]) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setChosenDiff(diff)}
                    className={`p-3 border text-left ${
                      chosenDiff === diff
                        ? "border-[#D89B48] bg-[#D89B48]/12"
                        : "border-[#EAE6DC]/15 bg-[#0A0D0C]"
                    }`}
                  >
                    <span className="block text-sm font-semibold text-[#EAE6DC]">{title}</span>
                    <span className="block text-xs text-[#9CA397]">{desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowNewModal(false);
                onStartNewRaid(chosenSlot, chosenDiff);
              }}
              className="btn-seal w-full text-sm uppercase tracking-wider"
            >
              Masuk ke Padepokan Karanganyar
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
