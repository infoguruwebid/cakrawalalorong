import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { playerSettings } from "@/db/schema";
import { getAuthenticatedPlayer } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/game/lore-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const player = await getAuthenticatedPlayer();
  if (!player) {
    return NextResponse.json({ player: null, settings: DEFAULT_SETTINGS });
  }

  const rows = await db
    .select()
    .from(playerSettings)
    .where(eq(playerSettings.playerId, player.id))
    .limit(1);

  const s = rows[0];
  return NextResponse.json({
    player: { ...player, isGuest: false },
    settings: s
      ? {
          masterVolume: s.masterVolume,
          bgmVolume: s.bgmVolume,
          sfxVolume: s.sfxVolume,
          isMuted: s.isMuted,
          visualQuality: s.visualQuality,
          particlesEnabled: s.particlesEnabled,
          screenShake: s.screenShake,
          textSpeed: s.textSpeed,
          confirmRiskyActions: s.confirmRiskyActions,
        }
      : DEFAULT_SETTINGS,
  });
}
