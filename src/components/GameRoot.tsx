"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { createCombatEncounter } from "@/game/combat-engine";
import { createInitialSaveState, DEFAULT_SETTINGS, ITEMS } from "@/game/lore-data";
import { audioEngine } from "@/game/audio-engine";
import type { CombatState, Difficulty, MapNode, PlayerProfile, PlayerSettings, SaveState } from "@/game/types";
import { CodexModal } from "./CodexModal";
import { CombatArena } from "./CombatArena";
import { LeaderboardModal } from "./LeaderboardModal";
import { LoginGate } from "./LoginGate";
import { LorongAtmosphere } from "./LorongAtmosphere";
import { MainMenu } from "./MainMenu";
import { PadepokanHub } from "./PadepokanHub";
import { PauseMenu } from "./PauseMenu";
import { RaidSummary } from "./RaidSummary";
import { SettingsModal } from "./SettingsModal";
import { SplashScreen } from "./SplashScreen";
import { TacticalMap } from "./TacticalMap";

type ScreenPhase = "splash" | "login" | "menu" | "hub" | "map" | "combat" | "summary";

const GUEST_SAVES_KEY = "cakrawala_guest_saves_v1";
const GUEST_SETTINGS_KEY = "cakrawala_guest_settings_v1";

export function GameRoot({ initialPlayer, initialSettings }: { initialPlayer: PlayerProfile | null; initialSettings: PlayerSettings }) {
  const [showSplash, setShowSplash] = useState(true);
  const [phase, setPhase] = useState<Exclude<ScreenPhase, "splash">>(initialPlayer ? "menu" : "login");
  const [player, setPlayer] = useState<PlayerProfile | null>(initialPlayer);
  const [settings, setSettings] = useState<PlayerSettings>(initialSettings);
  const [slots, setSlots] = useState<SaveState[]>([]);
  const [activeSave, setActiveSave] = useState<SaveState | null>(null);
  const [activeCombat, setActiveCombat] = useState<CombatState | null>(null);
  const [summaryMode, setSummaryMode] = useState<"victory" | "defeat">("victory");
  const [defeatReason, setDefeatReason] = useState<string | undefined>();
  const [recordedHall, setRecordedHall] = useState<{ code: string; score: number } | null>(null);

  const [pauseOpen, setPauseOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [codexOpen, setCodexOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  const curtainRef = useRef<HTMLDivElement>(null);

  // Sync audio settings
  useEffect(() => {
    audioEngine.updateSettings(settings.masterVolume, settings.bgmVolume, settings.sfxVolume, settings.isMuted);
  }, [settings]);

  // Load saves on mount or player change
  const loadSavesForPlayer = useCallback(async (p: PlayerProfile | null) => {
    await Promise.resolve();
    if (!p) {
      setSlots([]);
      return;
    }
    if (p.isGuest) {
      try {
        const raw = localStorage.getItem(GUEST_SAVES_KEY);
        setSlots(raw ? (JSON.parse(raw) as SaveState[]) : []);
        const rawSettings = localStorage.getItem(GUEST_SETTINGS_KEY);
        if (rawSettings) setSettings(JSON.parse(rawSettings) as PlayerSettings);
      } catch {
        setSlots([]);
      }
      return;
    }
    try {
      const res = await fetch("/api/saves");
      if (res.ok) {
        const data = await res.json();
        setSlots(data.slots || []);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      if (!active) return;
      await loadSavesForPlayer(player);
    };
    void run();
    return () => {
      active = false;
    };
  }, [player, loadSavesForPlayer]);

  // ESC key opens/closes Pause Menu during active gameplay
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && (phase === "hub" || phase === "map" || phase === "combat")) {
        setPauseOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase]);

  const transitionTo = (nextPhase: Exclude<ScreenPhase, "splash">) => {
    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const curtain = curtainRef.current;
    if (reduced || !curtain) {
      setPhase(nextPhase);
      return;
    }
    gsap.timeline()
      .set(curtain, { autoAlpha: 1 })
      .fromTo(curtain, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.32, ease: "power3.inOut" })
      .add(() => setPhase(nextPhase))
      .to(curtain, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.36, ease: "power3.inOut" })
      .set(curtain, { autoAlpha: 0 });
  };

  const persistSave = async (next: SaveState) => {
    const stamped = { ...next, updatedAt: new Date().toISOString() };
    setActiveSave(stamped);

    setSlots((prev) => {
      const filtered = prev.filter((s) => s.slotNumber !== stamped.slotNumber);
      const updated = [...filtered, stamped].sort((a, b) => a.slotNumber - b.slotNumber);
      if (player?.isGuest) {
        try {
          localStorage.setItem(GUEST_SAVES_KEY, JSON.stringify(updated));
        } catch {
          // ignore
        }
      }
      return updated;
    });

    if (player && !player.isGuest) {
      try {
        await fetch("/api/saves", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slotNumber: stamped.slotNumber, save: stamped }),
        });
      } catch {
        // ignore
      }
    }
  };

  const handleUpdateSettings = async (next: PlayerSettings) => {
    setSettings(next);
    if (!player || player.isGuest) {
      try {
        localStorage.setItem(GUEST_SETTINGS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return;
    }
    try {
      await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
    } catch {
      // ignore
    }
  };

  const handleLoginSuccess = async (p: PlayerProfile, s?: PlayerSettings) => {
    setPlayer(p);
    if (s) setSettings(s);
    await loadSavesForPlayer(p);
    audioEngine.startAmbient("hub");
    transitionTo("menu");
  };

  const handleLogout = async () => {
    if (player && !player.isGuest) {
      await fetch("/api/auth/logout", { method: "POST" });
    }
    audioEngine.stopAmbient();
    setPlayer(null);
    setActiveSave(null);
    setActiveCombat(null);
    setSettings(DEFAULT_SETTINGS);
    transitionTo("login");
  };

  const handleStartNewRaid = async (slotNumber: number, difficulty: Difficulty) => {
    if (!player) return;
    let fresh: SaveState;
    if (!player.isGuest) {
      const res = await fetch("/api/saves", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slotNumber, difficulty }),
      });
      const data = await res.json();
      fresh = data.save;
    } else {
      const now = new Date();
      const ym = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
      fresh = createInitialSaveState(slotNumber, difficulty, player.username, `RAID-${ym}-00${slotNumber}`);
    }
    await persistSave(fresh);
    audioEngine.startAmbient("hub");
    transitionTo("hub");
  };

  const handleContinue = (slot: SaveState) => {
    setActiveSave(slot);
    if (slot.currentNodeId === "padepokan-karanganyar" || slot.status === "hub") {
      audioEngine.startAmbient("hub");
      transitionTo("hub");
    } else {
      audioEngine.startAmbient("lorong");
      transitionTo("map");
    }
  };

  const handleSelectNodeEncounter = (node: MapNode) => {
    if (!activeSave) return;
    const combat = createCombatEncounter(node.id, activeSave);
    setActiveCombat(combat);
    if (node.zoneType === "boss") audioEngine.startAmbient("boss");
    else audioEngine.startAmbient("lorong");
    transitionTo("combat");
  };

  const handleCombatEnd = async (outcome: "victory" | "defeat", finalSave: SaveState, reason?: string) => {
    if (outcome === "victory") {
      const isBoss = activeCombat?.nodeId === "telaga-mustika";
      const updatedSave: SaveState = {
        ...finalSave,
        status: isBoss ? "victory" : "exploring",
      };

      // Unlock next map node if linear progression continues
      if (activeCombat?.nodeId === "jalan-lorong" && updatedSave.mapState["rawa-belantara"] === "unexplored") {
        updatedSave.mapState["rawa-belantara"] = "corrupted";
      } else if (activeCombat?.nodeId === "rawa-belantara" && updatedSave.mapState["ambang-candi"] === "unexplored") {
        updatedSave.mapState["ambang-candi"] = "corrupted";
      } else if (activeCombat?.nodeId === "ambang-candi" && updatedSave.mapState["gerbang-utama-candi"] === "unexplored") {
        updatedSave.mapState["gerbang-utama-candi"] = "corrupted";
      } else if (activeCombat?.nodeId === "gerbang-utama-candi" && updatedSave.mapState["telaga-mustika"] === "unexplored") {
        updatedSave.mapState["telaga-mustika"] = "corrupted";
      }

      // Bonus relic drop on Gerbang Utama Candi
      if (activeCombat?.nodeId === "gerbang-utama-candi") {
        const hasKarang = updatedSave.inventory.find((i) => i.itemId === "mustika_karang");
        if (!hasKarang) {
          updatedSave.inventory = [...updatedSave.inventory, { itemId: "mustika_karang", quantity: 1 }];
        }
      }

      await persistSave(updatedSave);

      if (isBoss) {
        setRecordedHall(null);
        try {
          const res = await fetch("/api/leaderboard", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              pawangName: updatedSave.pawangAlias,
              difficulty: updatedSave.difficulty,
              totalTurns: Math.max(1, updatedSave.turnCount),
              remainingHp: updatedSave.rakaHp,
              remainingWaskita: updatedSave.rakaWaskita,
              kerisLevel: updatedSave.kerisLevel,
              rajahLevel: updatedSave.rajahLevel,
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.record) {
              setRecordedHall({ code: data.record.recordCode, score: data.record.score });
            }
          }
        } catch {
          // ignore
        }
        setSummaryMode("victory");
        transitionTo("summary");
      } else {
        audioEngine.startAmbient("lorong");
        transitionTo("map");
      }
    } else {
      await persistSave(finalSave);
      setDefeatReason(reason);
      setSummaryMode("defeat");
      transitionTo("summary");
    }
  };

  const handleRetryCheckpoint = () => {
    if (!activeSave || !activeCombat) return;
    const restored: SaveState = {
      ...activeSave,
      rakaHp: Math.max(Math.round(activeSave.rakaMaxHp * 0.7), 65),
      rakaWaskita: Math.max(Math.round(activeSave.rakaMaxWaskita * 0.7), 60),
      status: "combat",
    };
    setActiveSave(restored);
    const freshCombat = createCombatEncounter(activeCombat.nodeId, restored);
    setActiveCombat(freshCombat);
    audioEngine.startAmbient(activeCombat.nodeId === "telaga-mustika" ? "boss" : "lorong");
    transitionTo("combat");
  };

  const waskitaRatio = activeSave
    ? activeSave.rakaMaxWaskita > 0
      ? activeSave.rakaWaskita / activeSave.rakaMaxWaskita
      : 1
    : 0.85;

  const currentStance: "casual" | "combat" =
    phase === "combat" || phase === "map" ? "combat" : "casual";

  // Keep unused ITEMS lint-clean by referencing item count if needed, or remove unused import
  void ITEMS;

  return (
    <div className="relative min-h-dvh bg-[#0A0D0C] text-[#EAE6DC]">
      <LorongAtmosphere
        waskitaRatio={waskitaRatio}
        stance={currentStance}
        enabled={settings.particlesEnabled}
        quality={settings.visualQuality}
      />

      {/* Dimensional Reality Shift Curtain */}
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="fixed inset-0 z-[60] pointer-events-none bg-[#060807] invisible"
      />

      {showSplash && (
        <SplashScreen onComplete={() => setShowSplash(false)} />
      )}

      {phase === "login" && <LoginGate onSuccess={handleLoginSuccess} />}

      {phase === "menu" && player && (
        <MainMenu
          player={player}
          slots={slots}
          onContinue={handleContinue}
          onStartNewRaid={handleStartNewRaid}
          onOpenPadepokan={(slot) => {
            setActiveSave(slot);
            audioEngine.startAmbient("hub");
            transitionTo("hub");
          }}
          onOpenCodex={() => setCodexOpen(true)}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
          onLogout={handleLogout}
        />
      )}

      {phase === "hub" && activeSave && (
        <PadepokanHub
          save={activeSave}
          onUpdateSave={(next) => void persistSave(next)}
          onDepartRaid={() => {
            void persistSave({ ...activeSave, stance: "combat", status: "exploring" });
            transitionTo("map");
          }}
          onOpenPause={() => setPauseOpen(true)}
        />
      )}

      {phase === "map" && activeSave && (
        <TacticalMap
          save={activeSave}
          onSelectNodeEncounter={handleSelectNodeEncounter}
          onUpdateSave={(next) => void persistSave(next)}
          onBackToPadepokan={() => {
            void persistSave({ ...activeSave, currentNodeId: "padepokan-karanganyar", stance: "casual", status: "hub" });
            audioEngine.startAmbient("hub");
            transitionTo("hub");
          }}
          onOpenPause={() => setPauseOpen(true)}
        />
      )}

      {phase === "combat" && activeSave && activeCombat && (
        <CombatArena
          initialCombat={activeCombat}
          save={activeSave}
          settings={settings}
          onUpdateSave={(next) => void persistSave(next)}
          onCombatEnd={(outcome, finalSave, reason) => void handleCombatEnd(outcome, finalSave, reason)}
          onOpenPause={() => setPauseOpen(true)}
        />
      )}

      {phase === "summary" && activeSave && (
        <RaidSummary
          mode={summaryMode}
          save={activeSave}
          defeatReason={defeatReason}
          recordedCode={recordedHall?.code}
          recordedScore={recordedHall?.score}
          onRetryCheckpoint={handleRetryCheckpoint}
          onReturnHub={() => {
            void persistSave({
              ...activeSave,
              currentNodeId: "padepokan-karanganyar",
              rakaHp: activeSave.rakaMaxHp,
              rakaWaskita: activeSave.rakaMaxWaskita,
              stance: "casual",
              status: "hub",
            });
            audioEngine.startAmbient("hub");
            transitionTo("hub");
          }}
          onOpenLeaderboard={() => setLeaderboardOpen(true)}
        />
      )}

      {/* Global Overlays */}
      {activeSave && (
        <PauseMenu
          open={pauseOpen}
          save={activeSave}
          inCombat={phase === "combat"}
          onResume={() => setPauseOpen(false)}
          onOpenSettings={() => {
            setPauseOpen(false);
            setSettingsOpen(true);
          }}
          onOpenCodex={() => {
            setPauseOpen(false);
            setCodexOpen(true);
          }}
          onRetreatToHub={() => {
            setPauseOpen(false);
            void persistSave({
              ...activeSave,
              currentNodeId: "padepokan-karanganyar",
              stance: "casual",
              status: "hub",
            });
            audioEngine.startAmbient("hub");
            transitionTo("hub");
          }}
          onExitMainMenu={() => {
            setPauseOpen(false);
            audioEngine.startAmbient("hub");
            transitionTo("menu");
          }}
        />
      )}

      <CodexModal
        open={codexOpen}
        unlockedIds={activeSave?.codexUnlocked || ["lore-geger-pratala", "tokoh-raka", "tokoh-ki-wira"]}
        onClose={() => setCodexOpen(false)}
      />

      <LeaderboardModal open={leaderboardOpen} onClose={() => setLeaderboardOpen(false)} />

      <SettingsModal
        open={settingsOpen}
        player={player}
        settings={settings}
        onUpdate={(next) => void handleUpdateSettings(next)}
        onLogout={() => void handleLogout()}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
