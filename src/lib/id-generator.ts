import { like, desc } from "drizzle-orm";
import { db } from "@/db";
import { hallOfPawang, players, saveSlots } from "@/db/schema";

function formatPeriodPrefix(prefix: string): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  return `${prefix}-${yyyy}${mm}-`;
}

function nextFromLast(lastCode: string | undefined, basePrefix: string): string {
  if (!lastCode || !lastCode.startsWith(basePrefix)) {
    return `${basePrefix}001`;
  }
  const numPart = parseInt(lastCode.slice(basePrefix.length), 10);
  const next = Number.isFinite(numPart) ? numPart + 1 : 1;
  return `${basePrefix}${String(next).padStart(3, "0")}`;
}

export async function generateNextPawangCode(): Promise<string> {
  const basePrefix = formatPeriodPrefix("PWG");
  const rows = await db
    .select({ code: players.pawangCode })
    .from(players)
    .where(like(players.pawangCode, `${basePrefix}%`))
    .orderBy(desc(players.pawangCode))
    .limit(1);
  return nextFromLast(rows[0]?.code, basePrefix);
}

export async function generateNextRaidCode(): Promise<string> {
  const basePrefix = formatPeriodPrefix("RAID");
  const rows = await db
    .select({ code: saveSlots.raidCode })
    .from(saveSlots)
    .where(like(saveSlots.raidCode, `${basePrefix}%`))
    .orderBy(desc(saveSlots.raidCode))
    .limit(1);
  return nextFromLast(rows[0]?.code, basePrefix);
}

export async function generateNextHallCode(): Promise<string> {
  const basePrefix = formatPeriodPrefix("HALL");
  const rows = await db
    .select({ code: hallOfPawang.recordCode })
    .from(hallOfPawang)
    .where(like(hallOfPawang.recordCode, `${basePrefix}%`))
    .orderBy(desc(hallOfPawang.recordCode))
    .limit(1);
  return nextFromLast(rows[0]?.code, basePrefix);
}
