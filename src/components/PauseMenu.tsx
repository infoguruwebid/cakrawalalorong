"use client";

import { useState } from "react";
import { ITEMS, MAP_NODES } from "@/game/lore-data";
import type { SaveState } from "@/game/types";
import { CompassMapIcon, PauseIcon, PotionBottleIcon, SettingsGearIcon } from "./NusantaraIcons";

interface Props {
  open: boolean;
  save: SaveState;
  inCombat: boolean;
  onResume: () => void;
  onOpenSettings: () => void;
  onOpenCodex: () => void;
  onRetreatToHub: () => void;
  onExitMainMenu: () => void;
}

export function PauseMenu({
  open,
  save,
  inCombat,
  onResume,
  onOpenSettings,
  onOpenCodex,
  onRetreatToHub,
  onExitMainMenu,
}: Props) {
  const [confirmMode, setConfirmMode] = useState<"hub" | "menu" | null>(null);

  if (!open) return null;

  const currentNode = MAP_NODES.find((n) => n.id === save.currentNodeId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Menu Jeda Raid"
    >
      <div className="stone-panel max-w-lg w-full p-6 space-y-5 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-3">
          <div className="flex items-center gap-2.5">
            <PauseIcon className="w-5 h-5 text-[#38E5D4]" />
            <h2 className="font-display text-xl text-[#EAE6DC]">Jeda Taktis</h2>
          </div>
          <span className="font-mono-tab text-xs text-[#9CA397]">{save.raidCode}</span>
        </div>

        {/* Ringkasan Raid */}
        <div className="p-3.5 border border-[#EAE6DC]/12 bg-[#0A0D0C] space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-[#9CA397]">Lokasi Saat Ini</span>
            <span className="font-semibold text-[#EAE6DC]">{currentNode?.name || save.currentNodeId}</span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1 font-mono-tab">
            <div className="p-2 border border-[#EAE6DC]/10">
              <span className="block text-[10px] text-[#9CA397]">HP</span>
              <span className="text-[#EAE6DC]">{save.rakaHp}/{save.rakaMaxHp}</span>
            </div>
            <div className="p-2 border border-[#38E5D4]/25">
              <span className="block text-[10px] text-[#9CA397]">WASKITA</span>
              <span className="text-[#38E5D4]">{save.rakaWaskita}/{save.rakaMaxWaskita}</span>
            </div>
            <div className="p-2 border border-[#D89B48]/25">
              <span className="block text-[10px] text-[#9CA397]">KUPING</span>
              <span className="text-[#D89B48]">{save.kuping}</span>
            </div>
          </div>
        </div>

        {/* Tas & Mustika Ringkas */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#9CA397]">
            <PotionBottleIcon className="w-4 h-4 text-[#D89B48]" />
            <span>Tas & Mustika Aktif</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto pr-1">
            {save.inventory.length === 0 ? (
              <p className="text-xs text-[#9CA397] col-span-2">Tas perbekalan kosong.</p>
            ) : (
              save.inventory.map((entry) => {
                const def = ITEMS[entry.itemId];
                if (!def) return null;
                return (
                  <div key={entry.itemId} className="p-2.5 border border-[#EAE6DC]/12 bg-[#0A0D0C] text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>{def.name}</span>
                      <span className="font-mono-tab text-[#D89B48]">x{entry.quantity}</span>
                    </div>
                    <p className="text-[11px] text-[#9CA397] mt-0.5">{def.effectSummary}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {confirmMode ? (
          <div className="p-4 border border-[#E05A52]/50 bg-[#E05A52]/10 space-y-3">
            <p className="text-sm text-[#EAE6DC]">
              {confirmMode === "hub"
                ? "Yakin mundur kembali ke Padepokan Karanganyar? Pertarungan saat ini akan dihentikan."
                : "Yakin keluar ke Menu Utama? Pastikan progres checkpoint telah tersimpan."}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  const m = confirmMode;
                  setConfirmMode(null);
                  if (m === "hub") onRetreatToHub();
                  else onExitMainMenu();
                }}
                className="btn-seal flex-1 text-xs border-[#E05A52] text-[#EAE6DC]"
              >
                Ya, Lanjutkan
              </button>
              <button type="button" onClick={() => setConfirmMode(null)} className="btn-stone flex-1 text-xs">
                Batal
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 pt-1">
            <button type="button" onClick={onResume} className="btn-seal w-full text-sm">
              Lanjutkan {inCombat ? "Pertarungan" : "Eksplorasi"}
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={onOpenCodex} className="btn-stone text-xs">
                <CompassMapIcon className="w-4 h-4 text-[#38E5D4]" />
                <span>Kompendium</span>
              </button>
              <button type="button" onClick={onOpenSettings} className="btn-stone text-xs">
                <SettingsGearIcon className="w-4 h-4 text-[#D89B48]" />
                <span>Pengaturan</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmMode("hub")}
                className="btn-stone text-xs text-[#D89B48] border-[#D89B48]/30"
              >
                Mundur ke Padepokan
              </button>
              <button
                type="button"
                onClick={() => setConfirmMode("menu")}
                className="btn-stone text-xs text-[#E05A52] border-[#E05A52]/30"
              >
                Menu Utama
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
