import { useState, useEffect, useRef, useCallback } from "react";
import type { GameState } from "@/types/game";
import { create_deck, shuffle_deck } from "@/lib/deck";

/**
 * Initial game state
 */
const initial_state: GameState = {
  player_deck: [],
  npc_deck: [],
  player_card: null,
  npc_card: null,
  player_won: [],
  npc_won: [],
  draw_pile: [],
  result: "",
  game_status: "idle",
  collecting_winner: null,
};

/**
 * Return type for useGame hook
 */
interface UseGameReturn {
  state: GameState;
  start_game: () => void;
  player_draw_card: () => void;
  reset_game: () => void;
}

/**
 * Custom hook for managing War card game logic
 */
export function useGame(): UseGameReturn {
  const [state, set_state] = useState<GameState>(initial_state);
  const npc_timeout_ref = useRef<number | null>(null);
  const resolve_timeout_ref = useRef<number | null>(null);
  const collect_timeout_ref = useRef<number | null>(null);
  const result_clear_timeout_ref = useRef<number | null>(null);

  /**
   * Starts a new game by creating, shuffling and splitting the deck
   */
  const start_game = () => {
    const deck = create_deck();
    const shuffled_deck = shuffle_deck(deck);

    // Split deck in half
    const mid_point = Math.floor(shuffled_deck.length / 2);
    const player_deck = shuffled_deck.slice(0, mid_point);
    const npc_deck = shuffled_deck.slice(mid_point);

    set_state({
      player_deck,
      npc_deck,
      player_card: null,
      npc_card: null,
      player_won: [],
      npc_won: [],
      draw_pile: [],
      result: "",
      game_status: "player_turn",
      collecting_winner: null,
    });
  };

  /**
   * Player draws a card from their deck
   */
  const player_draw_card = () => {
    if (state.game_status !== "player_turn") {
      return;
    }

    // Prevent double-click - card already drawn
    if (state.player_card !== null) {
      return;
    }

    // Check if player has cards
    if (state.player_deck.length === 0) {
      handle_game_end();
      return;
    }

    // Draw player's card
    const player_deck_copy = [...state.player_deck];
    const player_card = player_deck_copy.shift();

    if (!player_card) {
      handle_game_end();
      return;
    }

    // Set player card and change to NPC turn
    set_state((prev) => ({
      ...prev,
      player_deck: player_deck_copy,
      player_card,
      game_status: "npc_turn",
      result: "",
    }));
  };

  /**
   * Handles end game logic
   */
  const handle_game_end = useCallback(() => {
    set_state((prev) => {
      const player_total = prev.player_deck.length + prev.player_won.length;
      const npc_total = prev.npc_deck.length + prev.npc_won.length;

      if (player_total > npc_total) {
        return {
          ...prev,
          game_status: "player_wins",
          result: "Player wins the game!",
        };
      } else if (npc_total > player_total) {
        return {
          ...prev,
          game_status: "npc_wins",
          result: "NPC wins the game!",
        };
      } else {
        return {
          ...prev,
          game_status: "idle",
          result: "It's a tie!",
        };
      }
    });
  }, []);

  /**
   * Resets the game to initial state
   */
  const reset_game = () => {
    // Clear any pending timeouts
    if (npc_timeout_ref.current) {
      clearTimeout(npc_timeout_ref.current);
    }
    if (resolve_timeout_ref.current) {
      clearTimeout(resolve_timeout_ref.current);
    }
    if (collect_timeout_ref.current) {
      clearTimeout(collect_timeout_ref.current);
    }
    if (result_clear_timeout_ref.current) {
      clearTimeout(result_clear_timeout_ref.current);
    }
    set_state(initial_state);
  };

  /**
   * Auto-handle NPC turn
   */
  useEffect(() => {
    // NPC turn - draw card after delay
    if (state.game_status === "npc_turn") {
      // Check deck length inside effect
      if (state.npc_deck.length === 0) {
        handle_game_end();
        return;
      }

      npc_timeout_ref.current = window.setTimeout(() => {
        set_state((prev) => {
          // Double-check inside setter
          if (prev.npc_deck.length === 0) {
            handle_game_end();
            return prev;
          }

          // Draw NPC card
          const npc_deck_copy = [...prev.npc_deck];
          const npc_card = npc_deck_copy.shift();

          if (!npc_card) {
            handle_game_end();
            return prev;
          }

          // Set NPC card and change to resolving
          return {
            ...prev,
            npc_deck: npc_deck_copy,
            npc_card,
            game_status: "resolving",
          };
        });
      }, 1200); // NPC "thinks" for 1.2s
    }

    // Cleanup timeout
    return () => {
      if (npc_timeout_ref.current) {
        clearTimeout(npc_timeout_ref.current);
      }
    };
  }, [state.game_status, state.npc_deck.length, handle_game_end]);

  /**
   * Auto-resolve round after both cards are drawn
   */
  useEffect(() => {
    // Resolving - compare cards and determine winner
    if (state.game_status === "resolving" && state.player_card && state.npc_card) {
      resolve_timeout_ref.current = window.setTimeout(() => {
        const player_card = state.player_card;
        const npc_card = state.npc_card;

        // TypeScript knows these are not null here due to guard above
        if (!player_card || !npc_card) return;

        if (player_card.rank > npc_card.rank) {
          // Player wins round - start collecting animation
          set_state((prev) => ({
            ...prev,
            result: "Player wins this round!",
            game_status: "collecting",
            collecting_winner: "player",
          }));
        } else if (player_card.rank < npc_card.rank) {
          // NPC wins round - start collecting animation
          set_state((prev) => ({
            ...prev,
            result: "Captain Blackjack wins this round!",
            game_status: "collecting",
            collecting_winner: "npc",
          }));
        } else {
          // Draw - start collecting animation to draw pile
          set_state((prev) => ({
            ...prev,
            result: "Draw! War continues...",
            game_status: "collecting",
            collecting_winner: "draw",
          }));
        }
      }, 500); // Short pause to show both cards
    }

    // Cleanup timeout
    return () => {
      if (resolve_timeout_ref.current) {
        clearTimeout(resolve_timeout_ref.current);
      }
    };
  }, [state.game_status, state.player_card, state.npc_card]);

  /**
   * Handle collecting cards animation and then update state
   */
  useEffect(() => {
    if (state.game_status === "collecting" && state.player_card && state.npc_card) {
      collect_timeout_ref.current = window.setTimeout(() => {
        const player_card = state.player_card;
        const npc_card = state.npc_card;

        if (!player_card || !npc_card) return;

        if (state.collecting_winner === "player") {
          // Player wins - add cards to player pile
          set_state((prev) => {
            const player_won_copy = [
              ...prev.player_won,
              player_card,
              npc_card,
              ...prev.draw_pile,
            ];

            const can_continue = prev.player_deck.length > 0 && prev.npc_deck.length > 0;

            return {
              ...prev,
              player_card: null,
              npc_card: null,
              player_won: player_won_copy,
              draw_pile: [],
              game_status: can_continue ? "player_turn" : "player_wins",
              collecting_winner: null,
            };
          });
        } else if (state.collecting_winner === "npc") {
          // NPC wins - add cards to npc pile
          set_state((prev) => {
            const npc_won_copy = [
              ...prev.npc_won,
              player_card,
              npc_card,
              ...prev.draw_pile,
            ];

            const can_continue = prev.player_deck.length > 0 && prev.npc_deck.length > 0;

            return {
              ...prev,
              player_card: null,
              npc_card: null,
              npc_won: npc_won_copy,
              draw_pile: [],
              game_status: can_continue ? "player_turn" : "npc_wins",
              collecting_winner: null,
            };
          });
        } else if (state.collecting_winner === "draw") {
          // Draw - add cards to draw pile
          set_state((prev) => {
            const draw_pile_copy = [
              ...prev.draw_pile,
              player_card,
              npc_card,
            ];

            const can_continue = prev.player_deck.length > 0 && prev.npc_deck.length > 0;

            if (!can_continue) {
              handle_game_end();
              return {
                ...prev,
                player_card: null,
                npc_card: null,
                draw_pile: draw_pile_copy,
                result: "Draw! No cards left for war...",
                game_status: "idle",
                collecting_winner: null,
              };
            }

            return {
              ...prev,
              player_card: null,
              npc_card: null,
              draw_pile: draw_pile_copy,
              game_status: "player_turn",
              collecting_winner: null,
            };
          });
        }
      }, 700); // Wait for animation to complete (600ms animation + 100ms buffer)
    }

    // Cleanup timeout
    return () => {
      if (collect_timeout_ref.current) {
        clearTimeout(collect_timeout_ref.current);
      }
    };
  }, [state.game_status, state.player_card, state.npc_card, state.collecting_winner, handle_game_end]);

  /**
   * Auto-clear result message after 2 seconds
   */
  useEffect(() => {
    if (state.result && state.game_status !== "player_wins" && state.game_status !== "npc_wins") {
      result_clear_timeout_ref.current = window.setTimeout(() => {
        set_state((prev) => ({
          ...prev,
          result: "",
        }));
      }, 2000);
    }

    // Cleanup timeout
    return () => {
      if (result_clear_timeout_ref.current) {
        clearTimeout(result_clear_timeout_ref.current);
      }
    };
  }, [state.result, state.game_status]);

  return {
    state,
    start_game,
    player_draw_card,
    reset_game,
  };
}
