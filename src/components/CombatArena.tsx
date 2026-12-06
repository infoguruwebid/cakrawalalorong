"use client";

import { useState } from "react";
import { executePlayerAction, getWaskitaTier, getWaskitaTierLabel } from "@/game/combat-engine";
import { ITEMS } from "@/game/lore-data";
import type { CombatActionId, CombatState, PlayerSettings, SaveState } from "@/game/types";
import {
  BukaLorongIcon,
  KerisIcon,
  PauseIcon,
  PotionBottleIcon,
  RajahSigilIcon,
  SilatShieldIcon,
  StatusBadgeIcon,
  TapaBrataIcon,
} from "./NusantaraIcons";
import { audioEngine } from "@/game/audio-engine";

interface Props {
  initialCombat: CombatState;
  save: SaveState;
  settings: PlayerSettings;
  onUpdateSave: (next: SaveState) => void;
  onCombatEnd: (outcome: "victory" | "defeat", finalSave: SaveState, defeatReason?: string) => void;
  onOpenPause: () => void;
}

export function CombatArena({
  initialCombat,
  save,
  settings,
  onUpdateSave,
  onCombatEnd,
  onOpenPause,
}: Props) {
  const [combat, setCombat] = useState<CombatState>(initialCombat);
  const [selectedTargetId, setSelectedTargetId] = useState<string>(
    initialCombat.enemies[0]?.instanceId ?? ""
  );
  const [showItemDrawer, setShowItemDrawer] = useState(false);
  const [confirmOverdrive, setConfirmOverdrive] = useState(false);
  const [shakeClass, setShakeClass] = useState(false);
  const [floating, setFloating] = useState<{ id: string; targetId: string; text: string; tone: string }[]>([]);

  const waskitaTier = getWaskitaTier(save.rakaWaskita, save.rakaMaxWaskita);
  const livingEnemies = combat.enemies.filter((e) => e.hp > 0);
  const activeTarget = livingEnemies.find((e) => e.instanceId === selectedTargetId) ?? livingEnemies[0];

  const triggerShake = () => {
    if (!settings.screenShake) return;
    setShakeClass(true);
    setTimeout(() => setShakeClass(false), 300);
  };

  const runAction = (action: CombatActionId, itemId?: string) => {
    if (combat.phase !== "player_input") return;

    if (action === "buka_lorong" && settings.confirmRiskyActions && !confirmOverdrive) {
      setConfirmOverdrive(true);
      return;
    }
    setConfirmOverdrive(false);
    setShowItemDrawer(false);

    if (action === "serang_keris") audioEngine.playSfx("keris");
    else if (action === "rajah_lorong" || action === "tapa_brata" || action === "buka_lorong") audioEngine.playSfx("rajah");
    else if (action === "silat_tangkis") audioEngine.playSfx("tangkis");
    else audioEngine.playSfx("click");

    const res = executePlayerAction(combat, save, action, activeTarget?.instanceId, itemId);
    setCombat(res.combat);
    onUpdateSave(res.save);

    if (res.floatingEvents.length > 0) {
      triggerShake();
      const stamped = res.floatingEvents.map((ev, i) => ({
        ...ev,
        id: `${Date.now()}_${i}`,
      }));
      setFloating(stamped);
      setTimeout(() => setFloating([]), 1200);
    }

    if (res.combat.phase === "victory") {
      audioEngine.playSfx("victory");
      setTimeout(() => onCombatEnd("victory", res.save), 650);
    } else if (res.combat.phase === "defeat") {
      audioEngine.playSfx("defeat");
      setTimeout(() => onCombatEnd("defeat", res.save, res.combat.defeatReason), 650);
    }
  };

  const hpPct = Math.max(0, Math.min(100, Math.round((save.rakaHp / save.rakaMaxHp) * 100)));
  const waskitaPct = Math.max(0, Math.min(100, Math.round((save.rakaWaskita / save.rakaMaxWaskita) * 100)));

  return (
    <section
      id="main"
      className={`relative z-10 min-h-dvh max-w-7xl mx-auto px-3 py-4 sm:px-6 sm:py-6 flex flex-col justify-between gap-4 ${
        shakeClass ? "translate-x-1 -translate-y-0.5 transition-transform duration-75" : ""
      }`}
    >
      {/* Top: Turn Order & Environment Banner */}
      <header className="stone-panel p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[11px] font-mono-tab uppercase tracking-widest text-[#38E5D4]">
            <span>GILIRAN {combat.turn}</span>
            <span>&bull;</span>
            <span>{combat.nodeName}</span>
          </div>
          <p className="text-xs text-[#9CA397]">{combat.environmentTag}</p>
        </div>

        {/* Turn Order Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1">
          <span className="text-[10px] font-mono-tab uppercase text-[#9CA397] mr-1">Urutan:</span>
          {combat.turnOrder.map((slot) => (
            <span
              key={slot.actorId}
              className={`px-2.5 py-1 text-[11px] font-mono-tab border whitespace-nowrap ${
                !slot.alive
                  ? "opacity-35 line-through border-[#EAE6DC]/10 text-[#9CA397]"
                  : slot.isPlayer
                  ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4] font-bold"
                  : "border-[#EAE6DC]/20 bg-[#0A0D0C] text-[#EAE6DC]"
              }`}
            >
              {slot.name} ({slot.initiative})
            </span>
          ))}
        </div>

        <button type="button" onClick={onOpenPause} className="btn-stone text-xs px-3 min-h-[38px]">
          <PauseIcon className="w-4 h-4" />
          <span>Jeda</span>
        </button>
      </header>

      {/* Center Stage: Raka Combat Stance vs Enemies */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch flex-1">
        {/* Raka Player Stage */}
        <div className="lg:col-span-4 stone-panel p-4 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <span className="font-mono-tab text-[10px] uppercase tracking-widest text-[#38E5D4]">
                Pawang Combat Stance
              </span>
              <h2 className="font-display text-lg text-[#EAE6DC]">Raka</h2>
            </div>
            {combat.comboCount > 0 && (
              <span className="font-mono-tab text-xs px-2 py-0.5 border border-[#D89B48]/50 text-[#D89B48]">
                Kombo x{combat.comboCount}
              </span>
            )}
          </div>

          <div className="relative flex items-center justify-center h-52 sm:h-64 my-2">
            <img
              src="/assets/characters/raka-combat.png"
              alt="Raka dalam kuda-kuda Pencak Silat"
              className="h-full w-auto object-contain drop-shadow-[0_14px_24px_rgba(56,229,212,0.22)]"
            />
            {/* Floating Events on Raka */}
            <div className="absolute top-2 inset-x-0 flex flex-col items-center gap-1 pointer-events-none">
              {floating
                .filter((f) => f.targetId === "raka")
                .map((f) => (
                  <span
                    key={f.id}
                    className={`px-2 py-0.5 text-xs font-mono-tab font-bold bg-[#0A0D0C]/90 border ${
                      f.tone === "heal"
                        ? "border-[#38E5D4] text-[#38E5D4]"
                        : f.tone === "waskita"
                        ? "border-[#D89B48] text-[#D89B48]"
                        : "border-[#E05A52] text-[#E05A52]"
                    }`}
                  >
                    {f.text}
                  </span>
                ))}
            </div>
          </div>

          {/* Active Statuses on Raka */}
          <div className="flex flex-wrap gap-1.5 min-h-[28px]">
            {combat.rakaStatuses.length === 0 ? (
              <span className="text-[11px] font-mono-tab text-[#9CA397]">Status: Bersih</span>
            ) : (
              combat.rakaStatuses.map((st, idx) => (
                <span
                  key={`${st.type}_${idx}`}
                  title={st.description}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono-tab border ${
                    st.type === "bleed" || st.type === "poison_blind" || st.type === "tulah" || st.type === "lotus_curse"
                      ? "border-[#E05A52]/60 bg-[#E05A52]/12 text-[#E05A52]"
                      : "border-[#38E5D4]/50 bg-[#38E5D4]/12 text-[#38E5D4]"
                  }`}
                >
                  <StatusBadgeIcon type={st.type} />
                  <span>{st.label} ({st.turns})</span>
                </span>
              ))
            )}
          </div>
        </div>

        {/* Enemies Stage */}
        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4 content-center">
          {combat.enemies.map((enemy) => {
            const alive = enemy.hp > 0;
            const isSelected = activeTarget?.instanceId === enemy.instanceId;
            const ePct = Math.max(0, Math.round((enemy.hp / enemy.maxHp) * 100));
            const eligibleSkills = enemy.skills.filter((sk) => !sk.phaseMin || enemy.phase >= sk.phaseMin);
            const nextSkill = eligibleSkills[enemy.intentIndex % eligibleSkills.length];

            return (
              <button
                key={enemy.instanceId}
                type="button"
                disabled={!alive}
                onClick={() => setSelectedTargetId(enemy.instanceId)}
                className={`stone-panel p-4 text-left flex flex-col justify-between gap-3 transition-all relative ${
                  combat.enemies.length === 1 ? "sm:col-span-2" : ""
                } ${!alive ? "opacity-35 grayscale cursor-not-allowed" : "cursor-pointer"} ${
                  isSelected && alive ? "border-[#38E5D4] ring-1 ring-[#38E5D4]" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono-tab text-[10px] uppercase text-[#D89B48]">
                      {enemy.role === "boss" ? `BOSS FASE ${enemy.phase}` : enemy.role}
                    </span>
                    <h3 className="font-display text-base sm:text-lg text-[#EAE6DC]">{enemy.name}</h3>
                  </div>
                  <span className="font-mono-tab text-xs text-[#9CA397]">ARM {enemy.armor}</span>
                </div>

                <div className="relative flex items-center justify-center h-44 sm:h-52">
                  <img
                    src={enemy.image}
                    alt={enemy.name}
                    className={`h-full w-auto object-contain ${
                      enemy.role === "boss" ? "animate-float-slow drop-shadow-[0_12px_28px_rgba(56,229,212,0.2)]" : ""
                    }`}
                  />
                  <div className="absolute top-1 inset-x-0 flex flex-col items-center gap-1 pointer-events-none">
                    {floating
                      .filter((f) => f.targetId === enemy.instanceId)
                      .map((f) => (
                        <span
                          key={f.id}
                          className="px-2.5 py-0.5 text-xs font-mono-tab font-bold bg-[#0A0D0C]/92 border border-[#D89B48] text-[#EAE6DC]"
                        >
                          {f.text}
                        </span>
                      ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between font-mono-tab text-xs">
                    <span className="text-[#9CA397]">HP</span>
                    <span>{enemy.hp}/{enemy.maxHp}</span>
                  </div>
                  <div className="h-2 bg-[#0A0D0C] border border-[#EAE6DC]/15">
                    <div className="h-full bg-[#E05A52] transition-all duration-300" style={{ width: `${ePct}%` }} />
                  </div>

                  {alive && nextSkill && (
                    <div className="p-2 bg-[#0A0D0C] border border-[#EAE6DC]/10 text-[11px]">
                      <span className="text-[#9CA397]">Niat Berikutnya: </span>
                      <span className="text-[#EAE6DC] font-medium">{nextSkill.name}</span>
                    </div>
                  )}

                  {enemy.statuses.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {enemy.statuses.map((st, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.5 text-[10px] font-mono-tab border border-[#D89B48]/50 text-[#D89B48]"
                        >
                          {st.label} ({st.turns})
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Combat Log */}
        <div className="lg:col-span-3 stone-panel p-4 flex flex-col justify-between max-h-[340px] lg:max-h-none">
          <div className="flex items-center justify-between border-b border-[#EAE6DC]/12 pb-2 mb-2">
            <span className="font-mono-tab text-xs uppercase tracking-wider text-[#9CA397]">Catatan Pertarungan</span>
            <span className="font-mono-tab text-[10px] text-[#38E5D4]">TARGET: {activeTarget?.name || "—"}</span>
          </div>
          <div className="space-y-2 overflow-y-auto pr-1 text-xs flex-1 max-h-60 lg:max-h-[320px]">
            {[...combat.logs].reverse().map((entry) => (
              <div
                key={entry.id}
                className={`p-2 border-l-2 bg-[#0A0D0C]/80 ${
                  entry.tone === "rajah"
                    ? "border-[#38E5D4]"
                    : entry.tone === "enemy" || entry.tone === "tulah"
                    ? "border-[#E05A52]"
                    : entry.tone === "player"
                    ? "border-[#D89B48]"
                    : "border-[#9CA397]"
                }`}
              >
                <span className="font-mono-tab text-[10px] text-[#9CA397]">
                  [G{entry.turn}] {entry.actor}
                </span>
                <p className="text-[#EAE6DC] mt-0.5 leading-snug">{entry.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom HUD: Vitals & Action Command Deck */}
      <footer className="stone-panel p-4 space-y-4">
        {/* Dual Bars: HP & Waskita */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono-tab text-xs">
          <div className="p-3 bg-[#0A0D0C] border border-[#EAE6DC]/14 space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#EAE6DC] font-semibold">HP FISIK RAKA</span>
              <span>{save.rakaHp} / {save.rakaMaxHp} ({hpPct}%)</span>
            </div>
            <div className="h-2.5 bg-[#131816] border border-[#EAE6DC]/15">
              <div className="h-full bg-[#EAE6DC] transition-all duration-300" style={{ width: `${hpPct}%` }} />
            </div>
          </div>

          <div
            className={`p-3 bg-[#0A0D0C] border space-y-1.5 ${
              waskitaTier === "kritis" ? "border-[#E05A52]" : "border-[#38E5D4]/45"
            }`}
          >
            <div className="flex justify-between gap-2">
              <span className={waskitaTier === "kritis" ? "text-[#E05A52] font-bold" : "text-[#38E5D4] font-semibold"}>
                {getWaskitaTierLabel(waskitaTier)}
              </span>
              <span>{save.rakaWaskita} / {save.rakaMaxWaskita}</span>
            </div>
            <div className="h-2.5 bg-[#131816] border border-[#EAE6DC]/15">
              <div
                className={`h-full transition-all duration-300 ${
                  waskitaTier === "kritis" ? "bg-[#E05A52]" : "bg-[#38E5D4]"
                }`}
                style={{ width: `${waskitaPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Risky Action Modal */}
        {confirmOverdrive && (
          <div className="p-3.5 border border-[#E05A52] bg-[#E05A52]/12 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span>
              <strong>Buka Lorong (Overdrive):</strong> Memberi ledakan damage area besar, tetapi mengorbankan -18 Waskita dan memicu Tulah. Lanjutkan?
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => runAction("buka_lorong")} className="btn-seal text-xs px-3 py-1.5">
                Ya, Buka Lorong!
              </button>
              <button type="button" onClick={() => setConfirmOverdrive(false)} className="btn-stone text-xs px-3 py-1.5">
                Batal
              </button>
            </div>
          </div>
        )}

        {/* Item Drawer */}
        {showItemDrawer && (
          <div className="p-3 border border-[#D89B48]/40 bg-[#0A0D0C] grid grid-cols-1 sm:grid-cols-3 gap-2">
            {save.inventory.length === 0 ? (
              <p className="text-xs text-[#9CA397] col-span-3">Tidak ada item tersisa di tas.</p>
            ) : (
              save.inventory.map((entry) => {
                const def = ITEMS[entry.itemId];
                if (!def) return null;
                return (
                  <button
                    key={entry.itemId}
                    type="button"
                    onClick={() => runAction("use_item", entry.itemId)}
                    className="p-2.5 border border-[#EAE6DC]/15 hover:border-[#D89B48] text-left text-xs bg-[#131816]"
                  >
                    <div className="flex justify-between font-semibold">
                      <span className="text-[#EAE6DC]">{def.name}</span>
                      <span className="font-mono-tab text-[#D89B48]">x{entry.quantity}</span>
                    </div>
                    <p className="text-[11px] text-[#9CA397] mt-0.5">{def.effectSummary}</p>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Action Command Deck */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2">
          <button
            type="button"
            disabled={combat.phase !== "player_input"}
            onClick={() => runAction("serang_keris")}
            title="Serangan presisi Keris Pusaka (kombo +4 dmg per serangan beruntun)"
            className="btn-seal text-xs flex-col py-2.5 px-2"
          >
            <KerisIcon className="w-4 h-4" />
            <span>Serang Keris</span>
          </button>

          <button
            type="button"
            disabled={combat.phase !== "player_input"}
            onClick={() => runAction("silat_tangkis")}
            title="Tahan 55% damage & balas serangan musuh (+6 Waskita)"
            className="btn-stone text-xs flex-col py-2.5 px-2"
          >
            <SilatShieldIcon className="w-4 h-4 text-[#EAE6DC]" />
            <span>Silat / Tangkis</span>
          </button>

          <button
            type="button"
            disabled={combat.phase !== "player_input" || (combat.cooldowns.rajah_lorong || 0) > 0}
            onClick={() => runAction("rajah_lorong")}
            title="Biaya 10 Waskita: Hapus kutukan/racun & hancurkan Perisai Lumut"
            className="btn-stone text-xs flex-col py-2.5 px-2 border-[#38E5D4]/45 disabled:opacity-40"
          >
            <RajahSigilIcon className="w-4 h-4 text-[#38E5D4]" />
            <span>
              Rajah {(combat.cooldowns.rajah_lorong || 0) > 0 ? `(CD ${combat.cooldowns.rajah_lorong})` : "Lorong"}
            </span>
          </button>

          <button
            type="button"
            disabled={combat.phase !== "player_input"}
            onClick={() => runAction("pindah_posisi")}
            title="Pindah ke pijakan kering: +10% Akurasi & +5 Damage Keris (3 giliran)"
            className="btn-stone text-xs flex-col py-2.5 px-2"
          >
            <span className="font-mono-tab text-[10px] text-[#9CA397]">POSISI</span>
            <span>Tanah Kering</span>
          </button>

          <button
            type="button"
            disabled={combat.phase !== "player_input"}
            onClick={() => runAction("tapa_brata")}
            title="Pulihkan +28 Waskita & +10 HP, namun membuka pertahanan tangkis"
            className="btn-stone text-xs flex-col py-2.5 px-2 border-[#38E5D4]/30"
          >
            <TapaBrataIcon className="w-4 h-4 text-[#38E5D4]" />
            <span>Tapa Brata</span>
          </button>

          <button
            type="button"
            disabled={combat.phase !== "player_input" || (combat.cooldowns.buka_lorong || 0) > 0}
            onClick={() => runAction("buka_lorong")}
            title="Overdrive: Damage area besar, -18 Waskita & memicu Tulah"
            className="btn-stone text-xs flex-col py-2.5 px-2 border-[#E05A52]/45 text-[#E05A52] disabled:opacity-40"
          >
            <BukaLorongIcon className="w-4 h-4" />
            <span>
              Buka {(combat.cooldowns.buka_lorong || 0) > 0 ? `(CD ${combat.cooldowns.buka_lorong})` : "Lorong"}
            </span>
          </button>

          <button
            type="button"
            disabled={combat.phase !== "player_input"}
            onClick={() => setShowItemDrawer((v) => !v)}
            className="btn-stone btn-seal-amber text-xs flex-col py-2.5 px-2 col-span-2 sm:col-span-1"
          >
            <PotionBottleIcon className="w-4 h-4 text-[#D89B48]" />
            <span>Tas ({save.inventory.reduce((a, b) => a + b.quantity, 0)})</span>
          </button>
        </div>
      </footer>
    </section>
  );
}
