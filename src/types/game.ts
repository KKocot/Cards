/**
 * Card type definition for War card game
 */
export type Card = {
  rank: number;
  value: string;
  suit: string;
};

/**
 * Game status enum
 * - idle: Game not started
 * - player_turn: Waiting for player to draw card
 * - npc_turn: NPC is thinking and about to draw
 * - resolving: Comparing cards and determining round winner
 * - collecting: Cards are being collected to winner's pile
 * - player_wins: Game over - player won
 * - npc_wins: Game over - NPC won
 */
export type GameStatus =
  | "idle"
  | "player_turn"
  | "npc_turn"
  | "resolving"
  | "collecting"
  | "war"
  | "player_wins"
  | "npc_wins";

/**
 * Who won the round (for collecting animation)
 */
export type RoundWinner = "player" | "npc" | "draw" | null;

/**
 * Complete game state
 */
export type GameState = {
  player_deck: Card[];
  npc_deck: Card[];
  player_card: Card | null;
  npc_card: Card | null;
  player_won: Card[];
  npc_won: Card[];
  draw_pile: Card[];
  result: string;
  game_status: GameStatus;
  collecting_winner: RoundWinner;
};
