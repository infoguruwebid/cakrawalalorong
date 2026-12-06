"use client";

import { useState } from "react";
import type { PlayerProfile, PlayerSettings } from "@/game/types";
import { SettingsGearIcon, SoundWaveIcon } from "./NusantaraIcons";

interface Props {
  open: boolean;
  player: PlayerProfile | null;
  settings: PlayerSettings;
  onUpdate: (next: PlayerSettings) => void;
  onLogout: () => void;
  onClose: () => void;
}

export function SettingsModal({ open, player, settings, onUpdate, onLogout, onClose }: Props) {
  const [tab, setTab] = useState<"audio" | "visual" | "gameplay" | "akun">("audio");

  if (!open) return null;

  const patch = (partial: Partial<PlayerSettings>) => {
    onUpdate({ ...settings, ...partial });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Permainan"
    >
      <div className="stone-panel max-w-xl w-full p-6 space-y-6 max-h-[90dvh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#EAE6DC]/14 pb-4">
          <div className="flex items-center gap-2.5">
            <SettingsGearIcon className="w-5 h-5 text-[#38E5D4]" />
            <h2 className="font-display text-xl text-[#EAE6DC]">Pengaturan Padepokan</h2>
          </div>
          <button type="button" onClick={onClose} className="btn-stone text-xs px-3 py-1.5 min-h-[38px]">
            Tutup
          </button>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(
            [
              ["audio", "Audio"],
              ["visual", "Grafis"],
              ["gameplay", "Gameplay & UI"],
              ["akun", "Akun"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`min-h-[42px] px-3 text-xs font-semibold border transition-colors ${
                tab === id
                  ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                  : "border-[#EAE6DC]/15 text-[#9CA397] hover:text-[#EAE6DC]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "audio" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C]">
              <div className="flex items-center gap-2.5">
                <SoundWaveIcon className="w-5 h-5 text-[#38E5D4]" muted={settings.isMuted} />
                <span className="text-sm font-medium">Bisukan Seluruh Suara (Mute)</span>
              </div>
              <button
                type="button"
                onClick={() => patch({ isMuted: !settings.isMuted })}
                className={`px-3.5 py-1.5 text-xs font-mono-tab border min-h-[36px] ${
                  settings.isMuted
                    ? "border-[#E05A52] text-[#E05A52]"
                    : "border-[#38E5D4] text-[#38E5D4]"
                }`}
              >
                {settings.isMuted ? "TERBISU" : "AKTIF"}
              </button>
            </div>

            {(
              [
                ["masterVolume", "Volume Utama (Master)", settings.masterVolume],
                ["bgmVolume", "Atmosfer & Gendhing (BGM)", settings.bgmVolume],
                ["sfxVolume", "Efek Aksi Keris & Rajah (SFX)", settings.sfxVolume],
              ] as const
            ).map(([key, label, value]) => (
              <div key={key} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#EAE6DC]">{label}</span>
                  <span className="font-mono-tab text-[#38E5D4]">{value}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={value}
                  onChange={(e) => patch({ [key]: Number(e.target.value) })}
                  className="w-full accent-[#38E5D4] cursor-pointer"
                />
              </div>
            ))}
          </div>
        )}

        {tab === "visual" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-wider text-[#9CA397]">Kualitas Visual & Atmosfer</span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["high", "Tinggi"],
                    ["balanced", "Seimbang"],
                    ["minimal", "Hemat"],
                  ] as const
                ).map(([q, label]) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => patch({ visualQuality: q })}
                    className={`min-h-[42px] text-xs border ${
                      settings.visualQuality === q
                        ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                        : "border-[#EAE6DC]/15 text-[#9CA397]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C] cursor-pointer">
              <span className="text-sm">Partikel Kabut & Pendaran Rajah</span>
              <input
                type="checkbox"
                checked={settings.particlesEnabled}
                onChange={(e) => patch({ particlesEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#38E5D4]"
              />
            </label>

            <label className="flex items-center justify-between p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C] cursor-pointer">
              <span className="text-sm">Getar Layar (Screen Shake saat Hantaman)</span>
              <input
                type="checkbox"
                checked={settings.screenShake}
                onChange={(e) => patch({ screenShake: e.target.checked })}
                className="w-4 h-4 accent-[#38E5D4]"
              />
            </label>
          </div>
        )}

        {tab === "gameplay" && (
          <div className="space-y-4">
            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-wider text-[#9CA397]">Kecepatan Teks & Animasi</span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ["normal", "Normal (Dramatis)"],
                    ["fast", "Cepat (Taktis)"],
                  ] as const
                ).map(([spd, label]) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => patch({ textSpeed: spd })}
                    className={`min-h-[42px] text-xs border ${
                      settings.textSpeed === spd
                        ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                        : "border-[#EAE6DC]/15 text-[#9CA397]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C] cursor-pointer">
              <div>
                <span className="block text-sm">Konfirmasi Aksi Berisiko (Buka Lorong)</span>
                <span className="block text-xs text-[#9CA397]">Mencegah pengorbanan Waskita secara tidak sengaja</span>
              </div>
              <input
                type="checkbox"
                checked={settings.confirmRiskyActions}
                onChange={(e) => patch({ confirmRiskyActions: e.target.checked })}
                className="w-4 h-4 accent-[#38E5D4]"
              />
            </label>
          </div>
        )}

        {tab === "akun" && (
          <div className="space-y-4">
            <div className="p-4 border border-[#EAE6DC]/12 bg-[#0A0D0C] space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#9CA397]">Nama Pawang</span>
                <span className="font-semibold text-[#EAE6DC]">{player?.username || "Tamu"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9CA397]">Kode Pawang</span>
                <span className="font-mono-tab text-[#38E5D4]">{player?.pawangCode || "TAMU-LOKAL"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#9CA397]">Mode Penyimpanan</span>
                <span>{player?.isGuest ? "Lokal (Browser)" : "Cloud Neon PostgreSQL"}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout();
              }}
              className="btn-stone w-full border-[#E05A52]/50 text-[#E05A52] hover:bg-[#E05A52]/10"
            >
              Keluar / Ganti Akun
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
