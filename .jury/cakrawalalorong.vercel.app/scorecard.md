# https://cakrawalalorong.vercel.app: jury score
Estimate, not affiliated with Awwwards. Independent critic (fresh subagent Pass 3), from 3 pages (`/`, `/kompendium`, `/404`) on 2026-12-06.

**The idea, as the critic read it:** Cakrawala: Pawang Lorong is a Javanese dark-fantasy turn-based solo raid RPG whose landing portal pairs cloud-save login and instant guest entry with a lore, character, bestiary, and route compendium for Chapter 1's expedition from Padepokan Karanganyar to Candi Karangasem.

**Critic overall: 6.7** (`0.4 × 7 + 0.3 × 6 + 0.2 × 7 + 0.1 × 7`, on the critic's strict scale; improved from 6.15 in Pass 2)
**Jury estimate: about 7.8** (`critic 6.7 + 1.1` offset calibrated from two reference Sites of the Day in `calibration.md`)
**Band, from the estimate:** Site of the Day range (7.2 and up)

| Criterion | Score | Evidence |
|---|---:|---|
| Design (40%) | 7 | `home/d-01-hero.png`, `kompendium/d-01-hero.png`, `404/d-01-hero.png`, `home/h-05-hover.png`, `h-06-hover.png` |
| Usability (30%) | 6 | `summary.json` (`overflow: false`, `smallTargets: 0`, `noHoverChange: 0`), `home/k-01..04`, `home/report.json` (`mobile.loaderMs: 6969`, `mobile.vitals.lcpMs: 5116`) |
| Creativity (20%) | 7 | `404/d-01-hero.png`, `kompendium/d-01-hero.png..d-07-scroll.png` |
| Content (10%) | 7 | `kompendium/d-01-hero.png..d-07-scroll.png`, `audit.txt` (`WARN /kompendium 7 em/en dash(es)`) |

| Developer | Score | Evidence |
|---|---:|---|
| Semantics/SEO | 8 | `audit.txt`: `0 FAIL`; unique `<title>` and single `<h1>` across `/`, `/kompendium`, `404` |
| Animations/Transitions | 6 | `noHoverChange: []`, `colorOnly: []`, `home` `idleMotion: true`, `desktop.scrollFps.fps: 60`; `d-90..d-92` hard route cuts |
| Accessibility | 7 | `axeSerious: 0`, `violations: []`, `noVisibleFocus: 0`, `reduced.hiddenText: 0`, `skipLinkFirst: false` |
| WPO | 5 | `audit.txt` (`~888 KB` heaviest, `JS 181 KB gz`), `CLS: 0`; `home` `mobile.vitals.lcpMs: 5116`, `desktop.loaderMs: 4050` |
| Responsive | 8 | `overflowX: false`, `smallTargets: []` across all 3 pages (`home/m-01..06`, `kompendium/m-01..06`, `404/m-01`) |
| Markup/Meta-data | 8 | `audit.txt`: `0 FAIL` |

## Fixes, most score first
1. [Usability / WPO] `home/report.json`, `kompendium/d-90-transition-b.png`: Remove/shorten the blocking `#loader` on `/` and stop replaying it when returning from `/kompendium` or `/404`.
2. [Animations/Transitions / Usability] `d-90..d-92`: Add a continuous ~350–450 ms curtain/mist crossfade between `/`, `/kompendium`, and `/404`.
3. [Design] `kompendium/d-07-scroll.png`, `m-04-scroll.png`: Crop baked white side margins off `map-geger-pratala.jpg` and clean the tiny light speck top-left of `Kadal Air`.
4. [WPO / Usability] `home/report.json` (`mobile.vitals.lcpMs: 5116`): Preload hero art with `fetchPriority="high"` and reduce heavy scrolling shadows/blurs for higher mobile FPS.
5. [Design / Animations] `home/h-01..04`, `h-07`, `404/h-02`: Add coordinated accent fill/slide hover responses on secondary controls.
6. [Accessibility] `summary.json` (`skipLinkFirst: false`): Ensure the skip link label/target passes automated first-stop checks and boost contrast on muted Kompendium subtitles.
7. [Content / Creativity] `audit.txt`: Rewrite the 7 em-dashes in `lore-data.ts` titles into stacked headings + role badges.
8. [Creativity / Design] `kompendium/d-07-scroll.png`: Add interactive lore waypoints over the Chapter 1 tactical map on `/kompendium`.
9. [Usability / Responsive] `home/m-01-hero.png`: Make `Lupa Sandi?` a compact inline link beside the password label on 390 px mobile.

## Measured
- Mobile LCP: `5116 ms` (`/`), `3052 ms` (`/kompendium`), `1648 ms` (`/404`)
- Mobile CLS: `0` across all 3 pages
- Loader time: `4050 ms` desktop / `6969 ms` throttled mobile (`/`)
- FPS: `60` desktop / `30` mobile (`/`), `31` (`/kompendium`), `30` (`/404`)
- Serious axe violations: `0` across all 3 pages
- Overflow: `false` across all 3 pages
- `noHoverChange`: `0` | `colorOnly`: `0` | `idleMotion`: `true` (`/`)
- Audit: `0 FAIL, 1 WARN`

Not scored: how live gameplay transitions feel during Padepokan/Combat, and procedural Web Audio API soundscape.
