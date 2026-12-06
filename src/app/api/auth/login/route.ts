import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { players, playerSettings } from "@/db/schema";
import { createPlayerSession, sanitizeText, verifyPassword } from "@/lib/auth";
import { DEFAULT_SETTINGS } from "@/game/lore-data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = sanitizeText(String(body.email || ""), 80).toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email dan kata sandi wajib diisi." }, { status: 400 });
    }

    const rows = await db
      .select()
      .from(players)
      .where(eq(players.email, email))
      .limit(1);

    const user = rows[0];
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Email atau kata sandi tidak cocok." }, { status: 401 });
    }

    await createPlayerSession(user.id);

    const settingsRows = await db
      .select()
      .from(playerSettings)
      .where(eq(playerSettings.playerId, user.id))
      .limit(1);

    const s = settingsRows[0];
    const settings = s
      ? {
          masterVolume: s.masterVolume,
          bgmVolume: s.bgmVolume,
          sfxVolume: s.sfxVolume,
          isMuted: s.isMuted,
          visualQuality: s.visualQuality as "high" | "balanced" | "minimal",
          particlesEnabled: s.particlesEnabled,
          screenShake: s.screenShake,
          textSpeed: s.textSpeed as "normal" | "fast",
          confirmRiskyActions: s.confirmRiskyActions,
        }
      : DEFAULT_SETTINGS;

    return NextResponse.json({
      player: {
        id: user.id,
        pawangCode: user.pawangCode,
        username: user.username,
        email: user.email,
        isGuest: false,
      },
      settings,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal masuk ke akun." },
      { status: 500 }
    );
  }
}
