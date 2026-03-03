import { useState, useEffect } from "react";
import type { Card, GameState } from "@/types/game";
import { create_deck, shuffle_deck } from "@/lib/deck";
import { create_history_entry } from "@/lib/history";
import { useGameTimeouts } from "./use_game_timeouts";

const initial_state: GameState = {
  player_deck: [],
  npc_deck: [],
  player_card: null,
  npc_card: null,
  player_won: [],
  npc_won: [],
  draw_pile: [],
  result: "",
  result_winner: null,
  game_status: "idle",
  collecting_winner: null,
  round_history: [],
};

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
  const { set_timeout, clear_timeout, clear_all } = useGameTimeouts();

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
      result_winner: null,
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
          result_winner: "npc",
        };
      }

      const deck_copy = [...recycled.deck];
      const drawn_card = deck_copy.shift();

      if (!drawn_card) {
        return prev;
      }

      return {
        ...prev,
        player_deck: deck_copy,
        player_won: recycled.won,
        player_card: drawn_card,
        game_status: "npc_turn",
        result: "",
        result_winner: null,
      };
    });
  };

  /**
   * Resets the game to initial state
   */
  const reset_game = () => {
    clear_all();
    set_state(initial_state);
  };

  /**
   * Auto-handle NPC turn
   */
  useEffect(() => {
    if (state.game_status !== "npc_turn") return;

    set_timeout(
      "npc",
      () => {
        set_state((prev) => {
          // Try recycling if deck empty
          const recycled = recycle_deck(prev.npc_deck, prev.npc_won);

          if (recycled.deck.length === 0) {
            // NPC has no cards — player wins
            return {
              ...prev,
              game_status: "player_wins",
              result: "Player wins the game!",
              result_winner: "player",
            };
          }

          const deck_copy = [...recycled.deck];
          const drawn_card = deck_copy.shift();

          if (!drawn_card) {
            return prev;
          }

          return {
            ...prev,
            npc_deck: deck_copy,
            npc_won: recycled.won,
            npc_card: drawn_card,
            game_status: "resolving",
          };
        });
      },
      1200
    );

    return () => {
      clear_timeout("npc");
    };
  }, [state.game_status, set_timeout, clear_timeout]);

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

    set_timeout(
      "resolve",
      () => {
        set_state((prev) => {
          if (!prev.player_card || !prev.npc_card) return prev;

          if (prev.player_card.rank > prev.npc_card.rank) {
            return {
              ...prev,
              result: "Player wins this round!",
              result_winner: "player",
              game_status: "collecting",
              collecting_winner: "player",
              round_history: [
                ...prev.round_history,
                create_history_entry(prev.round_history, prev.player_card, prev.npc_card, "player", prev.draw_pile.length),
              ],
            };
          } else if (prev.player_card.rank < prev.npc_card.rank) {
            return {
              ...prev,
              result: "Captain Blackjack wins this round!",
              result_winner: "npc",
              game_status: "collecting",
              collecting_winner: "npc",
              round_history: [
                ...prev.round_history,
                create_history_entry(prev.round_history, prev.player_card, prev.npc_card, "npc", prev.draw_pile.length),
              ],
            };
          } else {
            return {
              ...prev,
              result: "WAR!",
              result_winner: "draw",
              game_status: "collecting",
              collecting_winner: "draw",
              round_history: [
                ...prev.round_history,
                create_history_entry(prev.round_history, prev.player_card, prev.npc_card, "draw", prev.draw_pile.length),
              ],
            };
          }
        });
      },
      500
    );

    return () => {
      clear_timeout("resolve");
    };
  }, [state.game_status, state.player_card, state.npc_card, set_timeout, clear_timeout]);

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

    set_timeout(
      "collect",
      () => {
        set_state((prev) => {
          if (!prev.player_card || !prev.npc_card) return prev;

          if (prev.collecting_winner === "player") {
          const player_won_copy = [
            ...prev.player_won,
            prev.player_card,
            prev.npc_card,
            ...prev.draw_pile,
          ];

          // Check if NPC can continue (after recycling)
          const npc_can_play = !is_out_of_cards(prev.npc_deck, prev.npc_won);

          return {
            ...prev,
            player_card: null,
            npc_card: null,
            player_won: player_won_copy,
            draw_pile: [],
            game_status: npc_can_play ? "player_turn" : "player_wins",
            collecting_winner: null,
          };
        }

        if (prev.collecting_winner === "npc") {
          const npc_won_copy = [
            ...prev.npc_won,
            prev.player_card,
            prev.npc_card,
            ...prev.draw_pile,
          ];

          // Check if player can continue (after recycling)
          const player_can_play = !is_out_of_cards(
            prev.player_deck,
            prev.player_won
          );

          return {
            ...prev,
            player_card: null,
            npc_card: null,
            npc_won: npc_won_copy,
            draw_pile: [],
            game_status: player_can_play ? "player_turn" : "npc_wins",
            collecting_winner: null,
          };
        }

        if (prev.collecting_winner === "draw") {
          // War! Both cards go to draw pile, then each player adds face-down cards
          const new_draw_pile = [
            ...prev.draw_pile,
            prev.player_card,
            prev.npc_card,
          ];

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
              result:
                "Player has no cards for war! Captain Blackjack wins!",
              result_winner: "npc",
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
              result:
                "Captain Blackjack has no cards for war! Player wins!",
              result_winner: "player",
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
        }

        return prev;
      });
    },
      700
    );

    return () => {
      clear_timeout("collect");
    };
  }, [state.game_status, state.player_card, state.npc_card, set_timeout, clear_timeout]);

  /**
   * War state — after a short delay, transition to player_turn for the deciding round
   */
  useEffect(() => {
    if (state.game_status !== "war") return;

    set_timeout(
      "war",
      () => {
        set_state((prev) => {
          // Check if either player can still play
          const p_recycled = recycle_deck(prev.player_deck, prev.player_won);
          const n_recycled = recycle_deck(prev.npc_deck, prev.npc_won);

          if (p_recycled.deck.length === 0) {
            return {
              ...prev,
              game_status: "npc_wins",
              result: "Player has no cards left! Captain Blackjack wins!",
              result_winner: "npc",
            };
          }

          if (n_recycled.deck.length === 0) {
            return {
              ...prev,
              game_status: "player_wins",
              result: "Captain Blackjack has no cards left! Player wins!",
              result_winner: "player",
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
      },
      1000
    );

    return () => {
      clear_timeout("war");
    };
  }, [state.game_status, set_timeout, clear_timeout]);

  /**
   * Auto-clear result message after 2 seconds
   */
  useEffect(() => {
    if (
      state.result &&
      state.game_status !== "player_wins" &&
      state.game_status !== "npc_wins"
    ) {
      set_timeout(
        "result_clear",
        () => {
          set_state((prev) => ({
            ...prev,
            result: "",
            result_winner: null,
          }));
        },
        2000
      );
    }

    return () => {
      clear_timeout("result_clear");
    };
  }, [state.result, state.game_status, set_timeout, clear_timeout]);

  return {
    state,
    start_game,
    player_draw_card,
    reset_game,
  };
}
