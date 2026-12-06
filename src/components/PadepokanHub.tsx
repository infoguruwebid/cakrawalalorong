"use client";

import { useState } from "react";
import { ITEMS } from "@/game/lore-data";
import type { SaveState } from "@/game/types";
import {
  CompassMapIcon,
  KerisIcon,
  PauseIcon,
  PotionBottleIcon,
  RajahSigilIcon,
} from "./NusantaraIcons";
import { audioEngine } from "@/game/audio-engine";

interface Props {
  save: SaveState;
  onUpdateSave: (next: SaveState) => void;
  onDepartRaid: () => void;
  onOpenPause: () => void;
}

export function PadepokanHub({ save, onUpdateSave, onDepartRaid, onOpenPause }: Props) {
  const [npcTab, setNpcTab] = useState<"ki-wira" | "pramoedya">("ki-wira");
  const [notice, setNotice] = useState<string | null>(null);

  const kerisCost = save.kerisLevel * 35;
  const rajahCost = save.rajahLevel * 40;

  const handleRest = () => {
    audioEngine.playSfx("rajah");
    onUpdateSave({
      ...save,
      rakaHp: save.rakaMaxHp,
      rakaWaskita: save.rakaMaxWaskita,
      stance: "casual",
    });
    setNotice("Napas kembali tenang di pendopo Padepokan. HP dan Waskita pulih sepenuhnya.");
  };

  const handleUpgradeKeris = () => {
    if (save.kerisLevel >= 5) {
      setNotice("Keris Pusaka sudah mencapai tempaan tertinggi (Tingkat 5).");
      return;
    }
    if (save.kuping < kerisCost) {
      setNotice(`Kuping belum cukup. Butuh ${kerisCost} Kuping untuk menempa Keris.`);
      return;
    }
    audioEngine.playSfx("keris");
    onUpdateSave({
      ...save,
      kuping: save.kuping - kerisCost,
      kerisLevel: save.kerisLevel + 1,
    });
    setNotice(`Ki Wira menempa pamor Keris Pusaka ke Tingkat ${save.kerisLevel + 1}! (+6 Damage Dasar)`);
  };

  const handleUpgradeRajah = () => {
    if (save.rajahLevel >= 5) {
      setNotice("Rajah Lorong sudah mencapai keselarasan puncak (Tingkat 5).");
      return;
    }
    if (save.kuping < rajahCost) {
      setNotice(`Kuping belum cukup. Butuh ${rajahCost} Kuping untuk menguatkan Rajah.`);
      return;
    }
    audioEngine.playSfx("rajah");
    onUpdateSave({
      ...save,
      kuping: save.kuping - rajahCost,
      rajahLevel: save.rajahLevel + 1,
      rakaMaxWaskita: save.rakaMaxWaskita + 8,
      rakaWaskita: save.rakaWaskita + 8,
    });
    setNotice(`Rajah Lorong diperkuat ke Tingkat ${save.rajahLevel + 1}! (+8 Waskita Maks & +8 Damage Rajah)`);
  };

  return (
    <section id="main" className="relative z-10 min-h-dvh max-w-7xl mx-auto px-4 py-5 sm:px-8 sm:py-8 space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE6DC]/14 pb-4">
        <div>
          <p className="font-mono-tab text-xs uppercase tracking-widest text-[#D89B48]">
            Zona Aman — Real World / Padepokan Casual
          </p>
          <h1 className="font-display text-2xl sm:text-4xl text-[#EAE6DC]">Padepokan Karanganyar</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 border border-[#D89B48]/40 bg-[#131816] font-mono-tab text-xs">
            <span className="text-[#9CA397]">KUPING: </span>
            <span className="text-[#D89B48] font-bold">{save.kuping}</span>
          </div>
          <button type="button" onClick={onOpenPause} className="btn-stone text-xs px-3.5">
            <PauseIcon className="w-4 h-4" />
            <span>Jeda</span>
          </button>
        </div>
      </header>

      {notice && (
        <div role="status" className="p-3.5 border border-[#38E5D4]/45 bg-[#38E5D4]/10 text-sm text-[#EAE6DC]">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Raka Casual Status & Loadout */}
        <div className="lg:col-span-5 stone-panel p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono-tab text-[11px] uppercase tracking-wider text-[#9CA397]">
                Mode Penampilan: Kasual
              </span>
              <h2 className="font-display text-xl text-[#EAE6DC]">Raka — {save.pawangAlias}</h2>
            </div>
            <span className="font-mono-tab text-xs px-2.5 py-1 border border-[#EAE6DC]/15 bg-[#0A0D0C]">
              {save.difficulty.toUpperCase()}
            </span>
          </div>

          <div className="bg-[#0A0D0C] border border-[#EAE6DC]/12 p-4 flex items-center justify-center h-64">
            <img
              src="/assets/characters/raka-casual.png"
              alt="Raka versi Real World Padepokan Casual"
              className="h-full w-auto object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]"
            />
          </div>

          {/* Vitals */}
          <div className="grid grid-cols-2 gap-3 font-mono-tab text-xs">
            <div className="p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#9CA397]">HP FISIK</span>
                <span>{save.rakaHp}/{save.rakaMaxHp}</span>
              </div>
              <div className="h-1.5 bg-[#EAE6DC]/15">
                <div
                  className="h-full bg-[#EAE6DC]"
                  style={{ width: `${Math.round((save.rakaHp / save.rakaMaxHp) * 100)}%` }}
                />
              </div>
            </div>
            <div className="p-3 border border-[#38E5D4]/25 bg-[#0A0D0C] space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#9CA397]">WASKITA</span>
                <span className="text-[#38E5D4]">{save.rakaWaskita}/{save.rakaMaxWaskita}</span>
              </div>
              <div className="h-1.5 bg-[#EAE6DC]/15">
                <div
                  className="h-full bg-[#38E5D4]"
                  style={{ width: `${Math.round((save.rakaWaskita / save.rakaMaxWaskita) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Tas Ringkas */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-[#9CA397]">
              <PotionBottleIcon className="w-4 h-4 text-[#D89B48]" />
              <span>Bekal Ramuan & Mustika</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {save.inventory.map((entry) => {
                const def = ITEMS[entry.itemId];
                if (!def) return null;
                return (
                  <div key={entry.itemId} className="p-2.5 border border-[#EAE6DC]/12 bg-[#0A0D0C] text-xs">
                    <div className="flex justify-between font-semibold">
                      <span>{def.name}</span>
                      <span className="font-mono-tab text-[#D89B48]">x{entry.quantity}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button type="button" onClick={handleRest} className="btn-stone w-full text-xs">
            Istirahat di Pendopo (Pulihkan HP & Waskita Penuh)
          </button>
        </div>

        {/* Right: NPCs Ki Wira & Pramoedya + Depart */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="stone-panel p-5 sm:p-6 space-y-5 flex-1">
            <div className="flex gap-3 border-b border-[#EAE6DC]/14 pb-3">
              <button
                type="button"
                onClick={() => setNpcTab("ki-wira")}
                className={`min-h-[42px] px-4 text-xs sm:text-sm font-semibold border transition-colors ${
                  npcTab === "ki-wira"
                    ? "border-[#D89B48] bg-[#D89B48]/15 text-[#D89B48]"
                    : "border-[#EAE6DC]/15 text-[#9CA397]"
                }`}
              >
                Ki Wira (Empu & Rajah)
              </button>
              <button
                type="button"
                onClick={() => setNpcTab("pramoedya")}
                className={`min-h-[42px] px-4 text-xs sm:text-sm font-semibold border transition-colors ${
                  npcTab === "pramoedya"
                    ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                    : "border-[#EAE6DC]/15 text-[#9CA397]"
                }`}
              >
                Pramoedya (Pengintai Jalur)
              </button>
            </div>

            {npcTab === "ki-wira" ? (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5 bg-[#0A0D0C] border border-[#EAE6DC]/12 p-3 flex justify-center h-60">
                  <img
                    src="/assets/characters/ki-wira.png"
                    alt="Ki Wira Empu Sepuh Padepokan Karanganyar"
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="sm:col-span-7 space-y-4">
                  <blockquote className="text-sm text-[#EAE6DC] border-l-2 border-[#D89B48] pl-3 italic leading-relaxed">
                    “Jangan biarkan kabut rawa membutakan napasmu, Raka. Bilah keris bisa diasah, tetapi retakan batin hanya bisa ditahan dengan Waskita yang jernih.”
                  </blockquote>

                  <div className="space-y-2.5">
                    <div className="p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C] flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold flex items-center gap-1.5">
                          <KerisIcon className="w-4 h-4 text-[#D89B48]" />
                          <span>Tempa Keris Pusaka (Lv.{save.kerisLevel})</span>
                        </p>
                        <p className="text-xs text-[#9CA397]">+6 Damage dasar serangan Keris</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleUpgradeKeris}
                        disabled={save.kerisLevel >= 5}
                        className="btn-stone btn-seal-amber text-xs px-3 whitespace-nowrap disabled:opacity-45"
                      >
                        {save.kerisLevel >= 5 ? "MAKS" : `${kerisCost} Kuping`}
                      </button>
                    </div>

                    <div className="p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C] flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold flex items-center gap-1.5">
                          <RajahSigilIcon className="w-4 h-4 text-[#38E5D4]" />
                          <span>Kuatkan Rajah Lorong (Lv.{save.rajahLevel})</span>
                        </p>
                        <p className="text-xs text-[#9CA397]">+8 Waskita Maks & +8 Damage Rajah</p>
                      </div>
                      <button
                        type="button"
                        onClick={handleUpgradeRajah}
                        disabled={save.rajahLevel >= 5}
                        className="btn-stone text-xs px-3 whitespace-nowrap border-[#38E5D4]/40 disabled:opacity-45"
                      >
                        {save.rajahLevel >= 5 ? "MAKS" : `${rajahCost} Kuping`}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5 bg-[#0A0D0C] border border-[#EAE6DC]/12 p-3 flex justify-center h-60">
                  <img
                    src="/assets/characters/pramoedya.png"
                    alt="Pramoedya Si Mata Elang"
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <blockquote className="text-sm text-[#EAE6DC] border-l-2 border-[#38E5D4] pl-3 italic leading-relaxed">
                    “Di seberang jembatan Kali Wening, rawa sudah penuh mata ketiga dan kawanan serangga penghisap fokus. Simpan Rajahmu untuk meretakkan zirah Prajurit Lumut.”
                  </blockquote>
                  <ul className="space-y-2 text-xs text-[#9CA397]">
                    <li className="p-2.5 border border-[#EAE6DC]/10 bg-[#0A0D0C]">
                      <strong className="text-[#EAE6DC]">Rawa Belantara:</strong> Nyai Sumi berjaga di tepian—tukarkan Kuping dengan Minyak Wening & Jimat Kelor.
                    </li>
                    <li className="p-2.5 border border-[#EAE6DC]/10 bg-[#0A0D0C]">
                      <strong className="text-[#EAE6DC]">Ambang Candi:</strong> Manfaatkan posisi <em>Tanah Kering</em> agar serangan Keris tidak meleset.
                    </li>
                    <li className="p-2.5 border border-[#EAE6DC]/10 bg-[#0A0D0C]">
                      <strong className="text-[#EAE6DC]">Telaga Mustika:</strong> Ratu Ambar Sari berubah ganas di bawah 55% HP—waspadai Kutukan Teratai Gelap.
                    </li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Depart CTA */}
          <div className="stone-panel p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg text-[#EAE6DC]">Siap Melintasi Kali Wening?</h3>
              <p className="text-xs text-[#9CA397]">
                Raka akan beralih ke <strong>Pawang Combat Stance</strong> dan membuka Peta Taktis Geger Pratala.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx("rajah");
                audioEngine.startAmbient("lorong");
                onDepartRaid();
              }}
              className="btn-seal w-full sm:w-auto text-sm uppercase tracking-wider shrink-0"
            >
              <CompassMapIcon className="w-4 h-4" />
              <span>Berangkat Solo Raid</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
