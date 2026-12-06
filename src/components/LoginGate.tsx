"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PlayerProfile, PlayerSettings } from "@/game/types";
import { RajahSigilIcon, ScrollCodexIcon } from "./NusantaraIcons";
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
    <div className="relative z-10 min-h-dvh flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-8 max-w-6xl mx-auto gap-8">
      {/* Top Bar with real crawlable navigation */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE6DC]/15 pb-3">
        <div className="inline-flex items-center gap-2 text-xs font-mono-tab uppercase tracking-widest text-[#38E5D4]">
          <RajahSigilIcon className="w-4 h-4" />
          <span>Gerbang Padepokan Karanganyar</span>
        </div>
        <nav aria-label="Tautan Publik" className="flex items-center gap-4 text-xs sm:text-sm">
          <Link href="/kompendium" className="btn-stone py-1.5 px-3 min-h-[36px] text-xs">
            <ScrollCodexIcon className="w-4 h-4 text-[#D89B48]" />
            <span>Kompendium & Bestiary</span>
          </Link>
        </nav>
      </header>

      {/* Main Split Stage: Open Atmospheric Composition + Auth Gate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left: Open Stage (No heavy rectangle box — blended directly with Rajah & Map atmosphere) */}
        <div className="lg:col-span-6 relative flex flex-col justify-between space-y-6">
          <div className="space-y-3 relative z-10">
            <p className="font-mono-tab text-xs uppercase tracking-[0.22em] text-[#D89B48]">
              Turn-Based Tactical Solo Raid RPG
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl tracking-tight text-[#EAE6DC] leading-[0.94]">
              Cakrawala:
              <span className="block text-[#38E5D4] mt-1">Pawang Lorong</span>
            </h1>
            <p className="text-sm sm:text-base text-[#ADB5A8] max-w-md leading-relaxed">
              Masuk untuk menyimpan progres raid dan rekor Hall of Pawang di cloud, atau langsung turun menembus rawa Geger Pratala sebagai Tamu.
            </p>
          </div>

          <div className="relative flex items-end justify-center h-64 sm:h-80 overflow-hidden border-y border-[#EAE6DC]/12 py-3">
            {/* Subtle Map Backdrop */}
            <Image
              src="/assets/maps/map-geger-pratala.jpg"
              alt=""
              width={620}
              height={1300}
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-luminosity scale-105"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 60%, rgba(56, 229, 212, 0.22) 0%, rgba(10, 13, 12, 0.85) 72%)",
              }}
            />
            <Image
              src="/assets/characters/raka-combat.png"
              alt="Raka Sang Pawang Lorong dalam kuda-kuda silat"
              width={492}
              height={640}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 1024px) 220px, 280px"
              className="relative z-10 h-full w-auto object-contain animate-float-slow drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)]"
            />
          </div>
        </div>

        {/* Right: Auth Panel */}
        <div className="lg:col-span-6 stone-panel p-5 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            <div role="tablist" aria-label="Pilihan Akses Akun" className="grid grid-cols-2 gap-2">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "login"}
                onClick={() => {
                  setTab("login");
                  setError(null);
                }}
                className={`btn-stone text-xs sm:text-sm font-semibold min-h-[44px] ${
                  tab === "login"
                    ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                    : "text-[#ADB5A8]"
                }`}
              >
                Masuk Akun
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "register"}
                onClick={() => {
                  setTab("register");
                  setError(null);
                }}
                className={`btn-stone text-xs sm:text-sm font-semibold min-h-[44px] ${
                  tab === "register"
                    ? "border-[#38E5D4] bg-[#38E5D4]/15 text-[#38E5D4]"
                    : "text-[#ADB5A8]"
                }`}
              >
                Daftar Pawang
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
                  <label htmlFor="pawang-username" className="block text-xs uppercase tracking-wider text-[#ADB5A8]">
                    Nama Panggilan Pawang
                  </label>
                  <input
                    id="pawang-username"
                    aria-label="Nama Panggilan Pawang"
                    type="text"
                    required
                    minLength={3}
                    maxLength={28}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: Raka Karangasem"
                    className="w-full min-h-[44px] px-3.5 bg-[#0A0D0C] border border-[#EAE6DC]/25 text-[#EAE6DC] placeholder:text-[#ADB5A8]/65 focus:border-[#38E5D4] focus:outline-none"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="pawang-email" className="block text-xs uppercase tracking-wider text-[#ADB5A8]">
                  Alamat Email
                </label>
                <input
                  id="pawang-email"
                  aria-label="Alamat Email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="pawang@nusantara.id"
                  className="w-full min-h-[44px] px-3.5 bg-[#0A0D0C] border border-[#EAE6DC]/25 text-[#EAE6DC] placeholder:text-[#ADB5A8]/65 focus:border-[#38E5D4] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="pawang-password" className="block text-xs uppercase tracking-wider text-[#ADB5A8]">
                    Kata Sandi
                  </label>
                  {tab === "login" && (
                    <button
                      type="button"
                      onClick={() => setShowForgot((v) => !v)}
                      className="btn-stone text-xs px-2.5 py-1 min-h-[32px] text-[#38E5D4] border-[#38E5D4]/35 whitespace-nowrap"
                    >
                      Lupa Sandi?
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <input
                    id="pawang-password"
                    aria-label="Kata Sandi"
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 6 karakter"
                    className="w-full min-h-[44px] px-3.5 pr-20 bg-[#0A0D0C] border border-[#EAE6DC]/25 text-[#EAE6DC] placeholder:text-[#ADB5A8]/65 focus:border-[#38E5D4] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    className="btn-stone absolute right-1.5 px-2.5 py-1 text-xs min-h-[32px] whitespace-nowrap"
                  >
                    {showPass ? "Tutup" : "Lihat"}
                  </button>
                </div>
              </div>

              {showForgot && tab === "login" && (
                <div className="p-3 border border-[#D89B48]/40 bg-[#D89B48]/10 text-xs text-[#EAE6DC]">
                  Untuk keamanan tanpa pelacakan pihak ketiga, akun baru dapat langsung dibuat di tab Daftar Pawang atau mainkan Mode Tamu di bawah tanpa perlu login.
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

          <div className="pt-4 border-t border-[#EAE6DC]/15 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs text-[#ADB5A8]">
              <span>Langsung mencoba pertarungan Chapter 1?</span>
              <span className="font-mono-tab whitespace-nowrap">Simpan Lokal</span>
            </div>
            <button
              type="button"
              onClick={handleGuest}
              className="btn-seal btn-seal-amber w-full text-sm justify-between"
            >
              <span>Main Sebagai Tamu</span>
              <span className="font-mono-tab text-xs text-[#D89B48] whitespace-nowrap">MODE LOKAL</span>
            </button>
          </div>
        </div>
      </div>

      {/* Asymmetric Lontar Strip (Replaces 3 uniform boxes) */}
      <footer className="border-t border-[#EAE6DC]/15 pt-5 grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
        <div className="md:col-span-4 space-y-1">
          <span className="font-mono-tab text-[#38E5D4]">01 · GEGER PRATALA</span>
          <p className="text-[#ADB5A8]">
            Kabut korosi rawa merembes menuju Candi Karangasem, memunculkan mutasi Kadal Air, Buzzer Rawa, dan Prajurit Lumut.
          </p>
        </div>
        <div className="md:col-span-4 space-y-1">
          <span className="font-mono-tab text-[#D89B48]">02 · ILMU WASKITA</span>
          <p className="text-[#ADB5A8]">
            Kejernihan batin terpisah dari HP fisik. Pulihkan fokus dengan Tapa Brata atau lepaskan Buka Lorong berisiko Tulah.
          </p>
        </div>
        <div className="md:col-span-4 space-y-1">
          <span className="font-mono-tab text-[#EAE6DC]">03 · TELAGA MUSTIKA</span>
          <p className="text-[#ADB5A8]">
            Tempa keris bersama Ki Wira, berdagang dengan Nyai Sumi, dan taklukkan Ratu Ambar Sari dalam duel dua fase.
          </p>
        </div>
      </footer>
    </div>
  );
}
