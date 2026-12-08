# TERRITORY

**Every line claims a legacy.** A browser-based Dots & Boxes strategy game built with React, TypeScript, Tailwind CSS, and a decoupled game engine with local multiplayer and three algorithmic AI tiers.

## Overview

TERRITORY implements classic Dots & Boxes as a responsive web application. Players take turns claiming horizontal and vertical edges between grid dots. Completing the fourth side of any square claims that territory, awards a point, and grants an immediate bonus turn.

The project separates the deterministic game engine and AI decision-making from the React UI, allowing all board rules, turn transitions, and AI behaviors to be unit-tested directly under Node.js while persisting active matches, career statistics, unlocked achievements, and preferences in `localStorage`.

## Features

- **Three board dimensions**:
  - `4 × 4` dots (16 dots, 24 edges, 9 boxes)
  - `6 × 6` dots (36 dots, 60 edges, 25 boxes)
  - `8 × 8` dots (64 dots, 112 edges, 49 boxes)
- **Two game modes**:
  - **Player vs Computer**: Play against Easy, Medium, or Hard opponents.
  - **Local Multiplayer**: Pass-and-play on the same device with custom player names.
- **Core rules & controls**:
  - Enforced extra-turn rule on single and double box captures.
  - Pause/Resume (`P` or `Esc`), Restart confirmation, Save & Exit, and Abandon Match confirmation.
  - Synthesized Web Audio API sound effects with a mute toggle (`M`).
  - `?autostart=1` query parameter support to jump directly into an active match.
- **Save & restore**: Active in-progress matches are saved to `localStorage`, validated on load, and resumable from the Lobby.
- **Statistics & achievements**: Tracks matches played, wins/losses/draws, win rate, highest score, boxes claimed, recent match history, and 7 unlockable achievements.
- **Settings**: Persistent theme switching (`Arcade Navy`, `Void Obsidian`, `Arctic Light`), animation level, reduced-motion toggle, audio toggle, default match configuration, and confirmation-guarded data resets.

## Tech Stack

- **React 19** & **TypeScript**: Component rendering and strongly typed game state.
- **Vite 8**: Development server and production bundler.
- **Tailwind CSS 4** (`@tailwindcss/vite`): Utility styling and CSS variable theming.
- **Lucide React**: UI icons.
- **Web Audio API**: Procedural sound synthesis without external audio assets.
- **Node Test Runner (`node:test`) + `tsx`**: Unit tests for the engine, AI, and persistence layers.

## Project Structure

```text
territory/
├── index.html                  # HTML entry point and Google Fonts setup
├── package.json                # Dependencies and npm scripts
├── tsconfig.json               # TypeScript compiler configuration
├── vite.config.ts              # Vite build and dev server configuration
├── .env.example                # Optional environment variable reference
├── .gitignore                  # Git ignore rules
├── src/
│   ├── engine/                 # Framework-independent game rules & AI
│   │   ├── boardEngine.ts      # Grid topology generation and caching
│   │   ├── moveValidation.ts   # Legal move checks
│   │   ├── scoring.ts          # Box completion and score calculation
│   │   ├── gameRules.ts        # Match initialization, turn switching, win/draw
│   │   └── ai/
│   │       ├── chainAnalysis.ts# Safe/capturing moves & chain sacrifice sizing
│   │       ├── easyAI.ts       # Probabilistic beginner opponent
│   │       ├── mediumAI.ts     # Greedy capture + safe move + min-chain AI
│   │       ├── hardAI.ts       # Double-cross tactic + Alpha-Beta Minimax
│   │       └── index.ts        # AI difficulty router
│   ├── context/
│   │   └── GameContext.tsx     # State machine, AI turn timer, persistence wiring
│   ├── utils/
│   │   ├── storage.ts          # Validated localStorage save/restore & stats
│   │   ├── achievements.ts     # Achievement definitions & unlock evaluation
│   │   └── sound.ts            # Web Audio API sound effects
│   ├── components/
│   │   ├── board/GameBoard.tsx # Responsive accessible SVG game board
│   │   ├── lobby/              # Main lobby & interactive board preview
│   │   ├── setup/              # Match configuration form
│   │   ├── game/               # Active game HUD, player cards, pause modal
│   │   ├── results/            # End-of-match breakdown & rematch screen
│   │   ├── statistics/         # Career stats, history, and achievement cards
│   │   ├── settings/           # Theme, motion, audio, defaults, reset controls
│   │   ├── layout/Navbar.tsx   # Top navigation bar
│   │   └── common/             # Shared logo mark and confirmation modal
│   ├── types/game.ts           # Shared TypeScript interfaces
│   ├── App.tsx                 # Screen router wrapped in GameProvider
│   ├── index.css               # Tailwind import, theme variables, animations
│   └── main.tsx                # React DOM mount
└── tests/                      # Automated unit tests
    ├── engine.test.ts
    ├── ai.test.ts
    └── persistence.test.ts
```

## Getting Started

Prerequisites: **Node.js 18+** and **npm**.

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd territory
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**
   ```bash
   cp .env.example .env
   ```
   No API keys or secrets are required to run the game.

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

5. **Build the production version**
   ```bash
   npm run build
   npm run preview
   ```

## Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `DISABLE_HMR` | No | `false` | When set to `true`, disables Vite Hot Module Replacement and file watching during development. |

## How It Works

1. **Pure Engine (`src/engine/`)**: `buildBoardTopology` precomputes edge and box adjacency for `4×4`, `6×6`, and `8×8` boards. Every move passes through `applyMove`, which validates legality, updates `selectedEdges`, checks adjacent boxes via `detectCompletedBoxes`, recalculates scores, and preserves `currentPlayer` whenever at least one box is claimed.
2. **Algorithmic AI (`src/engine/ai/`)**:
   - **Easy**: Takes available captures 55% of the time and prefers safe edges 35% of the time, otherwise chooses randomly.
   - **Medium**: Always claims the highest-scoring capture, otherwise prefers safe edges touching 0-sided boxes, and when forced to sacrifice chooses the edge exposing the smallest chain (`simulateSacrificeChainSize`).
   - **Hard**: Checks for double-cross ("hard-hearted handout") chain sacrifices, runs depth-limited Alpha-Beta Minimax (`alphaBeta`, 45ms time budget) on compact typed arrays when `<= 20` edges remain or no safe moves exist, and scores safe openings by neighbor edge count and board centrality.
3. **Persistence (`src/utils/storage.ts`)**: Active matches, statistics, achievements, and settings are persisted under versioned `territory.*.v1` keys in `localStorage`. Saved games are structurally validated (`validateGameSnapshot`) before restoration.

## Scripts

- `npm run dev` — Starts the Vite dev server on port `3000`.
- `npm run build` — Bundles the production app into `dist/`.
- `npm run preview` — Serves the built `dist/` bundle locally.
- `npm run lint` — Runs TypeScript type-checking (`tsc --noEmit`).
- `npm test` — Executes all unit tests in `tests/` using `tsx --test`.
- `npm run clean` — Removes the `dist/` build directory.

## Deployment

`npm run build` outputs a static single-page application in `dist/`. It can be deployed directly to any static hosting provider (such as GitHub Pages, Netlify, Vercel, or Cloudflare Pages) with `dist` as the publish directory and no backend server required.

## Known Limitations

- **Client-only storage**: Match history, statistics, achievements, and active-game saves live in browser `localStorage` and do not sync across devices or browsers.
- **Heuristic opening on large boards**: On `6×6` and `8×8` grids with more than 20 edges remaining, Hard AI uses heuristic safe-move scoring rather than full-board minimax search, and does not include a canonical Nimstring transposition table.
- **Closed loops vs. open chains**: `simulateSacrificeChainSize` estimates exposed boxes greedily without separately classifying 4-box closed loops from open chains.

## License

No license has been specified.
