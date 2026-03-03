import type { Card, RoundHistoryEntry, ResolvedWinner } from "@/types/game";

/**
 * Creates a history entry for a completed round
 */
export function create_history_entry(
  prev_history: RoundHistoryEntry[],
  player_card: Card,
  npc_card: Card,
  winner: ResolvedWinner,
  draw_pile_length: number
): RoundHistoryEntry {
  return {
    round_number: prev_history.length + 1,
    player_card,
    npc_card,
    winner,
    is_war: winner === "draw",
    cards_won: winner === "draw" ? 0 : 2 + draw_pile_length,
  };
}
