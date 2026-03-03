import { useState, useEffect, useRef } from "react";
import type { Card, GameState } from "@/types/game";
import { create_deck, shuffle_deck } from "@/lib/deck";
import { create_history_entry } from "@/lib/history";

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
  round_history: [],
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
 * Recycles won cards back into the deck when deck is empty.
 * Returns new deck (shuffled won cards) and empty won pile.
 */
function recycle_deck(
  deck: Card[],
  won: Card[]
): { deck: Card[]; won: Card[] } {
  if (deck.length > 0) {
    return { deck, won };
  }
  if (won.length === 0) {
    return { deck: [], won: [] };
  }
  return { deck: shuffle_deck(won), won: [] };
}

/**
 * Checks if a player is out of cards (cannot play).
 */
function is_out_of_cards(deck: Card[], won: Card[]): boolean {
  return deck.length === 0 && won.length === 0;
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
  const war_timeout_ref = useRef<number | null>(null);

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
      round_history: [],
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

    set_state((prev) => {
      // Try recycling if deck empty
      const recycled = recycle_deck(prev.player_deck, prev.player_won);

      if (recycled.deck.length === 0) {
        // Player has no cards at all — NPC wins
        return {
          ...prev,
          game_status: "npc_wins",
          result: "Captain Blackjack wins the game!",
        };
      }

      const deck_copy = [...recycled.deck];
      const player_card = deck_copy.shift()!;

      return {
        ...prev,
        player_deck: deck_copy,
        player_won: recycled.won,
        player_card,
        game_status: "npc_turn",
        result: "",
      };
    });
  };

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
    if (war_timeout_ref.current) {
      clearTimeout(war_timeout_ref.current);
    }
    set_state(initial_state);
  };

  /**
   * Auto-handle NPC turn
   */
  useEffect(() => {
    if (state.game_status !== "npc_turn") return;

    npc_timeout_ref.current = window.setTimeout(() => {
      set_state((prev) => {
        // Try recycling if deck empty
        const recycled = recycle_deck(prev.npc_deck, prev.npc_won);

        if (recycled.deck.length === 0) {
          // NPC has no cards — player wins
          return {
            ...prev,
            game_status: "player_wins",
            result: "Player wins the game!",
          };
        }

        const deck_copy = [...recycled.deck];
        const npc_card = deck_copy.shift()!;

        return {
          ...prev,
          npc_deck: deck_copy,
          npc_won: recycled.won,
          npc_card,
          game_status: "resolving",
        };
      });
    }, 1200);

    return () => {
      if (npc_timeout_ref.current) {
        clearTimeout(npc_timeout_ref.current);
      }
    };
  }, [state.game_status]);

  /**
   * Auto-resolve round after both cards are drawn
   */
  useEffect(() => {
    if (
      state.game_status !== "resolving" ||
      !state.player_card ||
      !state.npc_card
    )
      return;

    resolve_timeout_ref.current = window.setTimeout(() => {
      const player_card = state.player_card;
      const npc_card = state.npc_card;

      if (!player_card || !npc_card) return;

      if (player_card.rank > npc_card.rank) {
        set_state((prev) => ({
          ...prev,
          result: "Player wins this round!",
          game_status: "collecting",
          collecting_winner: "player",
          round_history: [
            ...prev.round_history,
            create_history_entry(prev.round_history, player_card, npc_card, "player", prev.draw_pile.length),
          ],
        }));
      } else if (player_card.rank < npc_card.rank) {
        set_state((prev) => ({
          ...prev,
          result: "Captain Blackjack wins this round!",
          game_status: "collecting",
          collecting_winner: "npc",
          round_history: [
            ...prev.round_history,
            create_history_entry(prev.round_history, player_card, npc_card, "npc", prev.draw_pile.length),
          ],
        }));
      } else {
        set_state((prev) => ({
          ...prev,
          result: "WAR!",
          game_status: "collecting",
          collecting_winner: "draw",
          round_history: [
            ...prev.round_history,
            create_history_entry(prev.round_history, player_card, npc_card, "draw", prev.draw_pile.length),
          ],
        }));
      }
    }, 500);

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
    if (
      state.game_status !== "collecting" ||
      !state.player_card ||
      !state.npc_card
    )
      return;

    collect_timeout_ref.current = window.setTimeout(() => {
      const player_card = state.player_card;
      const npc_card = state.npc_card;

      if (!player_card || !npc_card) return;

      if (state.collecting_winner === "player") {
        set_state((prev) => {
          const player_won_copy = [
            ...prev.player_won,
            player_card,
            npc_card,
            ...prev.draw_pile,
          ];

          // Check if NPC can continue (after recycling)
          const npc_can_play = !is_out_of_cards(prev.npc_deck, prev.npc_won);
          // Player just won cards so they can definitely play
          const game_continues = npc_can_play;

          return {
            ...prev,
            player_card: null,
            npc_card: null,
            player_won: player_won_copy,
            draw_pile: [],
            game_status: game_continues ? "player_turn" : "player_wins",
            collecting_winner: null,
          };
        });
      } else if (state.collecting_winner === "npc") {
        set_state((prev) => {
          const npc_won_copy = [
            ...prev.npc_won,
            player_card,
            npc_card,
            ...prev.draw_pile,
          ];

          // Check if player can continue (after recycling)
          const player_can_play = !is_out_of_cards(
            prev.player_deck,
            prev.player_won
          );
          // NPC just won cards so they can definitely play
          const game_continues = player_can_play;

          return {
            ...prev,
            player_card: null,
            npc_card: null,
            npc_won: npc_won_copy,
            draw_pile: [],
            game_status: game_continues ? "player_turn" : "npc_wins",
            collecting_winner: null,
          };
        });
      } else if (state.collecting_winner === "draw") {
        // War! Both cards go to draw pile, then each player adds face-down cards
        set_state((prev) => {
          const new_draw_pile = [...prev.draw_pile, player_card, npc_card];

          // Recycle decks if needed before adding war cards
          let p_recycled = recycle_deck(prev.player_deck, prev.player_won);
          let n_recycled = recycle_deck(prev.npc_deck, prev.npc_won);

          // Check if either player is out of cards for war
          if (p_recycled.deck.length === 0) {
            return {
              ...prev,
              player_card: null,
              npc_card: null,
              draw_pile: new_draw_pile,
              game_status: "npc_wins",
              result: "Player has no cards for war! Captain Blackjack wins!",
              collecting_winner: null,
            };
          }

          if (n_recycled.deck.length === 0) {
            return {
              ...prev,
              player_card: null,
              npc_card: null,
              draw_pile: new_draw_pile,
              game_status: "player_wins",
              result: "Captain Blackjack has no cards for war! Player wins!",
              collecting_winner: null,
            };
          }

          // Each player puts up to 3 face-down cards
          const p_face_down_count = Math.min(3, p_recycled.deck.length);
          const n_face_down_count = Math.min(3, n_recycled.deck.length);

          let p_deck = [...p_recycled.deck];
          let n_deck = [...n_recycled.deck];

          const p_war_cards = p_deck.splice(0, p_face_down_count);
          const n_war_cards = n_deck.splice(0, n_face_down_count);

          // If player ran out of deck cards during war, try recycling again
          if (p_deck.length === 0) {
            const re = recycle_deck(p_deck, p_recycled.won);
            p_deck = re.deck;
            p_recycled = { deck: p_deck, won: re.won };
          }

          if (n_deck.length === 0) {
            const re = recycle_deck(n_deck, n_recycled.won);
            n_deck = re.deck;
            n_recycled = { deck: n_deck, won: re.won };
          }

          const war_draw_pile = [
            ...new_draw_pile,
            ...p_war_cards,
            ...n_war_cards,
          ];

          return {
            ...prev,
            player_card: null,
            npc_card: null,
            player_deck: p_deck,
            npc_deck: n_deck,
            player_won: p_recycled.won,
            npc_won: n_recycled.won,
            draw_pile: war_draw_pile,
            game_status: "war",
            collecting_winner: null,
          };
        });
      }
    }, 700);

    return () => {
      if (collect_timeout_ref.current) {
        clearTimeout(collect_timeout_ref.current);
      }
    };
  }, [
    state.game_status,
    state.player_card,
    state.npc_card,
    state.collecting_winner,
  ]);

  /**
   * War state — after a short delay, transition to player_turn for the deciding round
   */
  useEffect(() => {
    if (state.game_status !== "war") return;

    war_timeout_ref.current = window.setTimeout(() => {
      set_state((prev) => {
        // Check if either player can still play
        const p_recycled = recycle_deck(prev.player_deck, prev.player_won);
        const n_recycled = recycle_deck(prev.npc_deck, prev.npc_won);

        if (p_recycled.deck.length === 0) {
          return {
            ...prev,
            game_status: "npc_wins",
            result: "Player has no cards left! Captain Blackjack wins!",
          };
        }

        if (n_recycled.deck.length === 0) {
          return {
            ...prev,
            game_status: "player_wins",
            result: "Captain Blackjack has no cards left! Player wins!",
          };
        }

        return {
          ...prev,
          player_deck: p_recycled.deck,
          player_won: p_recycled.won,
          npc_deck: n_recycled.deck,
          npc_won: n_recycled.won,
          game_status: "player_turn",
        };
      });
    }, 1000);

    return () => {
      if (war_timeout_ref.current) {
        clearTimeout(war_timeout_ref.current);
      }
    };
  }, [state.game_status]);

  /**
   * Auto-clear result message after 2 seconds
   */
  useEffect(() => {
    if (
      state.result &&
      state.game_status !== "player_wins" &&
      state.game_status !== "npc_wins"
    ) {
      result_clear_timeout_ref.current = window.setTimeout(() => {
        set_state((prev) => ({
          ...prev,
          result: "",
        }));
      }, 2000);
    }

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
