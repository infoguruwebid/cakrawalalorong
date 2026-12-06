import { NextResponse } from "next/server";
import { CODEX_ENTRIES } from "@/game/lore-data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const category = url.searchParams.get("category") || "all";
  const q = (url.searchParams.get("q") || "").trim().toLowerCase();
  const limit = Math.min(20, Math.max(1, Number(url.searchParams.get("limit") || 6)));
  const offset = Math.max(0, Number(url.searchParams.get("offset") || 0));

  const filtered = CODEX_ENTRIES.filter((entry) => {
    const matchesCat = category === "all" || entry.category === category;
    const matchesQuery =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.subtitle.toLowerCase().includes(q) ||
      entry.summary.toLowerCase().includes(q) ||
      entry.detail.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const paged = filtered.slice(offset, offset + limit);

  return NextResponse.json({
    items: paged,
    total: filtered.length,
    limit,
    offset,
  });
}
