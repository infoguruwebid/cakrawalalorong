import { NextResponse } from "next/server";
import { and, desc, eq, ilike, sql } from "drizzle-orm";
import { db } from "@/db";
import { hallOfPawang } from "@/db/schema";
import { getAuthenticatedPlayer, sanitizeText } from "@/lib/auth";
import { generateNextHallCode } from "@/lib/id-generator";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const difficulty = url.searchParams.get("difficulty") || "all";
    const q = (url.searchParams.get("q") || "").trim();
    const limit = Math.min(25, Math.max(1, Number(url.searchParams.get("limit") || 8)));
    const offset = Math.max(0, Number(url.searchParams.get("offset") || 0));

    const conditions = [];
    if (difficulty !== "all" && ["biasa", "satria", "tulah"].includes(difficulty)) {
      conditions.push(eq(hallOfPawang.difficulty, difficulty));
    }
    if (q) {
      conditions.push(ilike(hallOfPawang.pawangName, `%${q}%`));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(hallOfPawang)
      .where(whereClause);

    const rows = await db
      .select()
      .from(hallOfPawang)
      .where(whereClause)
      .orderBy(desc(hallOfPawang.score), desc(hallOfPawang.clearedAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json({
      items: rows.map((r) => ({
        ...r,
        clearedAt: r.clearedAt.toISOString(),
      })),
      total: count,
      limit,
      offset,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memuat Hall of Pawang." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const player = await getAuthenticatedPlayer();
    const body = await req.json();

    const pawangName = sanitizeText(String(body.pawangName || player?.username || "Pawang Anonim"), 28) || "Pawang Anonim";
    const difficulty = ["biasa", "satria", "tulah"].includes(String(body.difficulty))
      ? String(body.difficulty)
      : "biasa";
    const totalTurns = Math.max(1, Number(body.totalTurns || 12));
    const remainingHp = Math.max(0, Number(body.remainingHp || 0));
    const remainingWaskita = Math.max(0, Number(body.remainingWaskita || 0));
    const kerisLevel = Math.max(1, Number(body.kerisLevel || 1));
    const rajahLevel = Math.max(1, Number(body.rajahLevel || 1));

    const diffMultiplier = difficulty === "tulah" ? 1.5 : difficulty === "satria" ? 1.25 : 1.0;
    const rawScore = Math.max(
      150,
      Math.round((1200 + remainingHp * 6 + remainingWaskita * 8 - totalTurns * 18) * diffMultiplier)
    );

    const recordCode = await generateNextHallCode();
    const [inserted] = await db
      .insert(hallOfPawang)
      .values({
        recordCode,
        playerId: player?.id ?? null,
        pawangName,
        difficulty,
        totalTurns,
        remainingHp,
        remainingWaskita,
        kerisLevel,
        rajahLevel,
        score: rawScore,
      })
      .returning();

    return NextResponse.json({
      record: {
        ...inserted,
        clearedAt: inserted.clearedAt.toISOString(),
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal mencatat rekor." },
      { status: 500 }
    );
  }
}
