import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { players, playerSettings } from "@/db/schema";
import { createPlayerSession, hashPassword, sanitizeText } from "@/lib/auth";
import { generateNextPawangCode } from "@/lib/id-generator";
import { DEFAULT_SETTINGS } from "@/game/lore-data";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = sanitizeText(String(body.username || ""), 28);
    const email = sanitizeText(String(body.email || ""), 80).toLowerCase();
    const password = String(body.password || "");

    if (!username || username.length < 3) {
      return NextResponse.json({ error: "Nama Pawang minimal 3 karakter." }, { status: 400 });
    }
    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json({ error: "Format email tidak valid." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Kata sandi minimal 6 karakter." }, { status: 400 });
    }

    const existing = await db
      .select({ id: players.id })
      .from(players)
      .where(eq(players.email, email))
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json({ error: "Email ini sudah terdaftar sebagai Pawang." }, { status: 409 });
    }

    const pawangCode = await generateNextPawangCode();
    const passwordHash = hashPassword(password);

    const [created] = await db
      .insert(players)
      .values({
        pawangCode,
        username,
        email,
        passwordHash,
      })
      .returning({
        id: players.id,
        pawangCode: players.pawangCode,
        username: players.username,
        email: players.email,
      });

    await db.insert(playerSettings).values({
      playerId: created.id,
      ...DEFAULT_SETTINGS,
    });

    await createPlayerSession(created.id);

    return NextResponse.json({
      player: { ...created, isGuest: false },
      settings: DEFAULT_SETTINGS,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mendaftar akun." },
      { status: 500 }
    );
  }
}
