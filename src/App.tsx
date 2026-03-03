import { useState, useCallback } from "react";
import { useGame } from "@/hooks/useGame";
import { PlayingCard } from "@/components/PlayingCard";
import { CardDeck } from "@/components/CardDeck";
import { GameButton } from "@/components/GameButton";
import { GameResult } from "@/components/GameResult";
import { HistoryPanel } from "@/components/HistoryPanel";

/**
 * Main War card game application
 * Layout: NPC area (top) → Center separator → Player area (bottom)
 * Turn-based gameplay: player clicks deck → NPC auto-plays → round resolves
 * Results displayed as toast overlay (no layout shift)
 */
export default function App() {
  const { state, start_game, player_draw_card, reset_game } = useGame();
  const [is_history_open, set_is_history_open] = useState(false);
  const handle_history_close = useCallback(() => set_is_history_open(false), []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center p-2">
      <div className="w-full max-w-4xl">
        {/* Game Title */}
        <div className="flex items-center justify-center mb-3 relative">
          <h1 className="text-3xl md:text-4xl font-bold text-white text-center drop-shadow-2xl">
            ♠︎ Card War ♥︎
          </h1>
          <button
            onClick={() => set_is_history_open(true)}
            disabled={state.round_history.length === 0}
            className="absolute right-0 px-2.5 py-1 text-xs font-semibold rounded-lg border border-green-600/50 bg-green-900/60 text-green-300 hover:bg-green-800/70 hover:text-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-green-900/60 disabled:hover:text-green-300"
          >
            {state.round_history.length > 0
              ? `History (${state.round_history.length})`
              : "History"}
          </button>
        </div>

        {/* Game Board - relative positioning for toast overlay */}
        <div className="relative bg-green-950/60 backdrop-blur-sm rounded-2xl shadow-2xl p-3 md:p-5 border-4 border-green-700/40">
          {/* Toast Result Overlay */}
          {state.result && <GameResult result={state.result} game_status={state.game_status} />}
          {/* NPC Area (Top) */}
          <div className="mb-3 pb-3 border-b-2 border-green-700/40">
            {/* NPC Header (Avatar + Name) top-left */}
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-red-900 to-red-700 border-2 border-yellow-500 flex items-center justify-center shadow-lg">
                <span className="text-lg md:text-xl">🎴</span>
              </div>
              <div>
                <h2 className="text-base md:text-lg font-bold text-white leading-tight">
                  Captain Blackjack
                </h2>
                <div className={`flex items-center gap-0.5 h-4 ${state.game_status === "npc_turn" ? "visible" : "invisible"}`}>
                  <span className="text-yellow-400 text-xs">Thinking</span>
                  <span className="text-yellow-400 text-sm animate-thinking-dots" style={{ animationDelay: "0s" }}>.</span>
                  <span className="text-yellow-400 text-sm animate-thinking-dots" style={{ animationDelay: "0.2s" }}>.</span>
                  <span className="text-yellow-400 text-sm animate-thinking-dots" style={{ animationDelay: "0.4s" }}>.</span>
                </div>
              </div>
            </div>

            {/* NPC Cards Grid */}
            <div className="grid grid-cols-3 gap-2 md:gap-4 justify-items-center">
              {/* NPC Deck */}
              <CardDeck count={state.npc_deck.length} label="Deck" />

              {/* NPC Card on Table */}
              <div className="flex flex-col items-center gap-1">
                <PlayingCard
                  card={state.npc_card ?? undefined}
                  collecting_winner={state.collecting_winner}
                />
                <p className="text-green-300 text-xs">Current</p>
              </div>

              {/* NPC Won Cards */}
              <CardDeck count={state.npc_won.length} label="Won" />
            </div>
          </div>

          {/* Center Area - Draw Pile / War Indicator */}
          <div className="my-2 md:my-3 flex items-center justify-center min-h-[2.5rem]">
            {state.game_status === "war" ? (
              <div className="inline-block px-4 py-2 md:px-6 md:py-3 bg-red-900/60 border-2 border-red-500/70 rounded-xl animate-war-pulse">
                <p className="text-red-300 font-bold text-sm md:text-lg tracking-wider">
                  WAR! {state.draw_pile.length} cards at stake
                </p>
              </div>
            ) : (
              state.draw_pile.length > 0 && (
                <div className="inline-block px-3 py-1.5 md:px-4 md:py-2 bg-yellow-900/40 border-2 border-yellow-500/50 rounded-lg">
                  <p className="text-yellow-400 font-bold text-xs md:text-sm">
                    Draw Pile: {state.draw_pile.length} cards
                  </p>
                </div>
              )
            )}
          </div>

          {/* Player Area (Bottom) - prominently styled */}
          <div className="mt-3 pt-3 border-t-2 border-green-700/40 bg-green-900/20 rounded-lg p-2 md:p-3">
            {/* Player Header (Avatar + Name) top-left */}
            <div className="flex items-center gap-2 mb-2">
              <div className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-gradient-to-br from-blue-700 to-blue-900 border-2 border-green-400 flex items-center justify-center shadow-lg">
                <span className="text-xl md:text-2xl">🃏</span>
              </div>
              <h2 className="text-base md:text-lg font-bold text-white">You</h2>
            </div>

            {/* Player Cards Grid */}
            <div className="grid grid-cols-3 gap-2 md:gap-4 justify-items-center">
              {/* Player Deck - Clickable on player's turn */}
              <div className="flex flex-col items-center gap-1">
                <CardDeck
                  count={state.player_deck.length}
                  label="Deck"
                  clickable={state.game_status === "player_turn"}
                  on_click={player_draw_card}
                />
                {/* Player Turn Hint */}
                <p className={`text-green-300 text-xs text-center mt-1 h-4 ${state.game_status === "player_turn" ? "animate-pulse visible" : "invisible"}`}>
                  Click to draw!
                </p>
              </div>

              {/* Player Card on Table */}
              <div className="flex flex-col items-center gap-1">
                <PlayingCard
                  card={state.player_card ?? undefined}
                  collecting_winner={state.collecting_winner}
                />
                <p className="text-green-300 text-xs">Current</p>
              </div>

              {/* Player Won Cards */}
              <CardDeck count={state.player_won.length} label="Won" />
            </div>

            {/* Action Buttons (under player area) */}
            <div className="mt-3 flex flex-wrap gap-2 md:gap-3 justify-center min-h-[3.5rem]">
              {state.game_status === "idle" && (
                <GameButton onClick={start_game} variant="primary">
                  Start New Game
                </GameButton>
              )}

              {(state.game_status === "player_wins" || state.game_status === "npc_wins") && (
                <>
                  <div className="w-full text-center mb-1">
                    <p className="text-white text-base md:text-xl font-bold">
                      {state.game_status === "player_wins" && "🎉 YOU WON! 🎉"}
                      {state.game_status === "npc_wins" && "💀 CAPTAIN BLACKJACK WINS! 💀"}
                    </p>
                  </div>
                  <GameButton onClick={reset_game} variant="primary">
                    Play Again
                  </GameButton>
                </>
              )}
            </div>
          </div>
        </div>

        <HistoryPanel
          history={state.round_history}
          is_open={is_history_open}
          on_close={handle_history_close}
        />
      </div>
    </div>
  );
}
