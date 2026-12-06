# Product Requirements Document (PRD): Cakrawala: Pawang Lorong

================================================================================
ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)
================================================================================

## 1. Nama Projek & Problem Statement
- **Nama Projek:** Cakrawala: Pawang Lorong
- **Genre:** Turn-Based Tactical Solo Raid RPG — Dark Fantasy Nusantara (Web App Full-Stack)
- **Domain Target:** `cakrawalalorong.vercel.app` (cek ketersediaan & konfirmasi saat fase deploy)
- **Problem Statement:** Pemain dan penggemar RPG taktis membutuhkan pengalaman web game bernuansa dark fantasy Nusantara yang autentik—menggabungkan kedalaman mekanik manajemen batin (*Waskita*) dan pertempuran taktis berbasis giliran, progresi cerita Chapter 1 dari Padepokan Karanganyar hingga Candi Karangasem, serta penyimpanan progres aman di cloud (Neon PostgreSQL) maupun mode tamu instan tanpa hambatan registrasi.

## 2. Peran Pengguna (User Roles)
1. **Pawang Terdaftar (Authenticated Player):**
   - Mendaftar & masuk menggunakan Email + Username + Password (tersimpan di Neon PostgreSQL).
   - Mengelola hingga 3 Save Slot Raid di cloud, melanjutkan checkpoint terakhir (*Continue*), melakukan upgrade di Padepokan, berdagang dengan Nyai Sumi, membuka entri Kompendium/Codex bertahap, mengatur Audio/Visual/Gameplay Settings, dan mencatat rekor di *Hall of Pawang* saat menaklukkan Ratu Ambar Sari.
2. **Pawang Tamu (Guest / Local Mode):**
   - Langsung bermain tanpa login/registrasi; progres tersimpan otomatis di `localStorage` perangkat (beserta opsi mendaftar/sinkron ke cloud kapan saja agar save tidak hilang).

## 3. Arsitektur & Lingkungan Kerja
- **Mode Eksekusi:** Full Otomatis oleh Antigravity (dengan kabar & panduan PowerShell bila ada tahap CLI/OAuth yang memerlukan tindakan user).
- **Target Perangkat:** Responsif Keduanya — Desktop (papan taktis lebar, timeline inisiatif, HUD samping) & Mobile HP (tata letak jempol ringkas, *Command Deck* bawah, menu overflow rapi).
- **Tech Stack:**
  - **Frontend & Backend:** Next.js (App Router, TypeScript) + Tailwind CSS + GSAP + Lenis + Custom Canvas/WebGL Fog & Sigil Shader + Web Audio API Procedural Soundscape.
  - **Database:** Neon PostgreSQL (`aws-ap-southeast-1` Singapore) + Drizzle ORM (`@neondatabase/serverless`, `drizzle-orm`, `drizzle-kit`).
  - **Auth & Security:** Session cookie HTTP-only bertanda tangan HMAC-SHA256 + password hashing `crypto.scryptSync` + validasi/sanitasi input di seluruh API route.
  - **Deployment:** GitHub + Vercel (`cakrawalalorong.vercel.app`).
- **Struktur Modular:**
  - `src/app/` — Halaman & Route Handlers API (`/api/auth/*`, `/api/saves/*`, `/api/codex`, `/api/leaderboard`, `/api/settings`, `/api/health`).
  - `src/db/` — `index.ts` & `schema.ts` (skema PostgreSQL Drizzle).
  - `src/game/` — Engine inti terpisah dari UI: `types.ts`, `lore-data.ts`, `combat-engine.ts`, `map-nodes.ts`, `audio-engine.ts`.
  - `src/components/` — Komponen modular (`SplashScreen`, `LoginGate`, `MainMenu`, `PadepokanHub`, `TacticalMap`, `CombatArena`, `DialogModal`, `CodexDrawer`, `PauseMenu`, `SettingsModal`, `RaidSummary`, `LorongAtmosphere`).
  - `public/assets/` — Aset visual konsep resmi (Raka Casual, Raka Combat, Ki Wira, Pramoedya, Nyai Sumi, Kadal Air Bermata Tiga, Buzzer Rawa, Prajurit Lumut, Ratu Ambar Sari, Peta Geger Pratala).

## 4. Alur Kerja Aplikasi (User Flow)
1. **Splash Screen:** Animasi logo *CAKRAWALA: PAWANG LORONG* dengan kabut tipis, pendaran Rajah Lorong, dan tombol *Skip* / klik untuk lewati.
2. **Login Gate (Autentikasi):**
   - Tab *Masuk* (Email & Password, Show/Hide Password, pemulihan/reset hint lokal yang aman), Tab *Daftar Akun Baru* (Username Pawang, Email, Password + validasi), dan tombol cepat *Main Sebagai Tamu (Guest Mode)*.
3. **Menu Utama (Main Menu):**
   - Latar siluet Padepokan Karanganyar & Candi Karangasem berkabut + Rajah interaktif.
   - Navigasi: **Lanjutkan (Continue)** (menampilkan ringkasan Chapter, lokasi, HP/Waskita terakhir), **Mulai Raid Baru** (pilih slot 1–3 & tingkat kesulitan: *Biasa*, *Satria*, *Tulah*), **Padepokan & Persiapan**, **Kompendium / Jurnal Lorong**, **Hall of Pawang** (Leaderboard), **Pengaturan**, **Keluar / Ganti Akun**.
4. **Loop Gameplay Chapter 1 (Solo Raid):**
   - **Padepokan Karanganyar (Safe Hub):** Raka tampil dalam *Real World / Padepokan Casual* stance. Pemain berbicara dengan **Ki Wira** (upgrade Keris Pusaka & penguatan Rajah Lorong), mengecek intel dari **Pramoedya**, mengatur loadout Mustika & Ramuan, lalu berangkat.
   - **Peralihan Dimensi (Kali Wening & Jalan Lorong):** Transisi visual & audio (*Reality Shift*) mengubah Raka ke *Pawang Combat Stance* dengan iket kepala, rompi berukir, keris, dan Rajah lengan berpendar cyan.
   - **Navigasi Peta Taktis:** Peta interaktif berbasis node di atas ilustrasi *Geger Pratala* dengan status node (`Unexplored`, `Scouted`, `Cleared`, `Corrupted`), Fog of War, penanda pemain/musuh/NPC, serta node strategis:
     1. `padepokan-karanganyar` (Safe Hub)
     2. `kali-wening` (Transition & Approach — Event Pramoedya)
     3. `jalan-lorong` (First Skirmish — Kadal Air Bermata Tiga)
     4. `rawa-belantara` (Branching Swamp — Encounter Kadal Air + Buzzer Rawa & node dagang **Nyai Sumi**)
     5. `ambang-candi` (Mid-Raid Chokepoint — Prajurit Lumut + Buzzer Rawa + hazard genangan/kabut korosi)
     6. `gerbang-utama-candi` (Inner Chokepoint — Prajurit Lumut Veteran + Kadal Air + pengisian Mustika)
     7. `telaga-mustika` (Boss Arena Candi Karangasem — **Ratu Ambar Sari** multi-fase)
   - **Pertarungan Taktis Berbasis Giliran (Turn-Based Combat):**
     - Bar Inisiatif / Turn Order dinamis.
     - Dua bar vital terpisah: **HP Fisik** & **Waskita (Kejernihan Batin)** dengan ambang Tinggi (>=70%), Menengah (35–69%), Kritis (<35%).
     - Aksi Raka: *Serang Keris* (kombo/presisi), *Silat / Tangkis* (parry, counter, pindah posisi kering/tinggi), *Rajah Lorong* (menekan korosi, memurnikan debuff, armor break), *Item / Mustika* (ramuan penawar racun/bleed/pemulih), serta 2 aksi khusus saat Waskita kritis/strategis: **Buka Lorong** (Overdrive damage tinggi + risiko kenaikan Tulah/korosi) & **Tapa Brata** (Channel pemulihan Waskita + rentan interupsi).
     - Status Effects: `Bleed`, `Poison/Blind`, `MossArmor`, `Tulah/Korosi`, `HighGround`, `ParryStance`.
     - Boss Multi-Fase (Ratu Ambar Sari): Fase 1 (Pengendali Telaga Keruh & Sulur Berduri), Fase 2 (<55% HP — Kutukan Teratai Gelap & Gelombang Korosi Waskita).
   - **Pause Menu (Tombol Pause / ESC):** Resume, Ringkasan Status Raid, Peta Taktis, Tas & Mustika, Pengaturan, Mundur ke Padepokan / Menu Utama (dengan modal konfirmasi).
   - **Layar Akhir Raid (Victory / Defeat / Retreat):** Ringkasan statistik giliran, reward Mustika/Rajah, pencatatan otomatis ke *Hall of Pawang* (saat Victory), opsi Coba Ulang Checkpoint atau Kembali ke Padepokan.

## 5. Desain Basis Data (Neon PostgreSQL — Drizzle ORM)
Semua tabel memakai penamaan bersih (`camelCase` di Drizzle / `snake_case` di Postgres), non-destruktif, dan dilengkapi generator ID sekuensial `PREFIX-YYYYMM-XXX` di backend (`MAX + 1` di dalam transaksi):

1. **`players`**
   - `id` (serial PK), `pawangCode` (text unique, mis. `PWG-202612-001`), `username` (text), `email` (text unique), `passwordHash` (text), `createdAt` (timestamp).
2. **`sessions`**
   - `id` (serial PK), `playerId` (integer FK -> `players.id`), `tokenHash` (text unique), `expiresAt` (timestamp), `createdAt` (timestamp).
3. **`saveSlots`**
   - `id` (serial PK), `raidCode` (text unique, mis. `RAID-202612-001`), `playerId` (integer FK -> `players.id`), `slotNumber` (integer 1..3), `pawangAlias` (text), `chapter` (integer default 1), `difficulty` (text), `currentNodeId` (text), `rakaHp` (integer), `rakaMaxHp` (integer), `rakaWaskita` (integer), `rakaMaxWaskita` (integer), `kerisLevel` (integer), `rajahLevel` (integer), `kuping` (integer — mata uang), `stance` (text), `inventoryJson` (jsonb), `relicsJson` (jsonb), `mapStateJson` (jsonb), `codexUnlockedJson` (jsonb), `turnCount` (integer), `status` (text), `updatedAt` (timestamp).
4. **`hallOfPawang`**
   - `id` (serial PK), `recordCode` (text unique, mis. `HALL-202612-001`), `playerId` (integer nullable FK), `pawangName` (text), `difficulty` (text), `totalTurns` (integer), `remainingHp` (integer), `remainingWaskita` (integer), `kerisLevel` (integer), `rajahLevel` (integer), `score` (integer), `clearedAt` (timestamp).
5. **`playerSettings`**
   - `id` (serial PK), `playerId` (integer unique FK -> `players.id`), `masterVolume` (integer 0..100), `bgmVolume` (integer 0..100), `sfxVolume` (integer 0..100), `isMuted` (boolean), `visualQuality` (text), `particlesEnabled` (boolean), `screenShake` (boolean), `textSpeed` (text), `confirmRiskyActions` (boolean), `updatedAt` (timestamp).

## 6. Aturan Validasi, Keamanan & Standar Teknis
- **Penomoran Sekuensial Otomatis:** `PWG-YYYYMM-XXX`, `RAID-YYYYMM-XXX`, `HALL-YYYYMM-XXX` dihitung di backend menggunakan `MAX` nomor urut pada bulan berjalan + transaksi DB untuk mencegah tabrakan.
- **Backend Search, Filter & Pagination:** Endpoint `/api/codex` (pencarian & filter kategori Lore/Karakter/Bestiary/Lokasi dengan `limit` & `offset`) dan `/api/leaderboard` (filter `difficulty`, pencarian nama Pawang, `limit` & `offset`) dijalankan murni di backend (query SQL Drizzle + pagination).
- **Client-Side In-Memory Cache:** Perpindahan antar tab Menu Utama / Padepokan / Kompendium / Leaderboard menyimpan state hasil fetch di memori klien sehingga instan tanpa loading berulang, dilengkapi tombol sinkronisasi ulang (*Segarkan Data*).
- **Zero Hardcoded Secret:** `DATABASE_URL` dan `SESSION_SECRET` hanya di `.env.local` (lokal) dan Vercel Environment Variables (produksi), masuk `.gitignore`.
- **Sanitasi Input & Konfirmasi Aksi Berisiko:** Validasi email, panjang password min. 6 karakter, sanitasi XSS teks username, serta modal konfirmasi saat *Buka Lorong* (jika opsi konfirmasi aktif) atau *Mundur ke Menu Utama*.
- **Kepatuhan Audio & Grafis:** Web Audio API hanya mulai berbunyi setelah interaksi klik pertama pengguna (patuh autoplay policy browser) dan mengikuti `Settings`; animasi berat/partikel kabut otomatis berhenti jika `prefers-reduced-motion` aktif atau `Visual Quality = Minimal`.

## 7. Rencana Antarmuka (UI / UX)
- **Estetika:** Nusantara Dark Fantasy Craft — tipografi *Cinzel* (aksen prasasti candi), *Host Grotesk* (keterbacaan tinggi HUD & narasi), *JetBrains Mono* (angka tabular HP/Waskita/Turn).
- **Komponen Utama:**
  1. **Splash Screen & Login Gate:** Visual gerbang Lorong berkabut + kartu autentikasi bersih tanpa emoji berlebihan, ikon SVG kustom (Keris, Sigil Rajah, Perisai Silat, Botol Jamu/Ramuan).
  2. **Main Menu:** Komposisi poster hero dengan latar siluet Candi Karangasem, ringkasan save aktif untuk *Continue*, dan akses langsung Kompendium/Leaderboard/Settings.
  3. **Padepokan Hub:** Potret Raka Casual, dialog interaktif Ki Wira (upgrade Keris & Rajah) & Pramoedya (briefing jalur), dan *Loadout Rack* (Jimat/Mustika & Ramuan).
  4. **Tactical Raid Map:** Peta ilustrasi Geger Pratala interaktif dengan node status (`Unexplored`, `Scouted`, `Cleared`, `Corrupted`), penanda bahaya creep/boss, dan event Nyai Sumi Trade Modal.
  5. **Combat Arena HUD:**
     - Atas: Timeline Turn Order + Lokasi & Efek Lingkungan (Kabut Korosi / Tanah Kering).
     - Tengah: Panggung pertarungan dengan potret full-body Raka Combat Stance vs musuh/boss, animasi dampak serangan & float damage numbers.
     - Bawah: Dual Vital Bar (HP & Waskita dengan zona kritis berpendar), Status Icons (Bleed, Poison/Blind, MossArmor, Tulah), dan **Action Command Deck** responsif (ramah mouse desktop & jempol HP).
  6. **Kompendium / Jurnal Lorong:** Pencarian & filter kategori (Lore, Tokoh, Bestiary, Peta) dengan entri terkunci/terbuka progresif.
  7. **404 Page (`not-found.tsx`):** Halaman "Retakan Lorong Tidak Dikenal" bertema konsisten dengan tombol kembali ke Padepokan.

## 8. Kriteria Pengujian (Acceptance Checklist)
- [ ] Splash screen tampil halus & bisa di-skip; Login Gate mendukung Register, Login Email+Password (tersimpan di Neon), dan Guest Mode (LocalStorage).
- [ ] Main Menu: *Continue*, *New Raid* (pilih slot & kesulitan), *Padepokan*, *Kompendium* (search/filter/pagination backend), *Hall of Pawang* (search/filter/pagination backend), *Settings* (Audio/Visual/Gameplay/Akun), *Logout* berfungsi penuh.
- [ ] Alur Chapter 1 lengkap: Padepokan Karanganyar (Ki Wira & Pramoedya) -> Kali Wening -> Jalan Lorong -> Rawa Belantara (creep + Nyai Sumi shop) -> Ambang Candi -> Gerbang Utama -> Telaga Mustika (Boss Ratu Ambar Sari multi-fase).
- [ ] Mekanik Waskita (Tinggi/Menengah/Kritis), *Buka Lorong*, *Tapa Brata*, *Keris*, *Silat*, *Rajah Lorong*, *Item/Mustika*, serta status `Bleed`, `Poison/Blind`, `MossArmor`, `Tulah` berjalan akurat secara matematis.
- [ ] Pause Menu (`ESC` / tombol Pause) bisa dibuka kapan saja saat eksplorasi & combat, termasuk modal konfirmasi mundur.
- [ ] Layar akhir *Victory / Defeat / Retreat* tampil sesuai kondisi dan menyimpan skor kemenangan ke *Hall of Pawang* di Neon PostgreSQL.
- [ ] Responsif mulus di Desktop (1440px) & Mobile (390px) tanpa overflow horizontal, lolos `npm run build` tanpa error, serta siap diaudit `/jury` atas izin user.

================================================================================
ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
================================================================================
- **Status Arsitektur Aktif:** LIVE di Produksi — `https://cakrawalalorong.vercel.app` (Vercel) + Repository GitHub Publik `https://github.com/infoguruwebid/cakrawalalorong` + Neon PostgreSQL `cakrawala-pawang-lorong-db` (`aws-ap-southeast-1` Singapore). Lolos `eslint` (0 errors), `next build`, `/api/health` (`200 OK`), dan diaudit `/jury` Pass 3 (Critic 6.7 / Jury Estimate ~7.8).
- **Skema Database Terkini (Live di Neon `cakrawala-pawang-lorong-db`):** `players`, `sessions`, `save_slots`, `hall_of_pawang`, `player_settings` telah di-push via `drizzle-kit push --force`.
- **Logika Bisnis & Formula Inti:**
  - *Waskita Tier:* `>= 70%` (Waskita Tinggi: +8% akurasi & peluang kritikal 35%), `35–69%` (Stabil), `< 35%` (Kritis: -16% akurasi, memicu urgensi *Tapa Brata* & *Buka Lorong*).
  - *Boss Multi-Fase:* Ratu Ambar Sari masuk Fase 2 saat HP <= 55% dan membuka skill *Kutukan Teratai Gelap*.
  - *ID Sekuensial:* `PWG-YYYYMM-XXX`, `RAID-YYYYMM-XXX`, `HALL-YYYYMM-XXX`.
- **Log Pembaruan Resmi:**
  - `v1.0` — Implementasi penuh Splash Screen, Login Gate (Email/Password Neon + Guest Mode), Main Menu, Padepokan Hub (Ki Wira Tempa/Rajah & Pramoedya Intel), Peta Taktis Geger Pratala (7 Node + Nyai Sumi Shop), Turn-Based Combat Arena (Waskita, Keris, Silat, Rajah Lorong, Tapa Brata, Buka Lorong, Status Effects), Kompendium & Hall of Pawang (backend search/filter/pagination + client cache), Settings Audio/Visual/Gameplay, Pause Menu, Victory/Defeat Summary, dan Web Audio API Procedural Nusantara Soundscape.
  - `v1.1` — Optimasi `/awwwards` & `/jury`: tambah rute publik `/kompendium`, panggung hero terbuka, optimasi PNG transparan, dan scorecard resmi di `.jury/cakrawalalorong.vercel.app/scorecard.md`.
