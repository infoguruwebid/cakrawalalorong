"use client";

import { useState } from "react";
import { ITEMS, MAP_NODES } from "@/game/lore-data";
import type { MapNode, NodeStatus, SaveState } from "@/game/types";
import { CompassMapIcon, KerisIcon, PauseIcon, PotionBottleIcon, RajahSigilIcon } from "./NusantaraIcons";
import { audioEngine } from "@/game/audio-engine";

interface Props {
  save: SaveState;
  onSelectNodeEncounter: (node: MapNode) => void;
  onUpdateSave: (next: SaveState) => void;
  onBackToPadepokan: () => void;
  onOpenPause: () => void;
}

export function TacticalMap({
  save,
  onSelectNodeEncounter,
  onUpdateSave,
  onBackToPadepokan,
  onOpenPause,
}: Props) {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(save.currentNodeId);
  const [showNyaiShop, setShowNyaiShop] = useState(false);
  const [shopNotice, setShopNotice] = useState<string | null>(null);

  const selectedNode = MAP_NODES.find((n) => n.id === selectedNodeId) ?? MAP_NODES[0];
  const currentNode = MAP_NODES.find((n) => n.id === save.currentNodeId) ?? MAP_NODES[0];

  const isNodeReachable = (node: MapNode): boolean => {
    if (node.id === save.currentNodeId) return true;
    const status = save.mapState[node.id] || "unexplored";
    if (status === "cleared" || status === "scouted") return true;
    return currentNode.connections.includes(node.id) || save.mapState[currentNode.id] === "cleared" && currentNode.connections.includes(node.id);
  };

  const canEnterNode = (node: MapNode): boolean => {
    if (node.id === "padepokan-karanganyar") return true;
    if (node.id === save.currentNodeId) return true;
    // Allow progressing forward if previous node is cleared or directly connected to a cleared node
    const prevNode = MAP_NODES.find((n) => n.order === node.order - 1);
    if (!prevNode) return true;
    return save.mapState[prevNode.id] === "cleared" || save.mapState[node.id] === "cleared" || save.mapState[node.id] === "scouted";
  };

  const statusBadge = (st: NodeStatus) => {
    if (st === "cleared") return { label: "AMAN / BERSIH", cls: "border-[#38E5D4]/60 text-[#38E5D4] bg-[#38E5D4]/12" };
    if (st === "scouted") return { label: "TERPANTAU", cls: "border-[#D89B48]/60 text-[#D89B48] bg-[#D89B48]/12" };
    if (st === "corrupted") return { label: "TERKOROSI", cls: "border-[#E05A52]/60 text-[#E05A52] bg-[#E05A52]/12" };
    return { label: "KABUT BELUM DIJELAJAH", cls: "border-[#EAE6DC]/25 text-[#9CA397] bg-[#0A0D0C]" };
  };

  const handleTravelOrFight = (node: MapNode) => {
    audioEngine.playSfx("click");
    if (node.id === "padepokan-karanganyar") {
      onBackToPadepokan();
      return;
    }

    // Unlock lore entries on arrival
    const mergedCodex = Array.from(new Set([...save.codexUnlocked, ...node.unlockCodexIds]));

    if (node.id === "kali-wening" && save.mapState["kali-wening"] !== "cleared") {
      // Transition event node: Pramoedya briefing & mark cleared + scout Jalan Lorong
      onUpdateSave({
        ...save,
        currentNodeId: node.id,
        stance: "combat",
        codexUnlocked: mergedCodex,
        mapState: {
          ...save.mapState,
          "kali-wening": "cleared",
          "jalan-lorong": save.mapState["jalan-lorong"] === "cleared" ? "cleared" : "corrupted",
        },
      });
      setShopNotice("Pramoedya menandai jalur Jalan Lorong di depan. Waspadai Kadal Air Bermata Tiga!");
      return;
    }

    onUpdateSave({
      ...save,
      currentNodeId: node.id,
      stance: "combat",
      codexUnlocked: mergedCodex,
    });
    onSelectNodeEncounter(node);
  };

  const handleBuyItem = (itemId: string) => {
    const def = ITEMS[itemId];
    if (!def || save.kuping < def.priceKuping) {
      setShopNotice("Kuping tidak mencukupi untuk menukar barang ini.");
      return;
    }
    const existing = save.inventory.find((i) => i.itemId === itemId);
    if (existing && existing.quantity >= def.maxStack) {
      setShopNotice(`Kapasitas tas untuk ${def.name} sudah penuh (${def.maxStack}).`);
      return;
    }
    audioEngine.playSfx("click");
    const nextInv = existing
      ? save.inventory.map((i) => (i.itemId === itemId ? { ...i, quantity: i.quantity + 1 } : i))
      : [...save.inventory, { itemId, quantity: 1 }];

    onUpdateSave({
      ...save,
      kuping: save.kuping - def.priceKuping,
      inventory: nextInv,
    });
    setShopNotice(`Berhasil menukar ${def.name} (-${def.priceKuping} Kuping).`);
  };

  const selectedStatus = save.mapState[selectedNode.id] || "unexplored";
  const badge = statusBadge(selectedStatus);
  const accessible = canEnterNode(selectedNode);

  return (
    <section id="main" className="relative z-10 min-h-dvh max-w-7xl mx-auto px-4 py-5 sm:px-8 sm:py-8 space-y-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DC]/14 pb-4">
        <div>
          <p className="font-mono-tab text-xs uppercase tracking-widest text-[#38E5D4]">
            Peta Taktis Raid — Geger Pratala
          </p>
          <h1 className="font-display text-2xl sm:text-3xl text-[#EAE6DC]">Jalur Menuju Candi Karangasem</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-2 border border-[#EAE6DC]/14 bg-[#131816] font-mono-tab text-xs">
            <span>HP </span>
            <span className="text-[#EAE6DC] font-bold">{save.rakaHp}/{save.rakaMaxHp}</span>
            <span className="mx-2 text-[#9CA397]">|</span>
            <span>WASKITA </span>
            <span className="text-[#38E5D4] font-bold">{save.rakaWaskita}/{save.rakaMaxWaskita}</span>
            <span className="mx-2 text-[#9CA397]">|</span>
            <span className="text-[#D89B48]">{save.kuping} KUPING</span>
          </div>
          <button type="button" onClick={onOpenPause} className="btn-stone text-xs px-3.5">
            <PauseIcon className="w-4 h-4" />
            <span>Jeda</span>
          </button>
        </div>
      </header>

      {shopNotice && (
        <div role="status" className="p-3 border border-[#D89B48]/50 bg-[#D89B48]/12 text-xs sm:text-sm text-[#EAE6DC]">
          {shopNotice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Illustrated Map */}
        <div className="lg:col-span-6 stone-panel p-3 sm:p-4 space-y-3">
          <div className="flex items-center justify-between text-[11px] font-mono-tab text-[#9CA397]">
            <span className="flex items-center gap-1.5">
              <CompassMapIcon className="w-3.5 h-3.5 text-[#38E5D4]" />
              <span>KLIK NODE UNTUK INSPEKSI & BERGERAK</span>
            </span>
            <span>CH.1</span>
          </div>

          <div className="relative w-full overflow-hidden border border-[#EAE6DC]/15 bg-[#0A0D0C]">
            <img
              src="/assets/maps/map-geger-pratala.jpg"
              alt="Peta Ilustrasi Geger Pratala dari Padepokan Karanganyar hingga Candi Karangasem"
              className="w-full h-auto block select-none"
            />
            {/* Node Overlay Pins */}
            {MAP_NODES.map((node) => {
              const st = save.mapState[node.id] || "unexplored";
              const isCurrent = save.currentNodeId === node.id;
              const isSelected = selectedNodeId === node.id;
              const reachable = isNodeReachable(node) || canEnterNode(node);

              const pinColor =
                st === "cleared"
                  ? "bg-[#38E5D4] text-[#0A0D0C] border-[#EAE6DC]"
                  : st === "corrupted" || node.zoneType === "boss"
                  ? "bg-[#E05A52] text-[#EAE6DC] border-[#EAE6DC]"
                  : st === "scouted"
                  ? "bg-[#D89B48] text-[#0A0D0C] border-[#EAE6DC]"
                  : "bg-[#131816]/90 text-[#9CA397] border-[#9CA397]/60";

              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx("click");
                    setSelectedNodeId(node.id);
                  }}
                  style={{ left: `${node.xPercent}%`, top: `${node.yPercent}%` }}
                  aria-label={`${node.name} (${st})`}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 min-w-[34px] min-h-[34px] px-2 rounded-full border-2 font-mono-tab text-xs font-bold shadow-[0_4px_16px_rgba(0,0,0,0.8)] transition-transform ${pinColor} ${
                    isSelected ? "scale-125 ring-2 ring-[#38E5D4] ring-offset-2 ring-offset-[#0A0D0C] z-20" : "z-10 hover:scale-110"
                  } ${!reachable && st === "unexplored" ? "opacity-75" : "opacity-100"}`}
                >
                  {isCurrent ? "★" : node.order}
                </button>
              );
            })}
          </div>

          {/* Map Legend */}
          <div className="flex flex-wrap gap-3 text-[11px] font-mono-tab text-[#9CA397] pt-1">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#38E5D4]" /> Aman / Selesai</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#D89B48]" /> Terpantau</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#E05A52]" /> Bahaya / Boss</span>
            <span className="flex items-center gap-1.5"><span>★</span> Posisi Raka</span>
          </div>
        </div>

        {/* Right: Area Inspector & Tactical Progression */}
        <div className="lg:col-span-6 space-y-5">
          {/* Quick Node Stepper for fast keyboard/mobile access */}
          <div className="stone-panel p-4 space-y-2.5">
            <span className="block font-mono-tab text-[11px] uppercase tracking-wider text-[#9CA397]">
              Rute Progresi Linear
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {MAP_NODES.map((n) => {
                const st = save.mapState[n.id] || "unexplored";
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setSelectedNodeId(n.id)}
                    className={`p-2 text-left border text-xs transition-colors min-h-[44px] ${
                      selectedNodeId === n.id
                        ? "border-[#38E5D4] bg-[#38E5D4]/12 text-[#EAE6DC]"
                        : "border-[#EAE6DC]/12 bg-[#0A0D0C] text-[#9CA397] hover:text-[#EAE6DC]"
                    }`}
                  >
                    <span className="block font-mono-tab text-[10px] text-[#38E5D4]">
                      0{n.order} · {st === "cleared" ? "OK" : n.zoneType === "boss" ? "BOSS" : "NODE"}
                    </span>
                    <span className="block truncate font-medium">{n.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Node Detail */}
          <div className="stone-panel p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EAE6DC]/12 pb-3">
              <div>
                <p className="font-mono-tab text-xs text-[#9CA397]">{selectedNode.subtitle}</p>
                <h2 className="font-display text-2xl text-[#EAE6DC]">{selectedNode.name}</h2>
              </div>
              <span className={`font-mono-tab text-[11px] px-2.5 py-1 border ${badge.cls}`}>
                {badge.label}
              </span>
            </div>

            <p className="text-sm text-[#EAE6DC] leading-relaxed">{selectedNode.loreSnippet}</p>

            <div className="space-y-2 text-xs">
              <div className="p-3 border border-[#EAE6DC]/12 bg-[#0A0D0C]">
                <span className="font-semibold text-[#38E5D4]">Kondisi Lingkungan: </span>
                <span className="text-[#9CA397]">{selectedNode.environmentEffect}</span>
              </div>
              {selectedNode.hazard && (
                <div className="p-3 border border-[#E05A52]/35 bg-[#E05A52]/10">
                  <span className="font-semibold text-[#E05A52]">Ancaman Taktis: </span>
                  <span className="text-[#EAE6DC]">{selectedNode.hazard}</span>
                </div>
              )}
            </div>

            {/* NPC Interaction: Nyai Sumi Shop at Rawa Belantara */}
            {selectedNode.npcId === "nyai-sumi" && (
              <div className="p-4 border border-[#D89B48]/40 bg-[#0A0D0C] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/assets/characters/nyai-sumi.png"
                    alt="Nyai Sumi Pedagang Keliling"
                    className="w-14 h-16 object-contain"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#D89B48]">Nyai Sumi — Pedagang Keliling</p>
                    <p className="text-xs text-[#9CA397]">Menjual Ramuan, Jimat Kelor & Mustika Kali Wening</p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!accessible}
                  onClick={() => setShowNyaiShop(true)}
                  className="btn-stone btn-seal-amber text-xs disabled:opacity-45"
                >
                  <PotionBottleIcon className="w-4 h-4" />
                  <span>Buka Bakul Dagangan</span>
                </button>
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              {selectedNode.id === "padepokan-karanganyar" ? (
                <button type="button" onClick={onBackToPadepokan} className="btn-seal flex-1 text-sm">
                  Kembali ke Padepokan Karanganyar
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!accessible}
                  onClick={() => handleTravelOrFight(selectedNode)}
                  className="btn-seal flex-1 text-sm disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  {selectedNode.encounterEnemyIds ? <KerisIcon className="w-4 h-4" /> : <RajahSigilIcon className="w-4 h-4" />}
                  <span>
                    {!accessible
                      ? "Bersihkan Node Sebelumnya Dahulu"
                      : selectedNode.id === "kali-wening"
                      ? save.mapState["kali-wening"] === "cleared"
                        ? "Sudah Melewati Kali Wening"
                        : "Lintasi Jembatan & Temui Pramoedya"
                      : selectedStatus === "cleared"
                      ? `Masuk Ulang Pertempuran (${selectedNode.name})`
                      : selectedNode.zoneType === "boss"
                      ? "Hadapi Boss: Ratu Ambar Sari"
                      : `Masuki Pertempuran (${selectedNode.name})`}
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Nyai Sumi Shop Modal */}
      {showNyaiShop && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Dagangan Nyai Sumi"
        >
          <div className="stone-panel max-w-2xl w-full p-6 space-y-5 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#EAE6DC]/15 pb-3">
              <div className="flex items-center gap-3">
                <img src="/assets/characters/nyai-sumi.png" alt="Nyai Sumi" className="w-12 h-14 object-contain" />
                <div>
                  <h2 className="font-display text-xl text-[#EAE6DC]">Bakul Antik Nyai Sumi</h2>
                  <p className="text-xs text-[#D89B48] font-mono-tab">Kuping Anda: {save.kuping}</p>
                </div>
              </div>
              <button type="button" onClick={() => setShowNyaiShop(false)} className="btn-stone text-xs px-3 py-1.5 min-h-[38px]">
                Tutup
              </button>
            </div>

            <p className="text-xs italic text-[#9CA397] border-l-2 border-[#D89B48] pl-3">
              “Hati-hati di Ambang Candi, Nak Raka. Bawa jimat atau penawar bisa ini kalau masih sayang kewarasanmu.”
            </p>

            <div className="space-y-2.5">
              {Object.values(ITEMS)
                .filter((item) => item.priceKuping > 0)
                .map((item) => {
                  const owned = save.inventory.find((i) => i.itemId === item.id)?.quantity || 0;
                  return (
                    <div key={item.id} className="p-3.5 border border-[#EAE6DC]/12 bg-[#0A0D0C] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-[#EAE6DC]">{item.name}</span>
                          <span className="font-mono-tab text-[10px] uppercase px-1.5 py-0.5 border border-[#EAE6DC]/15 text-[#9CA397]">
                            {item.category}
                          </span>
                          <span className="font-mono-tab text-[11px] text-[#38E5D4]">Dimiliki: {owned}/{item.maxStack}</span>
                        </div>
                        <p className="text-xs text-[#9CA397]">{item.effectSummary}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleBuyItem(item.id)}
                        disabled={save.kuping < item.priceKuping || owned >= item.maxStack}
                        className="btn-stone btn-seal-amber text-xs px-4 whitespace-nowrap disabled:opacity-45"
                      >
                        Tukar {item.priceKuping} Kuping
                      </button>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
