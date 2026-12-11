# 🛺 desi.fun

Satirical Indian nostalgia mini-games — inspired by Neal.fun. Built with React, TypeScript, and Vite.

## Quick Start

Requires **Node.js 18+**.

```bash
# Install dependencies
npm install

# Run locally (http://localhost:5173)
npm run dev
```

## Other Commands

```bash
# Type-check and build for production (outputs to dist/)
npm run build

# Preview the production build locally
npm run preview
```

## Games Included (11)

Each game lives as its own mini-project under `src/projects/`:

| # | Game | Route |
|---|------|-------|
| 01 | 🩴 Survive Indian Home (8 rapid-fire micro-games) | `#/survive-home` |
| 02 | 👀 Log Kya Kahenge? (45 cards, 20 endings) | `#/log-kya-kahenge` |
| 03 | 💎 Plan The Ambani Wedding (₹5,000 Cr simulator) | `#/spend-ambani` |
| 04 | 🛺 Auto-Wala Boss Fight | `#/auto-negotiator` |
| 05 | 🏏 One Tip One Hand (directional gully cricket) | `#/gully-cricket` |
| 06 | 📊 The Sharmaji Comparison | `#/sharmaji-meter` |
| 07 | 👶 Janam To Moksha (full-screen life sim, 5 mini-games, 24 endings) | `#/indian-life-sim` |
| 08 | 🚆 10:00 AM Tatkal Speedrun | `#/tatkal-speedrun` |
| 09 | 🍛 Shaadi Buffet Speedrun | `#/shaadi-buffet` |
| 10 | 🏫 Indian Exam Hall Survival | `#/exam-hall-survival` |
| 11 | 🚦 Silk Board Traffic Sim | `#/bangalore-traffic` |

## Project Layout

```text
src/
├── App.tsx              # Hash router across all 11 games
├── audio/sfx.ts         # Synthesized Web Audio sound effects
├── components/          # Hub homepage & shared views
└── projects/            # Self-contained mini-projects (one folder per game)
```
