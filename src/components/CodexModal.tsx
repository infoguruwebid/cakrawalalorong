"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CodexCategory, CodexEntry } from "@/game/types";
import { ScrollCodexIcon } from "./NusantaraIcons";

interface Props {
  open: boolean;
  unlockedIds: string[];
  onClose: () => void;
}

interface CodexCacheEntry {
  items: CodexEntry[];
  total: number;
}

export function CodexModal({ open, unlockedIds, onClose }: Props) {
  const [category, setCategory] = useState<"all" | CodexCategory>("all");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [offset, setOffset] = useState(0);
  const [items, setItems] = useState<CodexEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<CodexEntry | null>(null);
  const cacheRef = useRef<Record<string, CodexCacheEntry>>({});

  const limit = 6;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(query);
      setOffset(0);
    }, 220);
    return () => clearTimeout(t);
  }, [query]);

  const fetchCodex = useCallback(
    async (forceRefresh = false) => {
      const key = `${category}|${debouncedQuery}|${offset}`;
      if (!forceRefresh && cacheRef.current[key]) {
        const cached = cacheRef.current[key];
        setItems(cached.items);
        setTotal(cached.total);
        return;
      }

      setLoading(true);
      try {
        const params = new URLSearchParams({
          category,
          q: debouncedQuery,
          limit: String(limit),
          offset: String(offset),
        });
        const res = await fetch(`/api/codex?${params.toString()}`);
        const data = await res.json();
        const nextItems: CodexEntry[] = data.items || [];
        const nextTotal: number = data.total || 0;
        cacheRef.current[key] = { items: nextItems, total: nextTotal };
        setItems(nextItems);
        setTotal(nextTotal);
      } finally {
        setLoading(false);
      }
    },
    [category, debouncedQuery, offset]
  );

  useEffect(() => {
    if (open) void fetchCodex(false);
  }, [open, fetchCodex]);

  if (!open) return null;

  const isUnlocked = (id: string) => unlockedIds.includes(id) || unlockedIds.includes("*");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kompendium dan Jurnal Lorong"
    >
      <div className="stone-panel max-w-4xl w-full p-5 sm:p-7 space-y-5 max-h-[90dvh] overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DC]/15 pb-4">
          <div className="flex items-center gap-2.5">
            <ScrollCodexIcon className="w-5 h-5 text-[#38E5D4]" />
            <div>
              <h2 className="font-display text-xl sm:text-2xl text-[#EAE6DC]">Kompendium & Jurnal Lorong</h2>
              <p className="text-xs text-[#9CA397]">Catatan Lore, Tokoh Padepokan, Bestiary & Peta Geger Pratala</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void fetchCodex(true)}
              className="btn-stone text-xs px-3 py-1.5 min-h-[38px]"
            >
              Segarkan Data
            </button>
            <button type="button" onClick={onClose} className="btn-stone text-xs px-3 py-1.5 min-h-[38px]">
              Tutup
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari catatan lore, musuh, atau NPC..."
            aria-label="Cari Kompendium"
            className="flex-1 min-h-[44px] px-3.5 bg-[#0A0D0C] border border-[#EAE6DC]/20 text-sm text-[#EAE6DC] placeholder:text-[#9CA397]/60 focus:border-[#38E5D4] focus:outline-none"
          />
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["all", "Semua"],
                ["lore", "Lore"],
                ["tokoh", "Tokoh"],
                ["bestiary", "Bestiary"],
                ["peta", "Peta"],
              ] as const
            ).map(([cat, label]) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setOffset(0);
                }}
                className={`min-h-[42px] px-3 text-xs font-semibold border transition-colors ${
                  category === cat
                    ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                    : "border-[#EAE6DC]/15 text-[#9CA397] hover:text-[#EAE6DC]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {selected ? (
          <div className="p-5 border border-[#38E5D4]/35 bg-[#0A0D0C] space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="font-mono-tab text-[11px] uppercase tracking-widest text-[#38E5D4]">
                  {selected.category}
                </span>
                <h3 className="font-display text-2xl text-[#EAE6DC] mt-1">{selected.title}</h3>
                <p className="text-xs text-[#D89B48]">{selected.subtitle}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="btn-stone text-xs">
                Kembali ke Daftar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
              {selected.image && (
                <div className="sm:col-span-4 border border-[#EAE6DC]/15 bg-[#131816] p-3 flex items-center justify-center">
                  <img
                    src={selected.image}
                    alt={selected.title}
                    className="max-h-64 w-auto object-contain"
                  />
                </div>
              )}
              <div className={`${selected.image ? "sm:col-span-8" : "sm:col-span-12"} space-y-3`}>
                <p className="text-sm text-[#EAE6DC] leading-relaxed">{selected.detail}</p>
                {selected.statsSummary && (
                  <p className="font-mono-tab text-xs p-2.5 border border-[#EAE6DC]/12 bg-[#131816] text-[#38E5D4]">
                    {selected.statsSummary}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : loading ? (
          <div className="py-12 text-center text-sm text-[#9CA397]">Membuka gulungan lontar...</div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#9CA397]">Tidak ada catatan yang cocok dengan pencarian.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {items.map((entry) => {
              const openEntry = isUnlocked(entry.id);
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => openEntry && setSelected(entry)}
                  disabled={!openEntry}
                  className={`text-left p-4 border transition-colors flex flex-col justify-between gap-3 min-h-[168px] ${
                    openEntry
                      ? "border-[#EAE6DC]/18 bg-[#0A0D0C] hover:border-[#38E5D4]/60 cursor-pointer"
                      : "border-[#EAE6DC]/10 bg-[#0A0D0C]/55 opacity-65 cursor-not-allowed"
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono-tab uppercase">
                      <span className="text-[#38E5D4]">{entry.category}</span>
                      <span className={openEntry ? "text-[#9CA397]" : "text-[#D89B48]"}>
                        {openEntry ? "TERBUKA" : "TERKUNCI"}
                      </span>
                    </div>
                    <h3 className="font-display text-base text-[#EAE6DC]">
                      {openEntry ? entry.title : "Entri Belum Terungkap"}
                    </h3>
                    <p className="text-xs text-[#9CA397] line-clamp-3">
                      {openEntry
                        ? entry.summary
                        : "Jelajahi node Peta Geger Pratala dan hadapi penghuni Lorong untuk membuka catatan ini."}
                    </p>
                  </div>
                  {openEntry && (
                    <span className="text-xs font-semibold text-[#38E5D4]">Baca Selengkapnya</span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {!selected && total > limit && (
          <div className="flex items-center justify-between pt-2 border-t border-[#EAE6DC]/12 text-xs">
            <span className="font-mono-tab text-[#9CA397]">
              Menampilkan {offset + 1}–{Math.min(total, offset + limit)} dari {total} entri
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
