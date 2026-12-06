import { eq } from "drizzle-orm";
import { db } from "@/db";
import { playerSettings } from "@/db/schema";
import { getAuthenticatedPlayer } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/game/lore-data";
import type { PlayerProfile, PlayerSettings } from "@/game/types";
import { GameRoot } from "@/components/GameRoot";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let initialPlayer: PlayerProfile | null = null;
  let initialSettings: PlayerSettings = DEFAULT_SETTINGS;

  try {
    const player = await getAuthenticatedPlayer();
    if (player) {
      initialPlayer = { ...player, isGuest: false };
      const rows = await db
        .select()
        .from(playerSettings)
        .where(eq(playerSettings.playerId, player.id))
        .limit(1);
      if (rows[0]) {
        const s = rows[0];
        initialSettings = {
          masterVolume: s.masterVolume,
          bgmVolume: s.bgmVolume,
          sfxVolume: s.sfxVolume,
          isMuted: s.isMuted,
          visualQuality: s.visualQuality as PlayerSettings["visualQuality"],
          particlesEnabled: s.particlesEnabled,
          screenShake: s.screenShake,
          textSpeed: s.textSpeed as PlayerSettings["textSpeed"],
          confirmRiskyActions: s.confirmRiskyActions,
        };
      }
    }
  } catch {
    // Graceful fallback if DB is temporarily unreachable during initial SSR
  }

  return <GameRoot initialPlayer={initialPlayer} initialSettings={initialSettings} />;
}
