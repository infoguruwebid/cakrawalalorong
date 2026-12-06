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
    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  }
  const rows = await db
    .select()
    .from(playerSettings)
    .where(eq(playerSettings.playerId, player.id))
    .limit(1);

  if (!rows[0]) {
    return NextResponse.json({ settings: DEFAULT_SETTINGS });
  }
  const s = rows[0];
  return NextResponse.json({
    settings: {
      masterVolume: s.masterVolume,
      bgmVolume: s.bgmVolume,
      sfxVolume: s.sfxVolume,
      isMuted: s.isMuted,
      visualQuality: s.visualQuality,
      particlesEnabled: s.particlesEnabled,
      screenShake: s.screenShake,
      textSpeed: s.textSpeed,
      confirmRiskyActions: s.confirmRiskyActions,
    },
  });
}

export async function PUT(req: Request) {
  const player = await getAuthenticatedPlayer();
  if (!player) {
    return NextResponse.json({ error: "Tamu menyimpan pengaturan secara lokal." }, { status: 200 });
  }

  try {
    const body = await req.json();
    const payload = {
      masterVolume: Math.min(100, Math.max(0, Number(body.masterVolume ?? 72))),
      bgmVolume: Math.min(100, Math.max(0, Number(body.bgmVolume ?? 60))),
      sfxVolume: Math.min(100, Math.max(0, Number(body.sfxVolume ?? 85))),
      isMuted: Boolean(body.isMuted),
      visualQuality: ["high", "balanced", "minimal"].includes(String(body.visualQuality))
        ? String(body.visualQuality)
        : "high",
      particlesEnabled: Boolean(body.particlesEnabled ?? true),
      screenShake: Boolean(body.screenShake ?? true),
      textSpeed: body.textSpeed === "fast" ? "fast" : "normal",
      confirmRiskyActions: Boolean(body.confirmRiskyActions ?? true),
      updatedAt: new Date(),
    };

    const existing = await db
      .select({ id: playerSettings.id })
      .from(playerSettings)
      .where(eq(playerSettings.playerId, player.id))
      .limit(1);

    if (existing[0]) {
      await db.update(playerSettings).set(payload).where(eq(playerSettings.id, existing[0].id));
    } else {
      await db.insert(playerSettings).values({ playerId: player.id, ...payload });
    }

    return NextResponse.json({ ok: true, settings: payload });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan pengaturan." },
      { status: 500 }
    );
  }
}
