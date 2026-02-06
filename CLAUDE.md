# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Dev server (Vite)
npm run build        # TypeScript check + Vite build
npm run lint         # ESLint
npm run type-check   # tsc --noEmit
npm run preview      # Preview production build
```

No test runner configured yet.

## Architecture

War card game (player vs NPC "Captain Blackjack") built with React 19 + Vite 7 + Tailwind CSS 4. No routing, no backend — single-page client-only app.

### Game flow (state machine)

```
idle -> player_turn -> npc_turn -> resolving -> collecting -> player_turn (loop)
                                                           -> player_wins | npc_wins (end)
```

All game logic lives in `use_game` hook (`src/hooks/use_game.ts`). Turn transitions use `setTimeout` with refs for cleanup:
- NPC draws after 1.2s delay (simulated "thinking")
- Round resolves after 0.5s (card comparison)
- Card collecting animation runs 0.7s before state update

On draw (equal rank), cards go to `draw_pile` and are awarded to the next round winner.

### Key files

- `src/types/game.ts` — `Card`, `GameState`, `GameStatus`, `RoundWinner` types
- `src/lib/deck.ts` — `create_deck()`, `shuffle_deck()` (Fisher-Yates)
- `src/hooks/use_game.ts` — all game state + logic (the core of the app)
- `src/App.tsx` — layout: NPC area (top) / controls (center) / Player area (bottom)
- `src/index.css` — custom CSS animations (flip, slide, collect, thinking dots)

### Components (`src/components/`)

Barrel-exported via `index.ts`. All wrapped in `memo()`:
- `PlayingCard` — face-up/face-down/placeholder states, collecting animations
- `CardDeck` — stacked card visual with count, optionally clickable (player's deck)
- `GameButton` — primary/secondary variants
- `GameResult` — color-coded result banner (green=player win, red=npc win, yellow=draw)

### Path alias

`@/*` maps to `./src/*` (configured in both `tsconfig.app.json` and `vite.config.ts`).

### Card data model

`Card = { rank: number, value: string, suit: string }` where rank 0 = Ace (lowest), rank 12 = King (highest). Suits use Unicode symbols.
