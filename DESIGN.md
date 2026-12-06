# DESIGN.md — Cakrawala: Pawang Lorong

## Phase 0: Brief
- **Subject:** *Cakrawala: Pawang Lorong* — Turn-Based Tactical Solo Raid RPG (Chapter 1: Ambang Candi Karangasem) with cloud save, compendium, and Hall of Pawang leaderboard.
- **Audience:** Tactical RPG players, Indonesian dark fantasy enthusiasts, desktop & mobile web gamers.
- **Job:** Deliver an immediately playable, atmospheric, readable tactical raid experience from login/guest gate through Padepokan preparation, swamp-temple node traversal, and the multi-phase boss fight against Ratu Ambar Sari.
- **Assets Provided:** 8 official concept illustrations (Raka Casual, Raka Combat Stance, Ki Wira, Pramoedya, Nyai Sumi, Creep Bestiary sheet, Ratu Ambar Sari, Geger Pratala illustrated map).
- **Language:** Bahasa Indonesia (authentic Nusantara dark fantasy tone, clean tabular numbers, zero generic AI copy).

## Phase 1: Concept Generation (3 Territories)
1. **Material/Artifact — *Lontar & Rajah Penjaga Batas* (Picked):**
   - *Idea:* The entire web app behaves like an active **Rajah Lorong & Threshold Seal**—stone-carved borders, subtle cyan energy veins, and mist density respond directly to the player's current **Waskita** (spiritual clarity) and realm state (grounded Padepokan vs corroded Lorong).
   - *Anchor:* Raka's glowing cyan Rajah Lorong on his forearm that reacts to Waskita and seals dimensional rifts.
   - *Portability:* 1/5 (inseparable from Pawang Lorong & Waskita mechanics).
   - *Scores:* O 5 / F 5 / Fe 5 / P 1.
2. **Place/Culture — *Terasering & Undakan Candi*:**
   - *Idea:* Stepped stone-terrace bands that descend deeper from sunlit Padepokan terraces into submerged temple depths.
   - *Scores:* O 4 / F 4 / Fe 4 / P 2. (Stolen detail: footer/404 stepped stone motif and depth marker).
3. **Process — *Napas & Kuda-Kuda Pencak*:**
   - *Idea:* Rhythmic stance shifts between breath-holding stillness and sharp strike timing.
   - *Scores:* O 4 / F 4 / Fe 4 / P 3. (Stolen detail: micro-interaction snap easing).

### Concept Card
```
Idea:        A living Threshold Seal interface where stone stillness and glowing cyan Rajah energy respond in real time to Waskita and realm transitions.
Metaphor:    An ancient Javanese stone seal & Pawang's ritual compass separating Padepokan Karanganyar from the corroded Lorong swamp.
Signature:   The Waskita Resonance Driver — a single GSAP-ticked state clock driving WebGL/Canvas mist, glowing Rajah border pulse, and Web Audio harmonics across combat, map, and menus.
Emotion:     Quiet ancestral resolve before stepping into cursed, mist-choked ruins.
Motion verb: Seal & Unveil (carved stone settles heavy; rajah ink pulses and clears).
Screenshot:  Combat Arena or Main Menu framed by weathered temple stone, crisp portrait art, glowing cyan Waskita gauge, and drifting swamp mist.
```

## Phase 2: Art Direction System

### Palette
| Role | Hex | Usage |
|---|---|---|
| `ground` | `#0A0D0C` | Obsidian swamp / deepest telaga backdrop |
| `surface` | `#131816` | Weathered candi andesite panels & cards |
| `surface-elevated` | `#1B221F` | Active command buttons, modal sheets |
| `ink` | `#EAE6DC` | Warm lontar ivory primary text (high contrast) |
| `muted` | `#9CA397` | Mossy stone secondary labels & metadata (passes AA >= 4.5:1) |
| `line` | `rgba(234, 230, 220, 0.14)` | Carved hairline dividers & frame rules |
| `accent` | `#38E5D4` | Glowing cyan Rajah Lorong & active spiritual focus |
| `amber` | `#D89B48` | Ki Wira's mustika stone, keris upgrades, kuping currency |
| `danger` | `#E05A52` | HP loss, Bleed, Tulah corrosion warnings |
| `curtain` | `#060807` | Dimensional transition veil |

### Typography
- **Display:** `Cinzel` (`next/font/google`, weights 600, 700, 800) — carved Javanese-temple monumentality for chapter titles, boss names, and splash headline. Tracking `-0.03em`, leading `0.95`.
- **Body / UI:** `Host Grotesk` (`next/font/google`, weights 400, 500, 600, 700) — crisp modern readability for Indonesian narrative, combat tooltips, and mobile command deck. Body 16px, leading `1.5`.
- **Data / Numbers:** `JetBrains Mono` (`next/font/google`, weights 400, 500, 700) — `font-variant-numeric: tabular-nums` for HP, Waskita, initiative order, damage numbers, and sequential IDs (`RAID-202612-001`).

### Grid, Shape & Motion Language
- **Grid:** 12-column desktop tactical layout (`max-width: 1360px`, gutter `20px`); dedicated 390px mobile vertical stack with sticky bottom thumb Command Deck (`min-height: 44px` tap targets).
- **Shape:** Sharp-chamfered stone corners (`radius: 4px` outer containers, `2px` inner chips) with subtle dual-hairline Nusantara corner brackets (`svg` ornament — zero bloated glassmorphism).
- **Motion Language:** Single easing family `cubic-bezier(0.22, 1, 0.36, 1)` (`power3.out` in GSAP), durations `180ms` (command feedback) to `520ms` (dimensional curtain shift). All continuous motion runs through one GSAP ticker + `LorongAtmosphere` canvas, paused off-screen and disabled under `prefers-reduced-motion` or `visualQuality === 'minimal'`.

### Genericness Test
- *Question:* "If a generic model received this prompt, would it build this?"
- *Correction made:* Avoided generic purple-neon RPG gradients, avoided cluttered card grids filled with emojis, replaced generic stock icons with custom Nusantara vector SVGs (Keris, Sigil Rajah, Caping, Payung), integrated all 8 real user illustrations directly into gameplay & UI, and tied atmospheric shader/mist behavior mathematically to Waskita state.
