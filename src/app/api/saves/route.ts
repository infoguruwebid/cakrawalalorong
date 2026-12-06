import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { saveSlots } from "@/db/schema";
import { getAuthenticatedPlayer, sanitizeText } from "@/lib/auth";
import { generateNextRaidCode } from "@/lib/id-generator";
import { createInitialSaveState } from "@/game/lore-data";
import type { Difficulty, SaveState } from "@/game/types";

export const dynamic = "force-dynamic";

function mapRowToSaveState(row: typeof saveSlots.$inferSelect): SaveState {
  return {
    raidCode: row.raidCode,
    slotNumber: row.slotNumber,
    pawangAlias: row.pawangAlias,
    chapter: row.chapter,
    difficulty: row.difficulty as Difficulty,
    currentNodeId: row.currentNodeId,
    rakaHp: row.rakaHp,
    rakaMaxHp: row.rakaMaxHp,
    rakaWaskita: row.rakaWaskita,
    rakaMaxWaskita: row.rakaMaxWaskita,
    kerisLevel: row.kerisLevel,
    rajahLevel: row.rajahLevel,
    kuping: row.kuping,
    stance: row.stance as "casual" | "combat",
    inventory: row.inventoryJson,
    relics: row.relicsJson,
    mapState: row.mapStateJson,
    codexUnlocked: row.codexUnlockedJson,
    turnCount: row.turnCount,
    status: row.status as SaveState["status"],
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function GET() {
  const player = await getAuthenticatedPlayer();
  if (!player) {
    return NextResponse.json({ error: "Autentikasi diperlukan untuk Cloud Save." }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(saveSlots)
    .where(eq(saveSlots.playerId, player.id))
    .orderBy(asc(saveSlots.slotNumber));

  return NextResponse.json({ slots: rows.map(mapRowToSaveState) });
}

export async function POST(req: Request) {
  const player = await getAuthenticatedPlayer();
  if (!player) {
    return NextResponse.json({ error: "Autentikasi diperlukan untuk Cloud Save." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const slotNumber = Math.min(3, Math.max(1, Number(body.slotNumber || 1)));
    const incoming: Partial<SaveState> | undefined = body.save;

    const existing = await db
      .select()
      .from(saveSlots)
      .where(and(eq(saveSlots.playerId, player.id), eq(saveSlots.slotNumber, slotNumber)))
      .limit(1);

    if (incoming && typeof incoming === "object" && incoming.currentNodeId) {
      const raidCode = existing[0]?.raidCode || (await generateNextRaidCode());
      const payload = {
        raidCode,
        playerId: player.id,
        slotNumber,
        pawangAlias: sanitizeText(String(incoming.pawangAlias || player.username), 28) || player.username,
        chapter: Number(incoming.chapter || 1),
        difficulty: (incoming.difficulty as Difficulty) || "biasa",
        currentNodeId: String(incoming.currentNodeId),
        rakaHp: Math.max(0, Number(incoming.rakaHp ?? 130)),
        rakaMaxHp: Math.max(1, Number(incoming.rakaMaxHp ?? 130)),
        rakaWaskita: Math.max(0, Number(incoming.rakaWaskita ?? 100)),
        rakaMaxWaskita: Math.max(1, Number(incoming.rakaMaxWaskita ?? 100)),
        kerisLevel: Math.max(1, Number(incoming.kerisLevel ?? 1)),
        rajahLevel: Math.max(1, Number(incoming.rajahLevel ?? 1)),
        kuping: Math.max(0, Number(incoming.kuping ?? 0)),
        stance: incoming.stance === "combat" ? "combat" : "casual",
        inventoryJson: Array.isArray(incoming.inventory) ? incoming.inventory : [],
        relicsJson: Array.isArray(incoming.relics) ? incoming.relics : [],
        mapStateJson: incoming.mapState || {},
        codexUnlockedJson: Array.isArray(incoming.codexUnlocked) ? incoming.codexUnlocked : [],
        turnCount: Math.max(0, Number(incoming.turnCount ?? 0)),
        status: String(incoming.status || "hub"),
        updatedAt: new Date(),
      };

      if (existing[0]) {
        const [updated] = await db
          .update(saveSlots)
          .set(payload)
          .where(eq(saveSlots.id, existing[0].id))
          .returning();
        return NextResponse.json({ save: mapRowToSaveState(updated) });
      } else {
        const [inserted] = await db.insert(saveSlots).values(payload).returning();
        return NextResponse.json({ save: mapRowToSaveState(inserted) });
      }
    }

    // Create fresh save slot
    const difficulty = (["biasa", "satria", "tulah"].includes(String(body.difficulty))
      ? String(body.difficulty)
      : "biasa") as Difficulty;
    const raidCode = existing[0]?.raidCode || (await generateNextRaidCode());
    const fresh = createInitialSaveState(slotNumber, difficulty, player.username, raidCode);

    const values = {
      raidCode: fresh.raidCode,
      playerId: player.id,
      slotNumber,
      pawangAlias: fresh.pawangAlias,
      chapter: fresh.chapter,
      difficulty: fresh.difficulty,
      currentNodeId: fresh.currentNodeId,
      rakaHp: fresh.rakaHp,
      rakaMaxHp: fresh.rakaMaxHp,
      rakaWaskita: fresh.rakaWaskita,
      rakaMaxWaskita: fresh.rakaMaxWaskita,
      kerisLevel: fresh.kerisLevel,
      rajahLevel: fresh.rajahLevel,
      kuping: fresh.kuping,
      stance: fresh.stance,
      inventoryJson: fresh.inventory,
      relicsJson: fresh.relics,
      mapStateJson: fresh.mapState,
      codexUnlockedJson: fresh.codexUnlocked,
      turnCount: fresh.turnCount,
      status: fresh.status,
      updatedAt: new Date(),
    };

    if (existing[0]) {
      const [updated] = await db
        .update(saveSlots)
        .set(values)
        .where(eq(saveSlots.id, existing[0].id))
        .returning();
      return NextResponse.json({ save: mapRowToSaveState(updated) });
    }

    const [inserted] = await db.insert(saveSlots).values(values).returning();
    return NextResponse.json({ save: mapRowToSaveState(inserted) });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal menyimpan progres." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const player = await getAuthenticatedPlayer();
  if (!player) {
    return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
  }
  const url = new URL(req.url);
  const slotNumber = Number(url.searchParams.get("slot") || 0);
  if (slotNumber < 1 || slotNumber > 3) {
    return NextResponse.json({ error: "Slot tidak valid." }, { status: 400 });
  }

  await db
    .delete(saveSlots)
    .where(and(eq(saveSlots.playerId, player.id), eq(saveSlots.slotNumber, slotNumber)));

  return NextResponse.json({ ok: true });
}
