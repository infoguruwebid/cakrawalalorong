"use client";

import Image from "next/image";
import { useState } from "react";
import type { PlayerProfile, PlayerSettings } from "@/game/types";
import { RajahSigilIcon } from "./NusantaraIcons";
import { audioEngine } from "@/game/audio-engine";

interface Props {
  onSuccess: (player: PlayerProfile, settings?: PlayerSettings) => void;
}

export function LoginGate({ onSuccess }: Props) {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    audioEngine.playSfx("click");

    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = tab === "login" ? { email, password } : { username, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Terjadi kendala saat autentikasi.");
        return;
      }
      onSuccess(data.player, data.settings);
    } catch {
      setError("Koneksi terputus. Periksa jaringan Anda atau mainkan Mode Tamu.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuest = () => {
    audioEngine.playSfx("click");
    audioEngine.startAmbient("hub");
    onSuccess({
      id: 0,
      pawangCode: "TAMU-LOKAL",
      username: "Raka (Tamu)",
      email: "tamu@padepokan.lokal",
      isGuest: true,
    });
  };

  return (
    <section className="relative z-10 min-h-dvh flex flex-col items-center justify-center px-4 py-8 sm:px-6 gap-6">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Visual Hero Plate */}
        <div className="lg:col-span-5 stone-panel p-6 flex flex-col justify-between overflow-hidden min-h-[260px]">
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono-tab uppercase tracking-widest text-[#38E5D4]">
              <RajahSigilIcon className="w-4 h-4" />
              <span>Gerbang Padepokan</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl text-[#EAE6DC] leading-tight">
              Cakrawala: Pawang Lorong
            </h1>
            <p className="text-sm text-[#9CA397]">
              Masuk untuk menyimpan progres raid dan rekor Hall of Pawang di cloud, atau langsung turun ke rawa sebagai Tamu.
            </p>
          </div>

          <div className="relative mt-6 flex items-end justify-center h-56 sm:h-64">
            <div
              className="absolute inset-x-4 bottom-0 h-32 rounded-full blur-2xl opacity-35"
              style={{ background: "radial-gradient(circle, #38E5D4 0%, transparent 70%)" }}
            />
            <Image
              src="/assets/characters/raka-combat.png"
              alt="Raka Sang Pawang Lorong dalam kuda-kuda silat"
              width={492}
              height={640}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1024px) 220px, 260px"
              className="relative z-10 h-full w-auto object-contain animate-float-slow drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
            />
          </div>
        </div>

        {/* Auth Form Panel */}
        <div className="lg:col-span-7 stone-panel p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div className="flex border-b border-[#EAE6DC]/15 gap-3">
              <button
                type="button"
                onClick={() => {
                  setTab("login");
                  setError(null);
                }}
                className={`nav-draw pb-3 px-2 text-sm font-semibold transition-transform hover:-translate-y-0.5 min-h-[44px] border-b-2 ${
                  tab === "login"
                    ? "border-[#38E5D4] text-[#38E5D4]"
                    : "border-transparent text-[#9CA397] hover:text-[#EAE6DC]"
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("register");
                  setError(null);
                }}
                className={`nav-draw pb-3 px-2 text-sm font-semibold transition-transform hover:-translate-y-0.5 min-h-[44px] border-b-2 ${
                  tab === "register"
                    ? "border-[#38E5D4] text-[#38E5D4]"
                    : "border-transparent text-[#9CA397] hover:text-[#EAE6DC]"
                }`}
              >
                Daftar Pawang Baru
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 border border-[#E05A52]/60 bg-[#E05A52]/10 text-sm text-[#EAE6DC]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === "register" && (
                <div className="space-y-1.5">
                  <label htmlFor="pawang-username" className="block text-xs uppercase tracking-wider text-[#9CA397]">
                    Nama Panggilan Pawang
                  </label>
                  <input
                    id="pawang-username"
                    type="text"
                    required
                    minLength={3}
                    maxLength={28}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: Raka Karangasem"
                    className="w-full min-h-[44px] px-3.5 bg-[#0A0D0C] border border-[#EAE6DC]/20 text-[#EAE6DC] placeholder:text-[#9CA397]/50 focus:border-[#38E5D4] focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="pawang-email" className="block text-xs uppercase tracking-wider text-[#9CA397]">
                  Alamat Email
                </label>
                <input
                  id="pawang-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pawang@nusantara.id"
                  className="w-full min-h-[44px] px-3.5 bg-[#0A0D0C] border border-[#EAE6DC]/20 text-[#EAE6DC] placeholder:text-[#9CA397]/50 focus:border-[#38E5D4] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pawang-password" className="block text-xs uppercase tracking-wider text-[#9CA397]">
                    Kata Sandi
                  </label>
                  {tab === "login" && (
                    <button
                      type="button"
                      onClick={() => setShowForgot((v) => !v)}
                      className="btn-stone text-xs px-2.5 py-1 min-h-[30px] text-[#38E5D4] border-[#38E5D4]/30"
                    >
                      Lupa Sandi?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    id="pawang-password"
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full min-h-[44px] px-3.5 pr-24 bg-[#0A0D0C] border border-[#EAE6DC]/20 text-[#EAE6DC] placeholder:text-[#9CA397]/50 focus:border-[#38E5D4] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="btn-stone absolute right-1.5 px-2.5 py-1 text-xs min-h-[32px]"
                  >
                    {showPass ? "Tutup" : "Lihat"}
                  </button>
                </div>
              </div>

              {showForgot && tab === "login" && (
                <div className="p-3 border border-[#D89B48]/40 bg-[#D89B48]/10 text-xs text-[#EAE6DC]">
                  Untuk keamanan tanpa pelacakan pihak ketiga, akun baru dapat langsung dibuat di tab Daftar atau mainkan Mode Tamu di bawah tanpa perlu login.
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn-seal w-full text-sm uppercase tracking-wider"
              >
                {loading
                  ? "Menghubungkan ke Padepokan..."
                  : tab === "login"
                  ? "Masuk & Muat Cloud Save"
                  : "Daftar & Mulai Raid"}
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-[#EAE6DC]/12 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#9CA397]">
              <span>Ingin langsung mencoba pertarungan Chapter 1?</span>
              <span className="font-mono-tab">Simpan Lokal</span>
            </div>
            <button
              type="button"
              onClick={handleGuest}
              className="btn-stone btn-seal-amber w-full text-sm justify-between"
            >
              <span>Main Sebagai Tamu (Guest / Local Mode)</span>
              <span className="font-mono-tab text-xs text-[#D89B48]">INSTAN</span>
            </button>
          </div>
        </div>
      </div>

      {/* Substantive Lore & Feature Synopsis (SSR Readable + Usability Context) */}
      <div className="w-full max-w-4xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="p-4 border border-[#EAE6DC]/12 bg-[#131816]/85 space-y-1">
          <h2 className="font-display text-sm text-[#38E5D4]">Geger Pratala</h2>
          <p className="text-[#9CA397]">
            Retakan dimensi memuntahkan kabut korosi dari rawa menuju reruntuhan Candi Karangasem.
          </p>
        </div>
        <div className="p-4 border border-[#EAE6DC]/12 bg-[#131816]/85 space-y-1">
          <h2 className="font-display text-sm text-[#D89B48]">Keseimbangan Waskita</h2>
          <p className="text-[#9CA397]">
            Kelola ketahanan batin terpisah dari HP fisik. Gunakan Tapa Brata atau risiko Buka Lorong.
          </p>
        </div>
        <div className="p-4 border border-[#EAE6DC]/12 bg-[#131816]/85 space-y-1">
          <h2 className="font-display text-sm text-[#EAE6DC]">Solo Raid Taktis</h2>
          <p className="text-[#9CA397]">
            Tempa keris bersama Ki Wira, susuri 7 node peta, dan hadapi Ratu Ambar Sari di Telaga Mustika.
          </p>
        </div>
      </div>
    </section>
  );
}
