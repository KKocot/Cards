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

Card War (player vs NPC "Captain Blackjack") built with React 19 + Vite 7 + Tailwind CSS 4. No routing, no backend — single-page client-only app.

### Game flow (state machine)

```
idle -> player_turn -> npc_turn -> resolving ->
  win/lose -> collecting -> player_turn (loop)
  draw     -> collecting -> war -> player_turn (war round)
                                -> player_wins | npc_wins (end)
```

All game logic lives in `useGame` hook (`src/hooks/useGame.ts`). Turn transitions use `setTimeout` with refs for cleanup:
- NPC draws after 1.2s delay (simulated "thinking")
- Round resolves after 0.5s (card comparison)
- Card collecting animation runs 0.7s before state update
- War state pauses 1s before next player_turn

### Classic War rules

- **Ace is highest** (rank 12). Card ranking: 2, 3, 4, ..., K, A.
- **War on draw**: when both cards have equal rank, each player puts up to 3 face-down cards into the draw pile, then plays another round. Winner takes all cards from the draw pile. If draw again, war repeats recursively.
- **Card recycling**: when a player's deck runs out, their won pile is shuffled and becomes their new deck. Game continues until one player has zero cards everywhere.
- **Win condition**: a player loses when they have 0 cards in deck AND 0 cards in won pile (cannot play).

### Key files

- `src/types/game.ts` — `Card`, `GameState`, `GameStatus`, `RoundWinner` types
- `src/lib/deck.ts` — `create_deck()`, `shuffle_deck()` (Fisher-Yates)
- `src/hooks/useGame.ts` — all game state + logic (the core of the app)
- `src/App.tsx` — layout: NPC area (top) / controls (center) / Player area (bottom)
- `src/index.css` — custom CSS animations (flip, slide, collect, thinking dots, war pulse)

### Components (`src/components/`)

Barrel-exported via `index.ts`. All wrapped in `memo()`:
- `PlayingCard` — face-up/face-down/placeholder states, collecting animations
- `CardDeck` — stacked card visual with count, optionally clickable (player's deck)
- `GameButton` — primary/secondary variants
- `GameResult` — color-coded result banner (green=player win, red=npc win, yellow=draw)

### Path alias

`@/*` maps to `./src/*` (configured in both `tsconfig.app.json` and `vite.config.ts`).

### Card data model

`Card = { rank: number, value: string, suit: string }` where rank 0 = 2 (lowest), rank 12 = Ace (highest). Suits use Unicode symbols.
