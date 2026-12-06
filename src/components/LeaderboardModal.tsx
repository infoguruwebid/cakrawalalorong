"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { TrophyIcon } from "./NusantaraIcons";

interface LeaderboardRecord {
  id: number;
  recordCode: string;
  pawangName: string;
  difficulty: string;
  totalTurns: number;
  remainingHp: number;
  remainingWaskita: number;
  kerisLevel: number;
  rajahLevel: number;
  score: number;
  clearedAt: string;
}

interface Props {
  open: boolean;
  onClose: () => void;
}

export function LeaderboardModal({ open, onClose }: Props) {
  const [difficulty, setDifficulty] = useState("all");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<LeaderboardRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const cacheRef = useRef<Record<string, { items: LeaderboardRecord[]; total: number }>>({});

  const limit = 8;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setOffset(0);
    }, 240);
    return () => clearTimeout(t);
  }, [query]);

  const fetchBoard = useCallback(
    async (forceRefresh = false) => {
      const key = `${difficulty}|${debouncedQuery}|${offset}`;
      if (!forceRefresh && cacheRef.current[key]) {
        setItems(cacheRef.current[key].items);
        setTotal(cacheRef.current[key].total);
        return;
      }
      setLoading(true);
      try {
        const params = new URLSearchParams({
          difficulty,
          q: debouncedQuery,
          limit: String(limit),
          offset: String(offset),
        });
        const res = await fetch(`/api/leaderboard?${params.toString()}`);
        const data = await res.json();
        const nextItems = data.items || [];
        const nextTotal = data.total || 0;
        cacheRef.current[key] = { items: nextItems, total: nextTotal };
        setItems(nextItems);
        setTotal(nextTotal);
      } finally {
        setLoading(false);
      }
    },
    [difficulty, debouncedQuery, offset]
  );

  useEffect(() => {
    if (open) void fetchBoard(false);
  }, [open, fetchBoard]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Hall of Pawang"
    >
      <div className="stone-panel max-w-4xl w-full p-5 sm:p-7 space-y-5 max-h-[90dvh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DC]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <TrophyIcon className="w-5 h-5 text-[#D89B48]" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl text-[#EAE6DC]">Hall of Pawang</h2>
              <p className="text-xs text-[#9CA397]">Rekor Penakluk Ratu Ambar Sari — Telaga Mustika (Neon DB)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchBoard(true)}
              className="btn-stone text-xs px-3 py-1.5 min-h-[38px]"
            >
              Segarkan Data
            </button>
            <button type="button" onClick={onClose} className="btn-stone text-xs px-3 py-1.5 min-h-[38px]">
              Tutup
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama Pawang..."
            aria-label="Cari nama Pawang"
            className="flex-1 min-h-[44px] px-3.5 bg-[#0A0D0C] border border-[#EAE6DC]/20 text-sm text-[#EAE6DC] placeholder:text-[#9CA397]/60 focus:border-[#38E5D4] focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "Semua Mode"],
                ["biasa", "Biasa"],
                ["satria", "Satria"],
                ["tulah", "Tulah"],
              ] as const
            ).map(([diff, label]) => (
              <button
                key={diff}
                type="button"
                onClick={() => {
                  setDifficulty(diff);
                  setOffset(0);
                }}
                className={`min-h-[42px] px-3 text-xs font-semibold border ${
                  difficulty === diff
                    ? "border-[#D89B48] bg-[#D89B48]/15 text-[#D89B48]"
                    : "border-[#EAE6DC]/15 text-[#9CA397]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-[#9CA397]">Memuat prasasti Hall of Pawang...</div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#9CA397]">
            Belum ada Pawang yang menaklukkan Ratu Ambar Sari di kategori ini. Jadilah yang pertama!
          </div>
        ) : (
          <div className="overflow-x-auto border border-[#EAE6DC]/12">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-[#0A0D0C] text-[#9CA397] uppercase text-[11px] font-mono-tab">
                <tr>
                  <th className="p-3 border-b border-[#EAE6DC]/12">Kode</th>
                  <th className="p-3 border-b border-[#EAE6DC]/12">Nama Pawang</th>
                  <th className="p-3 border-b border-[#EAE6DC]/12">Mode</th>
                  <th className="p-3 border-b border-[#EAE6DC]/12">Giliran</th>
                  <th className="p-3 border-b border-[#EAE6DC]/12">Sisa HP/Waskita</th>
                  <th className="p-3 border-b border-[#EAE6DC]/12 text-right">Skor</th>
                </tr>
              </thead>
              <tbody>
                {items.map((r) => (
                  <tr key={r.id} className="border-b border-[#EAE6DC]/10 hover:bg-[#EAE6DC]/5">
                    <td className="p-3 font-mono-tab text-xs text-[#9CA397] whitespace-nowrap">{r.recordCode}</td>
                    <td className="p-3 font-semibold text-[#EAE6DC]">{r.pawangName}</td>
                    <td className="p-3 uppercase font-mono-tab text-xs text-[#D89B48]">{r.difficulty}</td>
                    <td className="p-3 font-mono-tab">{r.totalTurns}</td>
                    <td className="p-3 font-mono-tab text-xs">
                      <span className="text-[#EAE6DC]">{r.remainingHp} HP</span>
                      <span className="text-[#9CA397]"> / </span>
                      <span className="text-[#38E5D4]">{r.remainingWaskita} W</span>
                    </td>
                    <td className="p-3 font-mono-tab font-bold text-[#38E5D4] text-right">{r.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > limit && (
          <div className="flex items-center justify-between text-xs pt-1">
            <span className="font-mono-tab text-[#9CA397]">
              {offset + 1}–{Math.min(total, offset + limit)} dari {total} rekor
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={offset === 0}
                onClick={() => setOffset((o) => Math.max(0, o - limit))}
                className="btn-stone text-xs px-3 py-1.5 disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={offset + limit >= total}
                onClick={() => setOffset((o) => o + limit)}
                className="btn-stone text-xs px-3 py-1.5 disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
